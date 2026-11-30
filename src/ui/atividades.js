import { formatarMoeda, parseValorMonetario, toCents, formatarPercentual } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import {
  CATEGORIAS_MOVIMENTO,
  gerarPistasOndeMudou,
  gerarPistasSituacaoNova,
  obterItensClassificacao,
} from "../conteudo/atividades.js";
import { clearAndAppend, el } from "./dom.js";

/**
 * Renderiza as duas atividades interativas com pistas progressivas em 3 níveis:
 * 1) "Onde você acha que seu dinheiro mudou?"
 * 2) "Resolva uma situação nova sozinho"
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {object} estadoUI
 */
export function renderAtividades(container, simulacao, parametros, estadoUI) {
  const blocoOnde = renderOndeMudou(simulacao, parametros, estadoUI);
  const blocoNova = renderSituacaoNova(simulacao, parametros, estadoUI);
  clearAndAppend(container, blocoOnde, blocoNova);
}

function renderOndeMudou(simulacao, parametros, estadoUI) {
  const itens = obterItensClassificacao(simulacao);

  if (!itens.length) {
    return el(
      "div",
      { className: "atividade-bloco" },
      el("h3", {}, "Atividade 1 — Onde você acha que seu dinheiro mudou?"),
      el(
        "p",
        {},
        `Para praticar, use um aporte que conclua a compra, como ${formatarMoeda(parametros.exemplosDidaticos.exemploMenorAporteBrl)} no Cenário A.`
      )
    );
  }

  const pistasBox = el("div", { "aria-live": "polite" });
  function atualizarPistasOnde() {
    const pistas = [];
    for (let n = 1; n <= estadoUI.nivelPistaOnde; n++) {
      const p = gerarPistasOndeMudou(simulacao, parametros, n);
      pistas.push(
        el(
          "div",
          { className: "callout callout-info" },
          el("strong", {}, p.titulo),
          el("p", { style: "margin: 0.25rem 0 0;" }, p.texto)
        )
      );
    }
    clearAndAppend(pistasBox, pistas);
  }

  const listaItens = itens.map((item) => {
    const escolhaAtual = estadoUI.respostasOnde[item.id] || "";
    const feedback = el("div", {
      "aria-live": "polite",
      style: "margin-top: 0.5rem;",
    });

    function atualizarFeedback(escolha) {
      if (!escolha) {
        clearAndAppend(feedback);
        return;
      }
      const acertou = escolha === item.categoriaMovimento;
      const catCorreta = CATEGORIAS_MOVIMENTO.find(
        (c) => c.id === item.categoriaMovimento
      );
      clearAndAppend(
        feedback,
        el(
          "div",
          {
            className: `callout ${acertou ? "callout-success" : "callout-warn"}`,
            style: "margin: 0.4rem 0 0;",
          },
          el(
            "strong",
            {},
            acertou
              ? `✅ Certo! ${catCorreta.icone} ${catCorreta.rotulo}. `
              : `🔎 Ainda não é essa categoria. Pense na moeda/etapa: `
          ),
          el(
            "span",
            {},
            acertou
              ? item.explicacaoCurta
              : "Use as pistas abaixo se quiser uma ajuda passo a passo."
          )
        )
      );
    }

    const grupoBotoes = el(
      "div",
      {
        className: "opcoes-grupo",
        role: "group",
        "aria-label": `Classificar: ${item.rotulo}`,
      },
      CATEGORIAS_MOVIMENTO.map((cat) =>
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            "aria-pressed": escolhaAtual === cat.id ? "true" : "false",
            onClick: () => {
              estadoUI.respostasOnde[item.id] = cat.id;
              // Atualiza estado visual de todos os botões deste item
              const irmaos = grupoBotoes.querySelectorAll("button");
              irmaos.forEach((b, i) => {
                b.setAttribute(
                  "aria-pressed",
                  CATEGORIAS_MOVIMENTO[i].id === cat.id ? "true" : "false"
                );
              });
              atualizarFeedback(cat.id);
            },
          },
          `${cat.icone} ${cat.rotulo}`
        )
      )
    );

    atualizarFeedback(escolhaAtual);

    return el(
      "div",
      { className: "atividade-item" },
      el("strong", {}, `${item.rotulo} `),
      el("span", { className: "num" }, `(${item.valorFormatado})`),
      el("div", { className: "field-hint" }, `Conta: ${item.conta}`),
      grupoBotoes,
      feedback
    );
  });

  atualizarPistasOnde();

  const controlesPista = el(
    "div",
    { className: "pistas-controles" },
    el(
      "button",
      {
        type: "button",
        className: "btn btn-secondary",
        onClick: (e) => {
          estadoUI.nivelPistaOnde = Math.min(3, estadoUI.nivelPistaOnde + 1);
          atualizarPistasOnde();
          e.currentTarget.textContent = rotuloPista(estadoUI.nivelPistaOnde);
        },
      },
      estadoUI.nivelPistaOnde === 0
        ? "💡 Pedir pista (Nível 1 de 3)"
        : estadoUI.nivelPistaOnde < 3
        ? `💡 Próxima pista (Nível ${estadoUI.nivelPistaOnde + 1} de 3)`
        : "💡 Todas as 3 pistas exibidas"
    ),
    el(
      "button",
      {
        type: "button",
        className: "btn btn-secondary",
        onClick: () => {
          estadoUI.respostasOnde = {};
          estadoUI.nivelPistaOnde = 0;
          const pai = document.getElementById("conteudo-atividades");
          if (pai) renderAtividades(pai, simulacao, parametros, estadoUI);
        },
      },
      "↺ Limpar e tentar de novo"
    )
  );

  return el(
    "div",
    { className: "atividade-bloco" },
    el("h3", {}, "Atividade 1 — Onde você acha que seu dinheiro mudou?"),
    el(
      "p",
      {},
      "Toque ou clique na categoria de cada linha do recibo. Um valor menor em dólares não significa que tudo virou cobrança!"
    ),
    listaItens,
    controlesPista,
    pistasBox
  );
}

function renderSituacaoNova(simulacao, parametros, estadoUI) {
  const catalogo = parametros.situacoesNovas || [];
  const alternativas = catalogo.filter((d) => !simulacao?.valido ||
    d.cenarioId !== simulacao.cenario.id || toCents(d.aporteBrl) !== simulacao.cents.aporteCents);
  const desafios = alternativas.length ? alternativas : catalogo;
  if (!desafios || !desafios.length) {
    return null;
  }

  // Garante desafio diferente da simulação atual quando possível
  const idx = estadoUI.indiceSituacaoNova % desafios.length;
  const desafio = desafios[idx];
  if (estadoUI.desafioAtualId !== desafio.id) {
    estadoUI.desafioAtualId = desafio.id;
    estadoUI.tentativaNovaCotas = "";
    estadoUI.tentativaNovaSobra = "";
    estadoUI.nivelPistaNova = 0;
    estadoUI.resultadoSituacaoNova = null;
  }
  const gabarito = simularAporte(desafio.aporteBrl, desafio.cenarioId, parametros);

  const inputCotas = el("input", {
    id: "nova-cotas-input",
    type: "number",
    min: "0",
    step: "1",
    inputmode: "numeric",
    value: estadoUI.tentativaNovaCotas,
  });

  const inputSobra = el("input", {
    id: "nova-sobra-input",
    type: "text",
    inputmode: "decimal",
    placeholder: "Informe a sobra em USD",
    required: true,
    value: estadoUI.tentativaNovaSobra,
  });

  const feedbackNova = el("div", { "aria-live": "polite" });
  const pistasBox = el("div", { "aria-live": "polite" });

  function atualizarFeedbackNova() {
    const r = estadoUI.resultadoSituacaoNova;
    if (!r) {
      clearAndAppend(feedbackNova);
      return;
    }
    clearAndAppend(
      feedbackNova,
      el(
        "div",
        {
          className: `callout ${r.acertou ? "callout-success" : "callout-warn"}`,
        },
        el("strong", {}, r.titulo),
        el("p", { style: "margin: 0.25rem 0 0;" }, r.texto)
      )
    );
  }

  function atualizarPistasNova() {
    const pistas = [];
    for (let n = 1; n <= estadoUI.nivelPistaNova; n++) {
      const p = gerarPistasSituacaoNova(desafio, parametros, n);
      pistas.push(
        el(
          "div",
          { className: "callout callout-info" },
          el("strong", {}, p.titulo),
          el("p", { style: "margin: 0.25rem 0 0;" }, p.texto)
        )
      );
    }
    clearAndAppend(pistasBox, pistas);
  }

  atualizarFeedbackNova();
  atualizarPistasNova();

  const formDesafio = el(
    "form",
    {
      className: "simulador-form",
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault();
        estadoUI.tentativaNovaCotas = inputCotas.value.trim();
        estadoUI.tentativaNovaSobra = inputSobra.value.trim();

        const cotasValidas = /^\d+$/.test(estadoUI.tentativaNovaCotas);
        const sobraParsed = parseValorMonetario(estadoUI.tentativaNovaSobra);

        if (
          !estadoUI.tentativaNovaCotas ||
          !cotasValidas ||
          !sobraParsed.ok ||
          sobraParsed.cents < 0n
        ) {
          estadoUI.resultadoSituacaoNova = {
            acertou: false,
            titulo: "⚠️ Preencha números válidos",
            texto:
              "Informe a quantidade inteira de cotas e a sobra em dólares, inclusive quando for zero.",
          };
          atualizarFeedbackNova();
          return;
        }

        const acertouCotas = BigInt(estadoUI.tentativaNovaCotas) === gabarito.cents.cotasBig;
        const acertouSobra = sobraParsed.cents === gabarito.cents.saldoRestanteUsdCents;

        if (acertouCotas && acertouSobra) {
          estadoUI.resultadoSituacaoNova = {
            acertou: true,
            titulo: estadoUI.nivelPistaNova > 0
              ? `✅ Você acertou após consultar pistas (nível ${estadoUI.nivelPistaNova}).`
              : "🎉 Você acertou sem consultar pistas nesta tentativa!",
            texto: `Você acertou: ${gabarito.cotas} cotas inteiras e ${formatarMoeda(
              gabarito.saldoRestanteUsd,
              "USD"
            )} de sobra no ${gabarito.cenario.nome}.`,
          };
        } else {
          estadoUI.resultadoSituacaoNova = {
            acertou: false,
            titulo: "🔎 Quase lá — confira um detalhe",
            texto: `${
              acertouCotas
                ? "A quantidade de cotas está certa, mas revise a sobra em dólar."
                : acertouSobra
                ? "A sobra em dólar está certa, mas revise a quantidade inteira de cotas."
                : "Tanto as cotas quanto a sobra ainda não bateram com a tabela."
            } Você pode usar as pistas progressivas abaixo (nível 1, 2 ou 3) no seu ritmo.`,
          };
        }
        atualizarFeedbackNova();
      },
    },
    el(
      "div",
      { className: "form-grid" },
      el(
        "div",
        { className: "field" },
        el("label", { for: "nova-cotas-input" }, "Quantas cotas inteiras a pessoa recebe?"),
        inputCotas
      ),
      el(
        "div",
        { className: "field" },
        el("label", { for: "nova-sobra-input" }, "Quanto sobra em dólar (USD) na carteira?"),
        inputSobra
      )
    ),
    el(
      "div",
      { className: "pistas-controles" },
      el("button", { type: "submit", className: "btn btn-primary" }, "Conferir minha resposta"),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: (e) => {
            estadoUI.nivelPistaNova = Math.min(3, estadoUI.nivelPistaNova + 1);
            atualizarPistasNova();
            e.currentTarget.textContent = rotuloPista(estadoUI.nivelPistaNova);
          },
        },
        estadoUI.nivelPistaNova === 0
          ? "💡 Pedir pista (Nível 1 de 3)"
          : estadoUI.nivelPistaNova < 3
          ? `💡 Próxima pista (Nível ${estadoUI.nivelPistaNova + 1} de 3)`
          : "💡 3 pistas exibidas"
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: () => {
            estadoUI.indiceSituacaoNova =
              (estadoUI.indiceSituacaoNova + 1) % desafios.length;
            estadoUI.tentativaNovaCotas = "";
            estadoUI.tentativaNovaSobra = "";
            estadoUI.nivelPistaNova = 0;
            estadoUI.resultadoSituacaoNova = null;
            const pai = document.getElementById("conteudo-atividades");
            if (pai) renderAtividades(pai, simulacao, parametros, estadoUI);
          },
        },
        "🔀 Propor nova tentativa (outro valor/cenário)"
      )
    )
  );

  return el(
    "div",
    { className: "atividade-bloco" },
    el("h3", {}, "Atividade 2 — Resolva uma situação nova sozinho"),
    el(
      "p",
      {},
      el("strong", {}, `${desafio.titulo}: `),
      `Calcule usando as mesmas regras da tabela v${parametros.versaoTabela} (IOF de ${formatarPercentual(parametros.regras.iofSimuladoPercentual)}, câmbio efetivo de ${formatarMoeda(
        gabarito.cotacaoEfetivaBrl,
        "BRL"
      )}, taxa fixa de ${formatarMoeda(
        parametros.regras.taxaEstruturaUsd,
        "USD"
      )} e cota a ${formatarMoeda(parametros.regras.precoInicialCotaUsd, "USD")}).`
    ),
    formDesafio,
    feedbackNova,
    pistasBox
  );
}

function rotuloPista(nivel) {
  return nivel >= 3 ? "💡 Todas as 3 pistas exibidas"
    : `💡 Próxima pista (Nível ${nivel + 1} de 3)`;
}

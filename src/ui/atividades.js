import {
  formatarMoeda,
  formatarPercentual,
  parseValorMonetario,
  toCents,
} from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import {
  CATEGORIAS_MOVIMENTO,
  gerarPistasOndeMudou,
  gerarPistasSituacaoNova,
  obterItensClassificacao,
} from "../conteudo/atividades.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";

function rotuloPista(nivel) {
  return nivel >= 3
    ? "Todas as 3 pistas exibidas"
    : `Pedir pista (Nível ${nivel + 1} de 3)`;
}

/**
 * Renderiza as duas atividades interativas com foco em 1 movimento por vez e pistas de 3 níveis.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {object} estadoUI
 */
export function renderAtividades(container, simulacao, parametros, estadoUI) {
  const blocoOnde = renderOndeMudou(container, simulacao, parametros, estadoUI);
  const blocoNova = renderSituacaoNova(container, simulacao, parametros, estadoUI);
  clearAndAppend(container, blocoOnde, blocoNova);
}

function renderOndeMudou(containerRaiz, simulacao, parametros, estadoUI) {
  const itens = obterItensClassificacao(simulacao);

  if (!itens.length) {
    return el(
      "div",
      { className: "atividade-bloco" },
      el("h3", {}, "Atividade 1 — Onde você acha que seu dinheiro mudou?"),
      el(
        "p",
        {},
        `Para praticar, informe na Etapa 1 um aporte que conclua a compra, como ${formatarMoeda(
          parametros.exemplosDidaticos.exemploMenorAporteBrl,
          "BRL"
        )} no Cenário A.`
      )
    );
  }

  if (estadoUI.indiceItemOnde >= itens.length) {
    estadoUI.indiceItemOnde = 0;
  }

  const legenda = el(
    "div",
    { className: "legenda-movimentos", "aria-label": "Legenda dos 5 tipos de movimento" },
    CATEGORIAS_MOVIMENTO.map((cat) =>
      el(
        "span",
        { className: `mov-badge mov-${cat.id}` },
        criarIcone(cat.id, { tamanho: 14 }),
        cat.rotulo
      )
    )
  );

  // Resumo final após percorrer os itens
  if (estadoUI.concluiuOnde) {
    const acertos = itens.filter(
      (it) => estadoUI.respostasOnde[it.id] === it.categoriaMovimento
    ).length;

    const revisaoLista = itens.map((it) => {
      const escolhaId = estadoUI.respostasOnde[it.id];
      const acertou = escolhaId === it.categoriaMovimento;
      const catCorreta = CATEGORIAS_MOVIMENTO.find(
        (c) => c.id === it.categoriaMovimento
      );
      return el(
        "li",
        { style: "margin-bottom: 0.5rem;" },
        el("strong", {}, `${it.rotulo} (${it.valorFormatado}): `),
        el(
          "span",
          {},
          acertou
            ? `Você acertou (${catCorreta.rotulo}). `
            : `A categoria correta é ${catCorreta.rotulo}. `
        ),
        it.explicacaoCurta
      );
    });

    return el(
      "div",
      { className: "atividade-bloco" },
      el("h3", {}, "Atividade 1 — Onde você acha que seu dinheiro mudou?"),
      legenda,
      el(
        "div",
        {
          className: `callout ${
            acertos === itens.length ? "callout-success" : "callout-info"
          }`,
          id: "resumo-onde-foco",
          tabindex: "-1",
          role: "status",
          "aria-live": "polite",
        },
        el(
          "div",
          { className: "callout-head" },
          criarIcone(acertos === itens.length ? "sucesso" : "info"),
          el("strong", {}, `Você acertou ${acertos} de ${itens.length} movimentos!`)
        ),
        el("ul", { style: "margin: 0.5rem 0 0; padding-left: 1.25rem;" }, revisaoLista)
      ),
      el(
        "div",
        { className: "pistas-controles" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              estadoUI.respostasOnde = {};
              estadoUI.indiceItemOnde = 0;
              estadoUI.nivelPistaOnde = 0;
              estadoUI.concluiuOnde = false;
              renderAtividades(containerRaiz, simulacao, parametros, estadoUI);
            },
          },
          "Tentar de novo"
        )
      )
    );
  }

  const idx = estadoUI.indiceItemOnde;
  const item = itens[idx];
  const escolhaAtual = estadoUI.respostasOnde[item.id] || "";
  const pctProgresso = Math.round(((idx + 1) / itens.length) * 100);

  const feedbackBox = el("div", { "aria-live": "polite" });
  function atualizarFeedback(escolha) {
    if (!escolha) {
      clearAndAppend(feedbackBox);
      return;
    }
    const acertou = escolha === item.categoriaMovimento;
    const catCorreta = CATEGORIAS_MOVIMENTO.find(
      (c) => c.id === item.categoriaMovimento
    );
    clearAndAppend(
      feedbackBox,
      el(
        "div",
        { className: `callout ${acertou ? "callout-success" : "callout-warn"}` },
        el(
          "div",
          { className: "callout-head" },
          criarIcone(acertou ? "sucesso" : "alerta"),
          el(
            "strong",
            {},
            acertou
              ? `Certo! É ${catCorreta.rotulo}.`
              : "Ainda não é essa categoria — observe a moeda e o sinal."
          )
        ),
        el(
          "p",
          { style: "margin: 0;" },
          acertou
            ? item.explicacaoCurta
            : "Tente outra opção acima ou peça uma pista abaixo no seu ritmo."
        )
      )
    );
  }

  const pistasBox = el("div", { className: "pistas-degraus", "aria-live": "polite" });
  function atualizarPistasOnde() {
    const degraus = [];
    for (let n = 1; n <= estadoUI.nivelPistaOnde; n++) {
      const p = gerarPistasOndeMudou(simulacao, parametros, n);
      degraus.push(
        el(
          "div",
          { className: "callout callout-info", style: "margin:0;" },
          el(
            "div",
            { className: "callout-head" },
            criarIcone("pista"),
            el("strong", {}, p.titulo)
          ),
          el("p", { style: "margin: 0;" }, p.texto)
        )
      );
    }
    clearAndAppend(pistasBox, degraus);
  }

  const grupoOpcoes = el(
    "div",
    {
      className: "opcoes-grid",
      role: "radiogroup",
      "aria-label": `Classificar movimento ${idx + 1}: ${item.rotulo}`,
    },
    CATEGORIAS_MOVIMENTO.map((cat) =>
      el(
        "button",
        {
          type: "button",
          role: "radio",
          className: `opcao-mov-btn mov-${cat.id}`,
          "aria-checked": escolhaAtual === cat.id ? "true" : "false",
          onClick: () => {
            estadoUI.respostasOnde[item.id] = cat.id;
            grupoOpcoes.querySelectorAll('[role="radio"]').forEach((b, i) => {
              b.setAttribute(
                "aria-checked",
                CATEGORIAS_MOVIMENTO[i].id === cat.id ? "true" : "false"
              );
            });
            atualizarFeedback(cat.id);
          },
        },
        criarIcone(cat.id, { tamanho: 18 }),
        el(
          "span",
          {},
          el("span", { style: "display:block;" }, cat.rotulo),
          el("small", { style: "font-weight:400;opacity:0.9;" }, cat.descricao)
        )
      )
    )
  );

  atualizarFeedback(escolhaAtual);
  atualizarPistasOnde();

  const controlesPasso = el(
    "div",
    { className: "pistas-controles" },
    idx > 0
      ? el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              estadoUI.indiceItemOnde -= 1;
              renderAtividades(containerRaiz, simulacao, parametros, estadoUI);
            },
          },
          criarIcone("voltar"),
          "Anterior"
        )
      : null,
    el(
      "button",
      {
        type: "button",
        className: "btn btn-primary",
        onClick: () => {
          if (idx + 1 < itens.length) {
            estadoUI.indiceItemOnde += 1;
          } else {
            estadoUI.concluiuOnde = true;
          }
          renderAtividades(containerRaiz, simulacao, parametros, estadoUI);
          const foco = document.getElementById("resumo-onde-foco") || document.getElementById("card-onde-titulo");
          if (foco) foco.focus({ preventScroll: false });
        },
      },
      idx + 1 < itens.length ? "Próximo movimento" : "Ver resultado final",
      criarIcone("avancar")
    ),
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
      criarIcone("pista"),
      rotuloPista(estadoUI.nivelPistaOnde)
    )
  );

  return el(
    "div",
    { className: "atividade-bloco" },
    el("h3", {}, "Atividade 1 — Onde você acha que seu dinheiro mudou?"),
    el(
      "p",
      { style: "margin:0;" },
      "Classifique um movimento por vez sem pressa. Trocar de moeda não é perda e sobra continua sua."
    ),
    legenda,
    el(
      "div",
      { className: "progresso-header" },
      el("span", {}, `Movimento ${idx + 1} de ${itens.length}`),
      el("span", { className: "num" }, `${pctProgresso}%`)
    ),
    el(
      "div",
      {
        className: "progresso-trilha",
        role: "progressbar",
        "aria-label": "Progresso na atividade Onde você acha que seu dinheiro mudou?",
        "aria-valuenow": idx + 1,
        "aria-valuemin": 1,
        "aria-valuemax": itens.length,
      },
      el("div", { className: "progresso-barra", style: `width:${pctProgresso}%` })
    ),
    el(
      "div",
      { className: "atividade-card-unico" },
      el(
        "h4",
        { id: "card-onde-titulo", tabindex: "-1", style: "margin:0 0 4px;" },
        `${item.rotulo} (${item.valorFormatado})`
      ),
      el("p", { className: "field-hint num" }, `Conta nesta etapa: ${item.conta}`),
      grupoOpcoes,
      feedbackBox
    ),
    controlesPasso,
    pistasBox
  );
}

function renderSituacaoNova(containerRaiz, simulacao, parametros, estadoUI) {
  const catalogo = parametros.situacoesNovas || [];
  const alternativas = catalogo.filter(
    (d) =>
      !simulacao?.valido ||
      d.cenarioId !== simulacao.cenario.id ||
      toCents(d.aporteBrl) !== simulacao.cents.aporteCents
  );
  const desafios = alternativas.length ? alternativas : catalogo;
  if (!desafios.length) {
    return null;
  }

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
    placeholder: "Valor em dólares (vírgula ou ponto)",
    value: estadoUI.tentativaNovaSobra,
  });

  const feedbackNova = el("div", { "aria-live": "polite" });
  const pistasBox = el("div", { className: "pistas-degraus", "aria-live": "polite" });

  function renderMemoriaGabarito() {
    return el(
      "div",
      { className: "callout callout-info", style: "margin-top:0.75rem;" },
      el("strong", {}, "Memória de cálculo deste desafio:"),
      el(
        "ol",
        { className: "num", style: "margin: 0.4rem 0 0; padding-left: 1.25rem;" },
        gabarito.linhasRecibo
          .filter((l) => l.id !== "entrada")
          .map((l) => el("li", {}, `${l.rotulo}: ${l.conta}`))
      )
    );
  }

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
          id: "feedback-nova-foco",
          tabindex: "-1",
          className: `callout ${r.acertou ? "callout-success" : "callout-warn"}`,
        },
        el(
          "div",
          { className: "callout-head" },
          criarIcone(r.acertou ? "sucesso" : "alerta"),
          el("strong", {}, r.titulo)
        ),
        el("p", { style: "margin: 0;" }, r.texto),
        r.mostrarMemoria ? renderMemoriaGabarito() : null
      )
    );
  }

  function atualizarPistasNova() {
    const degraus = [];
    for (let n = 1; n <= estadoUI.nivelPistaNova; n++) {
      const p = gerarPistasSituacaoNova(desafio, parametros, n);
      degraus.push(
        el(
          "div",
          { className: "callout callout-info", style: "margin:0;" },
          el(
            "div",
            { className: "callout-head" },
            criarIcone("pista"),
            el("strong", {}, p.titulo)
          ),
          el("p", { style: "margin: 0;" }, p.texto)
        )
      );
    }
    clearAndAppend(pistasBox, degraus);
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

        const cotasDigitadas = Number(estadoUI.tentativaNovaCotas);
        const sobraParsed = parseValorMonetario(estadoUI.tentativaNovaSobra || "0");

        if (
          !estadoUI.tentativaNovaCotas ||
          !Number.isInteger(cotasDigitadas) ||
          cotasDigitadas < 0 ||
          !sobraParsed.ok ||
          sobraParsed.cents < 0n
        ) {
          estadoUI.resultadoSituacaoNova = {
            acertou: false,
            mostrarMemoria: false,
            titulo: "Preencha números válidos",
            texto:
              "Informe uma quantidade inteira de cotas e a sobra em dólares.",
          };
          atualizarFeedbackNova();
          document.getElementById("feedback-nova-foco")?.focus();
          return;
        }

        const acertouCotas = BigInt(cotasDigitadas) === gabarito.cents.cotasBig;
        const acertouSobra = sobraParsed.cents === gabarito.cents.saldoRestanteUsdCents;

        if (acertouCotas && acertouSobra) {
          estadoUI.resultadoSituacaoNova = {
            acertou: true,
            mostrarMemoria: true,
            titulo:
              estadoUI.nivelPistaNova > 0
                ? `Você acertou após consultar pistas (nível ${estadoUI.nivelPistaNova})!`
                : "Você acertou sem ajuda nesta tentativa!",
            texto: `Resultado exato: ${gabarito.cotas} cotas inteiras e ${formatarMoeda(
              gabarito.saldoRestanteUsd,
              "USD"
            )} de sobra no ${gabarito.cenario.nome}.`,
          };
        } else {
          estadoUI.resultadoSituacaoNova = {
            acertou: false,
            mostrarMemoria: true,
            titulo: "Confira a conta abaixo para descobrir onde houve diferença",
            texto: `${
              acertouCotas
                ? "As cotas estão certas, mas a sobra ficou diferente."
                : acertouSobra
                ? "A sobra está certa, mas a quantidade de cotas ficou diferente."
                : "Tanto as cotas quanto a sobra ficaram diferentes da tabela."
            } Veja o passo a passo completo abaixo e tente outro valor.`,
          };
        }
        atualizarFeedbackNova();
        document.getElementById("feedback-nova-foco")?.focus();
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
        criarIcone("pista"),
        rotuloPista(estadoUI.nivelPistaNova)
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
            renderAtividades(containerRaiz, simulacao, parametros, estadoUI);
          },
        },
        "Tentar outro valor/cenário"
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
      `Use as regras da tabela v${parametros.versaoTabela}: IOF de ${formatarPercentual(
        parametros.regras.iofSimuladoPercentual
      )} em reais, câmbio efetivo de ${formatarMoeda(
        gabarito.cotacaoEfetivaBrl,
        "BRL"
      )}, taxa fixa de ${formatarMoeda(
        parametros.regras.taxaEstruturaUsd,
        "USD"
      )} e cota a ${formatarMoeda(parametros.regras.precoInicialCotaUsd, "USD")}.`
    ),
    formDesafio,
    feedbackNova,
    pistasBox
  );
}

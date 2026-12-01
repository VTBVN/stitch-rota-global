import {
  formatarMoeda,
  formatarPercentual,
  parseValorMonetario,
  toCents,
} from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { CATEGORIAS_MOVIMENTO, gerarPistasSituacaoNova } from "../conteudo/atividades.js";
import { gerarModulosTrilha } from "../conteudo/trilha.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";
import { renderizarTextoComGlossario } from "./tooltip.js";

const ICONE_PERGUNTA = ["info", "escudo", "troca", "cotacao", "compra"];

/**
 * Renderiza a Parte 2 — Sub-trilha com os 5 módulos ordenados + Situação nova.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {object} estadoUI
 * @param {{ onIrParaModulo: (id: string) => void, onIrParaRecibo: () => void }} callbacks
 */
export function renderTrilha(container, simulacao, parametros, estadoUI, callbacks) {
  const modulos = gerarModulosTrilha(simulacao, parametros);
  const subpassos = [...modulos.map((m) => m.id), "situacao-nova"];

  if (!subpassos.includes(estadoUI.subpassoAprender)) {
    estadoUI.subpassoAprender = modulos[0].id;
  }

  // Barra de sub-etapas da Parte 2
  const navSub = el(
    "nav",
    { className: "subtrilha-nav", "aria-label": "Módulos da trilha passo a passo" },
    el(
      "ol",
      { className: "subtrilha-lista" },
      subpassos.map((subId, idx) => {
        const ehNova = subId === "situacao-nova";
        const mod = ehNova ? null : modulos.find((m) => m.id === subId);
        const ativo = estadoUI.subpassoAprender === subId;
        const estadoMod = estadoUI.modulosStatus[subId] || "pendente";
        const rotuloEstado =
          estadoMod === "concluido"
            ? "Concluído"
            : estadoMod === "pulado"
            ? "Pulado"
            : "";

        return el(
          "li",
          {},
          el(
            "button",
            {
              type: "button",
              className: "substep-btn",
              "aria-current": ativo ? "step" : null,
              onClick: () => {
                callbacks.onIrParaModulo(subId);
              },
            },
            el(
              "span",
              { className: "step-num", "aria-hidden": "true" },
              ehNova ? "★" : String(idx + 1)
            ),
            el(
              "span",
              { className: "substep-texto" },
              el("span", {}, ehNova ? "Situação nova" : mod.titulo),
              rotuloEstado
                ? el("small", { className: "substep-status" }, rotuloEstado)
                : null
            )
          )
        );
      })
    )
  );

  const areaConteudo = el("div", { className: "trilha-corpo" });

  if (estadoUI.subpassoAprender === "situacao-nova") {
    const desafioEl = renderSituacaoNovaFinal(
      container,
      simulacao,
      parametros,
      estadoUI,
      callbacks
    );
    clearAndAppend(areaConteudo, desafioEl);
  } else {
    const moduloAtual =
      modulos.find((m) => m.id === estadoUI.subpassoAprender) || modulos[0];
    const proximoSubId = subpassos[subpassos.indexOf(moduloAtual.id) + 1];
    const moduloEl = renderModuloUnico(
      container,
      moduloAtual,
      modulos.length,
      proximoSubId,
      simulacao,
      parametros,
      estadoUI,
      callbacks
    );
    clearAndAppend(areaConteudo, moduloEl);
  }

  clearAndAppend(container, navSub, areaConteudo);
}

function renderModuloUnico(
  containerRaiz,
  modulo,
  totalModulos,
  proximoSubId,
  simulacao,
  parametros,
  estadoUI,
  callbacks
) {
  const termosExplicados = new Set();
  const statusAtual = estadoUI.modulosStatus[modulo.id] || "pendente";
  const concluidoOuPulado = statusAtual === "concluido" || statusAtual === "pulado";

  // 1. BLOCO 1 — Explicação simples (máx. 4 frases curtas com números atuais)
  const blocoSimples = el(
    "article",
    { className: "modulo-bloco" },
    el(
      "div",
      { className: "modulo-topo" },
      el("span", { className: `mov-badge mov-${modulo.categoriaMovimento}` }, criarIcone(modulo.categoriaMovimento, { tamanho: 15 }), `Módulo ${modulo.numero} de ${totalModulos}`),
      statusAtual === "concluido"
        ? el("span", { className: "badge badge-recebido" }, criarIcone("recebido", { tamanho: 14 }), "Atividade concluída")
        : statusAtual === "pulado"
        ? el("span", { className: "badge badge-pendente" }, criarIcone("pendente", { tamanho: 14 }), "Atividade pulada")
        : null
    ),
    el("h3", { id: "modulo-titulo-ativo", tabindex: "-1" }, modulo.titulo),
    el(
      "div",
      { className: "explicacao-simples-lista" },
      modulo.explicacaoSimples.map((frase) =>
        el("p", { className: "frase-curta" }, ...renderizarTextoComGlossario(frase, termosExplicados))
      )
    )
  );

  // 2. BLOCO 2 — Explicação aprofundada (acordeão fechado por padrão: "Quero entender melhor")
  const secoesAprofundamento = modulo.aprofundamentos.map((aba) =>
    el(
      "div",
      { className: "aprofundamento-grupo" },
      modulo.aprofundamentos.length > 1 ? el("h4", { style: "margin:0.5rem 0;" }, aba.titulo) : null,
      aba.perguntas.map((p, pIdx) => {
        const ehQ5 = pIdx === 4;
        return el(
          "div",
          { className: `pergunta-card${ehQ5 ? " destaque" : ""}` },
          el(
            "h5",
            { style: "margin:0 0 4px;display:flex;align-items:center;gap:6px;" },
            criarIcone(ICONE_PERGUNTA[pIdx] || "info", { tamanho: 15 }),
            `${pIdx + 1}. ${p.pergunta}`
          ),
          el("p", { style: "margin:0;" }, ...renderizarTextoComGlossario(p.resposta, termosExplicados))
        );
      })
    )
  );

  const blocoAprofundado = el(
    "details",
    { className: "acordeao-aprofundar" },
    el(
      "summary",
      {},
      el(
        "span",
        { style: "display:inline-flex;align-items:center;gap:8px;" },
        criarIcone("ajuda", { tamanho: 18 }),
        "Quero entender melhor (5 perguntas)"
      )
    ),
    el("div", { className: "acordeao-corpo" }, secoesAprofundamento)
  );

  // 3. BLOCO 3 — Atividade para fixar (formato alternado + pistas em 3 níveis + pular)
  const nivelPistaAtual = estadoUI.pistasModulo[modulo.id] || 0;
  const pistasBox = el("div", { className: "pistas-degraus", "aria-live": "polite" });

  function renderPistas() {
    const degraus = [];
    for (let n = 1; n <= (estadoUI.pistasModulo[modulo.id] || 0); n++) {
      const pista = modulo.pistas.find((p) => p.nivel === n);
      if (pista) {
        degraus.push(
          el(
            "div",
            { className: "callout callout-info", style: "margin:0;" },
            el("div", { className: "callout-head" }, criarIcone("pista"), el("strong", {}, pista.titulo)),
            el("p", { style: "margin:0;" }, pista.texto)
          )
        );
      }
    }
    clearAndAppend(pistasBox, degraus);
  }

  function marcarConcluido() {
    estadoUI.modulosStatus[modulo.id] = "concluido";
    const btnProx = containerRaiz.querySelector("[data-btn-proximo-modulo]");
    if (btnProx) {
      btnProx.disabled = false;
      btnProx.removeAttribute("aria-disabled");
    }
    const avisoTrava = containerRaiz.querySelector("[data-aviso-proximo]");
    if (avisoTrava) {
      avisoTrava.textContent = "Atividade concluída! Você já pode avançar para o próximo módulo.";
    }
  }

  const corpoAtividade = renderAtividadeModulo(
    modulo,
    estadoUI,
    marcarConcluido,
    () => {
      renderTrilha(containerRaiz, simulacao, parametros, estadoUI, callbacks);
    }
  );

  renderPistas();

  const btnPista = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary",
      onClick: (e) => {
        const atual = estadoUI.pistasModulo[modulo.id] || 0;
        const proximo = Math.min(3, atual + 1);
        estadoUI.pistasModulo[modulo.id] = proximo;
        renderPistas();
        e.currentTarget.textContent =
          proximo >= 3 ? "Todas as 3 pistas exibidas" : `Pista ${proximo + 1} de 3`;
      },
    },
    criarIcone("pista"),
    nivelPistaAtual >= 3 ? "Todas as 3 pistas exibidas" : `Pedir pista (Nível ${nivelPistaAtual + 1} de 3)`
  );

  const btnPular = el(
    "button",
    {
      type: "button",
      className: "btn btn-tertiary",
      onClick: () => {
        if (estadoUI.modulosStatus[modulo.id] !== "concluido") {
          estadoUI.modulosStatus[modulo.id] = "pulado";
        }
        callbacks.onIrParaModulo(proximoSubId);
      },
    },
    "Pular atividade e continuar"
  );

  const btnProximo = el(
    "button",
    {
      type: "button",
      className: "btn btn-primary",
      disabled: !concluidoOuPulado,
      "aria-disabled": !concluidoOuPulado ? "true" : "false",
      dataset: { btnProximoModulo: "true" },
      onClick: () => {
        callbacks.onIrParaModulo(proximoSubId);
      },
    },
    proximoSubId === "situacao-nova"
      ? "Próximo: Situação nova"
      : `Próximo módulo (${modulo.numero + 1} de ${totalModulos})`,
    criarIcone("avancar")
  );

  const blocoAtividade = el(
    "div",
    { className: "atividade-bloco" },
    el("h4", { style: "margin:0 0 4px;" }, `Atividade para fixar — ${modulo.atividade.titulo}`),
    el("p", { className: "field-hint", style: "margin:0 0 12px;" }, modulo.atividade.instrucao),
    corpoAtividade,
    el("div", { className: "pistas-controles" }, btnPista, btnPular, btnProximo),
    el(
      "p",
      {
        className: "field-hint",
        style: "margin:0.5rem 0 0;",
        dataset: { avisoProximo: "true" },
        "aria-live": "polite",
      },
      concluidoOuPulado
        ? "Você já pode avançar quando quiser."
        : "Conclua a atividade acima (ou use 'Pular atividade e continuar') para avançar sem pressa."
    ),
    pistasBox
  );

  return el("div", { className: "modulo-stack" }, blocoSimples, blocoAprofundado, blocoAtividade);
}

function renderAtividadeModulo(modulo, estadoUI, marcarConcluido, rerender) {
  const ativ = modulo.atividade;
  const feedback = el("div", { "aria-live": "polite", style: "margin-top: 10px;" });

  // 1. BANCO DE PALAVRAS (sem drag-and-drop)
  if (ativ.tipo === "banco_palavras") {
    if (!estadoUI.estadoAtividades[modulo.id]) {
      estadoUI.estadoAtividades[modulo.id] = { lacunas: {}, resultado: null };
    }
    const st = estadoUI.estadoAtividades[modulo.id];
    const lacunasIds = ativ.partes.filter((p) => typeof p === "object").map((p) => p.lacunaId);

    const fraseEl = el(
      "p",
      { className: "frase-lacunas" },
      ativ.partes.map((parte) => {
        if (typeof parte === "string") return parte;
        const val = st.lacunas[parte.lacunaId] || "";
        return el(
          "button",
          {
            type: "button",
            className: `lacuna-btn${val ? " preenchida" : ""}`,
            "aria-label": val
              ? `Espaço preenchido com "${val}". Toque para limpar.`
              : "Espaço vazio. Escolha uma palavra abaixo para preencher.",
            onClick: () => {
              if (val) {
                delete st.lacunas[parte.lacunaId];
                st.resultado = null;
                rerender();
              }
            },
          },
          val || "________"
        );
      })
    );

    const palavrasUsadas = new Set(Object.values(st.lacunas));
    const bancoEl = el(
      "div",
      { className: "pistas-controles", role: "group", "aria-label": "Banco de palavras" },
      ativ.bancoPalavras.map((palavra) => {
        const usada = palavrasUsadas.has(palavra);
        return el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            disabled: usada,
            onClick: () => {
              const vaga = lacunasIds.find((id) => !st.lacunas[id]);
              if (vaga) {
                st.lacunas[vaga] = palavra;
                st.resultado = null;
                rerender();
              }
            },
          },
          palavra
        );
      })
    );

    if (st.resultado) {
      clearAndAppend(
        feedback,
        el(
          "div",
          { className: `callout ${st.resultado.ok ? "callout-success" : "callout-warn"}` },
          el(
            "div",
            { className: "callout-head" },
            criarIcone(st.resultado.ok ? "sucesso" : "alerta"),
            el("strong", {}, st.resultado.titulo)
          ),
          el("p", { style: "margin:0;" }, st.resultado.texto)
        )
      );
    }

    return el(
      "div",
      {},
      fraseEl,
      bancoEl,
      el(
        "div",
        { className: "pistas-controles" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              const completo = lacunasIds.every((id) => Boolean(st.lacunas[id]));
              if (!completo) {
                st.resultado = {
                  ok: false,
                  titulo: "Preencha todos os espaços",
                  texto: "Toque nas palavras do banco até completar as duas lacunas.",
                };
                rerender();
                return;
              }
              const acertou = ativ.partes
                .filter((p) => typeof p === "object")
                .every((p) => st.lacunas[p.lacunaId] === p.resposta);
              if (acertou) {
                st.resultado = {
                  ok: true,
                  titulo: "Muito bem!",
                  texto: ativ.explicacaoAcerto,
                };
                marcarConcluido();
              } else {
                st.resultado = {
                  ok: false,
                  titulo: "Quase lá — revise os espaços",
                  texto: "Toque em um espaço preenchido para limpar e tente outra combinação.",
                };
              }
              rerender();
            },
          },
          "Conferir frase"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              st.lacunas = {};
              st.resultado = null;
              rerender();
            },
          },
          "Tentar de novo"
        )
      ),
      feedback
    );
  }

  // 2. VERDADEIRO OU FALSO
  if (ativ.tipo === "verdadeiro_falso") {
    if (!estadoUI.estadoAtividades[modulo.id]) {
      estadoUI.estadoAtividades[modulo.id] = {};
    }
    const st = estadoUI.estadoAtividades[modulo.id];

    return el(
      "div",
      { className: "vf-lista" },
      ativ.itens.map((item) => {
        const escolha = st[item.id];
        const acertou = escolha !== undefined && escolha === item.correta;
        return el(
          "div",
          { className: "atividade-card-unico", style: "margin-bottom: 10px;" },
          el("p", { style: "margin:0 0 8px;font-weight:700;" }, item.afirmacao),
          el(
            "div",
            { className: "pistas-controles", role: "group", "aria-label": item.afirmacao },
            [
              { val: true, label: "Verdadeiro" },
              { val: false, label: "Falso" },
            ].map((op) =>
              el(
                "button",
                {
                  type: "button",
                  className: "btn btn-secondary",
                  "aria-pressed": escolha === op.val ? "true" : "false",
                  onClick: () => {
                    st[item.id] = op.val;
                    const todasCertas = ativ.itens.every((it) => st[it.id] === it.correta);
                    if (todasCertas) marcarConcluido();
                    rerender();
                  },
                },
                op.label
              )
            )
          ),
          escolha !== undefined
            ? el(
                "div",
                {
                  className: `callout ${acertou ? "callout-success" : "callout-warn"}`,
                  role: "status",
                  "aria-live": "polite",
                },
                el(
                  "div",
                  { className: "callout-head" },
                  criarIcone(acertou ? "sucesso" : "alerta"),
                  el("strong", {}, acertou ? "Acertou!" : "Atenção:")
                ),
                el("p", { style: "margin:0;" }, item.explicacao)
              )
            : null
        );
      })
    );
  }

  // 3. ESCOLHER A CONTA CERTA ENTRE 3 OPÇÕES
  if (ativ.tipo === "escolha_conta") {
    if (!estadoUI.estadoAtividades[modulo.id]) {
      estadoUI.estadoAtividades[modulo.id] = { escolhaId: null };
    }
    const st = estadoUI.estadoAtividades[modulo.id];
    const opcaoMarcada = ativ.opcoes.find((o) => o.id === st.escolhaId);

    return el(
      "div",
      {},
      el(
        "div",
        { className: "pistas-degraus", role: "radiogroup", "aria-label": ativ.instrucao },
        ativ.opcoes.map((op) =>
          el(
            "button",
            {
              type: "button",
              role: "radio",
              className: "opcao-mov-btn mov-troca",
              "aria-checked": st.escolhaId === op.id ? "true" : "false",
              onClick: () => {
                st.escolhaId = op.id;
                if (op.correta) marcarConcluido();
                rerender();
              },
            },
            criarIcone("troca", { tamanho: 16 }),
            el("span", { className: "num" }, op.texto)
          )
        )
      ),
      opcaoMarcada
        ? el(
            "div",
            {
              className: `callout ${opcaoMarcada.correta ? "callout-success" : "callout-warn"}`,
              role: "status",
              "aria-live": "polite",
            },
            el(
              "div",
              { className: "callout-head" },
              criarIcone(opcaoMarcada.correta ? "sucesso" : "alerta"),
              el("strong", {}, opcaoMarcada.correta ? "Conta exata!" : "Veja o motivo:")
            ),
            el("p", { style: "margin:0;" }, opcaoMarcada.explicacao)
          )
        : null
    );
  }

  // 4. ORDENAR PASSOS COM BOTÕES SUBIR / DESCER (sem drag-and-drop)
  if (ativ.tipo === "ordenar_passos") {
    if (!estadoUI.estadoAtividades[modulo.id]) {
      estadoUI.estadoAtividades[modulo.id] = {
        ordem: [...ativ.ordemInicial],
        resultado: null,
      };
    }
    const st = estadoUI.estadoAtividades[modulo.id];
    const porId = Object.fromEntries(ativ.passosCorretos.map((p) => [p.id, p]));

    const listaPassos = el(
      "ol",
      { className: "ordenar-lista" },
      st.ordem.map((idPasso, idx) => {
        const passo = porId[idPasso];
        return el(
          "li",
          { className: "ordenar-item" },
          el("span", { className: "ordenar-texto" }, `${idx + 1}. ${passo.texto}`),
          el(
            "div",
            { className: "ordenar-acoes" },
            el(
              "button",
              {
                type: "button",
                className: "btn btn-secondary",
                disabled: idx === 0,
                "aria-label": `Subir passo: ${passo.texto}`,
                onClick: () => {
                  const copia = [...st.ordem];
                  [copia[idx - 1], copia[idx]] = [copia[idx], copia[idx - 1]];
                  st.ordem = copia;
                  st.resultado = null;
                  rerender();
                },
              },
              criarIcone("seta_cima", { tamanho: 15 }),
              "Subir"
            ),
            el(
              "button",
              {
                type: "button",
                className: "btn btn-secondary",
                disabled: idx === st.ordem.length - 1,
                "aria-label": `Descer passo: ${passo.texto}`,
                onClick: () => {
                  const copia = [...st.ordem];
                  [copia[idx + 1], copia[idx]] = [copia[idx], copia[idx + 1]];
                  st.ordem = copia;
                  st.resultado = null;
                  rerender();
                },
              },
              criarIcone("seta_baixo", { tamanho: 15 }),
              "Descer"
            )
          )
        );
      })
    );

    if (st.resultado) {
      clearAndAppend(
        feedback,
        el(
          "div",
          { className: `callout ${st.resultado.ok ? "callout-success" : "callout-warn"}` },
          el(
            "div",
            { className: "callout-head" },
            criarIcone(st.resultado.ok ? "sucesso" : "alerta"),
            el("strong", {}, st.resultado.titulo)
          ),
          el("p", { style: "margin:0;" }, st.resultado.texto)
        )
      );
    }

    return el(
      "div",
      {},
      listaPassos,
      el(
        "div",
        { className: "pistas-controles" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              const correta = ativ.passosCorretos.every((p, i) => st.ordem[i] === p.id);
              if (correta) {
                st.resultado = {
                  ok: true,
                  titulo: "Ordem exata!",
                  texto: "Você colocou todas as etapas na sequência real: IOF em reais, câmbio efetivo, conversão para dólar e taxa fixa em dólar.",
                };
                marcarConcluido();
              } else {
                st.resultado = {
                  ok: false,
                  titulo: "Ordem ainda diferente",
                  texto: "Lembre-se: primeiro acontecem os cálculos em reais, depois o dinheiro vira dólar e só então sai a taxa fixa.",
                };
              }
              rerender();
            },
          },
          "Conferir ordem"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              st.ordem = [...ativ.ordemInicial];
              st.resultado = null;
              rerender();
            },
          },
          "Tentar de novo"
        )
      ),
      feedback
    );
  }

  // 5. CLASSIFICAR MOVIMENTO ("Onde você acha que seu dinheiro mudou?")
  const itens = ativ.itens || [];
  if (!estadoUI.estadoAtividades[modulo.id]) {
    estadoUI.estadoAtividades[modulo.id] = { indice: 0, respostas: {}, concluiu: false };
  }
  const st = estadoUI.estadoAtividades[modulo.id];
  if (!itens.length) {
    return el("p", {}, "Simule um aporte válido na Parte 1 para classificar os movimentos.");
  }

  const legenda = el(
    "div",
    { className: "legenda-movimentos", "aria-label": "5 categorias de movimento" },
    CATEGORIAS_MOVIMENTO.map((cat) =>
      el("span", { className: `mov-badge mov-${cat.id}` }, criarIcone(cat.id, { tamanho: 14 }), cat.rotulo)
    )
  );

  if (st.concluiu) {
    const acertos = itens.filter((it) => st.respostas[it.id] === it.categoriaMovimento).length;
    return el(
      "div",
      {},
      legenda,
      el(
        "div",
        { className: `callout ${acertos === itens.length ? "callout-success" : "callout-info"}`, role: "status", "aria-live": "polite" },
        el("div", { className: "callout-head" }, criarIcone(acertos === itens.length ? "sucesso" : "info"), el("strong", {}, `Você acertou ${acertos} de ${itens.length} movimentos!`)),
        el(
          "ul",
          { style: "margin: 0.4rem 0 0; padding-left: 1.25rem;" },
          itens.map((it) => {
            const cat = CATEGORIAS_MOVIMENTO.find((c) => c.id === it.categoriaMovimento);
            return el(
              "li",
              {},
              el("strong", {}, `${it.rotulo} (${it.valorFormatado}): `),
              `${cat.rotulo}. ${it.explicacaoCurta}`
            );
          })
        )
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: () => {
            st.indice = 0;
            st.respostas = {};
            st.concluiu = false;
            rerender();
          },
        },
        "Tentar de novo"
      )
    );
  }

  const idx = Math.min(st.indice, itens.length - 1);
  const item = itens[idx];
  const escolha = st.respostas[item.id];
  const pct = Math.round(((idx + 1) / itens.length) * 100);
  const catCorreta = CATEGORIAS_MOVIMENTO.find((c) => c.id === item.categoriaMovimento);
  const acertouAtual = escolha && escolha === item.categoriaMovimento;

  return el(
    "div",
    {},
    legenda,
    el(
      "div",
      { className: "progresso-header" },
      el("span", {}, `Movimento ${idx + 1} de ${itens.length}`),
      el("span", { className: "num" }, `${pct}%`)
    ),
    el(
      "div",
      {
        className: "progresso-trilha",
        role: "progressbar",
        "aria-label": "Progresso na classificação dos movimentos do recibo",
        "aria-valuenow": idx + 1,
        "aria-valuemin": 1,
        "aria-valuemax": itens.length,
      },
      el("div", { className: "progresso-barra", style: `width:${pct}%` })
    ),
    el(
      "div",
      { className: "atividade-card-unico" },
      el("strong", {}, `${item.rotulo} (${item.valorFormatado})`),
      el("p", { className: "field-hint num", style: "margin:4px 0 0;" }, `Conta: ${item.conta}`),
      el(
        "div",
        { className: "opcoes-grid", role: "radiogroup", "aria-label": `Classificar ${item.rotulo}` },
        CATEGORIAS_MOVIMENTO.map((cat) =>
          el(
            "button",
            {
              type: "button",
              role: "radio",
              className: `opcao-mov-btn mov-${cat.id}`,
              "aria-checked": escolha === cat.id ? "true" : "false",
              onClick: () => {
                st.respostas[item.id] = cat.id;
                rerender();
              },
            },
            criarIcone(cat.id, { tamanho: 16 }),
            cat.rotulo
          )
        )
      ),
      escolha
        ? el(
            "div",
            {
              className: `callout ${acertouAtual ? "callout-success" : "callout-warn"}`,
              role: "status",
              "aria-live": "polite",
            },
            el(
              "div",
              { className: "callout-head" },
              criarIcone(acertouAtual ? "sucesso" : "alerta"),
              el("strong", {}, acertouAtual ? `Certo! É ${catCorreta.rotulo}.` : "Tente olhar a moeda e a etapa.")
            ),
            el("p", { style: "margin:0;" }, acertouAtual ? item.explicacaoCurta : "Consulte as pistas abaixo se precisar de ajuda.")
          )
        : null
    ),
    el(
      "div",
      { className: "pistas-controles" },
      idx > 0
        ? el(
            "button",
            {
              type: "button",
              className: "btn btn-secondary",
              onClick: () => {
                st.indice -= 1;
                rerender();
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
          className: "btn btn-secondary",
          onClick: () => {
            if (idx + 1 < itens.length) {
              st.indice += 1;
            } else {
              st.concluiu = true;
              marcarConcluido();
            }
            rerender();
          },
        },
        idx + 1 < itens.length ? "Próximo movimento" : "Finalizar classificação"
      )
    )
  );
}

function renderSituacaoNovaFinal(containerRaiz, simulacao, parametros, estadoUI, callbacks) {
  const catalogo = parametros.situacoesNovas || [];
  const alternativas = catalogo.filter(
    (d) =>
      !simulacao?.valido ||
      d.cenarioId !== simulacao.cenario.id ||
      toCents(d.aporteBrl) !== simulacao.cents.aporteCents
  );
  const desafios = alternativas.length ? alternativas : catalogo;
  const desafio = desafios[estadoUI.indiceSituacaoNova % desafios.length];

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

  function renderMemoria() {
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

  if (estadoUI.resultadoSituacaoNova) {
    const r = estadoUI.resultadoSituacaoNova;
    clearAndAppend(
      feedbackNova,
      el(
        "div",
        {
          id: "feedback-nova-foco",
          tabindex: "-1",
          className: `callout ${r.acertou ? "callout-success" : "callout-warn"}`,
        },
        el("div", { className: "callout-head" }, criarIcone(r.acertou ? "sucesso" : "alerta"), el("strong", {}, r.titulo)),
        el("p", { style: "margin:0;" }, r.texto),
        r.mostrarMemoria ? renderMemoria() : null
      )
    );
  }

  const degraus = [];
  for (let n = 1; n <= estadoUI.nivelPistaNova; n++) {
    const p = gerarPistasSituacaoNova(desafio, parametros, n);
    degraus.push(
      el(
        "div",
        { className: "callout callout-info", style: "margin:0;" },
        el("div", { className: "callout-head" }, criarIcone("pista"), el("strong", {}, p.titulo)),
        el("p", { style: "margin:0;" }, p.texto)
      )
    );
  }
  clearAndAppend(pistasBox, degraus);

  return el(
    "div",
    { className: "atividade-bloco" },
    el("h3", { id: "modulo-titulo-ativo", tabindex: "-1" }, "Desafio final da Parte 2 — Resolva uma situação nova sozinho"),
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
    el(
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
              texto: "Informe uma quantidade inteira de cotas e a sobra em dólares.",
            };
            renderTrilha(containerRaiz, simulacao, parametros, estadoUI, callbacks);
            document.getElementById("feedback-nova-foco")?.focus();
            return;
          }

          const acertouCotas = BigInt(cotasDigitadas) === gabarito.cents.cotasBig;
          const acertouSobra = sobraParsed.cents === gabarito.cents.saldoRestanteUsdCents;

          if (acertouCotas && acertouSobra) {
            estadoUI.modulosStatus["situacao-nova"] = "concluido";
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
              titulo: "Confira a memória de cálculo abaixo",
              texto: `${
                acertouCotas
                  ? "As cotas estão certas, mas a sobra ficou diferente."
                  : acertouSobra
                  ? "A sobra está certa, mas as cotas ficaram diferentes."
                  : "Cotas e sobra ficaram diferentes da tabela."
              } Veja o passo a passo abaixo ou tente outro valor.`,
            };
          }
          renderTrilha(containerRaiz, simulacao, parametros, estadoUI, callbacks);
          document.getElementById("feedback-nova-foco")?.focus();
        },
      },
      el(
        "div",
        { className: "form-grid" },
        el("div", { className: "field" }, el("label", { for: "nova-cotas-input" }, "Quantas cotas inteiras?"), inputCotas),
        el("div", { className: "field" }, el("label", { for: "nova-sobra-input" }, "Quanto sobra em dólar (USD)?"), inputSobra)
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
            onClick: () => {
              estadoUI.nivelPistaNova = Math.min(3, estadoUI.nivelPistaNova + 1);
              renderTrilha(containerRaiz, simulacao, parametros, estadoUI, callbacks);
            },
          },
          criarIcone("pista"),
          estadoUI.nivelPistaNova >= 3
            ? "Todas as 3 pistas exibidas"
            : `Pedir pista (Nível ${estadoUI.nivelPistaNova + 1} de 3)`
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              estadoUI.indiceSituacaoNova = (estadoUI.indiceSituacaoNova + 1) % desafios.length;
              estadoUI.tentativaNovaCotas = "";
              estadoUI.tentativaNovaSobra = "";
              estadoUI.nivelPistaNova = 0;
              estadoUI.resultadoSituacaoNova = null;
              renderTrilha(containerRaiz, simulacao, parametros, estadoUI, callbacks);
            },
          },
          "Tentar outro valor/cenário"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-tertiary",
            onClick: () => callbacks.onIrParaRecibo(),
          },
          "Ir para o Recibo",
          criarIcone("avancar")
        )
      )
    ),
    feedbackNova,
    pistasBox
  );
}

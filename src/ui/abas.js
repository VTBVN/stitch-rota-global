import { gerarAbasAprofundamento } from "../conteudo/abas.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";
import { renderizarTextoComGlossario } from "./tooltip.js";

const ICONE_PERGUNTA = ["info", "escudo", "troca", "cotacao", "compra"];

/**
 * Renderiza as 6 abas de aprofundamento com ícones, 5 perguntas em acordeão,
 * destaque para a pergunta 5 (cálculo real) e tooltips tocáveis para termos técnicos.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {object} estadoUI
 */
export function renderAbas(container, simulacao, parametros, estadoUI) {
  const abas = gerarAbasAprofundamento(simulacao, parametros);
  if (!abas.some((a) => a.id === estadoUI.abaAtivaId)) {
    estadoUI.abaAtivaId = abas[0].id;
  }

  const tablist = el("div", {
    className: "tablist",
    role: "tablist",
    "aria-label": "Temas para entender cada etapa em 5 perguntas",
  });

  const panelWrap = el("div", { className: "tabpanel-wrap" });

  function sincronizarVisibilidade() {
    const aba = abas.find((a) => a.id === estadoUI.abaAtivaId) || abas[0];
    tablist.querySelectorAll('[role="tab"]').forEach((btn) => {
      const ativo = btn.dataset.abaId === aba.id;
      btn.setAttribute("aria-selected", ativo ? "true" : "false");
      btn.setAttribute("tabindex", ativo ? "0" : "-1");
    });

    panelWrap.querySelectorAll('[role="tabpanel"]').forEach((painel) => {
      painel.hidden = painel.id !== `painel-${aba.id}`;
    });
  }

  abas.forEach((aba, idx) => {
    const termosUsadosNaAba = new Set();

    const acordeoes = aba.perguntas.map((p, pIdx) => {
      const ehPergunta5 = pIdx === 4;
      const abertoPorPadrao = pIdx === 0 || ehPergunta5;

      const summary = el(
        "summary",
        {},
        el(
          "span",
          { style: "display:inline-flex;align-items:center;gap:8px;" },
          criarIcone(ICONE_PERGUNTA[pIdx] || "info", { tamanho: 16 }),
          el("span", {}, `${pIdx + 1}. ${p.pergunta}`)
        ),
        ehPergunta5
          ? el("span", { className: "acordeao-badge" }, "Sua simulação")
          : null
      );

      const conteudoResposta = renderizarTextoComGlossario(
        p.resposta,
        termosUsadosNaAba
      );

      return el(
        "details",
        {
          className: ehPergunta5 ? "acordeao-destaque" : "",
          open: abertoPorPadrao,
        },
        summary,
        el("p", { style: "margin: 0.4rem 0 0.6rem;" }, ...conteudoResposta)
      );
    });

    const painel = el(
      "div",
      {
        className: "tabpanel",
        role: "tabpanel",
        id: `painel-${aba.id}`,
        "aria-labelledby": `tab-${aba.id}`,
        tabindex: "0",
        hidden: aba.id !== estadoUI.abaAtivaId,
      },
      el(
        "div",
        { style: "display:flex;align-items:center;gap:8px;margin-bottom:4px;" },
        criarIcone(aba.id, { tamanho: 20 }),
        el("h3", { style: "margin:0;" }, `${aba.titulo} — ${aba.subtitulo}`)
      ),
      ...acordeoes
    );

    panelWrap.appendChild(painel);

    const ativo = aba.id === estadoUI.abaAtivaId;
    const btn = el(
      "button",
      {
        type: "button",
        role: "tab",
        id: `tab-${aba.id}`,
        className: "tab-btn",
        "aria-selected": ativo ? "true" : "false",
        "aria-controls": `painel-${aba.id}`,
        tabindex: ativo ? "0" : "-1",
        dataset: { abaId: aba.id },
        onClick: () => {
          estadoUI.abaAtivaId = aba.id;
          sincronizarVisibilidade();
        },
        onKeydown: (e) => {
          let proximoIdx = null;
          if (e.key === "ArrowRight") {
            proximoIdx = (idx + 1) % abas.length;
          } else if (e.key === "ArrowLeft") {
            proximoIdx = (idx - 1 + abas.length) % abas.length;
          } else if (e.key === "Home") {
            proximoIdx = 0;
          } else if (e.key === "End") {
            proximoIdx = abas.length - 1;
          }
          if (proximoIdx !== null) {
            e.preventDefault();
            const proximaAba = abas[proximoIdx];
            estadoUI.abaAtivaId = proximaAba.id;
            sincronizarVisibilidade();
            const alvo = tablist.querySelector(`#tab-${proximaAba.id}`);
            if (alvo) alvo.focus();
          }
        },
      },
      criarIcone(aba.id, { tamanho: 16 }),
      aba.titulo
    );
    tablist.appendChild(btn);
  });

  sincronizarVisibilidade();
  clearAndAppend(container, tablist, panelWrap);
}

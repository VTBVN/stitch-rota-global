import { gerarAbasAprofundamento } from "../conteudo/abas.js";
import { clearAndAppend, el } from "./dom.js";

/**
 * Renderiza as 6 abas de aprofundamento (cada uma com as 5 perguntas na ordem exigida),
 * com suporte completo de teclado (Setas, Home, End) e atributos ARIA.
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

  function renderPainelAtivo() {
    const aba = abas.find((a) => a.id === estadoUI.abaAtivaId) || abas[0];
    const botoes = tablist.querySelectorAll('[role="tab"]');
    botoes.forEach((btn) => {
      const ativo = btn.dataset.abaId === aba.id;
      btn.setAttribute("aria-selected", ativo ? "true" : "false");
      btn.setAttribute("tabindex", ativo ? "0" : "-1");
    });

    panelWrap.querySelectorAll('[role="tabpanel"]').forEach((painel) => {
      painel.hidden = painel.id !== `painel-${aba.id}`;
    });
  }

  abas.forEach((aba) => {
    const listaPerguntas = el(
      "ol",
      { className: "perguntas-lista" },
      aba.perguntas.map((p, index) =>
        el(
          "li",
          { className: "pergunta-item" },
          el("h4", {}, `${index + 1}. ${p.pergunta}`),
          el("p", {}, p.resposta)
        )
      )
    );

    const painel = el(
      "div",
      {
        className: "tabpanel",
        role: "tabpanel",
        id: `painel-${aba.id}`,
        "aria-labelledby": `tab-${aba.id}`,
        tabindex: "0",
      },
      el("h3", {}, `${aba.titulo} — ${aba.subtitulo}`),
      listaPerguntas
    );

    panelWrap.appendChild(painel);
  });

  abas.forEach((aba, idx) => {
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
          renderPainelAtivo();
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
            renderPainelAtivo();
            const alvo = tablist.querySelector(`#tab-${proximaAba.id}`);
            if (alvo) alvo.focus();
          }
        },
      },
      aba.titulo
    );
    tablist.appendChild(btn);
  });

  renderPainelAtivo();
  clearAndAppend(container, tablist, panelWrap);
}

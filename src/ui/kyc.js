import { formatarMoeda } from "../calculo/dinheiro.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";

const ESTILOS_STATUS = {
  recebido: {
    classe: "badge badge-recebido",
    icone: "recebido",
    rotulo: "Recebido",
  },
  pendente: {
    classe: "badge badge-pendente",
    icone: "pendente",
    rotulo: "Pendente",
  },
  "precisa de revisão": {
    classe: "badge badge-revisao",
    icone: "revisao",
    rotulo: "Precisa de revisão",
  },
};

/**
 * Renderiza o checklist de documentos KYC fictícios (TESTE-001) totalmente separado do cálculo.
 * @param {HTMLElement} container
 * @param {object} kycData
 * @param {object} simulacao
 * @param {object} estadoUI
 */
export function renderKyc(container, kycData, simulacao, estadoUI) {
  const focoAnterior = container.contains(document.activeElement)
    ? document.activeElement.dataset.casoId
    : null;

  const anuncio =
    container.querySelector('[role="status"]') ||
    el("p", {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      className: "field-hint",
    });

  const conteudo =
    container.querySelector("[data-kyc-conteudo]") ||
    el("div", {
      dataset: { kycConteudo: "" },
    });

  if (!anuncio.isConnected) {
    container.replaceChildren(anuncio, conteudo);
  }

  const casos = kycData.casosTesteKyc || [];
  if (!casos.some((c) => c.id === estadoUI.casoKycId)) {
    estadoUI.casoKycId = casos[0]?.id || "todos_presentes";
  }

  const casoAtivo = casos.find((c) => c.id === estadoUI.casoKycId) || casos[0];

  const botoesCasos = el(
    "div",
    {
      className: "timeline-controles",
      role: "group",
      "aria-label": "Casos de teste do checklist KYC fictício",
    },
    casos.map((caso) =>
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          dataset: { casoId: caso.id },
          "aria-pressed": caso.id === casoAtivo.id ? "true" : "false",
          onClick: () => {
            estadoUI.casoKycId = caso.id;
            renderKyc(container, kycData, simulacao, estadoUI);
          },
        },
        criarIcone("documento", { tamanho: 16 }),
        caso.nome
      )
    )
  );

  const cardsDocumentos = el(
    "div",
    { className: "kyc-grid" },
    kycData.documentos.map((doc) => {
      const estadoDoc = casoAtivo.estados[doc.id] || {
        status: doc.status,
        orientacao: doc.proximaAcao,
      };
      const meta = ESTILOS_STATUS[estadoDoc.status] || ESTILOS_STATUS.pendente;

      return el(
        "article",
        { className: "kyc-doc-card" },
        el(
          "div",
          {
            style:
              "display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;",
          },
          el("h3", { style: "margin:0;" }, doc.nome),
          el(
            "span",
            { className: meta.classe },
            criarIcone(meta.icone, { tamanho: 14 }),
            meta.rotulo
          )
        ),
        el("p", { className: "field-hint" }, doc.descricao),
        el(
          "p",
          { style: "margin: 0.4rem 0;" },
          el("strong", {}, "Identificador sintético: "),
          doc.dadosFicticios.identificador
        ),
        el(
          "p",
          { style: "margin: 0;" },
          el("strong", {}, "Orientação: "),
          estadoDoc.orientacao
        )
      );
    })
  );

  const comparativoIdentico =
    simulacao && simulacao.valido
      ? el(
          "div",
          { className: "table-wrap" },
          el(
            "table",
            {},
            el(
              "caption",
              { className: "field-hint", style: "padding:0.5rem 0.75rem;text-align:left;" },
              "Comprovação: o resultado financeiro abaixo não muda em nenhum dos 3 casos KYC"
            ),
            el(
              "thead",
              {},
              el(
                "tr",
                {},
                el("th", { scope: "col" }, "Caso KYC"),
                el("th", { scope: "col", className: "text-right" }, "Cotas"),
                el("th", { scope: "col", className: "text-right nowrap" }, "IOF simulado"),
                el("th", { scope: "col", className: "text-right nowrap" }, "Taxa fixa"),
                el("th", { scope: "col", className: "text-right nowrap" }, "Sobra USD")
              )
            ),
            el(
              "tbody",
              {},
              casos.map((caso) =>
                el(
                  "tr",
                  {
                    style:
                      caso.id === casoAtivo.id
                        ? "background: var(--primary-soft); font-weight: 700;"
                        : "",
                  },
                  el("th", { scope: "row" }, caso.nome),
                  el(
                    "td",
                    { className: "num text-right" },
                    simulacao.cents?.cotasBig?.toString() ?? String(simulacao.cotas)
                  ),
                  el(
                    "td",
                    { className: "num text-right nowrap" },
                    formatarMoeda(simulacao.cents?.iofCents ?? simulacao.iofBrl, "BRL")
                  ),
                  el(
                    "td",
                    { className: "num text-right nowrap" },
                    formatarMoeda(simulacao.taxaEstruturaUsd, "USD")
                  ),
                  el(
                    "td",
                    { className: "num text-right nowrap" },
                    formatarMoeda(
                      simulacao.cents?.saldoRestanteUsdCents ?? simulacao.saldoRestanteUsd,
                      "USD"
                    )
                  )
                )
              )
            )
          )
        )
      : null;

  clearAndAppend(
    conteudo,
    el(
      "div",
      { className: "callout callout-warn" },
      el(
        "div",
        { className: "callout-head" },
        criarIcone("escudo"),
        el("strong", {}, "Ambiente 100% fictício (TESTE-001)")
      ),
      el("p", { style: "margin:0;" }, kycData.aviso)
    ),
    botoesCasos,
    cardsDocumentos,
    comparativoIdentico
  );

  anuncio.textContent =
    `${casoAtivo.nome}. ` +
    kycData.documentos
      .map((doc) => `${doc.nome}: ${casoAtivo.estados[doc.id]?.status || doc.status}`)
      .join(". ");

  if (focoAnterior) {
    [...botoesCasos.querySelectorAll("button")]
      .find((botao) => botao.dataset.casoId === focoAnterior)
      ?.focus();
  }
}

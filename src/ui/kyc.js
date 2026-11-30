import { formatarMoeda } from "../calculo/dinheiro.js";
import { clearAndAppend, el } from "./dom.js";

const ESTILOS_STATUS = {
  recebido: {
    classe: "badge badge-recebido",
    icone: "✅",
    rotulo: "Recebido",
  },
  pendente: {
    classe: "badge badge-pendente",
    icone: "⏳",
    rotulo: "Pendente",
  },
  "precisa de revisão": {
    classe: "badge badge-revisao",
    icone: "⚠️",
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
    ? document.activeElement.dataset.casoId : null;
  const anuncio = container.querySelector('[role="status"]') || el("p", {
    role: "status", "aria-live": "polite", "aria-atomic": "true",
  });
  // A região viva permanece conectada enquanto somente o conteúdo é atualizado.
  const conteudo = container.querySelector('[data-kyc-conteudo]') || el("div", {
    dataset: { kycConteudo: "" },
  });
  if (!anuncio.isConnected) container.replaceChildren(anuncio, conteudo);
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
          { style: "display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;" },
          el("h3", {}, doc.nome),
          el(
            "span",
            { className: meta.classe },
            el("span", { "aria-hidden": "true" }, meta.icone),
            meta.rotulo
          )
        ),
        el("p", { className: "field-hint" }, doc.descricao),
        el(
          "p",
          {},
          el("strong", {}, "Identificador sintético: "),
          doc.dadosFicticios.identificador
        ),
        el(
          "p",
          {},
          el("strong", {}, "Orientação: "),
          estadoDoc.orientacao
        )
      );
    })
  );

  const provaIsolamento = el(
    "div",
    { className: "callout callout-success" },
    el("strong", {}, "🔒 Separação garantida entre documentos e dinheiro: "),
    simulacao && simulacao.valido
      ? el(
          "span",
          { className: "num" },
          `Mesmo alternando para "${casoAtivo.nome}", o cálculo da simulação atual continua idêntico: ${
            simulacao.cotas
          } cotas, IOF de ${formatarMoeda(
            simulacao.iofBrl,
            "BRL"
          )}, taxa de ${formatarMoeda(
            simulacao.taxaEstruturaUsd,
            "USD"
          )} e sobra de ${formatarMoeda(
            simulacao.saldoRestanteUsd,
            "USD"
          )}.`
        )
      : el(
          "span",
          {},
          "Alternar entre os casos KYC nunca adiciona tarifas nem muda o câmbio."
        )
  );

  clearAndAppend(
    conteudo,
    el(
      "div",
      { className: "callout callout-warn" },
      el("strong", {}, "Ambiente 100% fictício (TESTE-001): "),
      kycData.aviso
    ),
    botoesCasos,
    cardsDocumentos,
    provaIsolamento
  );
  anuncio.textContent = `${casoAtivo.nome}. ` + kycData.documentos.map((doc) =>
    `${doc.nome}: ${casoAtivo.estados[doc.id]?.status || doc.status}`
  ).join(". ");
  if (focoAnterior) [...botoesCasos.querySelectorAll('button')]
    .find((botao) => botao.dataset.casoId === focoAnterior)?.focus();
}

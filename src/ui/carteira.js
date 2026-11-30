import { formatarMoeda } from "../calculo/dinheiro.js";
import {
  explicarDolarVsReais,
  prepararCarteiraReferencia,
} from "../conteudo/carteira.js";
import { clearAndAppend, el } from "./dom.js";

function formatarDiferenca(valor, moeda) {
  if (valor === 0) {
    return formatarMoeda(0, moeda);
  }
  const sinal = valor > 0 ? "+" : "";
  return `${sinal}${formatarMoeda(valor, moeda)}`;
}

/**
 * Renderiza a carteira simulada de 197 cotas com os 4 acontecimentos e explicação dólar × reais.
 * @param {HTMLElement} container
 * @param {object} parametros
 * @param {object} estadoUI
 */
export function renderCarteira(container, parametros, estadoUI) {
  const { simulacaoBase, eventos } = prepararCarteiraReferencia(parametros);
  const explicador = explicarDolarVsReais(eventos);

  if (!eventos.some((e) => e.id === estadoUI.eventoCarteiraId)) {
    estadoUI.eventoCarteiraId = eventos[0].id;
  }

  const detalheEventoBox = el("div", { "aria-live": "polite" });

  function renderEventoSelecionado() {
    const ev =
      eventos.find((item) => item.id === estadoUI.eventoCarteiraId) || eventos[0];

    const botoes = botoesTimeline.querySelectorAll("button");
    botoes.forEach((btn) => {
      btn.setAttribute(
        "aria-pressed",
        btn.dataset.eventoId === ev.id ? "true" : "false"
      );
    });

    const pctTexto =
      ev.variacaoDesdeCompraPercentual === 0
        ? "0%"
        : `${ev.variacaoDesdeCompraPercentual > 0 ? "+" : ""}${ev.variacaoDesdeCompraPercentual
            .toFixed(1)
            .replace(".", ",")}%`;

    clearAndAppend(
      detalheEventoBox,
      el(
        "div",
        { className: "resumo-grid" },
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Cotas na carteira"),
          el("strong", { className: "num" }, `${ev.quantidade} cotas`)
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Preço da cota"),
          el("strong", { className: "num" }, formatarMoeda(ev.precoCotaUsd, "USD"))
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Câmbio de referência"),
          el(
            "strong",
            { className: "num" },
            formatarMoeda(ev.cambioReferenciaBrl, "BRL")
          )
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Valor das cotas em reais*"),
          el("strong", { className: "num" }, formatarMoeda(ev.valorCotasBrl, "BRL"))
        )
      ),
      el(
        "div",
        { className: "callout callout-info" },
        el("h3", {}, ev.titulo),
        el("p", {}, el("strong", {}, "O que mudou? "), ev.oQueMudou),
        el("p", {}, el("strong", {}, "Por que aconteceu? "), ev.porQueAconteceu),
        el(
          "p",
          { className: "num" },
          el("strong", {}, "Conferir a conta: "),
          `${ev.quantidade} cotas × ${formatarMoeda(
            ev.precoCotaUsd,
            "USD"
          )} = ${formatarMoeda(
            ev.valorCotasUsd,
            "USD"
          )}. Multiplicando pelo câmbio de referência (${formatarMoeda(
            ev.cambioReferenciaBrl,
            "BRL"
          )}), equivale a ${formatarMoeda(ev.valorCotasBrl, "BRL")}.`
        ),
        el(
          "p",
          { className: "num" },
          el("strong", {}, "Mercado vs. custos de entrada: "),
          `Desde o registro inicial (${formatarMoeda(
            ev.valorInicialCotasBrl,
            "BRL"
          )}), a variação de mercado foi de ${formatarDiferenca(
            ev.variacaoDesdeCompraBrl,
            "BRL"
          )} (${pctTexto}). Já em relação ao aporte original enviado (${formatarMoeda(
            ev.aporteOriginalBrl,
            "BRL"
          )}), a diferença total é de ${formatarDiferenca(
            ev.diferencaVsAporteOriginalBrl,
            "BRL"
          )}, pois o aporte original também incluiu IOF, spread e taxa fixa.`
        ),
        el("p", { className: "field-hint" }, `*${ev.notaExplicativa}`)
      )
    );
  }

  const botoesTimeline = el(
    "div",
    {
      className: "timeline-controles",
      role: "group",
      "aria-label": "Linha do tempo dos 4 acontecimentos simulados",
    },
    eventos.map((ev, index) =>
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          dataset: { eventoId: ev.id },
          "aria-pressed": ev.id === estadoUI.eventoCarteiraId ? "true" : "false",
          onClick: () => {
            estadoUI.eventoCarteiraId = ev.id;
            renderEventoSelecionado();
          },
        },
        `${index + 1}. ${ev.titulo}`
      )
    )
  );

  const tabelaResumo = el(
    "div",
    { className: "table-wrap" },
    el(
      "table",
      {},
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          el("th", { scope: "col" }, "Acontecimento"),
          el("th", { scope: "col" }, "Quantidade"),
          el("th", { scope: "col" }, "Preço da cota"),
          el("th", { scope: "col" }, "Câmbio de ref."),
          el("th", { scope: "col" }, "Valor em dólares"),
          el("th", { scope: "col" }, "Equivalente em reais*")
        )
      ),
      el(
        "tbody",
        {},
        eventos.map((ev) =>
          el(
            "tr",
            {},
            el("th", { scope: "row" }, ev.titulo),
            el("td", { className: "num" }, String(ev.quantidade)),
            el("td", { className: "num" }, formatarMoeda(ev.precoCotaUsd, "USD")),
            el("td", { className: "num" }, formatarMoeda(ev.cambioReferenciaBrl, "BRL")),
            el("td", { className: "num" }, formatarMoeda(ev.valorCotasUsd, "USD")),
            el("td", { className: "num" }, el("strong", {}, formatarMoeda(ev.valorCotasBrl, "BRL")))
          )
        )
      )
    )
  );

  const explicacaoDolarReais = el(
    "div",
    { className: "callout callout-warn" },
    el("h3", {}, explicador.titulo),
    el("p", {}, explicador.resumo),
    el(
      "ul",
      { style: "margin: 0.4rem 0 0; padding-left: 1.25rem;" },
      explicador.pontos.map((p) => el("li", {}, p))
    )
  );

  renderEventoSelecionado();

  clearAndAppend(
    container,
    el(
      "p",
      { className: "field-hint" },
      `Carteira demonstrativa baseada no aporte de ${formatarMoeda(
        simulacaoBase.aporteBrl,
        "BRL"
      )} no ${simulacaoBase.cenario.nome} (${simulacaoBase.cotas} cotas adquiridas).`
    ),
    botoesTimeline,
    detalheEventoBox,
    tabelaResumo,
    explicacaoDolarReais
  );
}

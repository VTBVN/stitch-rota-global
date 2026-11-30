import { formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { compararCenarios } from "../calculo/simulador.js";
import { clearAndAppend, el } from "./dom.js";

function renderCardCenario(resultado, parametros, destaque) {
  return el(
    "article",
    { className: `cenario-card${destaque ? " destaque" : ""}` },
    el(
      "h3",
      {},
      resultado.cenario.nome,
      destaque ? " (selecionado)" : ""
    ),
    el("p", { className: "field-hint" }, resultado.cenario.descricao),
    el(
      "div",
      { className: "table-wrap" },
      el(
        "table",
        {},
        el(
          "tbody",
          {},
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Cotação de referência"),
            el(
              "td",
              { className: "num" },
              formatarMoeda(resultado.cotacaoReferenciaBrl, "BRL")
            )
          ),
          el(
            "tr",
            {},
            el(
              "th",
              { scope: "row" },
              `Câmbio efetivo (+${formatarPercentual(parametros.regras.spreadPercentual)})`
            ),
            el(
              "td",
              { className: "num" },
              formatarMoeda(resultado.cotacaoEfetivaBrl, "BRL")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Disponível após IOF"),
            el(
              "td",
              { className: "num" },
              formatarMoeda(resultado.disponivelCambioBrl, "BRL")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Valor convertido"),
            el(
              "td",
              { className: "num" },
              formatarMoeda(resultado.valorConvertidoUsd, "USD")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Taxa da estrutura"),
            el(
              "td",
              { className: "num" },
              resultado.concluida
                ? formatarMoeda(resultado.taxaEstruturaUsd, "USD")
                : "Não cobrada (abaixo do mínimo)"
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Cotas inteiras recebidas"),
            el(
              "td",
              { className: "num" },
              el("strong", {}, `${resultado.cotas} cotas`)
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Sobra em dólar"),
            el(
              "td",
              { className: "num" },
              formatarMoeda(resultado.saldoRestanteUsd, "USD")
            )
          )
        )
      )
    )
  );
}

/**
 * Renderiza a comparação lado a lado entre Cenário A e Cenário B.
 * @param {HTMLElement} container
 * @param {number|string} aporteEntrada
 * @param {string} cenarioAtivoId
 * @param {object} parametros
 */
export function renderComparacao(container, aporteEntrada, cenarioAtivoId, parametros) {
  const comp = compararCenarios(aporteEntrada, "A", "B", parametros);

  if (!comp.valido) {
    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-warn" },
        "Informe um aporte válido em reais para comparar o Cenário A e o Cenário B lado a lado."
      )
    );
    return;
  }

  const diffCotasTexto =
    comp.diferencaCotas === 0
      ? "a mesma quantidade de cotas"
      : comp.diferencaCotas < 0
      ? `${String(comp.diferencaCotas).slice(1)} cotas a menos no Cenário B`
      : `${comp.diferencaCotas} cotas a mais no Cenário B`;

  const resumoDiff = el(
    "div",
    { className: "callout callout-info" },
    el(
      "strong",
      {},
      `Com o mesmo aporte de ${formatarMoeda(
        comp.aporteBrl,
        "BRL"
      )}, o Cenário B entrega ${diffCotasTexto} (${comp.cenarioA.cotas} vs. ${
        comp.cenarioB.cotas
      } cotas; diferença de ${formatarMoeda(comp.diferencaDolares, "USD")} convertidos).`
    ),
    el(
      "ul",
      { style: "margin: 0.5rem 0 0; padding-left: 1.25rem;" },
      comp.oQueMudou.map((linha) => el("li", {}, linha))
    )
  );

  const grid = el(
    "div",
    { className: "comparacao-grid" },
    renderCardCenario(comp.cenarioA, parametros, cenarioAtivoId === "A"),
    renderCardCenario(comp.cenarioB, parametros, cenarioAtivoId === "B")
  );

  clearAndAppend(container, resumoDiff, grid);
}

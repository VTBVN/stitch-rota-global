import { formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { compararCenarios } from "../calculo/simulador.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";

function renderCardCenario(resultado, parametros, destaque) {
  const cotasTexto = resultado.cents?.cotasBig
    ? `${resultado.cents.cotasBig.toString()} cotas`
    : `${resultado.cotas} cotas`;

  return el(
    "article",
    { className: `cenario-card${destaque ? " destaque" : ""}` },
    el(
      "div",
      { style: "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;" },
      el("h3", { style: "margin:0;" }, resultado.cenario.nome),
      destaque ? el("span", { className: "badge badge-recebido" }, "Selecionado") : null
    ),
    el("p", { className: "field-hint", style: "margin-top:4px;" }, resultado.cenario.descricao),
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
            { style: "background: var(--primary-soft);" },
            el("th", { scope: "row" }, el("strong", {}, "Cotas recebidas")),
            el(
              "td",
              { className: "num text-right nowrap" },
              el("strong", { style: "font-size: 1.15rem;" }, cotasTexto)
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Sobra na carteira"),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(resultado.cents?.saldoRestanteUsdCents ?? resultado.saldoRestanteUsd, "USD")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Valor convertido"),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(resultado.cents?.valorConvertidoUsdCents ?? resultado.valorConvertidoUsd, "USD")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Cotação de referência"),
            el(
              "td",
              { className: "num text-right nowrap" },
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
              { className: "num text-right nowrap" },
              formatarMoeda(resultado.cotacaoEfetivaBrl, "BRL")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Disponível após IOF"),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(resultado.cents?.disponivelCambioCents ?? resultado.disponivelCambioBrl, "BRL")
            )
          ),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Taxa da estrutura"),
            el(
              "td",
              { className: "num text-right nowrap" },
              resultado.concluida
                ? formatarMoeda(resultado.taxaEstruturaUsd, "USD")
                : "Não cobrada"
            )
          )
        )
      )
    )
  );
}

/**
 * Renderiza comparação lado a lado entre Cenário A e Cenário B com barras e blocos claros.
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
        el(
          "div",
          { className: "callout-head" },
          criarIcone("alerta"),
          el("strong", {}, "Informe um aporte válido na Etapa 1")
        ),
        el(
          "p",
          { style: "margin: 0;" },
          "Digite um valor em reais maior que zero na Etapa 1 para comparar o Cenário A e o Cenário B lado a lado."
        )
      )
    );
    return;
  }

  const cotasA = comp.cenarioA.cents?.cotasBig ?? BigInt(comp.cenarioA.cotas);
  const cotasB = comp.cenarioB.cents?.cotasBig ?? BigInt(comp.cenarioB.cotas);
  const diffCotas = cotasB - cotasA;
  const absDiffCotas = diffCotas < 0n ? -diffCotas : diffCotas;

  const usdA = comp.cenarioA.cents?.valorConvertidoUsdCents ?? 0n;
  const usdB = comp.cenarioB.cents?.valorConvertidoUsdCents ?? 0n;
  const diffUsd = usdB - usdA;
  const absDiffUsd = diffUsd < 0n ? -diffUsd : diffUsd;

  const fraseCotas =
    diffCotas === 0n
      ? `a mesma quantidade de cotas (${cotasA.toString()})`
      : diffCotas < 0n
      ? `${absDiffCotas.toString()} cotas a menos (${cotasB.toString()} em vez de ${cotasA.toString()})`
      : `${absDiffCotas.toString()} cotas a mais (${cotasB.toString()} em vez de ${cotasA.toString()})`;

  const fraseDolares =
    diffUsd === 0n
      ? "o mesmo valor convertido em dólar"
      : diffUsd < 0n
      ? `${formatarMoeda(absDiffUsd, "USD")} a menos convertidos`
      : `${formatarMoeda(absDiffUsd, "USD")} a mais convertidos`;

  const resumoDiff = el(
    "div",
    { className: "callout callout-info" },
    el(
      "div",
      { className: "callout-head" },
      criarIcone("troca"),
      el(
        "strong",
        {},
        `Com o mesmo aporte de ${formatarMoeda(
          comp.cenarioA.cents?.aporteCents ?? comp.aporteBrl,
          "BRL"
        )}, o Cenário B entrega ${fraseCotas} — ${fraseDolares}.`
      )
    )
  );

  // Barra visual comparativa
  const maxCotas = cotasA > cotasB ? cotasA : cotasB;
  const pctA = maxCotas > 0n ? Number((cotasA * 1000n) / maxCotas) / 10 : 0;
  const pctB = maxCotas > 0n ? Number((cotasB * 1000n) / maxCotas) / 10 : 0;

  const barraVisual = el(
    "div",
    { className: "diff-visual" },
    el("strong", {}, "Diferença visual em cotas recebidas"),
    el(
      "div",
      { className: "diff-barra-linha" },
      el(
        "div",
        { style: "display:flex;justify-content:space-between;gap:8px;font-size:0.9rem;" },
        el("span", {}, comp.cenarioA.cenario.nome),
        el("strong", { className: "num nowrap" }, `${cotasA.toString()} cotas`)
      ),
      el(
        "div",
        { className: "diff-barra-track" },
        el("div", { className: "diff-barra-fill", style: `width:${pctA}%` })
      )
    ),
    el(
      "div",
      { className: "diff-barra-linha" },
      el(
        "div",
        { style: "display:flex;justify-content:space-between;gap:8px;font-size:0.9rem;" },
        el("span", {}, comp.cenarioB.cenario.nome),
        el("strong", { className: "num nowrap" }, `${cotasB.toString()} cotas`)
      ),
      el(
        "div",
        { className: "diff-barra-track" },
        el("div", { className: "diff-barra-fill sec", style: `width:${pctB}%` })
      )
    )
  );

  // Dois blocos distintos: o que mudou vs. o que ficou igual
  const blocosExplicativos = el(
    "div",
    { className: "comparacao-grid", style: "margin-bottom: var(--space-4);" },
    el(
      "div",
      { className: "callout callout-warn", style: "margin: 0;" },
      el(
        "div",
        { className: "callout-head" },
        criarIcone("cotacao"),
        el("strong", {}, "O que mudou entre A e B")
      ),
      el(
        "ul",
        { style: "margin: 0.4rem 0 0; padding-left: 1.25rem;" },
        el(
          "li",
          {},
          `Cotação de referência passou de ${formatarMoeda(
            comp.cenarioA.cotacaoReferenciaBrl,
            "BRL"
          )} para ${formatarMoeda(comp.cenarioB.cotacaoReferenciaBrl, "BRL")}.`
        ),
        el(
          "li",
          {},
          `Câmbio efetivo passou de ${formatarMoeda(
            comp.cenarioA.cotacaoEfetivaBrl,
            "BRL"
          )} para ${formatarMoeda(comp.cenarioB.cotacaoEfetivaBrl, "BRL")}.`
        )
      )
    ),
    el(
      "div",
      { className: "callout callout-success", style: "margin: 0;" },
      el(
        "div",
        { className: "callout-head" },
        criarIcone("sucesso"),
        el("strong", {}, "O que ficou exatamente igual")
      ),
      el(
        "ul",
        { style: "margin: 0.4rem 0 0; padding-left: 1.25rem;" },
        el(
          "li",
          {},
          `${parametros.regras.iofRotulo}: ${formatarPercentual(
            parametros.regras.iofSimuladoPercentual
          )} (${formatarMoeda(comp.cenarioA.cents?.iofCents ?? comp.cenarioA.iofBrl, "BRL")}).`
        ),
        el(
          "li",
          {},
          `Spread cambial (${formatarPercentual(
            parametros.regras.spreadPercentual
          )}), taxa da estrutura (${formatarMoeda(
            parametros.regras.taxaEstruturaUsd,
            "USD"
          )}) e preço da cota (${formatarMoeda(
            parametros.regras.precoInicialCotaUsd,
            "USD"
          )}).`
        )
      )
    )
  );

  const gridCenarios = el(
    "div",
    { className: "comparacao-grid" },
    renderCardCenario(comp.cenarioA, parametros, cenarioAtivoId === "A"),
    renderCardCenario(comp.cenarioB, parametros, cenarioAtivoId === "B")
  );

  clearAndAppend(container, resumoDiff, barraVisual, blocosExplicativos, gridCenarios);
}

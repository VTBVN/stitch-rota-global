import { formatarMoeda } from "../calculo/dinheiro.js";
import { calcularProjecaoHipotetica } from "../calculo/projecao.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function formatarDiferenca(valor, moeda) {
  if (valor === 0) return formatarMoeda(0, moeda);
  const prefixo = valor > 0 ? "Ganho hipotético de " : "Queda hipotética de ";
  return `${prefixo}${formatarMoeda(Math.abs(valor), moeda)}`;
}

function criarGraficoFaixasSvg(projecao) {
  const largura = 720;
  const altura = 270;
  const margemEsq = 32;
  const margemDir = 24;
  const baseY = 212;
  const topoY = 54;
  const alturaUtil = baseY - topoY;

  const enviadoBrl = projecao.aporteBrl;
  const maxValor =
    Math.max(enviadoBrl, ...projecao.faixas.map((f) => f.equivalenteTotalBrl)) * 1.12;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
  svg.setAttribute("class", "svg-chart");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    `Faixas hipotéticas para ${projecao.horizonte.rotulo}: ${projecao.faixas
      .map((f) => `${f.rotulo}: ${formatarMoeda(f.equivalenteTotalBrl, "BRL")}`)
      .join("; ")}.`
  );

  const title = document.createElementNS(SVG_NS, "title");
  title.textContent = "Faixas hipotéticas de equivalente em reais";
  svg.appendChild(title);

  // Legenda no topo esquerdo sem colidir com barras
  const legLine = document.createElementNS(SVG_NS, "line");
  legLine.setAttribute("x1", String(margemEsq));
  legLine.setAttribute("x2", String(margemEsq + 26));
  legLine.setAttribute("y1", "18");
  legLine.setAttribute("y2", "18");
  legLine.setAttribute("stroke", "var(--chart-baseline)");
  legLine.setAttribute("stroke-width", "2");
  legLine.setAttribute("stroke-dasharray", "6 4");
  svg.appendChild(legLine);

  const legTxt = document.createElementNS(SVG_NS, "text");
  legTxt.setAttribute("x", String(margemEsq + 34));
  legTxt.setAttribute("y", "22");
  legTxt.setAttribute("fill", "var(--ink-muted)");
  legTxt.setAttribute("font-size", "12");
  legTxt.setAttribute("font-weight", "700");
  legTxt.textContent = `Linha tracejada = aporte enviado (${formatarMoeda(
    projecao.cents.aporteCents,
    "BRL"
  )})`;
  svg.appendChild(legTxt);

  // Linha de referência do aporte enviado
  const yRef = baseY - (enviadoBrl / maxValor) * alturaUtil;
  const linhaRef = document.createElementNS(SVG_NS, "line");
  linhaRef.setAttribute("x1", String(margemEsq));
  linhaRef.setAttribute("x2", String(largura - margemDir));
  linhaRef.setAttribute("y1", yRef.toFixed(1));
  linhaRef.setAttribute("y2", yRef.toFixed(1));
  linhaRef.setAttribute("stroke", "var(--chart-baseline)");
  linhaRef.setAttribute("stroke-width", "1.5");
  linhaRef.setAttribute("stroke-dasharray", "6 4");
  svg.appendChild(linhaRef);

  const eixoX = document.createElementNS(SVG_NS, "line");
  eixoX.setAttribute("x1", String(margemEsq));
  eixoX.setAttribute("x2", String(largura - margemDir));
  eixoX.setAttribute("y1", String(baseY));
  eixoX.setAttribute("y2", String(baseY));
  eixoX.setAttribute("stroke", "var(--border)");
  eixoX.setAttribute("stroke-width", "1.5");
  svg.appendChild(eixoX);

  const larguraArea = largura - margemEsq - margemDir;
  const passo = larguraArea / projecao.faixas.length;
  const larguraBarra = Math.min(96, passo * 0.52);

  projecao.faixas.forEach((f, idx) => {
    const cx = margemEsq + passo * idx + passo / 2;
    const h = Math.max(4, (f.equivalenteTotalBrl / maxValor) * alturaUtil);
    const x = cx - larguraBarra / 2;
    const y = baseY - h;

    const cor =
      f.tipo === "negativo"
        ? "var(--mov-cobranca-border)"
        : f.tipo === "cauteloso"
        ? "var(--chart-bar-warn)"
        : f.tipo === "neutro"
        ? "var(--chart-bar)"
        : "var(--chart-bar-alt)";

    const rect = document.createElementNS(SVG_NS, "rect");
    rect.setAttribute("x", x.toFixed(1));
    rect.setAttribute("y", y.toFixed(1));
    rect.setAttribute("width", larguraBarra.toFixed(1));
    rect.setAttribute("height", h.toFixed(1));
    rect.setAttribute("rx", "6");
    rect.setAttribute("fill", cor);
    svg.appendChild(rect);

    const valTxt = document.createElementNS(SVG_NS, "text");
    valTxt.setAttribute("x", cx.toFixed(1));
    valTxt.setAttribute("y", (y - 8).toFixed(1));
    valTxt.setAttribute("text-anchor", "middle");
    valTxt.setAttribute("fill", "var(--ink)");
    valTxt.setAttribute("font-size", "12.5");
    valTxt.setAttribute("font-weight", "800");
    valTxt.textContent = formatarMoeda(f.cents.equivalenteTotalBrlCents, "BRL");
    svg.appendChild(valTxt);

    const titTxt = document.createElementNS(SVG_NS, "text");
    titTxt.setAttribute("x", cx.toFixed(1));
    titTxt.setAttribute("y", String(baseY + 20));
    titTxt.setAttribute("text-anchor", "middle");
    titTxt.setAttribute("fill", "var(--ink)");
    titTxt.setAttribute("font-size", "11.5");
    titTxt.setAttribute("font-weight", "700");
    titTxt.textContent = f.rotulo.replace(" hipotética", "");
    svg.appendChild(titTxt);
  });

  return svg;
}

/**
 * Renderiza a seção Encerramento — E se mudar? com faixas hipotéticas e alavancas.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {object} projecaoConfig
 * @param {object} estadoUI
 * @param {{ onTrocarAporte: (valor: number) => void }} callbacks
 */
export function renderProjecao(
  container,
  simulacao,
  parametros,
  projecaoConfig,
  estadoUI,
  callbacks
) {
  const rotuloFixo = el(
    "div",
    { className: "callout callout-warn" },
    el(
      "div",
      { className: "callout-head" },
      criarIcone("alerta"),
      el("strong", {}, projecaoConfig.rotuloObrigatorio)
    )
  );

  // Alavanca 1: Aporte de simulação (dinâmico do JSON)
  const alavancaAporte = el(
    "div",
    { className: "field" },
    el("span", { className: "field-label" }, "1. Aporte em reais (alavanca de entrada)"),
    el(
      "div",
      { className: "timeline-controles", role: "group", "aria-label": "Testar aporte diferente na projeção" },
      parametros.aportesDemonstracaoBrl.map((valor) =>
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            "aria-pressed":
              simulacao?.valido && simulacao.aporteBrl === valor ? "true" : "false",
            onClick: () => callbacks.onTrocarAporte(valor),
          },
          formatarMoeda(valor, "BRL")
        )
      )
    )
  );

  // Alavanca 2: Horizonte de tempo
  const alavancaHorizonte = el(
    "div",
    { className: "field" },
    el("span", { className: "field-label" }, "2. Horizonte de tempo"),
    el(
      "div",
      { className: "timeline-controles", role: "group", "aria-label": "Escolher horizonte de tempo" },
      projecaoConfig.horizontes.map((h) =>
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            "aria-pressed": estadoUI.projecaoHorizonteId === h.id ? "true" : "false",
            onClick: () => {
              estadoUI.projecaoHorizonteId = h.id;
              renderProjecao(container, simulacao, parametros, projecaoConfig, estadoUI, callbacks);
            },
          },
          h.rotulo
        )
      )
    )
  );

  // Alavanca 3: Cenário hipotético de câmbio
  const alavancaCambio = el(
    "div",
    { className: "field" },
    el("span", { className: "field-label" }, "3. Cenário de câmbio ao final do prazo"),
    el(
      "div",
      { className: "timeline-controles", role: "group", "aria-label": "Escolher cenário hipotético de câmbio" },
      projecaoConfig.cenariosCambio.map((c) =>
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            "aria-pressed": estadoUI.projecaoCambioId === c.id ? "true" : "false",
            onClick: () => {
              estadoUI.projecaoCambioId = c.id;
              renderProjecao(container, simulacao, parametros, projecaoConfig, estadoUI, callbacks);
            },
          },
          c.rotulo
        )
      )
    )
  );

  const projecao = calcularProjecaoHipotetica(
    simulacao,
    {
      horizonteId: estadoUI.projecaoHorizonteId,
      cambioId: estadoUI.projecaoCambioId,
    },
    projecaoConfig
  );

  if (!projecao.valido) {
    clearAndAppend(
      container,
      rotuloFixo,
      el(
        "div",
        { className: "callout callout-info" },
        el("p", { style: "margin:0;" }, projecao.motivo)
      )
    );
    return;
  }

  const resumoFaixa = el(
    "div",
    { className: "resumo-grid" },
    el(
      "div",
      { className: "metric-box" },
      el("span", { className: "metric-label" }, "Aporte original simulado"),
      el("strong", { className: "num" }, formatarMoeda(projecao.cents.aporteCents, "BRL"))
    ),
    el(
      "div",
      { className: "metric-box" },
      el("span", { className: "metric-label" }, "Câmbio hipotético no prazo"),
      el(
        "strong",
        { className: "num" },
        formatarMoeda(projecao.cents.cambioHipoteticoCents, "BRL")
      )
    ),
    el(
      "div",
      { className: "metric-box destaque" },
      el("span", { className: "metric-label" }, `Faixa em ${projecao.horizonte.rotulo}`),
      el(
        "strong",
        { className: "num" },
        `${formatarMoeda(projecao.cents.menorCents, "BRL")} até ${formatarMoeda(
          projecao.cents.maiorCents,
          "BRL"
        )}`
      )
    )
  );

  const graficoBox = el(
    "div",
    { className: "chart-card" },
    el("h3", {}, `Faixas possíveis (incluindo queda) em ${projecao.horizonte.rotulo}`),
    el("p", { className: "field-hint", style: "margin:0 0 8px;" }, projecao.cenarioCambio.descricao),
    criarGraficoFaixasSvg(projecao)
  );

  const tabelaFaixas = el(
    "div",
    { className: "table-wrap" },
    el(
      "table",
      {},
      el(
        "caption",
        { className: "field-hint", style: "padding:0.5rem 0.75rem;text-align:left;" },
        `Tabela hipotética (${projecao.cotasBig.toString()} cotas · v${projecao.versaoTabela} · não altera o recibo)`
      ),
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          el("th", { scope: "col" }, "Cenário hipotético"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Cota em USD"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Total em USD"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Equivalente BRL"),
          el("th", { scope: "col" }, "Comparação com o enviado")
        )
      ),
      el(
        "tbody",
        {},
        projecao.faixas.map((f) =>
          el(
            "tr",
            {},
            el(
              "th",
              { scope: "row" },
              el("div", {}, f.rotulo),
              el("small", { className: "field-hint" }, f.descricao)
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(f.cents.precoCotaProjetadoUsdCents, "USD")
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(f.cents.patrimonioTotalUsdCents, "USD")
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              el("strong", {}, formatarMoeda(f.cents.equivalenteTotalBrlCents, "BRL"))
            ),
            el(
              "td",
              { className: "num" },
              formatarDiferenca(f.diferencaVsAporteBrl, "BRL")
            )
          )
        )
      )
    )
  );

  const cardsAlavancas = el(
    "div",
    { className: "carteira-3blocos" },
    projecaoConfig.explicacaoAlavancas.map((item) =>
      el(
        "article",
        { className: "bloco-detalhe" },
        el("h3", {}, item.titulo),
        el("p", { style: "margin:0;" }, item.texto)
      )
    )
  );

  clearAndAppend(
    container,
    rotuloFixo,
    el("div", { className: "hero-simulador" }, alavancaAporte, alavancaHorizonte, alavancaCambio),
    resumoFaixa,
    graficoBox,
    tabelaFaixas,
    cardsAlavancas
  );
}

import { formatarMoeda } from "../calculo/dinheiro.js";
import {
  explicarDolarVsReais,
  prepararCarteiraReferencia,
} from "../conteudo/carteira.js";
import { clearAndAppend, el } from "./dom.js";
import { criarIcone } from "./icones.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function formatarDiferenca(valor, moeda) {
  if (valor === 0) {
    return formatarMoeda(0, moeda);
  }
  const sinal = valor > 0 ? "+" : "−";
  return `${sinal}${formatarMoeda(Math.abs(valor), moeda)}`;
}

function criarGraficoCarteiraSvg(eventos) {
  const largura = 720;
  const altura = 265;
  const margemEsq = 32;
  const margemDir = 24;
  const baseY = 210;
  const topoY = 52;
  const alturaUtil = baseY - topoY;

  const inicialBrl = eventos[0]?.valorCotasBrl || 1;
  const maxValor = Math.max(...eventos.map((e) => e.valorCotasBrl)) * 1.12;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
  svg.setAttribute("class", "svg-chart");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    `Gráfico de barras comparando o valor em reais dos 4 acontecimentos: ${eventos
      .map((e) => `${e.titulo} ${formatarMoeda(e.valorCotasBrl, "BRL")}`)
      .join(", ")}.`
  );

  const title = document.createElementNS(SVG_NS, "title");
  title.textContent = "Comparação em reais dos 4 acontecimentos da carteira simulada";
  svg.appendChild(title);

  // Legenda da linha de referência no topo esquerdo (sem sobrepor barras)
  const legendaLinha = document.createElementNS(SVG_NS, "line");
  legendaLinha.setAttribute("x1", String(margemEsq));
  legendaLinha.setAttribute("x2", String(margemEsq + 26));
  legendaLinha.setAttribute("y1", "18");
  legendaLinha.setAttribute("y2", "18");
  legendaLinha.setAttribute("stroke", "var(--chart-baseline)");
  legendaLinha.setAttribute("stroke-width", "2");
  legendaLinha.setAttribute("stroke-dasharray", "6 4");
  svg.appendChild(legendaLinha);

  const labelRef = document.createElementNS(SVG_NS, "text");
  labelRef.setAttribute("x", String(margemEsq + 34));
  labelRef.setAttribute("y", "22");
  labelRef.setAttribute("text-anchor", "start");
  labelRef.setAttribute("fill", "var(--ink-muted)");
  labelRef.setAttribute("font-size", "12");
  labelRef.setAttribute("font-weight", "700");
  labelRef.textContent = `Linha tracejada = referência inicial (${formatarMoeda(
    inicialBrl,
    "BRL"
  )})`;
  svg.appendChild(labelRef);

  // Linha de referência inicial
  const yRef = baseY - (inicialBrl / maxValor) * alturaUtil;
  const linhaRef = document.createElementNS(SVG_NS, "line");
  linhaRef.setAttribute("x1", String(margemEsq));
  linhaRef.setAttribute("x2", String(largura - margemDir));
  linhaRef.setAttribute("y1", yRef.toFixed(1));
  linhaRef.setAttribute("y2", yRef.toFixed(1));
  linhaRef.setAttribute("stroke", "var(--chart-baseline)");
  linhaRef.setAttribute("stroke-width", "1.5");
  linhaRef.setAttribute("stroke-dasharray", "6 4");
  svg.appendChild(linhaRef);

  // Linha de base
  const eixoX = document.createElementNS(SVG_NS, "line");
  eixoX.setAttribute("x1", String(margemEsq));
  eixoX.setAttribute("x2", String(largura - margemDir));
  eixoX.setAttribute("y1", String(baseY));
  eixoX.setAttribute("y2", String(baseY));
  eixoX.setAttribute("stroke", "var(--border)");
  eixoX.setAttribute("stroke-width", "1.5");
  svg.appendChild(eixoX);

  const larguraArea = largura - margemEsq - margemDir;
  const passo = larguraArea / eventos.length;
  const larguraBarra = Math.min(96, passo * 0.52);

  eventos.forEach((ev, idx) => {
    const cx = margemEsq + passo * idx + passo / 2;
    const h = (ev.valorCotasBrl / maxValor) * alturaUtil;
    const x = cx - larguraBarra / 2;
    const y = baseY - h;

    const cor =
      ev.variacaoDesdeCompraBrl > 0
        ? "var(--chart-bar-alt)"
        : ev.variacaoDesdeCompraBrl < 0
        ? "var(--chart-bar-warn)"
        : "var(--chart-bar)";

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
    valTxt.setAttribute("font-size", "13");
    valTxt.setAttribute("font-weight", "800");
    valTxt.textContent = formatarMoeda(ev.valorCotasBrl, "BRL");
    svg.appendChild(valTxt);

    const titTxt = document.createElementNS(SVG_NS, "text");
    titTxt.setAttribute("x", cx.toFixed(1));
    titTxt.setAttribute("y", String(baseY + 20));
    titTxt.setAttribute("text-anchor", "middle");
    titTxt.setAttribute("fill", "var(--ink)");
    titTxt.setAttribute("font-size", "12");
    titTxt.setAttribute("font-weight", "700");
    titTxt.textContent = `${idx + 1}. ${ev.titulo}`;
    svg.appendChild(titTxt);
  });

  return svg;
}

/**
 * Renderiza a carteira simulada de 197 cotas com gráfico SVG, 3 blocos curtos e duelo de setas.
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

    botoesTimeline.querySelectorAll("button").forEach((btn) => {
      btn.setAttribute(
        "aria-pressed",
        btn.dataset.eventoId === ev.id ? "true" : "false"
      );
    });

    const pctTexto =
      ev.variacaoDesdeCompraPercentual === 0
        ? "0%"
        : `${ev.variacaoDesdeCompraPercentual > 0 ? "+" : "−"}${Math.abs(
            ev.variacaoDesdeCompraPercentual
          )
            .toFixed(1)
            .replace(".", ",")}%`;

    const oQueFazDinheiro =
      ev.variacaoDesdeCompraBrl === 0
        ? "É o ponto de partida logo após pagar os custos de entrada."
        : ev.variacaoDesdeCompraBrl > 0
        ? `Suas cotas passaram a equivaler a ${formatarMoeda(
            ev.variacaoDesdeCompraBrl,
            "BRL"
          )} a mais do que no registro inicial.`
        : `Mesmo mantendo ${ev.quantidade} cotas, o equivalente em reais ficou ${formatarMoeda(
            Math.abs(ev.variacaoDesdeCompraBrl),
            "BRL"
          )} abaixo do registro inicial.`;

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
          el("strong", { className: "num" }, formatarMoeda(ev.cambioReferenciaBrl, "BRL"))
        ),
        el(
          "div",
          { className: "metric-box destaque" },
          el("span", { className: "metric-label" }, "Valor das cotas em reais*"),
          el("strong", { className: "num" }, formatarMoeda(ev.valorCotasBrl, "BRL"))
        )
      ),
      el(
        "div",
        { className: "carteira-3blocos" },
        el(
          "article",
          { className: "bloco-detalhe" },
          el("h3", {}, "1. O que mudou"),
          el("p", { style: "margin:0;" }, ev.oQueMudou)
        ),
        el(
          "article",
          { className: "bloco-detalhe" },
          el("h3", {}, "2. O que isso faz com seu dinheiro"),
          el("p", { style: "margin:0;" }, `${oQueFazDinheiro} ${ev.porQueAconteceu}`)
        ),
        el(
          "article",
          { className: "bloco-detalhe" },
          el("h3", {}, "3. Conta"),
          el(
            "p",
            { className: "num", style: "margin:0;" },
            `${ev.quantidade} × ${formatarMoeda(
              ev.precoCotaUsd,
              "USD"
            )} = ${formatarMoeda(
              ev.valorCotasUsd,
              "USD"
            )}. Em reais: ${formatarMoeda(ev.valorCotasUsd, "USD")} × ${formatarMoeda(
              ev.cambioReferenciaBrl,
              "BRL"
            )} = ${formatarMoeda(ev.valorCotasBrl, "BRL")}.`
          )
        )
      ),
      el(
        "div",
        { className: "comparacao-grid" },
        el(
          "div",
          { className: "callout callout-info", style: "margin:0;" },
          el("strong", {}, "Variação de mercado (desde a compra)"),
          el(
            "p",
            { className: "num", style: "margin:0.35rem 0 0;" },
            `${formatarDiferenca(
              ev.variacaoDesdeCompraBrl,
              "BRL"
            )} (${pctTexto}) em relação ao registro inicial de ${formatarMoeda(
              ev.valorInicialCotasBrl,
              "BRL"
            )}.`
          )
        ),
        el(
          "div",
          { className: "callout", style: "margin:0;" },
          el("strong", {}, "Comparação com o aporte original (inclui custos de entrada)"),
          el(
            "p",
            { className: "num", style: "margin:0.35rem 0 0;" },
            `${formatarDiferenca(
              ev.diferencaVsAporteOriginalBrl,
              "BRL"
            )} frente aos ${formatarMoeda(
              ev.aporteOriginalBrl,
              "BRL"
            )} enviados antes de IOF, spread e taxa.`
          )
        )
      ),
      el("p", { className: "field-hint" }, `*${ev.notaExplicativa}`)
    );
  }

  const botoesTimeline = el(
    "div",
    {
      className: "timeline-controles",
      role: "group",
      "aria-label": "Seletor dos 4 acontecimentos simulados",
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

  const graficoBox = el(
    "div",
    { className: "chart-card" },
    el("h3", {}, "Comparação visual dos 4 acontecimentos (em reais)"),
    criarGraficoCarteiraSvg(eventos)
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
          el("th", { scope: "col", className: "text-right" }, "Cotas"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Preço da cota"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Câmbio ref."),
          el("th", { scope: "col", className: "text-right nowrap" }, "Valor em USD"),
          el("th", { scope: "col", className: "text-right nowrap" }, "Equivalente BRL*")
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
            el("td", { className: "num text-right" }, String(ev.quantidade)),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(ev.precoCotaUsd, "USD")
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(ev.cambioReferenciaBrl, "BRL")
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              formatarMoeda(ev.valorCotasUsd, "USD")
            ),
            el(
              "td",
              { className: "num text-right nowrap" },
              el("strong", {}, formatarMoeda(ev.valorCotasBrl, "BRL"))
            )
          )
        )
      )
    )
  );

  const evInicial = eventos[0];
  const evCombinado = eventos[3];
  const explicacaoDolarReais = el(
    "div",
    { className: "callout callout-warn" },
    el("h3", {}, explicador.titulo),
    el(
      "p",
      {},
      "Imagine comprar 1 ingresso em dólar que sobe de preço, mas no dia de converter de volta o dólar está mais barato em reais: você ganhou em dólar e empatou ou perdeu um pouco na conversão."
    ),
    el(
      "div",
      { className: "setas-duelo" },
      el(
        "div",
        { className: "seta-card" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("seta_cima"),
          el("strong", {}, "Cota subiu em dólar")
        ),
        el(
          "p",
          { className: "num", style: "margin:0;" },
          `${formatarMoeda(evInicial.precoCotaUsd, "USD")} → ${formatarMoeda(
            evCombinado.precoCotaUsd,
            "USD"
          )} (${formatarMoeda(evCombinado.valorCotasUsd, "USD")} no total)`
        )
      ),
      el(
        "div",
        { className: "seta-card" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("seta_baixo"),
          el("strong", {}, "Dólar caiu em reais")
        ),
        el(
          "p",
          { className: "num", style: "margin:0;" },
          `${formatarMoeda(evInicial.cambioReferenciaBrl, "BRL")} → ${formatarMoeda(
            evCombinado.cambioReferenciaBrl,
            "BRL"
          )} por dólar`
        )
      ),
      el(
        "div",
        { className: "seta-card" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("troca"),
          el("strong", {}, "Resultado em reais")
        ),
        el(
          "p",
          { className: "num", style: "margin:0;" },
          `${formatarMoeda(evInicial.valorCotasBrl, "BRL")} → ${formatarMoeda(
            evCombinado.valorCotasBrl,
            "BRL"
          )} (${Math.abs(evCombinado.variacaoDesdeCompraPercentual)
            .toString()
            .replace(".", ",")}% abaixo)`
        )
      )
    ),
    el(
      "ul",
      { style: "margin: 0.5rem 0 0; padding-left: 1.25rem;" },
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
    graficoBox,
    tabelaResumo,
    explicacaoDolarReais
  );
}

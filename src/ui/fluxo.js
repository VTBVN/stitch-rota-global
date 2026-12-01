import { formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { el } from "./dom.js";
import { criarIcone } from "./icones.js";

function focarLinhaRecibo(linhaId) {
  const desktopVisivel = window.matchMedia("(min-width: 720px)").matches;
  const seletor = desktopVisivel
    ? `.recibo-desktop [data-recibo-id="${linhaId}"]`
    : `.recibo-mobile [data-recibo-id="${linhaId}"]`;
  const alvo = document.querySelector(seletor);
  if (alvo) {
    alvo.scrollIntoView({ behavior: "smooth", block: "center" });
    alvo.setAttribute("tabindex", "-1");
    alvo.focus({ preventScroll: true });
  }
}

function pctBarra(parte, total) {
  if (!total || total <= 0) return "0%";
  const pct = Math.max(2, Math.min(100, (parte / total) * 100));
  return `${pct.toFixed(1)}%`;
}

/**
 * Constrói o diagrama visual "O caminho do seu dinheiro" com blocos ligados às linhas do recibo.
 * @param {object} simulacao
 * @param {object} parametros
 * @returns {HTMLElement}
 */
export function renderFluxoDinheiro(simulacao, parametros) {
  const { regras } = parametros;
  const iofPct = formatarPercentual(regras.iofSimuladoPercentual);
  const spreadPct = formatarPercentual(regras.spreadPercentual);

  const etapas = [
    {
      id: "entrada",
      classe: "mov-entrada",
      icone: "compra",
      titulo: "1. Você envia",
      valor: formatarMoeda(simulacao.aporteBrl, "BRL"),
      base: "Entrada em BRL",
    },
    {
      id: "iof",
      classe: "mov-cobranca",
      icone: "cobranca",
      titulo: `2. IOF (${iofPct})`,
      valor: `− ${formatarMoeda(simulacao.iofBrl, "BRL")}`,
      base: "Sobre aporte em BRL",
    },
    {
      id: "disponivel_cambio",
      classe: "mov-troca",
      icone: "troca",
      titulo: "3. Câmbio",
      valor: formatarMoeda(simulacao.disponivelCambioBrl, "BRL"),
      valorSecundario: `→ ${formatarMoeda(simulacao.valorConvertidoUsd, "USD")}`,
      base: `${formatarMoeda(simulacao.cotacaoEfetivaBrl, "BRL")}/USD (+${spreadPct})`,
    },
    {
      id: "taxa_estrutura",
      classe: "mov-cobranca",
      icone: "cobranca",
      titulo: "4. Taxa fixa",
      valor: `− ${formatarMoeda(simulacao.taxaEstruturaUsd, "USD")}`,
      base: "Em USD após conversão",
    },
    {
      id: "cotas",
      classe: "mov-compra",
      icone: "compra",
      titulo: "5. Cotas inteiras",
      valor: `${simulacao.cotas} cotas`,
      base: `${formatarMoeda(simulacao.valorInvestidoCotasUsd, "USD")} investidos`,
    },
    {
      id: "sobra",
      classe: "mov-sobra",
      icone: "sobra",
      titulo: "6. Sobra sua",
      valor: formatarMoeda(simulacao.saldoRestanteUsd, "USD"),
      base: "Saldo em USD na carteira",
    },
  ];

  const blocos = etapas.map((et) =>
    el(
      "a",
      {
        className: `fluxo-bloco ${et.classe}`,
        href: `#recibo-comprovante`,
        onClick: (e) => {
          e.preventDefault();
          const idAlvo = et.id === "disponivel_cambio" ? "conversao" : et.id;
          focarLinhaRecibo(idAlvo);
        },
      },
      el(
        "span",
        { className: "fluxo-bloco-top" },
        criarIcone(et.icone, { tamanho: 15 }),
        et.titulo
      ),
      el("span", { className: "fluxo-bloco-valor num" }, et.valor),
      et.valorSecundario
        ? el("span", { className: "fluxo-bloco-valor num" }, et.valorSecundario)
        : null,
      el("span", { className: "fluxo-bloco-base" }, et.base)
    )
  );

  // Barras proporcionais (Reais e Dólares)
  const barraBrl = el(
    "div",
    { className: "barra-composta-wrap" },
    el("strong", {}, "Divisão dos reais antes do câmbio"),
    el(
      "div",
      {
        className: "barra-composta",
        role: "img",
        "aria-label": `De ${formatarMoeda(
          simulacao.aporteBrl,
          "BRL"
        )}, ${formatarMoeda(
          simulacao.iofBrl,
          "BRL"
        )} vai para IOF simulado e ${formatarMoeda(
          simulacao.disponivelCambioBrl,
          "BRL"
        )} segue para o câmbio.`,
      },
      el("div", {
        className: "barra-seg barra-seg-cobranca",
        style: `width: ${pctBarra(simulacao.iofBrl, simulacao.aporteBrl)}`,
      }),
      el("div", {
        className: "barra-seg barra-seg-troca",
        style: `width: ${pctBarra(simulacao.disponivelCambioBrl, simulacao.aporteBrl)}`,
      })
    ),
    el(
      "div",
      { className: "barra-legenda num" },
      el("span", {}, `IOF (${iofPct}): ${formatarMoeda(simulacao.iofBrl, "BRL")}`),
      el(
        "span",
        {},
        `Para trocar: ${formatarMoeda(simulacao.disponivelCambioBrl, "BRL")}`
      )
    )
  );

  const barraUsd = el(
    "div",
    { className: "barra-composta-wrap" },
    el("strong", {}, "Destino dos dólares convertidos"),
    el(
      "div",
      {
        className: "barra-composta",
        role: "img",
        "aria-label": `De ${formatarMoeda(
          simulacao.valorConvertidoUsd,
          "USD"
        )}, ${formatarMoeda(
          simulacao.taxaEstruturaUsd,
          "USD"
        )} paga a taxa da estrutura, ${formatarMoeda(
          simulacao.valorInvestidoCotasUsd,
          "USD"
        )} compra ${simulacao.cotas} cotas e ${formatarMoeda(
          simulacao.saldoRestanteUsd,
          "USD"
        )} fica de sobra na carteira.`,
      },
      el("div", {
        className: "barra-seg barra-seg-cobranca",
        style: `width: ${pctBarra(
          simulacao.taxaEstruturaUsd,
          simulacao.valorConvertidoUsd
        )}`,
      }),
      el("div", {
        className: "barra-seg barra-seg-compra",
        style: `width: ${pctBarra(
          simulacao.valorInvestidoCotasUsd,
          simulacao.valorConvertidoUsd
        )}`,
      }),
      simulacao.saldoRestanteUsd > 0
        ? el("div", {
            className: "barra-seg barra-seg-sobra",
            style: `width: ${pctBarra(
              simulacao.saldoRestanteUsd,
              simulacao.valorConvertidoUsd
            )}`,
          })
        : null
    ),
    el(
      "div",
      { className: "barra-legenda num" },
      el("span", {}, `Taxa: ${formatarMoeda(simulacao.taxaEstruturaUsd, "USD")}`),
      el(
        "span",
        {},
        `Cotas (${simulacao.cotas}): ${formatarMoeda(
          simulacao.valorInvestidoCotasUsd,
          "USD"
        )}`
      ),
      el("span", {}, `Sobra: ${formatarMoeda(simulacao.saldoRestanteUsd, "USD")}`)
    )
  );

  return el(
    "section",
    { className: "fluxo-card", "aria-label": "O caminho do seu dinheiro" },
    el("h3", {}, "O caminho do seu dinheiro"),
    el(
      "p",
      { className: "field-hint" },
      "Toque em qualquer bloco para ir direto à linha correspondente do comprovante."
    ),
    el("div", { className: "fluxo-passos" }, blocos),
    el("div", { className: "fluxo-barras" }, barraBrl, barraUsd)
  );
}

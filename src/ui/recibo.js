import {
  divRoundHalfUp,
  fatorParaBps,
  formatarMoeda,
  formatarPercentual,
  fromCents,
  toCents,
} from "../calculo/dinheiro.js";
import { gerarReciboTexto, simularAporte } from "../calculo/simulador.js";
import { MAPA_LINHA_PARA_MODULO } from "../conteudo/trilha.js";
import { clearAndAppend, el } from "./dom.js";
import { renderFluxoDinheiro } from "./fluxo.js";
import { criarIcone } from "./icones.js";

const ROTULO_CATEGORIA = {
  entrada: "Entrada",
  cobranca: "Cobrança",
  margem: "Margem no preço",
  troca: "Troca de moeda",
  compra: "Compra de cotas",
  sobra: "Sobra na carteira",
};

/**
 * Calcula dinamicamente (a partir do JSON) o menor aporte em reais
 * capaz de pagar a taxa da estrutura e comprar 1 cota inteira.
 */
function calcularMinimoSugeridoBrl(cenarioId, parametros) {
  const { regras, cenarios } = parametros;
  const cen = cenarios[cenarioId];
  const minUsdCents = toCents(regras.taxaEstruturaUsd) + toCents(regras.precoInicialCotaUsd);
  const spreadBps = fatorParaBps(regras.spreadPercentual);
  const iofBps = fatorParaBps(regras.iofSimuladoPercentual);
  const refCents = toCents(cen.cotacaoReferenciaBrl);
  const efetivaCents = divRoundHalfUp(refCents * (10000n + spreadBps), 10000n);

  const dispNecessarioCents = divRoundHalfUp(minUsdCents * efetivaCents, 100n);
  let estimativaCents = divRoundHalfUp(dispNecessarioCents * 10000n, 10000n - iofBps);

  // Ajusta em centavos usando o motor oficial para garantir o menor valor exato
  for (let i = 0; i < 15; i++) {
    const abaixo = estimativaCents - 1n;
    const testeAtual = simularAporte(fromCents(estimativaCents), cenarioId, parametros);
    const testeAbaixo = simularAporte(fromCents(abaixo), cenarioId, parametros);

    if (testeAtual.concluida && !testeAbaixo.concluida) {
      return fromCents(estimativaCents);
    }
    estimativaCents = testeAtual.concluida ? estimativaCents - 1n : estimativaCents + 1n;
  }
  return fromCents(estimativaCents);
}

function badgeMovimento(categoria) {
  const rotulo = ROTULO_CATEGORIA[categoria] || "Etapa";
  const icone = categoria === "entrada" ? "compra" : categoria;
  return el(
    "span",
    { className: `mov-badge mov-${categoria}` },
    criarIcone(icone, { tamanho: 14 }),
    rotulo
  );
}

function criarTabelaParametros(parametros) {
  const { regras, cenarios } = parametros;
  const linhas = [
    ["Versão da tabela", `v${parametros.versaoTabela} (${parametros.dataReferencia})`],
    ["Moeda de entrada / investimento", `${regras.moedaEntrada} → ${regras.moedaInvestimento}`],
    [
      regras.iofRotulo,
      `${formatarPercentual(regras.iofSimuladoPercentual)} (${regras.iofBaseCalculo})`,
    ],
    [
      "Spread cambial",
      `${formatarPercentual(regras.spreadPercentual)} (${regras.spreadBaseCalculo})`,
    ],
    [
      "Cenário A / Cenário B (referência)",
      `${formatarMoeda(cenarios.A.cotacaoReferenciaBrl, "BRL")} (efetivo ${formatarMoeda(
        cenarios.A.cotacaoEfetivaBrl,
        "BRL"
      )}) · ${formatarMoeda(
        cenarios.B.cotacaoReferenciaBrl,
        "BRL"
      )} (efetivo ${formatarMoeda(cenarios.B.cotacaoEfetivaBrl, "BRL")})`,
    ],
    [
      "Taxa da estrutura",
      `${formatarMoeda(regras.taxaEstruturaUsd, "USD")} (${regras.taxaEstruturaBase} — ${
        regras.taxaEstruturaServico
      })`,
    ],
    [
      "Preço inicial da cota e frações",
      `${formatarMoeda(regras.precoInicialCotaUsd, "USD")} · Frações: ${
        regras.permiteFracoes ? "Permitidas" : "Não permitidas"
      } (${regras.regraArredondamentoCotasDescricao})`,
    ],
    ["Destino da sobra", regras.destinoSobra],
    ["Arredondamento monetário", parametros.regraArredondamentoMonetario],
  ];

  return el(
    "details",
    {},
    el("summary", {}, "Ver tabela pública completa de parâmetros (origem dos números)"),
    el(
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
            el("th", { scope: "col" }, "Parâmetro"),
            el("th", { scope: "col" }, "Regra declarada")
          )
        ),
        el(
          "tbody",
          {},
          linhas.map(([chave, val]) =>
            el("tr", {}, el("th", { scope: "row" }, chave), el("td", {}, val))
          )
        )
      )
    )
  );
}

/**
 * Renderiza o resumo rápido na Parte 1 (Começar) e trata aporte inválido/insuficiente com valor mínimo sugerido.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {{ onUsarMinimo?: (valor: number) => void }} [opcoes]
 */
export function renderResumoEntradaComecar(container, simulacao, parametros, opcoes = {}) {
  if (!simulacao || !simulacao.valido) {
    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-warn" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("alerta"),
          el("strong", {}, "Informe um valor em reais para começar")
        ),
        el("p", { style: "margin:0;" }, simulacao?.motivo || "Digite um valor maior que zero.")
      )
    );
    return;
  }

  if (!simulacao.concluida) {
    const minimoBrl = calcularMinimoSugeridoBrl(simulacao.cenario.id, parametros);
    const faltaCents = toCents(minimoBrl) - simulacao.cents.aporteCents;
    const faltaTexto =
      faltaCents > 0n
        ? `Falta ${formatarMoeda(faltaCents, "BRL")} para atingir o mínimo de ${formatarMoeda(
            minimoBrl,
            "BRL"
          )} neste cenário (taxa fixa de ${formatarMoeda(
            simulacao.taxaEstruturaPrevistaUsd,
            "USD"
          )} mais 1 cota de ${formatarMoeda(
            parametros.regras.precoInicialCotaUsd,
            "USD"
          )}).`
        : "";

    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-danger", id: "comecar-status-focus", tabindex: "-1" },
        el("div", { className: "callout-head" }, criarIcone("alerta"), el("strong", {}, simulacao.mensagem)),
        el("p", {}, `${simulacao.motivoNaoConclusao} ${faltaTexto}`),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              if (opcoes.onUsarMinimo) opcoes.onUsarMinimo(minimoBrl);
            },
          },
          `Usar valor mínimo sugerido (${formatarMoeda(minimoBrl, "BRL")})`
        )
      )
    );
    return;
  }

  clearAndAppend(
    container,
    el(
      "div",
      { className: "callout callout-success", id: "comecar-status-focus", tabindex: "-1" },
      el(
        "div",
        { className: "callout-head" },
        criarIcone("sucesso"),
        el("strong", {}, `Pronto para aprender com ${formatarMoeda(simulacao.cents.aporteCents, "BRL")}!`)
      ),
      el(
        "p",
        { className: "num", style: "margin:0;" },
        `No ${simulacao.cenario.nome}, esse valor vira ${formatarMoeda(
          simulacao.cents.valorConvertidoUsdCents,
          "USD"
        )} após IOF e câmbio, comprando ${simulacao.cents.cotasBig.toString()} cota(s) inteira(s) com ${formatarMoeda(
          simulacao.cents.saldoRestanteUsdCents,
          "USD"
        )} de sobra. Avance para ver os 5 módulos com esses números.`
      )
    )
  );
}

/**
 * Renderiza o resultado principal, fluxo visual e comprovante legível.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 * @param {{ onUsarMinimo?: (valor: number) => void }} [opcoes]
 */
export function renderRecibo(container, simulacao, parametros, opcoes = {}) {
  if (!simulacao || !simulacao.valido) {
    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-warn" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("alerta"),
          el("strong", {}, "Aguardando um valor válido em reais")
        ),
        el(
          "p",
          { style: "margin: 0;" },
          simulacao?.motivo || "Digite um valor maior que zero para calcular."
        )
      ),
      criarTabelaParametros(parametros)
    );
    return;
  }

  if (!simulacao.concluida) {
    const minimoBrl = calcularMinimoSugeridoBrl(simulacao.cenario.id, parametros);
    const faltaCents = toCents(minimoBrl) - simulacao.cents.aporteCents;
    const faltaTexto =
      faltaCents > 0n
        ? `Falta ${formatarMoeda(faltaCents, "BRL")} para atingir o mínimo de ${formatarMoeda(
            minimoBrl,
            "BRL"
          )} neste cenário (suficiente para pagar a taxa de ${formatarMoeda(
            simulacao.taxaEstruturaPrevistaUsd,
            "USD"
          )} e comprar 1 cota inteira de ${formatarMoeda(
            parametros.regras.precoInicialCotaUsd,
            "USD"
          )}).`
        : "";

    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-danger", id: "recibo-status-focus", tabindex: "-1" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("alerta"),
          el("strong", {}, simulacao.mensagem)
        ),
        el("p", {}, `${simulacao.motivoNaoConclusao} ${faltaTexto}`),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              if (opcoes.onUsarMinimo) opcoes.onUsarMinimo(minimoBrl);
            },
          },
          `Usar valor mínimo sugerido (${formatarMoeda(minimoBrl, "BRL")})`
        )
      ),
      criarTabelaParametros(parametros)
    );
    return;
  }

  const resumoMetricas = el(
    "div",
    { className: "resumo-grid", id: "recibo-status-focus", tabindex: "-1" },
    el(
      "div",
      { className: "metric-box" },
      el("span", { className: "metric-label" }, "Você enviou"),
      el("strong", { className: "num" }, formatarMoeda(simulacao.cents.aporteCents, "BRL"))
    ),
    el(
      "div",
      { className: "metric-box" },
      el("span", { className: "metric-label" }, "Convertido em dólar"),
      el(
        "strong",
        { className: "num" },
        formatarMoeda(simulacao.cents.valorConvertidoUsdCents, "USD")
      )
    ),
    el(
      "div",
      { className: "metric-box destaque" },
      el("span", { className: "metric-label" }, "Cotas inteiras recebidas"),
      el("strong", { className: "num" }, `${simulacao.cents.cotasBig.toString()} cotas`)
    ),
    el(
      "div",
      { className: "metric-box" },
      el("span", { className: "metric-label" }, "Sobra na carteira"),
      el(
        "strong",
        { className: "num" },
        formatarMoeda(simulacao.cents.saldoRestanteUsdCents, "USD")
      )
    )
  );

  const fluxoVisual = renderFluxoDinheiro(simulacao, parametros);

  const avisoBases = el(
    "div",
    { className: "callout callout-info" },
    el(
      "div",
      { className: "callout-head" },
      criarIcone("info"),
      el("strong", {}, "Regra de ouro: nunca somamos percentuais de bases diferentes")
    ),
    el(
      "p",
      { style: "margin: 0;" },
      `O ${parametros.regras.iofRotulo} (${formatarPercentual(
        parametros.regras.iofSimuladoPercentual
      )}) sai do aporte em reais. O spread (${formatarPercentual(
        parametros.regras.spreadPercentual
      )}) já entra no preço do dólar (${formatarMoeda(
        simulacao.cotacaoReferenciaBrl,
        "BRL"
      )} → ${formatarMoeda(
        simulacao.cotacaoEfetivaBrl,
        "BRL"
      )}, efeito de ${formatarMoeda(
        simulacao.efeitoSpreadUsd,
        "USD"
      )} embutido no câmbio). Já a taxa da estrutura (${formatarMoeda(
        parametros.regras.taxaEstruturaUsd,
        "USD"
      )}) é um valor fixo em dólar.`
    )
  );

  // Desktop: tabela limpa com larguras definidas e sem quebra de moeda/valor
  const tabelaDesktop = el(
    "div",
    { className: "recibo-desktop table-wrap", id: "recibo-comprovante" },
    el(
      "table",
      { className: "tabela-recibo" },
      el(
        "caption",
        { className: "field-hint", style: "padding: 0.5rem 0.75rem; text-align: left;" },
        `Comprovante detalhado · ${simulacao.cenario.nome} · Tabela v${parametros.versaoTabela}`
      ),
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          el("th", { scope: "col" }, "Etapa e tipo"),
          el("th", { scope: "col", className: "col-moeda" }, "Moeda"),
          el("th", { scope: "col" }, "Conta passo a passo"),
          el("th", { scope: "col", className: "col-valor" }, "Resultado")
        )
      ),
      el(
        "tbody",
        {},
        simulacao.linhasRecibo.map((item) =>
          el(
            "tr",
            { dataset: { reciboId: item.id } },
            el(
              "th",
              { scope: "row" },
              el(
                "div",
                { style: "display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px;" },
                badgeMovimento(item.categoriaMovimento),
                el("span", {}, item.rotulo)
              ),
              el("small", { className: "field-hint" }, `${item.base}. ${item.explicacaoCurta}`),
              el(
                "div",
                { style: "margin-top:4px;" },
                el(
                  "a",
                  {
                    className: "rever-link",
                    href: `#aprender/${MAPA_LINHA_PARA_MODULO[item.id] || "iof"}`,
                  },
                  "Rever este passo"
                )
              )
            ),
            el("td", { className: "col-moeda nowrap" }, item.moeda),
            el("td", { className: "num" }, item.conta),
            el(
              "td",
              { className: "col-valor num nowrap" },
              el("strong", {}, item.valorFormatado)
            )
          )
        )
      )
    )
  );

  // Celular: cartões empilhados com conta e resultado
  const cardsMobile = el(
    "div",
    { className: "recibo-mobile", "aria-label": "Comprovante em cartões" },
    simulacao.linhasRecibo.map((item) =>
      el(
        "article",
        { className: "recibo-item-card", dataset: { reciboId: item.id } },
        el(
          "div",
          { className: "recibo-item-topo" },
          badgeMovimento(item.categoriaMovimento),
          el("span", { className: "field-hint nowrap" }, item.moeda)
        ),
        el("strong", {}, item.rotulo),
        el("p", { className: "field-hint", style: "margin: 0;" }, `${item.base}. ${item.explicacaoCurta}`),
        el(
          "div",
          { className: "recibo-item-conta" },
          el("span", { className: "num field-hint" }, item.conta),
          el("strong", { className: "num nowrap" }, item.valorFormatado)
        ),
        el(
          "div",
          {},
          el(
            "a",
            {
              className: "rever-link",
              href: `#aprender/${MAPA_LINHA_PARA_MODULO[item.id] || "iof"}`,
            },
            "Rever este passo"
          )
        )
      )
    )
  );

  const conferenciaBox = el(
    "div",
    { className: "callout callout-success" },
    el(
      "div",
      { className: "callout-head" },
      criarIcone("sucesso"),
      el("strong", {}, "Conferência matemática (prova real em dólar)")
    ),
    el(
      "p",
      { className: "num", style: "margin: 0;" },
      `(${simulacao.cents.cotasBig.toString()} × ${formatarMoeda(
        parametros.regras.precoInicialCotaUsd,
        "USD"
      )}) + ${formatarMoeda(
        simulacao.cents.taxaEstruturaUsdCents,
        "USD"
      )} + ${formatarMoeda(
        simulacao.cents.saldoRestanteUsdCents,
        "USD"
      )} = ${formatarMoeda(simulacao.cents.valorConvertidoUsdCents, "USD")}.`
    )
  );

  const statusCopia = el("span", {
    className: "status-feedback",
    role: "status",
    "aria-live": "polite",
  });

  const btnCopiar = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary",
      onClick: async () => {
        const texto = gerarReciboTexto(simulacao, parametros);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(texto);
          } else {
            const area = el("textarea", {
              style: "position:fixed;left:-9999px;",
            });
            area.value = texto;
            document.body.appendChild(area);
            area.select();
            document.execCommand("copy");
            document.body.removeChild(area);
          }
          statusCopia.textContent = "Recibo copiado em texto.";
        } catch {
          statusCopia.textContent =
            "Não foi possível copiar automaticamente; use o botão Imprimir recibo.";
        }
      },
    },
    criarIcone("copiar"),
    "Copiar recibo em texto"
  );

  const btnImprimir = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary",
      onClick: () => window.print(),
    },
    criarIcone("imprimir"),
    "Imprimir recibo"
  );

  const acoes = el("div", { className: "recibo-acoes" }, btnCopiar, btnImprimir, statusCopia);

  clearAndAppend(
    container,
    resumoMetricas,
    fluxoVisual,
    avisoBases,
    tabelaDesktop,
    cardsMobile,
    conferenciaBox,
    acoes,
    criarTabelaParametros(parametros)
  );
}

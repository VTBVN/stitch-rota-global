import { formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { gerarReciboTexto } from "../calculo/simulador.js";
import { clearAndAppend, el } from "./dom.js";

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
          el("tr", {}, el("th", { scope: "col" }, "Parâmetro"), el("th", { scope: "col" }, "Regra declarada"))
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
 * Renderiza o recibo passo a passo e a memória de cálculo.
 * @param {HTMLElement} container
 * @param {object} simulacao
 * @param {object} parametros
 */
export function renderRecibo(container, simulacao, parametros) {
  if (!simulacao || !simulacao.valido) {
    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-warn" },
        el("strong", {}, "Aguardando um valor válido em reais"),
        el("p", {}, simulacao?.motivo || "Digite um valor maior que zero para calcular.")
      ),
      criarTabelaParametros(parametros)
    );
    return;
  }

  const resumoMetricas = simulacao.concluida
    ? el(
        "div",
        { className: "resumo-grid" },
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Você informou"),
          el("strong", { className: "num" }, formatarMoeda(simulacao.aporteBrl, "BRL"))
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Convertido após IOF e câmbio"),
          el(
            "strong",
            { className: "num" },
            formatarMoeda(simulacao.valorConvertidoUsd, "USD")
          )
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Cotas adquiridas"),
          el("strong", { className: "num" }, `${simulacao.cotas} cotas`)
        ),
        el(
          "div",
          { className: "metric-box" },
          el("span", { className: "metric-label" }, "Sobra na carteira"),
          el(
            "strong",
            { className: "num" },
            formatarMoeda(simulacao.saldoRestanteUsd, "USD")
          )
        )
      )
    : el(
        "div",
        { className: "callout callout-danger" },
        el("strong", {}, `⛔ ${simulacao.mensagem}`),
        el("p", {}, simulacao.motivoNaoConclusao)
      );

  const avisoBases = el(
    "div",
    { className: "callout callout-info" },
    el("strong", {}, "Por que não somamos os percentuais? "),
    el(
      "span",
      {},
      `Cada custo atua em uma base e moeda diferente: o ${
        parametros.regras.iofRotulo
      } (${formatarPercentual(
        parametros.regras.iofSimuladoPercentual
      )}) incide sobre o aporte em BRL; o spread (${formatarPercentual(
        parametros.regras.spreadPercentual
      )}) entra no preço do dólar (${formatarMoeda(
        simulacao.cotacaoReferenciaBrl,
        "BRL"
      )} → ${formatarMoeda(
        simulacao.cotacaoEfetivaBrl,
        "BRL"
      )}, diferença de ${formatarMoeda(
        simulacao.efeitoSpreadUsd,
        "USD"
      )} já embutida no câmbio); e a taxa da estrutura (${formatarMoeda(
        parametros.regras.taxaEstruturaUsd,
        "USD"
      )}) é um valor fixo em USD após a conversão.`
    )
  );

  const tabelaRecibo = el(
    "div",
    { className: "table-wrap" },
    el(
      "table",
      {},
      el(
        "caption",
        { className: "field-hint", style: "padding: 0.5rem 0.75rem; text-align: left;" },
        `Memória de cálculo detalhada · ${simulacao.cenario.nome} · Tabela v${parametros.versaoTabela}`
      ),
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          el("th", { scope: "col" }, "Etapa"),
          el("th", { scope: "col" }, "Moeda"),
          el("th", { scope: "col" }, "Base aplicada"),
          el("th", { scope: "col" }, "Conta passo a passo"),
          el("th", { scope: "col" }, "Resultado")
        )
      ),
      el(
        "tbody",
        {},
        simulacao.linhasRecibo.map((item) =>
          el(
            "tr",
            {},
            el(
              "th",
              { scope: "row" },
              el("div", {}, item.rotulo),
              el("small", { className: "field-hint" }, item.explicacaoCurta)
            ),
            el("td", {}, item.moeda),
            el("td", {}, item.base),
            el("td", { className: "num" }, item.conta),
            el("td", { className: "num" }, el("strong", {}, item.valorFormatado))
          )
        )
      )
    )
  );

  const conferenciaBox = simulacao.concluida
    ? el(
        "div",
        { className: "callout callout-success" },
        el("strong", {}, "✅ Conferência matemática (prova real em dólar): "),
        el(
          "span",
          { className: "num" },
          `(${simulacao.cotas} cotas × ${formatarMoeda(
            parametros.regras.precoInicialCotaUsd,
            "USD"
          )}) + ${formatarMoeda(
            simulacao.taxaEstruturaUsd,
            "USD"
          )} (taxa) + ${formatarMoeda(
            simulacao.saldoRestanteUsd,
            "USD"
          )} (sobra) = ${formatarMoeda(simulacao.valorConvertidoUsd, "USD")}.`
        )
      )
    : null;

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
          statusCopia.textContent = "Recibo copiado em texto!";
        } catch {
          statusCopia.textContent =
            "Não foi possível copiar automaticamente; use o botão Imprimir recibo.";
        }
      },
    },
    "📋 Copiar recibo em texto"
  );

  const btnImprimir = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary",
      onClick: () => window.print(),
    },
    "🖨️ Imprimir recibo"
  );

  const acoes = el("div", { className: "recibo-acoes" }, btnCopiar, btnImprimir, statusCopia);

  clearAndAppend(
    container,
    resumoMetricas,
    avisoBases,
    tabelaRecibo,
    conferenciaBox,
    acoes,
    criarTabelaParametros(parametros)
  );
}

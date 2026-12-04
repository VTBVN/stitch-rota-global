/**
 * Motor puro de simulação financeira em centavos inteiros (BigInt).
 * Não importa APIs exclusivas de Node.js e nunca lê arquivos ou dados de KYC.
 */

import {
  divRoundHalfUp,
  fatorParaBps,
  formatarMoeda,
  formatarPercentual,
  fromCents,
  fromInteger,
  parseValorMonetario,
  toCents,
} from "./dinheiro.js";

function validarParametros(parametros) {
  if (!parametros || !parametros.regras || !parametros.cenarios) {
    throw new Error("Tabela de parâmetros inválida ou não informada.");
  }
}

function resolverCenario(parametros, cenarioId) {
  const cenario = parametros.cenarios[cenarioId];
  if (!cenario) {
    throw new Error(`Cenário desconhecido: "${cenarioId}".`);
  }
  return cenario;
}

/**
 * Executa a simulação passo a passo a partir de um aporte em BRL.
 * Todos os cálculos monetários usam centavos inteiros BigInt com arredondamento half-up por etapa.
 * @param {number|string} entradaAporte
 * @param {string} [cenarioId="A"]
 * @param {object} parametros
 * @returns {object}
 */
export function simularAporte(entradaAporte, cenarioId = "A", parametros) {
  validarParametros(parametros);
  const cenario = resolverCenario(parametros, cenarioId);
  const { regras } = parametros;

  const iofBps = fatorParaBps(regras.iofSimuladoPercentual);
  const spreadBps = fatorParaBps(regras.spreadPercentual);
  const cotacaoReferenciaCents = toCents(cenario.cotacaoReferenciaBrl);
  const cotacaoEfetivaCents = divRoundHalfUp(
    cotacaoReferenciaCents * (10000n + spreadBps),
    10000n
  );
  const taxaEstruturaUsdCents = toCents(regras.taxaEstruturaUsd);
  const precoCotaUsdCents = toCents(regras.precoInicialCotaUsd);
  const minimoNecessarioUsdCents = taxaEstruturaUsdCents + precoCotaUsdCents;

  const parsed = parseValorMonetario(entradaAporte);
  if (!parsed.ok || parsed.cents <= 0n) {
    const motivo = !parsed.ok
      ? parsed.motivo
      : "Informe um valor em reais maior que zero.";

    return {
      valido: false,
      concluida: false,
      motivo,
      aporteBrl: 0,
      cenario,
      iofBrl: 0,
      disponivelCambioBrl: 0,
      cotacaoReferenciaBrl: fromCents(cotacaoReferenciaCents),
      cotacaoEfetivaBrl: fromCents(cotacaoEfetivaCents),
      valorConvertidoUsd: 0,
      valorSemSpreadUsd: 0,
      efeitoSpreadUsd: 0,
      taxaEstruturaUsd: 0,
      disponivelCotasUsd: 0,
      cotas: 0,
      valorInvestidoCotasUsd: 0,
      saldoRestanteUsd: 0,
      linhasRecibo: [],
    };
  }

  const aporteCents = parsed.cents;
  const iofCents = divRoundHalfUp(aporteCents * iofBps, 10000n);
  const disponivelCambioCents = aporteCents - iofCents;
  const valorConvertidoUsdCents = divRoundHalfUp(
    disponivelCambioCents * 100n,
    cotacaoEfetivaCents
  );
  const valorSemSpreadUsdCents = divRoundHalfUp(
    disponivelCambioCents * 100n,
    cotacaoReferenciaCents
  );
  const efeitoSpreadUsdCents = valorSemSpreadUsdCents - valorConvertidoUsdCents;

  const origem = {
    versaoTabela: parametros.versaoTabela,
    precisaoCasasDecimais: parametros.precisaoCasasDecimais,
    dataReferencia: parametros.dataReferencia,
    moedaEntrada: regras.moedaEntrada,
    moedaInvestimento: regras.moedaInvestimento,
    iofRotulo: regras.iofRotulo,
    iofSimuladoPercentual: regras.iofSimuladoPercentual,
    iofBaseCalculo: regras.iofBaseCalculo,
    spreadPercentual: regras.spreadPercentual,
    spreadBaseCalculo: regras.spreadBaseCalculo,
    taxaEstruturaUsd: regras.taxaEstruturaUsd,
    taxaEstruturaServico: regras.taxaEstruturaServico,
    taxaEstruturaBase: regras.taxaEstruturaBase,
    precoInicialCotaUsd: regras.precoInicialCotaUsd,
    regraArredondamentoMonetario: parametros.regraArredondamentoMonetario,
    regraArredondamentoCotas: regras.regraArredondamentoCotasDescricao,
    destinoSobra: regras.destinoSobra,
  };

  const iofPctTexto = formatarPercentual(regras.iofSimuladoPercentual);
  const spreadPctTexto = formatarPercentual(regras.spreadPercentual);

  if (valorConvertidoUsdCents < minimoNecessarioUsdCents) {
    const suficienteParaTaxa = valorConvertidoUsdCents >= taxaEstruturaUsdCents;
    const restanteAposTaxaCents = valorConvertidoUsdCents - taxaEstruturaUsdCents;
    const motivoNaoConclusao = !suficienteParaTaxa
      ? `O valor convertido (${formatarMoeda(
          valorConvertidoUsdCents,
          "USD"
        )}) é menor do que a taxa da estrutura (${formatarMoeda(
          taxaEstruturaUsdCents,
          "USD"
        )}). Nenhuma cobrança ou compra é registrada na carteira.`
      : `O valor convertido (${formatarMoeda(
          valorConvertidoUsdCents,
          "USD"
        )}) paga a taxa da estrutura (${formatarMoeda(
          taxaEstruturaUsdCents,
          "USD"
        )}), mas sobraria apenas ${formatarMoeda(
          restanteAposTaxaCents,
          "USD"
        )}, que não compra 1 cota inteira (${formatarMoeda(
          precoCotaUsdCents,
          "USD"
        )}). Nenhuma cobrança ou compra é registrada na carteira.`;

    return {
      valido: true,
      concluida: false,
      mensagem:
        "Com este valor e estas condições, a compra não seria concluída. Veja a conta para entender o motivo.",
      motivoNaoConclusao,
      aporteBrl: fromCents(aporteCents),
      cenario,
      iofBrl: fromCents(iofCents),
      disponivelCambioBrl: fromCents(disponivelCambioCents),
      cotacaoReferenciaBrl: fromCents(cotacaoReferenciaCents),
      cotacaoEfetivaBrl: fromCents(cotacaoEfetivaCents),
      valorConvertidoUsd: fromCents(valorConvertidoUsdCents),
      valorSemSpreadUsd: fromCents(valorSemSpreadUsdCents),
      efeitoSpreadUsd: fromCents(efeitoSpreadUsdCents),
      taxaEstruturaUsd: 0,
      taxaEstruturaPrevistaUsd: fromCents(taxaEstruturaUsdCents),
      disponivelCotasUsd: 0,
      cotas: 0,
      valorInvestidoCotasUsd: 0,
      saldoRestanteUsd: 0,
      minimoNecessarioUsd: fromCents(minimoNecessarioUsdCents),
      cents: {
        aporteCents,
        iofCents,
        disponivelCambioCents,
        cotacaoReferenciaCents,
        cotacaoEfetivaCents,
        valorConvertidoUsdCents,
        valorSemSpreadUsdCents,
        efeitoSpreadUsdCents,
        taxaEstruturaUsdCents: 0n,
        taxaEstruturaPrevistaUsdCents: taxaEstruturaUsdCents,
        disponivelCotasUsdCents: 0n,
        precoCotaUsdCents,
        cotasBig: 0n,
        valorInvestidoCotasUsdCents: 0n,
        saldoRestanteUsdCents: 0n,
        minimoNecessarioUsdCents,
      },
      origem,
      linhasRecibo: [
        {
          id: "entrada",
          rotulo: "Valor enviado (aporte)",
          moeda: "BRL",
          base: "Entrada em reais",
          conta: formatarMoeda(aporteCents, "BRL"),
          valorFormatado: formatarMoeda(aporteCents, "BRL"),
          categoriaMovimento: "entrada",
          explicacaoCurta: "Valor inicial informado por você em reais.",
        },
        {
          id: "iof",
          rotulo: regras.iofRotulo,
          moeda: "BRL",
          base: `${iofPctTexto} sobre o aporte em BRL`,
          conta: `${formatarMoeda(aporteCents, "BRL")} × ${iofPctTexto} = ${formatarMoeda(
            iofCents,
            "BRL"
          )}`,
          valorFormatado: `− ${formatarMoeda(iofCents, "BRL")}`,
          categoriaMovimento: "cobranca",
          explicacaoCurta: "Simulação do imposto descontado antes da troca de moeda.",
        },
        {
          id: "spread",
          rotulo: `Câmbio efetivo (referência + spread de ${spreadPctTexto})`,
          moeda: "BRL/USD",
          base: `${spreadPctTexto} sobre a cotação de referência`,
          conta: `${formatarMoeda(
            cotacaoReferenciaCents,
            "BRL"
          )} × (1 + ${spreadPctTexto}) = ${formatarMoeda(cotacaoEfetivaCents, "BRL")}`,
          valorFormatado: `${formatarMoeda(cotacaoEfetivaCents, "BRL")} / US$ 1,00`,
          categoriaMovimento: "margem",
          explicacaoCurta: "A margem de câmbio já entra no preço de cada dólar.",
        },
        {
          id: "conversao",
          rotulo: "Equivalente após conversão",
          moeda: "USD",
          base: "Disponível em BRL ÷ câmbio efetivo",
          conta: `${formatarMoeda(
            disponivelCambioCents,
            "BRL"
          )} ÷ ${formatarMoeda(cotacaoEfetivaCents, "BRL")} = ${formatarMoeda(
            valorConvertidoUsdCents,
            "USD"
          )}`,
          valorFormatado: formatarMoeda(valorConvertidoUsdCents, "USD"),
          categoriaMovimento: "troca",
          explicacaoCurta: `Insuficiente frente ao mínimo de ${formatarMoeda(
            minimoNecessarioUsdCents,
            "USD"
          )} (taxa de ${formatarMoeda(
            taxaEstruturaUsdCents,
            "USD"
          )} + 1 cota de ${formatarMoeda(precoCotaUsdCents, "USD")}).`,
        },
      ],
    };
  }

  const disponivelCotasUsdCents = valorConvertidoUsdCents - taxaEstruturaUsdCents;
  const cotasBig = disponivelCotasUsdCents / precoCotaUsdCents;
  const valorInvestidoCotasUsdCents = cotasBig * precoCotaUsdCents;
  const saldoRestanteUsdCents = disponivelCotasUsdCents - valorInvestidoCotasUsdCents;

  const linhasRecibo = [
    {
      id: "entrada",
      rotulo: "Valor enviado (aporte)",
      moeda: "BRL",
      base: "Entrada inicial informada",
      conta: formatarMoeda(aporteCents, "BRL"),
      valorFormatado: formatarMoeda(aporteCents, "BRL"),
      categoriaMovimento: "entrada",
      explicacaoCurta: "Dinheiro em reais que inicia a simulação.",
    },
    {
      id: "iof",
      rotulo: regras.iofRotulo,
      moeda: "BRL",
      base: `${iofPctTexto} sobre o aporte em BRL (antes do câmbio)`,
      conta: `${formatarMoeda(aporteCents, "BRL")} × ${iofPctTexto} = ${formatarMoeda(
        iofCents,
        "BRL"
      )}`,
      valorFormatado: `− ${formatarMoeda(iofCents, "BRL")}`,
      categoriaMovimento: "cobranca",
      explicacaoCurta: "Cobrança simulada de imposto; sai do aporte antes da conversão.",
    },
    {
      id: "disponivel_cambio",
      rotulo: "Disponível para câmbio",
      moeda: "BRL",
      base: "Aporte menos IOF simulado",
      conta: `${formatarMoeda(aporteCents, "BRL")} − ${formatarMoeda(
        iofCents,
        "BRL"
      )} = ${formatarMoeda(disponivelCambioCents, "BRL")}`,
      valorFormatado: formatarMoeda(disponivelCambioCents, "BRL"),
      categoriaMovimento: "entrada",
      explicacaoCurta: "Valor em reais que efetivamente será trocado por dólares.",
    },
    {
      id: "spread",
      rotulo: `Câmbio efetivo (referência + spread de ${spreadPctTexto})`,
      moeda: "BRL/USD",
      base: `${spreadPctTexto} sobre a cotação de referência (${formatarMoeda(
        cotacaoReferenciaCents,
        "BRL"
      )})`,
      conta: `${formatarMoeda(
        cotacaoReferenciaCents,
        "BRL"
      )} × (1 + ${spreadPctTexto}) = ${formatarMoeda(cotacaoEfetivaCents, "BRL")}`,
      valorFormatado: `${formatarMoeda(cotacaoEfetivaCents, "BRL")} / US$ 1,00`,
      categoriaMovimento: "margem",
      explicacaoCurta:
        "O spread é uma margem embutida no preço do dólar; não é cobrado outra vez depois.",
    },
    {
      id: "conversao",
      rotulo: "Valor convertido em dólar",
      moeda: "USD",
      base: "Disponível em BRL ÷ câmbio efetivo",
      conta: `${formatarMoeda(
        disponivelCambioCents,
        "BRL"
      )} ÷ ${formatarMoeda(cotacaoEfetivaCents, "BRL")} = ${formatarMoeda(
        valorConvertidoUsdCents,
        "USD"
      )}`,
      valorFormatado: formatarMoeda(valorConvertidoUsdCents, "USD"),
      categoriaMovimento: "troca",
      explicacaoCurta:
        "Aqui o dinheiro apenas mudou de moeda (de reais para dólares).",
    },
    {
      id: "taxa_estrutura",
      rotulo: `Taxa da estrutura (${regras.taxaEstruturaServico})`,
      moeda: "USD",
      base: "Valor fixo em USD após a conversão",
      conta: `${formatarMoeda(valorConvertidoUsdCents, "USD")} − ${formatarMoeda(
        taxaEstruturaUsdCents,
        "USD"
      )} = ${formatarMoeda(disponivelCotasUsdCents, "USD")} livres`,
      valorFormatado: `− ${formatarMoeda(taxaEstruturaUsdCents, "USD")}`,
      categoriaMovimento: "cobranca",
      explicacaoCurta:
        "Cobrança fixa em dólar pelo serviço fictício de processamento e registro.",
    },
    {
      id: "cotas",
      rotulo: `Compra de cotas inteiras (${formatarMoeda(
        precoCotaUsdCents,
        "USD"
      )} por cota)`,
      moeda: "Cotas (USD)",
      base: "Disponível para cotas ÷ preço da cota (arredondado para baixo)",
      conta: `floor(${formatarMoeda(
        disponivelCotasUsdCents,
        "USD"
      )} ÷ ${formatarMoeda(
        precoCotaUsdCents,
        "USD"
      )}) = ${cotasBig.toString()} cotas (${formatarMoeda(
        valorInvestidoCotasUsdCents,
        "USD"
      )})`,
      valorFormatado: `${cotasBig.toString()} cotas`,
      categoriaMovimento: "compra",
      explicacaoCurta:
        "Seus dólares compraram unidades de participação na cesta fictícia.",
    },
    {
      id: "sobra",
      rotulo: "Sobra mantida na carteira simulada",
      moeda: "USD",
      base: "Saldo residual que não completou 1 nova cota",
      conta: `${formatarMoeda(
        disponivelCotasUsdCents,
        "USD"
      )} − ${formatarMoeda(valorInvestidoCotasUsdCents, "USD")} = ${formatarMoeda(
        saldoRestanteUsdCents,
        "USD"
      )}`,
      valorFormatado: formatarMoeda(saldoRestanteUsdCents, "USD"),
      categoriaMovimento: "sobra",
      explicacaoCurta:
        "Não é taxa nem perda: continua seu na carteira simulada em dólar.",
    },
  ];

  return {
    valido: true,
    concluida: true,
    aporteBrl: fromCents(aporteCents),
    cenario,
    iofBrl: fromCents(iofCents),
    disponivelCambioBrl: fromCents(disponivelCambioCents),
    cotacaoReferenciaBrl: fromCents(cotacaoReferenciaCents),
    cotacaoEfetivaBrl: fromCents(cotacaoEfetivaCents),
    valorConvertidoUsd: fromCents(valorConvertidoUsdCents),
    valorSemSpreadUsd: fromCents(valorSemSpreadUsdCents),
    efeitoSpreadUsd: fromCents(efeitoSpreadUsdCents),
    taxaEstruturaUsd: fromCents(taxaEstruturaUsdCents),
    disponivelCotasUsd: fromCents(disponivelCotasUsdCents),
    cotas: fromInteger(cotasBig),
    valorInvestidoCotasUsd: fromCents(valorInvestidoCotasUsdCents),
    saldoRestanteUsd: fromCents(saldoRestanteUsdCents),
    cents: {
      aporteCents,
      iofCents,
      disponivelCambioCents,
      cotacaoReferenciaCents,
      cotacaoEfetivaCents,
      valorConvertidoUsdCents,
      valorSemSpreadUsdCents,
      efeitoSpreadUsdCents,
      taxaEstruturaUsdCents,
      disponivelCotasUsdCents,
      precoCotaUsdCents,
      cotasBig,
      valorInvestidoCotasUsdCents,
      saldoRestanteUsdCents,
      minimoNecessarioUsdCents,
    },
    origem,
    linhasRecibo,
  };
}

/**
 * Compara o mesmo aporte em dois cenários distintos e destaca exatamente o que mudou.
 * @param {number|string} entradaAporte
 * @param {string} [cenarioIdA="A"]
 * @param {string} [cenarioIdB="B"]
 * @param {object} parametros
 * @returns {object}
 */
export function compararCenarios(
  entradaAporte,
  cenarioIdA = "A",
  cenarioIdB = "B",
  parametros
) {
  validarParametros(parametros);
  const resultadoA = simularAporte(entradaAporte, cenarioIdA, parametros);
  const resultadoB = simularAporte(entradaAporte, cenarioIdB, parametros);

  const refDiffCents =
    toCents(resultadoB.cotacaoReferenciaBrl) -
    toCents(resultadoA.cotacaoReferenciaBrl);
  const efetivaDiffCents =
    toCents(resultadoB.cotacaoEfetivaBrl) - toCents(resultadoA.cotacaoEfetivaBrl);
  const usdDiffCents =
    (resultadoB.cents?.valorConvertidoUsdCents ?? 0n) -
    (resultadoA.cents?.valorConvertidoUsdCents ?? 0n);
  const sobraDiffCents =
    (resultadoB.cents?.saldoRestanteUsdCents ?? 0n) -
    (resultadoA.cents?.saldoRestanteUsdCents ?? 0n);

  return {
    valido: resultadoA.valido && resultadoB.valido,
    aporteBrl: resultadoA.aporteBrl,
    cenarioA: resultadoA,
    cenarioB: resultadoB,
    diferencaCotacaoReferenciaBrl: fromCents(refDiffCents),
    diferencaCotacaoEfetivaBrl: fromCents(efetivaDiffCents),
    diferencaDolares: fromCents(usdDiffCents),
    diferencaCotas: fromInteger((resultadoB.cents?.cotasBig ?? 0n) - (resultadoA.cents?.cotasBig ?? 0n)),
    diferencaSaldoRestanteUsd: fromCents(sobraDiffCents),
    oQueMudou: [
      `Cotação de referência mudou de ${formatarMoeda(
        resultadoA.cotacaoReferenciaBrl,
        "BRL"
      )} para ${formatarMoeda(resultadoB.cotacaoReferenciaBrl, "BRL")} por dólar.`,
      `Com o mesmo spread de ${formatarPercentual(
        parametros.regras.spreadPercentual
      )}, o câmbio efetivo passou de ${formatarMoeda(
        resultadoA.cotacaoEfetivaBrl,
        "BRL"
      )} para ${formatarMoeda(resultadoB.cotacaoEfetivaBrl, "BRL")}.`,
      "O IOF simulado, a taxa da estrutura e o preço inicial da cota permaneceram exatamente iguais.",
    ],
  };
}

/**
 * Simula os acontecimentos posteriores da carteira a partir de uma compra concluída.
 * @param {object} simulacaoInicial
 * @param {object} parametros
 * @returns {Array<object>}
 */
export function simularEventosCarteira(simulacaoInicial, parametros) {
  validarParametros(parametros);
  if (!simulacaoInicial?.concluida || simulacaoInicial.cotas <= 0) {
    return [];
  }

  const quantidadeBig =
    simulacaoInicial.cents?.cotasBig ?? BigInt(simulacaoInicial.cotas);
  const saldoRestanteUsdCents =
    simulacaoInicial.cents?.saldoRestanteUsdCents ??
    toCents(simulacaoInicial.saldoRestanteUsd ?? 0);
  const aporteOriginalCents =
    simulacaoInicial.cents?.aporteCents ?? toCents(simulacaoInicial.aporteBrl);
  const precoInicialCotaCents = toCents(parametros.regras.precoInicialCotaUsd);
  const cambioInicialCents = toCents(simulacaoInicial.cotacaoReferenciaBrl);

  const valorInicialCotasUsdCents = quantidadeBig * precoInicialCotaCents;
  const valorInicialCotasBrlCents = divRoundHalfUp(
    valorInicialCotasUsdCents * cambioInicialCents,
    100n
  );

  return parametros.eventosCarteira.map((evento) => {
    const precoCotaCents = toCents(evento.precoCotaUsd);
    const cambioRefCents = toCents(evento.cambioReferenciaBrl);

    const valorCotasUsdCents = quantidadeBig * precoCotaCents;
    const valorCotasBrlCents = divRoundHalfUp(
      valorCotasUsdCents * cambioRefCents,
      100n
    );
    const patrimonioTotalUsdCents = valorCotasUsdCents + saldoRestanteUsdCents;
    const patrimonioTotalIndicativoBrlCents = divRoundHalfUp(
      patrimonioTotalUsdCents * cambioRefCents,
      100n
    );

    const variacaoDesdeCompraBrlCents =
      valorCotasBrlCents - valorInicialCotasBrlCents;
    const variacaoDesdeCompraPctCents =
      valorInicialCotasBrlCents > 0n
        ? divRoundHalfUp(
            variacaoDesdeCompraBrlCents * 10000n,
            valorInicialCotasBrlCents
          )
        : 0n;
    const diferencaVsAporteOriginalBrlCents =
      patrimonioTotalIndicativoBrlCents - aporteOriginalCents;

    return {
      ...evento,
      quantidade: fromInteger(quantidadeBig),
      valorCotasUsd: fromCents(valorCotasUsdCents),
      valorCotasBrl: fromCents(valorCotasBrlCents),
      saldoRestanteUsd: fromCents(saldoRestanteUsdCents),
      patrimonioTotalUsd: fromCents(patrimonioTotalUsdCents),
      patrimonioTotalIndicativoBrl: fromCents(patrimonioTotalIndicativoBrlCents),
      valorInicialCotasBrl: fromCents(valorInicialCotasBrlCents),
      aporteOriginalBrl: fromCents(aporteOriginalCents),
      variacaoDesdeCompraBrl: fromCents(variacaoDesdeCompraBrlCents),
      variacaoDesdeCompraPercentual: fromCents(variacaoDesdeCompraPctCents),
      diferencaVsAporteOriginalBrl: fromCents(diferencaVsAporteOriginalBrlCents),
      notaExplicativa:
        "Equivalente indicativo pela cotação de referência do cenário, antes de eventuais custos de saída.",
    };
  });
}

/**
 * Gera recibo em texto simples pronto para copiar ou imprimir.
 * @param {object} simulacao
 * @param {object} parametros
 * @returns {string}
 */
export function gerarReciboTexto(simulacao, parametros) {
  validarParametros(parametros);
  if (!simulacao || !simulacao.valido) {
    return `${parametros.projeto}\n${parametros.aviso}\nNenhum valor válido informado para gerar recibo.`;
  }

  const linhas = [
    `=== ${parametros.projeto} (${parametros.grupo}) ===`,
    parametros.aviso,
    `Tabela de parâmetros: v${parametros.versaoTabela} | Referência: ${parametros.dataReferencia}`,
    `Cenário: ${simulacao.cenario.nome}`,
    "",
  ];

  for (const item of simulacao.linhasRecibo) {
    linhas.push(`- ${item.rotulo} [${item.moeda}]`);
    linhas.push(`  Base: ${item.base}`);
    linhas.push(`  Conta: ${item.conta}`);
  }

  linhas.push("");
  if (simulacao.concluida) {
    linhas.push(
      `Resultado: ${simulacao.cotas} cota(s) de ${formatarMoeda(
        parametros.regras.precoInicialCotaUsd,
        "USD"
      )} + ${formatarMoeda(simulacao.saldoRestanteUsd, "USD")} de saldo residual.`
    );
    linhas.push(
      `Conferência: (${simulacao.cotas} × ${formatarMoeda(
        parametros.regras.precoInicialCotaUsd,
        "USD"
      )}) + ${formatarMoeda(simulacao.taxaEstruturaUsd, "USD")} + ${formatarMoeda(
        simulacao.saldoRestanteUsd,
        "USD"
      )} = ${formatarMoeda(simulacao.valorConvertidoUsd, "USD")}`
    );
  } else {
    linhas.push(`Status: ${simulacao.mensagem}`);
    linhas.push(simulacao.motivoNaoConclusao);
  }

  linhas.push("");
  linhas.push(
    "Observação: Nunca somamos percentuais de bases diferentes (IOF sobre BRL, spread sobre cotação e taxa fixa em USD)."
  );
  return linhas.join("\n");
}

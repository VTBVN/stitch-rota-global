import { readFileSync } from "node:fs";

const DEFAULT_PARAMETROS_PATH = new URL("../../data/parametros.json", import.meta.url);
let cachedParametros = null;

/**
 * Carrega a tabela única de parâmetros a partir de `data/parametros.json`.
 * @returns {object}
 */
export function carregarParametrosPadrao() {
  if (!cachedParametros) {
    cachedParametros = JSON.parse(readFileSync(DEFAULT_PARAMETROS_PATH, "utf8"));
  }
  return cachedParametros;
}

/**
 * Arredonda valores monetários para 2 casas decimais (centavos),
 * evitando desvios binários de ponto flutuante.
 * @param {number} value
 * @returns {number}
 */
export function roundCents(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(value) * 100 + 1e-9)) / 100;
}

function resolverCenario(parametros, cenarioId) {
  const cenario = parametros?.cenarios?.[cenarioId];
  if (!cenario) {
    throw new Error(`Cenário desconhecido: "${cenarioId}".`);
  }
  return cenario;
}

function normalizarAporte(aporteBrl) {
  if (
    aporteBrl === null ||
    aporteBrl === undefined ||
    aporteBrl === "" ||
    typeof aporteBrl === "boolean" ||
    Array.isArray(aporteBrl)
  ) {
    return Number.NaN;
  }
  return Number(aporteBrl);
}

/**
 * Executa a jornada completa de simulação de um aporte em BRL até a compra de cotas em USD.
 * @param {number|string} aporteBrl
 * @param {string} [cenarioId="A"]
 * @param {object} [parametros]
 * @returns {object}
 */
export function simularAporte(
  aporteBrl,
  cenarioId = "A",
  parametros = carregarParametrosPadrao()
) {
  const cenario = resolverCenario(parametros, cenarioId);
  const { regras } = parametros;
  const valorNumerico = normalizarAporte(aporteBrl);

  if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
    return {
      valido: false,
      concluida: false,
      motivo: "Informe um valor em reais maior que zero.",
      aporteBrl: 0,
      cenario,
      iofBrl: 0,
      disponivelCambioBrl: 0,
      cotacaoReferenciaBrl: cenario.cotacaoReferenciaBrl,
      cotacaoEfetivaBrl: roundCents(
        cenario.cotacaoReferenciaBrl * (1 + regras.spreadPercentual)
      ),
      valorConvertidoUsd: 0,
      valorSemSpreadUsd: 0,
      efeitoSpreadUsd: 0,
      taxaEstruturaUsd: 0,
      disponivelCotasUsd: 0,
      cotas: 0,
      valorInvestidoCotasUsd: 0,
      saldoRestanteUsd: 0,
    };
  }

  const aporte = roundCents(valorNumerico);
  const iofBrl = roundCents(aporte * regras.iofSimuladoPercentual);
  const disponivelCambioBrl = roundCents(aporte - iofBrl);
  const cotacaoReferenciaBrl = roundCents(cenario.cotacaoReferenciaBrl);
  const cotacaoEfetivaBrl = roundCents(
    cotacaoReferenciaBrl * (1 + regras.spreadPercentual)
  );
  const valorConvertidoUsd = roundCents(disponivelCambioBrl / cotacaoEfetivaBrl);
  const valorSemSpreadUsd = roundCents(disponivelCambioBrl / cotacaoReferenciaBrl);
  const efeitoSpreadUsd = roundCents(valorSemSpreadUsd - valorConvertidoUsd);
  const minimoNecessarioUsd = roundCents(
    regras.taxaEstruturaUsd + regras.precoInicialCotaUsd
  );

  const origem = {
    versaoTabela: parametros.versaoTabela,
    precisaoCasasDecimais: parametros.precisaoCasasDecimais,
    dataReferencia: parametros.dataReferencia,
    moedaEntrada: regras.moedaEntrada,
    moedaInvestimento: regras.moedaInvestimento,
    iofRotulo: regras.iofRotulo,
    iofSimuladoPercentual: regras.iofSimuladoPercentual,
    spreadPercentual: regras.spreadPercentual,
    taxaEstruturaUsd: regras.taxaEstruturaUsd,
    taxaEstruturaServico: regras.taxaEstruturaServico,
    precoInicialCotaUsd: regras.precoInicialCotaUsd,
    regraArredondamentoMonetario: parametros.regraArredondamentoMonetario,
    regraArredondamentoCotas: regras.regraArredondamentoCotasDescricao,
    destinoSobra: regras.destinoSobra,
  };

  if (valorConvertidoUsd < minimoNecessarioUsd) {
    const motivoNaoConclusao =
      valorConvertidoUsd < regras.taxaEstruturaUsd
        ? `O valor convertido (US$ ${valorConvertidoUsd.toFixed(
            2
          )}) é insuficiente até mesmo para cobrir a taxa da estrutura (US$ ${regras.taxaEstruturaUsd.toFixed(
            2
          )}). Nenhuma compra ou cobrança foi registrada na carteira.`
        : `O valor convertido (US$ ${valorConvertidoUsd.toFixed(
            2
          )}) cobre a taxa da estrutura (US$ ${regras.taxaEstruturaUsd.toFixed(
            2
          )}), mas o restante (US$ ${roundCents(
            valorConvertidoUsd - regras.taxaEstruturaUsd
          ).toFixed(
            2
          )}) é menor que 1 cota inteira (US$ ${regras.precoInicialCotaUsd.toFixed(
            2
          )}). Nenhuma compra ou cobrança foi registrada na carteira.`;

    return {
      valido: true,
      concluida: false,
      mensagem:
        "Com este valor e estas condições, a compra não seria concluída. Veja a conta para entender o motivo.",
      motivoNaoConclusao,
      aporteBrl: aporte,
      cenario,
      iofBrl,
      disponivelCambioBrl,
      cotacaoReferenciaBrl,
      cotacaoEfetivaBrl,
      valorConvertidoUsd,
      valorSemSpreadUsd,
      efeitoSpreadUsd,
      taxaEstruturaUsd: 0,
      taxaEstruturaPrevistaUsd: regras.taxaEstruturaUsd,
      disponivelCotasUsd: 0,
      cotas: 0,
      valorInvestidoCotasUsd: 0,
      saldoRestanteUsd: 0,
      minimoNecessarioUsd,
      origem,
    };
  }

  const taxaEstruturaUsd = roundCents(regras.taxaEstruturaUsd);
  const disponivelCotasUsd = roundCents(valorConvertidoUsd - taxaEstruturaUsd);
  const cotas = Math.floor(disponivelCotasUsd / regras.precoInicialCotaUsd);
  const valorInvestidoCotasUsd = roundCents(cotas * regras.precoInicialCotaUsd);
  const saldoRestanteUsd = roundCents(disponivelCotasUsd - valorInvestidoCotasUsd);

  return {
    valido: true,
    concluida: true,
    aporteBrl: aporte,
    cenario,
    iofBrl,
    disponivelCambioBrl,
    cotacaoReferenciaBrl,
    cotacaoEfetivaBrl,
    valorConvertidoUsd,
    valorSemSpreadUsd,
    efeitoSpreadUsd,
    taxaEstruturaUsd,
    disponivelCotasUsd,
    cotas,
    valorInvestidoCotasUsd,
    saldoRestanteUsd,
    origem,
  };
}

/**
 * Compara o mesmo aporte em dois cenários distintos e destaca exatamente o que mudou.
 * @param {number|string} aporteBrl
 * @param {string} [cenarioIdA="A"]
 * @param {string} [cenarioIdB="B"]
 * @param {object} [parametros]
 * @returns {object}
 */
export function compararCenarios(
  aporteBrl,
  cenarioIdA = "A",
  cenarioIdB = "B",
  parametros = carregarParametrosPadrao()
) {
  const resultadoA = simularAporte(aporteBrl, cenarioIdA, parametros);
  const resultadoB = simularAporte(aporteBrl, cenarioIdB, parametros);

  const diferencaCotacaoReferenciaBrl = roundCents(
    resultadoB.cotacaoReferenciaBrl - resultadoA.cotacaoReferenciaBrl
  );
  const diferencaCotacaoEfetivaBrl = roundCents(
    resultadoB.cotacaoEfetivaBrl - resultadoA.cotacaoEfetivaBrl
  );
  const diferencaDolares = roundCents(
    resultadoB.valorConvertidoUsd - resultadoA.valorConvertidoUsd
  );
  const diferencaCotas = resultadoB.cotas - resultadoA.cotas;
  const diferencaSaldoRestanteUsd = roundCents(
    resultadoB.saldoRestanteUsd - resultadoA.saldoRestanteUsd
  );

  return {
    aporteBrl: resultadoA.aporteBrl,
    cenarioA: resultadoA,
    cenarioB: resultadoB,
    diferencaCotacaoReferenciaBrl,
    diferencaCotacaoEfetivaBrl,
    diferencaDolares,
    diferencaCotas,
    diferencaSaldoRestanteUsd,
    oQueMudou: [
      `Cotação de referência alterada de R$ ${resultadoA.cotacaoReferenciaBrl.toFixed(
        2
      )} para R$ ${resultadoB.cotacaoReferenciaBrl.toFixed(2)} por dólar.`,
      `Cotação efetiva (com spread de ${(
        parametros.regras.spreadPercentual * 100
      ).toFixed(0)}%) passou de R$ ${resultadoA.cotacaoEfetivaBrl.toFixed(
        2
      )} para R$ ${resultadoB.cotacaoEfetivaBrl.toFixed(2)}.`,
      "Alíquota de IOF simulado, taxa fixa da estrutura e preço inicial da cota permaneceram iguais.",
    ],
  };
}

/**
 * Simula a linha do tempo de acontecimentos da carteira a partir de uma compra concluída.
 * Distingue a variação desde a compra da diferença em relação ao aporte original.
 * @param {object} simulacaoInicial
 * @param {object} [parametros]
 * @returns {Array<object>}
 */
export function simularEventosCarteira(
  simulacaoInicial,
  parametros = carregarParametrosPadrao()
) {
  if (!simulacaoInicial?.concluida || simulacaoInicial.cotas <= 0) {
    return [];
  }

  const quantidade = simulacaoInicial.cotas;
  const saldoRestanteUsd = simulacaoInicial.saldoRestanteUsd ?? 0;
  const aporteOriginalBrl = simulacaoInicial.aporteBrl;
  const valorInicialCotasBrl = roundCents(
    quantidade *
      parametros.regras.precoInicialCotaUsd *
      simulacaoInicial.cotacaoReferenciaBrl
  );

  return parametros.eventosCarteira.map((evento) => {
    const valorCotasUsd = roundCents(quantidade * evento.precoCotaUsd);
    const valorCotasBrl = roundCents(valorCotasUsd * evento.cambioReferenciaBrl);
    const patrimonioTotalUsd = roundCents(valorCotasUsd + saldoRestanteUsd);
    const patrimonioTotalIndicativoBrl = roundCents(
      patrimonioTotalUsd * evento.cambioReferenciaBrl
    );

    const variacaoDesdeCompraBrl = roundCents(valorCotasBrl - valorInicialCotasBrl);
    const variacaoDesdeCompraPercentual =
      valorInicialCotasBrl > 0
        ? roundCents((variacaoDesdeCompraBrl / valorInicialCotasBrl) * 100)
        : 0;
    const diferencaVsAporteOriginalBrl = roundCents(
      valorCotasBrl - aporteOriginalBrl
    );

    return {
      ...evento,
      quantidade,
      valorCotasUsd,
      valorCotasBrl,
      saldoRestanteUsd,
      patrimonioTotalUsd,
      patrimonioTotalIndicativoBrl,
      valorInicialCotasBrl,
      aporteOriginalBrl,
      variacaoDesdeCompraBrl,
      variacaoDesdeCompraPercentual,
      diferencaVsAporteOriginalBrl,
      notaExplicativa:
        "Equivalente indicativo pela referência do cenário, antes de eventuais custos de saída.",
    };
  });
}

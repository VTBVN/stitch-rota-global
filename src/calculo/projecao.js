/**
 * Módulo puro para projeção hipotética por faixas de possibilidades.
 * Totalmente separado do simulador principal (não lê KYC nem altera o recibo).
 */

import {
  divRoundHalfUp,
  fatorParaBps,
  fromCents,
  toCents,
} from "./dinheiro.js";

function validarProjecaoConfig(config) {
  if (
    !config ||
    !Array.isArray(config.horizontes) ||
    !Array.isArray(config.cenariosCotaAnual) ||
    !Array.isArray(config.cenariosCambio)
  ) {
    throw new Error("Configuração de projeção hipotética inválida.");
  }
}

/**
 * Calcula faixas hipotéticas (incluindo queda) sem alterar a simulação ou o recibo.
 * @param {object} simulacao
 * @param {{ horizonteId?: string, cambioId?: string }} [opcoes]
 * @param {object} projecaoConfig
 * @returns {object}
 */
export function calcularProjecaoHipotetica(
  simulacao,
  opcoes = {},
  projecaoConfig
) {
  validarProjecaoConfig(projecaoConfig);

  if (!simulacao || !simulacao.concluida || !simulacao.cents || simulacao.cents.cotasBig <= 0n) {
    return {
      valido: false,
      rotuloObrigatorio: projecaoConfig.rotuloObrigatorio,
      versaoTabela: projecaoConfig.versaoTabela,
      motivo: "Conclua uma simulação válida na Parte 1 para explorar cenários hipotéticos.",
      faixas: [],
    };
  }

  const horizonte =
    projecaoConfig.horizontes.find((h) => h.id === opcoes.horizonteId) ||
    projecaoConfig.horizontes[1] ||
    projecaoConfig.horizontes[0];

  const cenarioCambio =
    projecaoConfig.cenariosCambio.find((c) => c.id === opcoes.cambioId) ||
    projecaoConfig.cenariosCambio.find((c) => c.id === "estavel") ||
    projecaoConfig.cenariosCambio[0];

  const cotasBig = simulacao.cents.cotasBig;
  const precoInicialCents = simulacao.cents.precoCotaUsdCents;
  const saldoRestanteUsdCents = simulacao.cents.saldoRestanteUsdCents;
  const aporteCents = simulacao.cents.aporteCents;
  const cambioRefInicialCents = simulacao.cents.cotacaoReferenciaCents;

  const valorInicialCotasBrlCents = divRoundHalfUp(
    cotasBig * precoInicialCents * cambioRefInicialCents,
    100n
  );

  const cambioBps = fatorParaBps(cenarioCambio.variacaoCambio);
  const cambioHipoteticoCents = divRoundHalfUp(
    cambioRefInicialCents * (10000n + cambioBps),
    10000n
  );

  const anos = horizonte.meses / 12;

  const faixas = projecaoConfig.cenariosCotaAnual.map((cen) => {
    const fatorComposto = Math.pow(1 + cen.variacaoAnualUsd, anos);
    const fatorMicro = BigInt(Math.round(fatorComposto * 1_000_000));

    const precoCotaProjetadoUsdCents = divRoundHalfUp(
      precoInicialCents * fatorMicro,
      1_000_000n
    );
    const valorCotasUsdCents = cotasBig * precoCotaProjetadoUsdCents;
    const patrimonioTotalUsdCents = valorCotasUsdCents + saldoRestanteUsdCents;

    const equivalenteCotasBrlCents = divRoundHalfUp(
      valorCotasUsdCents * cambioHipoteticoCents,
      100n
    );
    const equivalenteTotalBrlCents = divRoundHalfUp(
      patrimonioTotalUsdCents * cambioHipoteticoCents,
      100n
    );

    const diferencaVsAporteBrlCents = equivalenteTotalBrlCents - aporteCents;
    const diferencaVsRegistroBrlCents =
      equivalenteCotasBrlCents - valorInicialCotasBrlCents;

    return {
      ...cen,
      precoCotaProjetadoUsd: fromCents(precoCotaProjetadoUsdCents),
      valorCotasUsd: fromCents(valorCotasUsdCents),
      patrimonioTotalUsd: fromCents(patrimonioTotalUsdCents),
      equivalenteCotasBrl: fromCents(equivalenteCotasBrlCents),
      equivalenteTotalBrl: fromCents(equivalenteTotalBrlCents),
      diferencaVsAporteBrl: fromCents(diferencaVsAporteBrlCents),
      diferencaVsRegistroBrl: fromCents(diferencaVsRegistroBrlCents),
      cents: {
        precoCotaProjetadoUsdCents,
        valorCotasUsdCents,
        patrimonioTotalUsdCents,
        equivalenteCotasBrlCents,
        equivalenteTotalBrlCents,
        diferencaVsAporteBrlCents,
        diferencaVsRegistroBrlCents,
      },
    };
  });

  let menorCents = faixas[0].cents.equivalenteTotalBrlCents;
  let maiorCents = faixas[0].cents.equivalenteTotalBrlCents;
  for (const f of faixas) {
    if (f.cents.equivalenteTotalBrlCents < menorCents) {
      menorCents = f.cents.equivalenteTotalBrlCents;
    }
    if (f.cents.equivalenteTotalBrlCents > maiorCents) {
      maiorCents = f.cents.equivalenteTotalBrlCents;
    }
  }

  return {
    valido: true,
    versaoTabela: projecaoConfig.versaoTabela,
    rotuloObrigatorio: projecaoConfig.rotuloObrigatorio,
    horizonte,
    cenarioCambio,
    cotas: Number(cotasBig),
    cotasBig,
    aporteBrl: fromCents(aporteCents),
    valorInicialCotasBrl: fromCents(valorInicialCotasBrlCents),
    cambioHipoteticoBrl: fromCents(cambioHipoteticoCents),
    menorBrl: fromCents(menorCents),
    maiorBrl: fromCents(maiorCents),
    faixas,
    cents: {
      aporteCents,
      valorInicialCotasBrlCents,
      cambioHipoteticoCents,
      menorCents,
      maiorCents,
      saldoRestanteUsdCents,
    },
  };
}

/**
 * Garante conversão segura para uso quando apenas números foram serializados.
 */
export function normalizarCentsProjecao(valor) {
  return toCents(valor);
}

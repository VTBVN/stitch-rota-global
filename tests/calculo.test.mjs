import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  divRoundHalfUp,
  formatarMoeda,
  parseValorMonetario,
} from "../src/calculo/dinheiro.js";
import {
  compararCenarios,
  gerarReciboTexto,
  simularAporte,
  simularEventosCarteira,
} from "../src/calculo/simulador.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("Tabela obrigatória Cenário A (câmbio 5,10): 1.020, 5.100 e 10.200", () => {
  const c1 = simularAporte(1020, "A", parametros);
  assert.equal(c1.concluida, true);
  assert.equal(c1.iofBrl, 10.2);
  assert.equal(c1.disponivelCambioBrl, 1009.8);
  assert.equal(c1.valorConvertidoUsd, 198.0);
  assert.equal(c1.taxaEstruturaUsd, 10.0);
  assert.equal(c1.disponivelCotasUsd, 188.0);
  assert.equal(c1.cotas, 18);
  assert.equal(c1.saldoRestanteUsd, 8.0);

  const c2 = simularAporte(5100, "A", parametros);
  assert.equal(c2.concluida, true);
  assert.equal(c2.iofBrl, 51.0);
  assert.equal(c2.disponivelCambioBrl, 5049.0);
  assert.equal(c2.valorConvertidoUsd, 990.0);
  assert.equal(c2.taxaEstruturaUsd, 10.0);
  assert.equal(c2.disponivelCotasUsd, 980.0);
  assert.equal(c2.cotas, 98);
  assert.equal(c2.saldoRestanteUsd, 0.0);

  const c3 = simularAporte(10200, "A", parametros);
  assert.equal(c3.concluida, true);
  assert.equal(c3.iofBrl, 102.0);
  assert.equal(c3.disponivelCambioBrl, 10098.0);
  assert.equal(c3.valorSemSpreadUsd, 2019.6);
  assert.equal(c3.valorConvertidoUsd, 1980.0);
  assert.equal(c3.efeitoSpreadUsd, 39.6);
  assert.equal(c3.taxaEstruturaUsd, 10.0);
  assert.equal(c3.disponivelCotasUsd, 1970.0);
  assert.equal(c3.cotas, 197);
  assert.equal(c3.saldoRestanteUsd, 0.0);
  assert.equal(c3.origem.versaoTabela, "1.0.0");
});

test("Cenário B com R$ 10.200,00 (179 cotas) e comparação A × B", () => {
  const b = simularAporte(10200, "B", parametros);
  assert.equal(b.concluida, true);
  assert.equal(b.cotacaoReferenciaBrl, 5.5);
  assert.equal(b.cotacaoEfetivaBrl, 5.61);
  assert.equal(b.valorConvertidoUsd, 1800.0);
  assert.equal(b.disponivelCotasUsd, 1790.0);
  assert.equal(b.cotas, 179);
  assert.equal(b.saldoRestanteUsd, 0.0);

  const comp = compararCenarios(10200, "A", "B", parametros);
  assert.equal(comp.diferencaCotas, -18);
  assert.equal(comp.diferencaDolares, -180.0);
  assert.equal(comp.diferencaCotacaoReferenciaBrl, 0.5);
  assert.equal(comp.diferencaCotacaoEfetivaBrl, 0.51);
});

test("Entradas zero, negativas, vazias e texto não numérico", () => {
  for (const invalido of [
    0,
    -1,
    -1020,
    "",
    "   ",
    "abc",
    "R$ dez",
    "10,20,30",
    "10.20.30",
    null,
    undefined,
    true,
    {},
    [],
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    const res = simularAporte(invalido, "A", parametros);
    assert.equal(res.valido, false, `Esperava inválido para ${String(invalido)}`);
    assert.equal(res.concluida, false);
    assert.equal(res.cotas, 0);
    assert.equal(res.taxaEstruturaUsd, 0);
    assert.equal(res.saldoRestanteUsd, 0);
  }
});

test("Fronteira exata abaixo e acima de US$ 20,00 convertidos (R$ 103,00 vs R$ 103,01)", () => {
  // Abaixo da tarifa (US$ 10,00)
  const abaixoTarifa = simularAporte(40, "A", parametros);
  assert.equal(abaixoTarifa.valido, true);
  assert.equal(abaixoTarifa.concluida, false);
  assert.ok(abaixoTarifa.valorConvertidoUsd < 10);
  assert.equal(abaixoTarifa.taxaEstruturaUsd, 0);
  assert.equal(abaixoTarifa.cotas, 0);

  // Logo abaixo de US$ 20,00 convertidos: R$ 103,00 -> IOF 1,03 -> 101,97 -> US$ 19,99
  const logoAbaixo = simularAporte("103,00", "A", parametros);
  assert.equal(logoAbaixo.valido, true);
  assert.equal(logoAbaixo.concluida, false);
  assert.equal(logoAbaixo.valorConvertidoUsd, 19.99);
  assert.equal(logoAbaixo.taxaEstruturaUsd, 0);
  assert.equal(logoAbaixo.cotas, 0);
  assert.equal(logoAbaixo.saldoRestanteUsd, 0);

  // Logo acima / exato no limite de US$ 20,00: R$ 103,01 -> IOF 1,03 -> 101,98 -> US$ 20,00
  const logoAcima = simularAporte("103.01", "A", parametros);
  assert.equal(logoAcima.valido, true);
  assert.equal(logoAcima.concluida, true);
  assert.equal(logoAcima.valorConvertidoUsd, 20.0);
  assert.equal(logoAcima.taxaEstruturaUsd, 10.0);
  assert.equal(logoAcima.disponivelCotasUsd, 10.0);
  assert.equal(logoAcima.cotas, 1);
  assert.equal(logoAcima.saldoRestanteUsd, 0.0);
});

test("Entrada aceita formatos com vírgula e ponto decimal", () => {
  const formatosEquivalentes = [
    "10200",
    "10200,00",
    "10.200,00",
    "10200.00",
    "R$ 10.200,00",
    "10,200.00",
  ];
  for (const entrada of formatosEquivalentes) {
    const res = simularAporte(entrada, "A", parametros);
    assert.equal(res.concluida, true);
    assert.equal(res.aporteBrl, 10200);
    assert.equal(res.cotas, 197);
  }

  assert.equal(parseValorMonetario("1020,5").cents, 102050n);
  assert.equal(parseValorMonetario("1020.5").cents, 102050n);
  assert.equal(parseValorMonetario("1.020").cents, 102000n);
});

test("Valores muito grandes mantêm precisão exata em centavos BigInt", () => {
  const res = simularAporte("1.000.000.000,00", "A", parametros);
  assert.equal(res.valido, true);
  assert.equal(res.concluida, true);

  const {
    cotasBig,
    precoCotaUsdCents,
    taxaEstruturaUsdCents,
    saldoRestanteUsdCents,
    valorConvertidoUsdCents,
  } = res.cents;

  assert.equal(
    cotasBig * precoCotaUsdCents + taxaEstruturaUsdCents + saldoRestanteUsdCents,
    valorConvertidoUsdCents
  );
  assert.equal(formatarMoeda(res.cents.aporteCents, "BRL"), "R$ 1.000.000.000,00");
});

test("Propriedade invariante: cotas × 10 + 10 + sobra === convertido em múltiplos aportes", () => {
  const aportes = [
    "103,01",
    "120,00",
    "250,55",
    "500,00",
    "999,99",
    "1020,00",
    "1400,00",
    "2040,00",
    "3333,33",
    "5100,00",
    "7777,77",
    "10200,00",
    "25000,00",
    "99999,95",
    "1500000,00",
  ];

  for (const cenarioId of ["A", "B"]) {
    for (const aporte of aportes) {
      const res = simularAporte(aporte, cenarioId, parametros);
      if (res.concluida) {
        const {
          cotasBig,
          precoCotaUsdCents,
          taxaEstruturaUsdCents,
          saldoRestanteUsdCents,
          valorConvertidoUsdCents,
        } = res.cents;
        assert.equal(
          cotasBig * precoCotaUsdCents +
            taxaEstruturaUsdCents +
            saldoRestanteUsdCents,
          valorConvertidoUsdCents,
          `Falha na invariante para aporte=${aporte} cenário=${cenarioId}`
        );
      }
    }
  }
});

test("Carteira simulada com 197 cotas reproduz exatamente os 4 acontecimentos", () => {
  const compra = simularAporte(10200, "A", parametros);
  const eventos = simularEventosCarteira(compra, parametros);

  assert.equal(eventos.length, 4);
  assert.deepEqual(
    eventos.map((e) => e.valorCotasBrl),
    [9850.0, 10835.0, 8865.0, 9751.5]
  );
  assert.equal(eventos[3].variacaoDesdeCompraPercentual, -1);
  assert.equal(eventos[3].variacaoDesdeCompraBrl, -98.5);
  assert.equal(eventos[3].diferencaVsAporteOriginalBrl, -448.5);
});

test("Aritmética half-up e recibo em texto com aviso obrigatório e versão", () => {
  assert.equal(divRoundHalfUp(201n, 2n), 101n);
  assert.equal(divRoundHalfUp(199n, 2n), 100n);

  const compra = simularAporte(10200, "A", parametros);
  const texto = gerarReciboTexto(compra, parametros);
  assert.ok(texto.includes(parametros.aviso));
  assert.ok(texto.includes(`v${parametros.versaoTabela}`));
  assert.ok(texto.includes("197 cota(s)"));
});

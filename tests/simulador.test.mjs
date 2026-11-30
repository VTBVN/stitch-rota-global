import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  roundCents,
  simularAporte,
  compararCenarios,
  simularEventosCarteira,
} from "../src/engine/simulador.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("Cenário A com aporte de R$ 1.020,00 (18 cotas e US$ 8,00 de sobra)", () => {
  const res = simularAporte(1020, "A", parametros);

  assert.equal(res.valido, true);
  assert.equal(res.concluida, true);
  assert.equal(res.iofBrl, 10.2);
  assert.equal(res.disponivelCambioBrl, 1009.8);
  assert.equal(res.cotacaoEfetivaBrl, 5.1);
  assert.equal(res.valorConvertidoUsd, 198.0);
  assert.equal(res.taxaEstruturaUsd, 10.0);
  assert.equal(res.disponivelCotasUsd, 188.0);
  assert.equal(res.cotas, 18);
  assert.equal(res.saldoRestanteUsd, 8.0);
});

test("Cenário A com aporte de R$ 5.100,00 (98 cotas e US$ 0,00 de sobra)", () => {
  const res = simularAporte(5100, "A", parametros);

  assert.equal(res.valido, true);
  assert.equal(res.concluida, true);
  assert.equal(res.iofBrl, 51.0);
  assert.equal(res.disponivelCambioBrl, 5049.0);
  assert.equal(res.valorConvertidoUsd, 990.0);
  assert.equal(res.taxaEstruturaUsd, 10.0);
  assert.equal(res.disponivelCotasUsd, 980.0);
  assert.equal(res.cotas, 98);
  assert.equal(res.saldoRestanteUsd, 0.0);
});

test("Cenário A com aporte de R$ 10.200,00 (197 cotas e efeito do spread em USD)", () => {
  const res = simularAporte(10200, "A", parametros);

  assert.equal(res.valido, true);
  assert.equal(res.concluida, true);
  assert.equal(res.iofBrl, 102.0);
  assert.equal(res.disponivelCambioBrl, 10098.0);
  assert.equal(res.valorSemSpreadUsd, 2019.6);
  assert.equal(res.valorConvertidoUsd, 1980.0);
  assert.equal(res.efeitoSpreadUsd, 39.6);
  assert.equal(res.taxaEstruturaUsd, 10.0);
  assert.equal(res.disponivelCotasUsd, 1970.0);
  assert.equal(res.cotas, 197);
  assert.equal(res.saldoRestanteUsd, 0.0);
});

test("Cenário B com aporte de R$ 10.200,00 (179 cotas) e comparação A vs B", () => {
  const resB = simularAporte(10200, "B", parametros);

  assert.equal(resB.valido, true);
  assert.equal(resB.concluida, true);
  assert.equal(resB.cotacaoEfetivaBrl, 5.61);
  assert.equal(resB.valorConvertidoUsd, 1800.0);
  assert.equal(resB.disponivelCotasUsd, 1790.0);
  assert.equal(resB.cotas, 179);
  assert.equal(resB.saldoRestanteUsd, 0.0);

  const comp = compararCenarios(10200, "A", "B", parametros);
  assert.equal(comp.diferencaCotas, -18);
  assert.equal(comp.diferencaDolares, -180.0);
  assert.equal(comp.diferencaCotacaoReferenciaBrl, 0.5);
  assert.equal(comp.diferencaCotacaoEfetivaBrl, 0.51);
});

test("Tratamento de entradas inválidas, zero e aportes insuficientes", () => {
  for (const entradaInvalida of [0, -100, null, undefined, "", Number.NaN]) {
    const res = simularAporte(entradaInvalida, "A", parametros);
    assert.equal(res.valido, false);
    assert.equal(res.concluida, false);
    assert.equal(res.cotas, 0);
    assert.equal(res.taxaEstruturaUsd, 0);
    assert.equal(res.saldoRestanteUsd, 0);
  }

  const insuficiente = simularAporte(50, "A", parametros);
  assert.equal(insuficiente.valido, true);
  assert.equal(insuficiente.concluida, false);
  assert.equal(
    insuficiente.mensagem,
    "Com este valor e estas condições, a compra não seria concluída. Veja a conta para entender o motivo."
  );
  assert.equal(insuficiente.cotas, 0);
  assert.equal(insuficiente.taxaEstruturaUsd, 0);
  assert.equal(insuficiente.saldoRestanteUsd, 0);
});

test("Linha do tempo da carteira com 197 cotas reproduz os 4 acontecimentos oficiais", () => {
  const compraInicial = simularAporte(10200, "A", parametros);
  const eventos = simularEventosCarteira(compraInicial, parametros);

  assert.equal(eventos.length, 4);
  assert.deepEqual(
    eventos.map((e) => e.valorCotasBrl),
    [9850.0, 10835.0, 8865.0, 9751.5]
  );

  assert.equal(eventos[3].variacaoDesdeCompraPercentual, -1);
  assert.equal(eventos[3].variacaoDesdeCompraBrl, -98.5);
  assert.equal(eventos[3].diferencaVsAporteOriginalBrl, -448.5);
});

test("roundCents mantém precisão de centavos em divisões e multiplicações", () => {
  assert.equal(roundCents(1.005), 1.01);
  assert.equal(roundCents(10098 / 5.61), 1800);
  assert.equal(roundCents(2019.6 - 1980), 39.6);
});

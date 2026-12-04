import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseValorMonetario, toCents, formatarMoeda } from "../dinheiro.js";
import {
  simularAporte,
  compararCenarios,
  gerarReciboTexto,
} from "../simulador.js";
import { newPosition, summarize, valuePosition } from "../carteira.js";

const p = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("Número e texto arredondam uma única vez; notação científica numérica funciona", () => {
  for (const [numero, texto, cents] of [
    [103.0049999, "103,0049999", 10300n],
    [1.005, "1,005", 101n],
    [1e-7, "0,0000001", 0n],
    [1e21, "1000000000000000000000", 10n ** 23n],
  ]) {
    assert.equal(parseValorMonetario(numero).cents, cents);
    assert.equal(parseValorMonetario(texto).cents, cents);
    assert.equal(toCents(numero), cents);
    if (texto === "103,0049999") {
      assert.equal(parseValorMonetario("103.0049999").cents, cents);
    }
  }
});

test("Apresentação, recibo e comparação preservam centavos e cotas além de Number", () => {
  for (const entrada of [
    "90071992547409,93",
    "1000000000000000000,00",
    "1" + "0".repeat(310),
  ]) {
    const a = simularAporte(entrada, "A", p);
    const b = simularAporte(entrada, "B", p);
    assert.equal(toCents(a.aporteBrl), a.cents.aporteCents);
    assert.equal(toCents(a.valorConvertidoUsd), a.cents.valorConvertidoUsdCents);
    assert.equal(BigInt(a.cotas), a.cents.cotasBig);
    assert.equal(
      BigInt(compararCenarios(entrada, "A", "B", p).diferencaCotas),
      b.cents.cotasBig - a.cents.cotasBig
    );
    assert.ok(gerarReciboTexto(a, p).includes(`${a.cents.cotasBig} cota(s)`));
    assert.ok(
      gerarReciboTexto(a, p).includes(
        formatarMoeda(a.cents.valorConvertidoUsdCents, "USD")
      )
    );
    assert.equal(toCents(parseValorMonetario(entrada).numero), a.cents.aporteCents);
  }
});

test("Carteira valoriza cotas e saldo residual em BigInt sob eventos independentes", () => {
  const sim197 = simularAporte(10200, "A", p);
  const pos197 = newPosition(sim197, p, "pos-197", "2026-11-30T12:00:00.000Z");
  const both197 = valuePosition(pos197, "both");
  assert.equal(both197.initialBrl, 985000n);
  assert.equal(both197.totalBrl, 975150n);
  assert.equal(both197.market, -9850n);
  assert.equal(both197.vsDeposit, -44850n);

  // R$ 1.020,00 -> 18 cotas (US$ 180) + US$ 8,00 de saldo residual
  const simSobra = simularAporte(1020, "A", p);
  const posSobra = newPosition(simSobra, p, "pos-18", "2026-11-30T12:05:00.000Z");
  const bothSobra = valuePosition(posSobra, "both");
  // Cotas: 18 * US$ 11,00 = US$ 198,00; saldo livre segue US$ 8,00 -> total US$ 206,00 a R$ 4,50 = R$ 927,00
  assert.equal(bothSobra.invested, 19800n);
  assert.equal(bothSobra.totalUsd, 20600n);
  assert.equal(bothSobra.totalBrl, 92700n);

  const resumo = summarize([pos197, posSobra], "both");
  assert.equal(resumo.brl, 975150n + 92700n);
  assert.equal(resumo.residual, 800n);
});

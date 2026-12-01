import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gerarReciboTexto, simularAporte } from "../src/calculo/simulador.js";
import { calcularProjecaoHipotetica } from "../src/calculo/projecao.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);
const projecaoRaw = readFileSync(
  new URL("../data/projecao.json", import.meta.url),
  "utf8"
);
const projecaoConfig = JSON.parse(projecaoRaw);

test("projecao.json possui versão, rótulo obrigatório, cenário negativo e zero linguagem de promessa", () => {
  assert.equal(projecaoConfig.versaoTabela, "1.0.0");
  assert.equal(
    projecaoConfig.rotuloObrigatorio,
    "Projeção hipotética com números inventados para ensinar. Não é previsão nem promessa de retorno."
  );

  const temNegativo = projecaoConfig.cenariosCotaAnual.some(
    (c) => c.variacaoAnualUsd < 0
  );
  assert.equal(temNegativo, true);

  for (const proibido of [
    "rendimento garantido",
    "melhor opção",
    "investimento real",
    "recomendação de compra",
  ]) {
    assert.equal(projecaoRaw.toLowerCase().includes(proibido), false);
  }
});

test("Módulo de projeção não importa APIs de Node nem referencia KYC", () => {
  const codigo = readFileSync(
    new URL("../src/calculo/projecao.js", import.meta.url),
    "utf8"
  );
  assert.equal(/kyc-documentos|fetch\(/i.test(codigo), false);
  assert.equal(/from\s+["']node:/i.test(codigo), false);
});

test("Projeção hipotética calcula centavos corretamente, inclui perdas e preserva o recibo intacto", () => {
  const sim = simularAporte("10.200,00", "A", parametros);
  const reciboAntes = gerarReciboTexto(sim, parametros);
  const snapshotAntes = structuredClone(sim);

  const proj1a = calcularProjecaoHipotetica(
    sim,
    { horizonteId: "1a", cambioId: "estavel" },
    projecaoConfig
  );

  assert.equal(proj1a.valido, true);
  assert.equal(proj1a.faixas.length, 4);
  assert.equal(proj1a.cambioHipoteticoBrl, 5.0);
  assert.equal(proj1a.valorInicialCotasBrl, 9850.0);

  // Em 1 ano com dólar estável e cota a -8%: US$ 9,20 * 197 * 5,00 = R$ 9.062,00
  const neg = proj1a.faixas.find((f) => f.id === "negativo");
  assert.equal(neg.precoCotaProjetadoUsd, 9.2);
  assert.equal(neg.equivalenteTotalBrl, 9062.0);
  assert.ok(neg.diferencaVsRegistroBrl < 0);

  // Em 1 ano com dólar estável e cota a +10%: US$ 11,00 * 197 * 5,00 = R$ 10.835,00
  const oti = proj1a.faixas.find((f) => f.id === "otimista");
  assert.equal(oti.precoCotaProjetadoUsd, 11.0);
  assert.equal(oti.equivalenteTotalBrl, 10835.0);

  assert.ok(proj1a.menorBrl < proj1a.maiorBrl);

  // Alavanca de câmbio em queda (-10% -> R$ 4,50) reduz o equivalente em BRL
  const projQuedaDolar = calcularProjecaoHipotetica(
    sim,
    { horizonteId: "1a", cambioId: "queda" },
    projecaoConfig
  );
  assert.equal(projQuedaDolar.cambioHipoteticoBrl, 4.5);
  // Com cota +10% e dólar -10%, repete o 4º acontecimento: R$ 9.751,50
  const otiQuedaDolar = projQuedaDolar.faixas.find((f) => f.id === "otimista");
  assert.equal(otiQuedaDolar.equivalenteTotalBrl, 9751.5);

  // Recibo e simulação original permanecem rigorosamente idênticos
  assert.equal(gerarReciboTexto(sim, parametros), reciboAntes);
  assert.deepEqual(sim, snapshotAntes);
});

test("Projeção retorna inválido quando a simulação não foi concluída", () => {
  const simInvalida = simularAporte("50,00", "A", parametros);
  const res = calcularProjecaoHipotetica(simInvalida, {}, projecaoConfig);
  assert.equal(res.valido, false);
  assert.deepEqual(res.faixas, []);
});

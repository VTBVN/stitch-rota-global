import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { simularAporte } from "../src/calculo/simulador.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);
const kycRaw = readFileSync(
  new URL("../data/kyc-documentos.json", import.meta.url),
  "utf8"
);
const kycData = JSON.parse(kycRaw);

test("Módulo de cálculo não lê KYC nem importa APIs exclusivas de Node.js", () => {
  const calculoDir = new URL("../src/calculo/", import.meta.url);
  const arquivos = readdirSync(calculoDir).filter((f) => f.endsWith(".js"));
  assert.ok(arquivos.length >= 2);

  for (const arquivo of arquivos) {
    const conteudo = readFileSync(new URL(arquivo, calculoDir), "utf8");
    assert.equal(
      /kyc-documentos|fetch\(/i.test(conteudo),
      false,
      `${arquivo} não pode ler kyc-documentos nem fazer fetch`
    );
    assert.equal(
      /from\s+["']node:/i.test(conteudo),
      false,
      `${arquivo} não pode depender de módulos node:*`
    );
  }
});

test("data/kyc-documentos.json usa TESTE-001, não tem CPF e contempla os 3 casos", () => {
  assert.equal(kycData.impactaCustos, false);
  assert.equal(kycData.separadoDoCalculo, true);
  assert.deepEqual(kycData.statusPermitidos, [
    "recebido",
    "pendente",
    "precisa de revisão",
  ]);

  // Garante ausência de CPF no formato XXX.XXX.XXX-XX ou 11 dígitos seguidos
  assert.equal(/\d{3}\.\d{3}\.\d{3}-\d{2}/.test(kycRaw), false);
  assert.equal(/\b\d{11}\b/.test(kycRaw), false);

  for (const doc of kycData.documentos) {
    assert.equal(doc.dadosFicticios.identificador, "TESTE-001");
    assert.equal(doc.impactaCustos, false);
    assert.ok(kycData.statusPermitidos.includes(doc.status));
  }

  assert.deepEqual(
    kycData.casosTesteKyc.map((c) => c.id),
    ["todos_presentes", "comprovante_ausente", "dados_inconsistentes"]
  );

  for (const caso of kycData.casosTesteKyc) {
    assert.equal(caso.identificador, "TESTE-001");
    assert.equal(caso.impactaCustos, false);
    for (const estado of Object.values(caso.estados)) {
      assert.ok(kycData.statusPermitidos.includes(estado.status));
    }
  }
});

test("Resultado do cálculo financeiro é idêntico nos 3 casos de KYC", () => {
  const assinaturaBase = simularAporte("10.200,00", "A", parametros);

  const resultadosPorCaso = kycData.casosTesteKyc.map((caso) => {
    // O motor de cálculo não recebe nem consulta o caso KYC
    assert.equal(caso.impactaCustos, false);
    const sim = simularAporte("10.200,00", "A", parametros);
    return {
      casoId: caso.id,
      cotas: sim.cotas,
      iofBrl: sim.iofBrl,
      taxaEstruturaUsd: sim.taxaEstruturaUsd,
      saldoRestanteUsd: sim.saldoRestanteUsd,
      valorConvertidoUsd: sim.valorConvertidoUsd,
    };
  });

  for (const r of resultadosPorCaso) {
    assert.equal(r.cotas, assinaturaBase.cotas);
    assert.equal(r.iofBrl, assinaturaBase.iofBrl);
    assert.equal(r.taxaEstruturaUsd, assinaturaBase.taxaEstruturaUsd);
    assert.equal(r.saldoRestanteUsd, assinaturaBase.saldoRestanteUsd);
    assert.equal(r.valorConvertidoUsd, assinaturaBase.valorConvertidoUsd);
  }
});

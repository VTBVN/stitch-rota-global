import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  STEP_IDS,
  canEnterStep,
  firstPendingStep,
  completeStep,
  restartJourney,
} from "../jornada.js";
import { lessons, judgeGame, lessonContext } from "../licoes.js";
import {
  RECEIPT_ORDER,
  receiptProgress,
  addReceiptStep,
  receiptRows,
} from "../recibo.js";
import { answerQuestion } from "../perguntas.js";
import {
  emptyState,
  normalizeState,
  minimumDeposit,
  newPosition,
  mergePositions,
} from "../carteira.js";
import { simularAporte } from "../simulador.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("Jornada sequencial possui 6 paradas e reiniciar mantém histórico da carteira", () => {
  assert.deepEqual(STEP_IDS, [
    "iof",
    "cotacao",
    "spread",
    "conversao",
    "taxa",
    "cotas",
  ]);

  let learning = {};
  assert.equal(canEnterStep(learning, "iof"), true);
  assert.equal(canEnterStep(learning, "cotacao"), false);
  assert.equal(firstPendingStep(learning), "iof");

  // Não conclui se acertou === false
  assert.deepEqual(completeStep(learning, "iof", false), {});

  for (let i = 0; i < STEP_IDS.length; i++) {
    const id = STEP_IDS[i];
    assert.equal(firstPendingStep(learning), id);
    learning = completeStep(learning, id, true);
    if (i + 1 < STEP_IDS.length) {
      assert.equal(canEnterStep(learning, STEP_IDS[i + 1]), true);
    }
  }
  assert.equal(firstPendingStep(learning), null);

  const estado = {
    ...emptyState(),
    name: "Cecília",
    positions: [{ id: "op-1" }],
    learning,
  };
  const reiniciado = restartJourney(estado);
  assert.deepEqual(reiniciado.learning, {});
  assert.equal(reiniciado.name, "Cecília");
  assert.deepEqual(reiniciado.positions, [{ id: "op-1" }]);
});

test("Lições correspondem às 6 paradas, validam respostas e trazem contexto numérico", () => {
  assert.deepEqual(
    lessons.map((l) => l.id),
    STEP_IDS
  );

  assert.equal(judgeGame("iof", 2), true);
  assert.equal(judgeGame("iof", 1), false);
  assert.equal(judgeGame("cotacao", 5), true);
  assert.equal(judgeGame("spread", "duplicated"), true);
  assert.equal(judgeGame("conversao", "100,divide,5"), true);
  assert.equal(judgeGame("taxa", "small"), true);
  assert.equal(judgeGame("cotas", 4), true);

  const sim = simularAporte(10200, "A", parametros);
  for (const id of STEP_IDS) {
    const ctx = lessonContext(id, sim, parametros);
    assert.ok(ctx, `Contexto ausente para ${id}`);
  }
  assert.equal(lessonContext("iof", sim, parametros).cost, 10200n);
  assert.equal(lessonContext("taxa", sim, parametros).cost, 1000n);
});

test("Construtor do recibo valida ordem exata, registra apoio ao errar e gera 7 linhas", () => {
  assert.deepEqual(RECEIPT_ORDER, [
    "imposto",
    "preco",
    "troca",
    "servico",
    "cotas",
    "sobra",
  ]);

  let prog = receiptProgress(null);
  assert.equal(prog.complete, false);
  assert.equal(prog.assisted, false);

  // Passo fora de ordem marca apoio sem avançar
  prog = addReceiptStep(prog, "servico");
  assert.equal(prog.accepted, false);
  assert.equal(prog.assisted, true);
  assert.deepEqual(prog.order, []);

  for (const passo of RECEIPT_ORDER) {
    prog = addReceiptStep(prog, passo);
    assert.equal(prog.accepted, true);
  }
  assert.equal(prog.complete, true);

  const sim = simularAporte(1020, "A", parametros);
  const rows = receiptRows(sim, parametros);
  assert.deepEqual(
    rows.map((r) => r.id),
    ["inicio", ...RECEIPT_ORDER]
  );
  assert.ok(rows[6].text.includes("US$ 8,00"));
});

test("Central de dúvidas responde com base nos parâmetros e recusa previsões de mercado", () => {
  const semSim = answerQuestion("Qual foi o IOF?", null);
  assert.ok(semSim.text.includes("Primeiro faça uma simulação"));

  const sim = simularAporte(10200, "A", parametros);
  assert.ok(answerQuestion("Qual é o IOF?", sim).text.includes("R$ 102,00"));
  assert.ok(answerQuestion("O spread foi cobrado duas vezes?", sim).text.includes("Não cobramos"));
  assert.ok(answerQuestion("Quanto custa a taxa da estrutura?", sim).text.includes("US$ 10,00"));
  assert.ok(answerQuestion("Onde ficou a sobra?", sim).text.includes("197 cotas"));
  assert.ok(answerQuestion("Pendência no KYC gera multa?", sim).text.includes("não cria uma taxa"));
  assert.ok(
    answerQuestion("A cota subiu e o dólar caiu, rendeu quanto?", sim).text.includes("0,99")
  );

  const previsao = answerQuestion("Vai subir amanhã? Devo comprar agora?", sim);
  assert.ok(previsao.text.includes("Não tenho uma previsão"));

  const fora = answerQuestion("Qual a receita de bolo de cenoura?", sim);
  assert.ok(fora.text.includes("Não encontrei uma resposta segura"));
});

test("Carteira normaliza estado, calcula aporte mínimo em R$ 103,01 e mescla posições sem duplicar", () => {
  assert.equal(minimumDeposit(parametros, "A"), 10301n);

  const limpo = normalizeState({ version: 1 });
  assert.deepEqual(limpo, emptyState());

  const simA = simularAporte(10200, "A", parametros);
  const simB = simularAporte(5100, "A", parametros);
  const p1 = newPosition(simA, parametros, "id-1", "2026-11-30T10:00:00.000Z");
  const p2 = newPosition(simB, parametros, "id-2", "2026-12-01T10:00:00.000Z");
  const p1Remoto = { ...p1, title: "Remota" };

  const mescladas = mergePositions([p1], [p1Remoto, p2]);
  assert.deepEqual(
    mescladas.map((p) => p.id),
    ["id-2", "id-1"]
  );
  // Registro local prevalece ao mesclar mesmo ID
  assert.equal(mescladas[1].title, p1.title);
});

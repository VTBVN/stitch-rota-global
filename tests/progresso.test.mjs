import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gerarReciboTexto, simularAporte } from "../src/calculo/simulador.js";
import {
  apagarProgressoLocal,
  atualizarPreferencias,
  calcularXpAtividade,
  carregarProgressoLocal,
  CHAVE_STORAGE,
  concluirNo,
  criarProgressoInicial,
  entrarNo,
  obterEstadoNo,
  ORDEM_NOS_TRILHA,
  pularNo,
  registrarAcerto,
  registrarErro,
  salvarProgressoLocal,
} from "../src/progresso/progresso.js";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("calcularXpAtividade reduz XP levemente por pistas e nunca negativa", () => {
  assert.equal(calcularXpAtividade(0), 20);
  assert.equal(calcularXpAtividade(1), 15);
  assert.equal(calcularXpAtividade(2), 10);
  assert.equal(calcularXpAtividade(3), 5);
  assert.equal(calcularXpAtividade(9), 5);
});

test("Estado inicial mantém som desligado, guia visível e primeiro nó disponível", () => {
  const inicial = criarProgressoInicial();
  assert.equal(inicial.xp, 0);
  assert.equal(inicial.sequenciaAcertos, 0);
  assert.equal(inicial.preferencias.somAtivo, false);
  assert.equal(inicial.preferencias.ocultarGuia, false);
  assert.equal(obterEstadoNo(inicial, "iof"), "disponivel");
  assert.equal(obterEstadoNo(inicial, "cambio"), "bloqueado");
});

test("Acerto soma XP sem duplicar e erro apenas reinicia sequência sem punição", () => {
  let estado = entrarNo(criarProgressoInicial(), "iof");
  assert.equal(obterEstadoNo(estado, "iof"), "em_andamento");

  const r1 = registrarAcerto(estado, {
    atividadeId: "iof-a1",
    moduloId: "iof",
    pistasUsadas: 0,
  });
  estado = r1.progresso;
  assert.equal(r1.xpGanho, 20);
  assert.equal(estado.xp, 20);
  assert.equal(estado.sequenciaAcertos, 1);
  assert.ok(estado.conquistas.includes("sem_pistas"));

  // Repetir a mesma atividade não duplica XP
  const repetida = registrarAcerto(estado, {
    atividadeId: "iof-a1",
    moduloId: "iof",
    pistasUsadas: 0,
  });
  assert.equal(repetida.xpGanho, 0);
  assert.equal(repetida.progresso.xp, 20);

  // Errar reinicia sequência, mas preserva XP, conquistas e nó atual
  const aposErro = registrarErro(repetida.progresso);
  assert.equal(aposErro.sequenciaAcertos, 0);
  assert.equal(aposErro.xp, 20);
  assert.ok(aposErro.conquistas.includes("sem_pistas"));
  assert.equal(obterEstadoNo(aposErro, "iof"), "em_andamento");
});

test("Concluir ou pular desbloqueia o próximo nó e libera todas as 6 conquistas", () => {
  let estado = criarProgressoInicial();

  // 3 acertos seguidos ativam sequencia_3
  for (let i = 1; i <= 3; i++) {
    estado = registrarAcerto(estado, {
      atividadeId: `a-${i}`,
      moduloId: "iof",
      pistasUsadas: i === 1 ? 0 : 1,
    }).progresso;
  }
  assert.ok(estado.conquistas.includes("sequencia_3"));

  estado = concluirNo(estado, "iof", { semPistas: true }).progresso;
  assert.equal(obterEstadoNo(estado, "iof"), "concluido");
  assert.equal(obterEstadoNo(estado, "cambio"), "disponivel");
  assert.ok(estado.conquistas.includes("entendi_iof"));

  estado = concluirNo(estado, "cambio").progresso;
  assert.ok(estado.conquistas.includes("achei_spread"));
  assert.equal(obterEstadoNo(estado, "conversao"), "disponivel");

  // Pular nunca prende e desbloqueia taxa
  estado = pularNo(estado, "conversao");
  assert.equal(obterEstadoNo(estado, "conversao"), "pulado");
  assert.equal(obterEstadoNo(estado, "taxa"), "disponivel");

  estado = concluirNo(estado, "situacao-nova").progresso;
  estado = concluirNo(estado, "recibo").progresso;
  assert.ok(estado.conquistas.includes("situacao_nova"));
  assert.ok(estado.conquistas.includes("recibo_desvendado"));
  assert.equal(estado.conquistas.length, 6);
});

test("Persistência em storage lida com falhas, JSON inválido e apagamento", () => {
  const memoria = new Map();
  const storageBom = {
    getItem: (k) => (memoria.has(k) ? memoria.get(k) : null),
    setItem: (k, v) => memoria.set(k, v),
    removeItem: (k) => memoria.delete(k),
  };

  let est = atualizarPreferencias(criarProgressoInicial(), {
    ocultarGuia: true,
    somAtivo: true,
    tema: "escuro",
  });
  est = registrarAcerto(est, { atividadeId: "t1", moduloId: "iof", pistasUsadas: 0 }).progresso;

  assert.equal(salvarProgressoLocal(storageBom, est), true);
  const restaurado = carregarProgressoLocal(storageBom);
  assert.equal(restaurado.xp, 20);
  assert.equal(restaurado.preferencias.ocultarGuia, true);
  assert.equal(restaurado.preferencias.somAtivo, true);
  assert.equal(restaurado.preferencias.tema, "escuro");

  apagarProgressoLocal(storageBom);
  assert.equal(memoria.has(CHAVE_STORAGE), false);

  // Storage quebrado ou corrompido nunca derruba o app
  const storageQuebrado = {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("Denied");
    },
  };
  assert.equal(salvarProgressoLocal(storageQuebrado, est), false);
  assert.equal(carregarProgressoLocal(storageQuebrado).xp, 0);

  const storageCorrompido = { getItem: () => "{json invalido" };
  assert.equal(carregarProgressoLocal(storageCorrompido).nos[ORDEM_NOS_TRILHA[0]], "disponivel");
});

test("Operações de progresso/XP não interferem no motor financeiro", () => {
  const antes = simularAporte(10200, "A", parametros);
  const reciboAntes = gerarReciboTexto(antes, parametros);
  let est = criarProgressoInicial();
  est = registrarAcerto(est, { atividadeId: "x1", moduloId: "iof", pistasUsadas: 0 }).progresso;
  est = concluirNo(est, "iof", { semPistas: true }).progresso;
  const depois = simularAporte(10200, "A", parametros);
  assert.deepEqual(depois, antes);
  assert.equal(gerarReciboTexto(depois, parametros), reciboAntes);
  assert.equal(est.xp, 30);
});

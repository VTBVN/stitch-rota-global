import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { simularAporte } from "../src/calculo/simulador.js";
import { gerarAbasAprofundamento } from "../src/conteudo/abas.js";
import {
  gerarPistasOndeMudou,
  gerarPistasSituacaoNova,
  obterItensClassificacao,
} from "../src/conteudo/atividades.js";
import {
  explicarDolarVsReais,
  prepararCarteiraReferencia,
} from "../src/conteudo/carteira.js";

const AVISO_OBRIGATORIO =
  "Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.";

const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

test("Aviso obrigatório está presente em parametros.json, index.html e README.md", () => {
  const indexHtml = readFileSync(
    new URL("../index.html", import.meta.url),
    "utf8"
  );
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");

  assert.equal(parametros.aviso, AVISO_OBRIGATORIO);
  assert.ok(indexHtml.includes(AVISO_OBRIGATORIO));
  assert.ok(readme.includes(AVISO_OBRIGATORIO));
});

test("Interface e módulos não usam CDNs ou chamadas externas em tempo de execução", () => {
  // Permite apenas 127.0.0.1 (ajuda local) e o namespace padrão de SVG inline (não faz rede)
  const externaRegex = /https?:\/\/(?!127\.0\.0\.1|www\.w3\.org\/2000\/svg)/i;
  const indexHtml = readFileSync(
    new URL("../index.html", import.meta.url),
    "utf8"
  );
  assert.equal(externaRegex.test(indexHtml), false);

  for (const pasta of [
    "../src/calculo/",
    "../src/conteudo/",
    "../src/progresso/",
    "../src/ui/",
  ]) {
    const dirUrl = new URL(pasta, import.meta.url);
    for (const nome of readdirSync(dirUrl)) {
      const conteudo = readFileSync(new URL(nome, dirUrl), "utf8");
      assert.equal(
        externaRegex.test(conteudo),
        false,
        `${pasta}${nome} não deve conter URLs externas em tempo de execução`
      );
    }
  }
});

test("Abas de aprofundamento respondem exatamente às 5 perguntas em ordem com números reais da simulação", () => {
  const sim = simularAporte(5100, "A", parametros);
  const abas = gerarAbasAprofundamento(sim, parametros);

  assert.deepEqual(
    abas.map((a) => a.id),
    ["iof", "cotacao", "spread", "taxa", "cotas", "arredondamento"]
  );

  const perguntasEsperadas = [
    "O que é?",
    "Por que existe?",
    "Como afeta meu dinheiro?",
    "Por que esse valor pode mudar?",
    "Como foi calculado nesta simulação?",
  ];

  for (const aba of abas) {
    assert.deepEqual(
      aba.perguntas.map((p) => p.pergunta),
      perguntasEsperadas
    );
    for (const p of aba.perguntas) {
      assert.ok(p.resposta.length > 15);
    }
  }

  // Confere que os valores dinâmicos do aporte R$ 5.100 aparecem na pergunta 5
  assert.ok(abas[0].perguntas[4].resposta.includes("R$ 51,00"));
  assert.ok(abas[4].perguntas[4].resposta.includes("98 cota(s)"));
});

test("Atividades, pistas de 3 níveis e situações novas funcionam para todos os desafios", () => {
  const sim = simularAporte(10200, "A", parametros);
  const itens = obterItensClassificacao(sim);
  assert.equal(itens.length, 6);

  for (const nivel of [1, 2, 3]) {
    const pistaOnde = gerarPistasOndeMudou(sim, parametros, nivel);
    assert.equal(pistaOnde.nivel, nivel);
    assert.ok(pistaOnde.texto.length > 20);
  }

  assert.ok(parametros.situacoesNovas.length >= 2);
  for (const desafio of parametros.situacoesNovas) {
    const res = simularAporte(desafio.aporteBrl, desafio.cenarioId, parametros);
    assert.equal(res.concluida, true);
    for (const nivel of [1, 2, 3]) {
      const pistaNova = gerarPistasSituacaoNova(desafio, parametros, nivel);
      assert.equal(pistaNova.nivel, nivel);
      assert.ok(pistaNova.texto.length > 20);
    }
  }
});

test("Conteúdo da carteira explica dólar vs reais e traz os 4 acontecimentos", () => {
  const { simulacaoBase, eventos } = prepararCarteiraReferencia(parametros);
  assert.equal(simulacaoBase.cotas, 197);
  assert.equal(eventos.length, 4);

  const exp = explicarDolarVsReais(eventos);
  assert.equal(exp.titulo, "Por que posso ganhar em dólar e ver uma queda em reais?");
  assert.equal(exp.pontos.length, 3);
  assert.ok(exp.pontos[2].includes("R$ 9.751,50"));
});

import { EXPRESSOES_VALIDAS, MARCA_CONFIG } from "../src/conteudo/marca.js";
import { gerarModulosTrilha, MAPA_LINHA_PARA_MODULO } from "../src/conteudo/trilha.js";

test("Trilha guiada gera 5 módulos ordenados, até 4 frases simples, 5 formatos alternados e 3 pistas", () => {
  const sim = simularAporte(10200, "A", parametros);
  const modulos = gerarModulosTrilha(sim, parametros);

  assert.deepEqual(
    modulos.map((m) => m.id),
    ["iof", "cambio", "conversao", "taxa", "cotas"]
  );
  assert.deepEqual(
    modulos.map((m) => m.atividade.tipo),
    [
      "banco_palavras",
      "verdadeiro_falso",
      "escolha_conta",
      "ordenar_passos",
      "classificar_movimento",
    ]
  );

  const todosTipos = new Set();
  for (const mod of modulos) {
    assert.ok(mod.explicacaoSimples.length >= 2 && mod.explicacaoSimples.length <= 4);
    assert.ok(mod.aprofundamentos.length >= 1);
    assert.ok(Array.isArray(mod.atividades) && mod.atividades.length >= 2);
    assert.ok(Array.isArray(mod.falaGuiaIntro) && mod.falaGuiaIntro.length <= 2);
    assert.ok(Array.isArray(mod.falaGuiaConclusao) && mod.falaGuiaConclusao.length <= 2);
    for (const at of mod.atividades) {
      todosTipos.add(at.tipo);
    }
    assert.deepEqual(
      mod.pistas.map((p) => p.nivel),
      [1, 2, 3]
    );
  }

  for (const formatoEsperado of [
    "banco_palavras",
    "verdadeiro_falso",
    "escolha_conta",
    "ordenar_passos",
    "classificar_movimento",
    "digitar_resultado",
  ]) {
    assert.ok(todosTipos.has(formatoEsperado), `Formato ausente: ${formatoEsperado}`);
  }

  for (const linha of sim.linhasRecibo) {
    assert.ok(MAPA_LINHA_PARA_MODULO[linha.id]);
  }
});

test("Marca centralizada usa grafia Glina, 5 expressões válidas e nenhuma ocorrência de Gina na UI/código", () => {
  assert.equal(MARCA_CONFIG.organizadora, "Glina");
  assert.ok(typeof MARCA_CONFIG.nomeGuia === "string" && MARCA_CONFIG.nomeGuia.length > 0);
  assert.equal(EXPRESSOES_VALIDAS.length, 5);
  for (const exp of EXPRESSOES_VALIDAS) {
    assert.ok(MARCA_CONFIG.arquivosMascote[exp]);
    assert.ok(MARCA_CONFIG.expressoesDescricao[exp]);
  }

  const regexGina = /\bGina\b/i;
  for (const arquivo of ["../index.html", "../README.md", "../data/parametros.json", "../data/projecao.json"]) {
    const conteudo = readFileSync(new URL(arquivo, import.meta.url), "utf8");
    assert.equal(regexGina.test(conteudo), false, `Grafia incorreta encontrada em ${arquivo}`);
  }
  for (const pasta of ["../src/calculo/", "../src/conteudo/", "../src/progresso/", "../src/ui/"]) {
    const dirUrl = new URL(pasta, import.meta.url);
    for (const nome of readdirSync(dirUrl)) {
      const conteudo = readFileSync(new URL(nome, dirUrl), "utf8");
      assert.equal(regexGina.test(conteudo), false, `Grafia incorreta encontrada em ${pasta}${nome}`);
    }
  }
});

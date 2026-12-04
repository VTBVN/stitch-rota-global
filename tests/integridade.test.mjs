import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { simularAporte } from "../simulador.js";
import { gerarAbasAprofundamento } from "../aprofundamento.js";

const AVISO_OBRIGATORIO =
  "Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.";

const raizUrl = new URL("../", import.meta.url);
const parametros = JSON.parse(
  readFileSync(new URL("../data/parametros.json", import.meta.url), "utf8")
);

const jsRaiz = readdirSync(raizUrl).filter((nome) => nome.endsWith(".js"));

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

test("Interface e módulos não usam CDNs nem URLs externas inesperadas em tempo de execução", () => {
  const urlRegex = /https?:\/\/[^\s"'`)<>]+/gi;
  const permitida = (url) =>
    /^https?:\/\/127\.0\.0\.1\b/i.test(url) ||
    /^http:\/\/www\.w3\.org\/2000\/svg\b/i.test(url) ||
    /^https:\/\/github\.com\/VTBVN\/stitch-rota-global\/blob\/main\//i.test(url);

  const indexHtml = readFileSync(
    new URL("../index.html", import.meta.url),
    "utf8"
  );
  assert.deepEqual(indexHtml.match(urlRegex) || [], []);

  const estilos = readFileSync(
    new URL("../estilos.css", import.meta.url),
    "utf8"
  );
  assert.deepEqual(estilos.match(urlRegex) || [], []);

  for (const nome of jsRaiz) {
    const conteudo = readFileSync(new URL(nome, raizUrl), "utf8");
    const encontradas = conteudo.match(urlRegex) || [];
    for (const url of encontradas) {
      // sincronizacao.js traz apenas regex de validação opt-in para supabase.co
      if (nome === "sincronizacao.js" && url.includes("supabase")) continue;
      assert.ok(
        permitida(url),
        `${nome} contém URL externa inesperada: ${url}`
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

  assert.ok(abas[0].perguntas[4].resposta.includes("R$ 51,00"));
  assert.ok(abas[4].perguntas[4].resposta.includes("98 cota(s)"));
});

test("Mascote Cecília possui as 5 expressões em PNG na raiz referenciadas em app.js", () => {
  const appJs = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const arquivosCecilia = [
    "cecilia-neutra.png",
    "cecilia-feliz.png",
    "cecilia-comemorando.png",
    "cecilia-pensativa.png",
    "cecilia-incentivando.png",
  ];

  for (const arquivo of arquivosCecilia) {
    assert.equal(
      existsSync(new URL(`../${arquivo}`, import.meta.url)),
      true,
      `Arquivo da Cecília ausente na raiz: ${arquivo}`
    );
    assert.ok(
      appJs.includes(`./${arquivo}`),
      `app.js deve referenciar ./${arquivo}`
    );
  }
});

test("Grafia correta é Glina (zero Gina), zero resquícios de Lina e pastas antigas removidas", () => {
  const regexGina = /\bGina\b/i;
  const regexLina = /\bLina\b|lina-/i;

  for (const caminho of [
    "../index.html",
    "../README.md",
    "../data/parametros.json",
    "../data/kyc-documentos.json",
  ]) {
    const conteudo = readFileSync(new URL(caminho, import.meta.url), "utf8");
    assert.equal(regexGina.test(conteudo), false, `Grafia Gina em ${caminho}`);
  }

  for (const caminho of ["../index.html", "../README.md", "../estilos.css"]) {
    const conteudo = readFileSync(new URL(caminho, import.meta.url), "utf8");
    assert.equal(regexLina.test(conteudo), false, `Resquício de Lina em ${caminho}`);
  }

  for (const nome of jsRaiz) {
    const conteudo = readFileSync(new URL(nome, raizUrl), "utf8");
    assert.equal(regexGina.test(conteudo), false, `Grafia Gina em ${nome}`);
    assert.equal(regexLina.test(conteudo), false, `Resquício de Lina em ${nome}`);
  }

  for (const removido of [
    "../src",
    "../lina",
    "../data/projecao.json",
    "../Rota_Global_Identidade_Lina.zip",
    "../docs/screenshots",
  ]) {
    assert.equal(
      existsSync(new URL(removido, import.meta.url)),
      false,
      `Artefato de versão antiga deveria ter sido removido: ${removido}`
    );
  }
});

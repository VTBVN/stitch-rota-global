/**
 * Parte 2 — Experiência interativa estilo Duolingo:
 * - Visão 1: Mapa visual de nós em <ol> semântica (bloqueado, disponível, em_andamento, concluído, pulado) + Conquistas.
 * - Visão 2: Lição em telas únicas curtas (explicação simples -> acordeão 5 perguntas -> 2-3 mini-atividades -> conclusão).
 * - Visão 3: Nó especial "Situação nova" (teste central do edital).
 */

import {
  formatarMoeda,
  formatarPercentual,
  parseValorMonetario,
  toCents,
} from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { CATEGORIAS_MOVIMENTO, gerarPistasSituacaoNova } from "../conteudo/atividades.js";
import { obterNomeGuia } from "../conteudo/marca.js";
import { gerarModulosTrilha } from "../conteudo/trilha.js";
import {
  CATALOGO_CONQUISTAS,
  obterEstadoNo,
  ORDEM_NOS_TRILHA,
} from "../progresso/progresso.js";
import { clearAndAppend, el } from "./dom.js";
import { renderBalaoGuia } from "./guia.js";
import { criarIcone } from "./icones.js";
import { renderizarTextoComGlossario } from "./tooltip.js";

const ICONE_PERGUNTA = ["info", "escudo", "troca", "cotacao", "compra"];

const ESTADO_META = {
  bloqueado: { rotulo: "Bloqueado", icone: "cadeado" },
  disponivel: { rotulo: "Disponível", icone: "play" },
  em_andamento: { rotulo: "Em andamento", icone: "estrela" },
  concluido: { rotulo: "Concluído", icone: "sucesso" },
  pulado: { rotulo: "Pulado", icone: "pular" },
};

const NOMES_CONQUISTAS = Object.fromEntries(
  CATALOGO_CONQUISTAS.map((c) => [c.id, c.nome])
);

function textoNovasConquistas(ids = []) {
  if (!ids || !ids.length) return "";
  const nomes = ids.map((id) => NOMES_CONQUISTAS[id] || id);
  return ` Nova conquista: ${nomes.join(", ")}!`;
}

/**
 * Renderiza a Parte 2: Mapa visual ou a Lição/Situação Nova selecionada.
 */
export function renderTrilha(container, simulacao, parametros, estadoUI, callbacks) {
  const modulos = gerarModulosTrilha(simulacao, parametros);
  const subpasso = estadoUI.subpassoAprender || "mapa";

  if (subpasso === "mapa") {
    renderMapaTrilha(container, modulos, simulacao, estadoUI, callbacks);
    return;
  }

  if (subpasso === "situacao-nova") {
    renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks);
    return;
  }

  const moduloAtual = modulos.find((m) => m.id === subpasso) || modulos[0];
  const proximoIndex = modulos.indexOf(moduloAtual) + 1;
  const proximoModuloId =
    proximoIndex < modulos.length ? modulos[proximoIndex].id : "situacao-nova";

  renderLicaoModulo(
    container,
    moduloAtual,
    modulos.length,
    proximoModuloId,
    simulacao,
    parametros,
    estadoUI,
    callbacks
  );
}

// =========================================================================
// VISÃO 1 — MAPA VISUAL DA TRILHA + PAINEL DE CONQUISTAS
// =========================================================================
function renderMapaTrilha(container, modulos, simulacao, estadoUI, callbacks) {
  const progresso = estadoUI.progresso;
  const nomeGuia = obterNomeGuia();

  const todosModulosFeitos = ["iof", "cambio", "conversao", "taxa", "cotas"].every(
    (id) => obterEstadoNo(progresso, id) === "concluido"
  );
  const concluidoTudo =
    todosModulosFeitos && obterEstadoNo(progresso, "situacao-nova") === "concluido";

  const falaGuia = concluidoTudo
    ? [
        "Você completou os 5 passos e o desafio Situação nova!",
        "Agora vale conferir seu recibo completo ou explorar cenários em 'E se mudar?'.",
      ]
    : [
        `Vamos pelo caminho! Escolha o nó disponível ou entre em qualquer etapa no seu ritmo.`,
        `Se errar alguma atividade, não perde pontos — ${nomeGuia} explica o porquê na hora.`,
      ];

  const balaoMapa = renderBalaoGuia({
    expressao: concluidoTudo ? "comemorando" : "feliz",
    falas: falaGuia,
    ocultarGuia: progresso.preferencias.ocultarGuia,
  });

  // Determina qual nó recebe aria-current="step"
  let noAtualId =
    ORDEM_NOS_TRILHA.find((id) => obterEstadoNo(progresso, id) === "em_andamento") ||
    ORDEM_NOS_TRILHA.find((id) => obterEstadoNo(progresso, id) === "disponivel") ||
    ORDEM_NOS_TRILHA[ORDEM_NOS_TRILHA.length - 1];

  const itensMapa = [
    ...modulos.map((mod) => ({
      id: mod.id,
      iconeTipo: mod.id,
      marcador: String(mod.numero),
      titulo: `Módulo ${mod.numero} de 5: ${mod.titulo}`,
      subtitulo: mod.contaDestaque.resultado,
      categoria: mod.categoriaMovimento,
      acao: () => callbacks.onAbrirModulo(mod.id),
    })),
    {
      id: "situacao-nova",
      iconeTipo: "estrela",
      marcador: "★",
      titulo: "Nó especial: Situação nova (resolva sozinho)",
      subtitulo: "Calcule cotas e sobra em outro cenário sem ajuda",
      categoria: "troca",
      acao: () => callbacks.onAbrirModulo("situacao-nova"),
    },
    {
      id: "recibo",
      iconeTipo: "trofeu",
      marcador: "3",
      titulo: "Fase final: Você chegou ao recibo!",
      subtitulo: "Comprovante passo a passo, A × B e explicação própria",
      categoria: "compra",
      acao: () => callbacks.onIrParaRecibo(),
    },
    {
      id: "projecao",
      iconeTipo: "cotacao",
      marcador: "4",
      titulo: "Encerramento: E se mudar?",
      subtitulo: "Faixas hipotéticas ao longo do tempo (inclui perdas)",
      categoria: "margem",
      acao: () => callbacks.onIrParaProjecao(),
    },
  ];

  const listaNos = el(
    "ol",
    { className: "mapa-trilha", "aria-label": "Mapa de progresso da trilha" },
    itensMapa.map((no, idx) => {
      const estado = obterEstadoNo(progresso, no.id);
      const meta = ESTADO_META[estado] || ESTADO_META.disponivel;
      const atual = no.id === noAtualId;
      const ladoClass = idx % 2 === 0 ? "mapa-lado-esq" : "mapa-lado-dir";

      return el(
        "li",
        { className: `mapa-no-item ${ladoClass}` },
        el(
          "button",
          {
            type: "button",
            className: `mapa-no-btn mapa-no-estado-${estado}`,
            "aria-current": atual ? "step" : null,
            dataset: { mapaNoId: no.id },
            onClick: no.acao,
          },
          el(
            "span",
            { className: "mapa-no-circulo", "aria-hidden": "true" },
            criarIcone(no.iconeTipo, { tamanho: 22 }),
            el("span", { className: "mapa-no-ordem" }, no.marcador)
          ),
          el(
            "span",
            { className: "mapa-no-corpo" },
            el("span", { className: "mapa-no-titulo" }, no.titulo),
            el("span", { className: "sr-only" }, ", "),
            el("span", { className: "mapa-no-sub field-hint" }, no.subtitulo),
            el("span", { className: "sr-only" }, ", estado: ")
          ),
          el(
            "span",
            { className: `mapa-no-badge estado-badge-${estado}` },
            criarIcone(meta.icone, { tamanho: 15 }),
            el("span", {}, meta.rotulo)
          )
        )
      );
    })
  );

  // Painel de Conquistas (6 selos com ícone + nome + descrição)
  const painelConquistas = el(
    "section",
    {
      id: "painel-conquistas",
      className: "conquistas-bloco",
      "aria-labelledby": "titulo-conquistas",
      tabindex: "-1",
    },
    el(
      "div",
      { className: "section-head", style: "margin-bottom:0.75rem;" },
      el("h3", { id: "titulo-conquistas", style: "margin:0;" }, "Conquistas da jornada"),
      el(
        "span",
        { className: "hud-chip num" },
        `${progresso.conquistas.length} de ${CATALOGO_CONQUISTAS.length} desbloqueadas`
      )
    ),
    el(
      "ul",
      { className: "conquistas-grid" },
      CATALOGO_CONQUISTAS.map((selo) => {
        const conquistado = progresso.conquistas.includes(selo.id);
        return el(
          "li",
          {
            className: `conquista-card${conquistado ? " conquista-ativa" : " conquista-pendente"}`,
          },
          el(
            "span",
            { className: "conquista-icone", "aria-hidden": "true" },
            criarIcone(selo.icone, { tamanho: 22 })
          ),
          el(
            "div",
            { className: "conquista-texto" },
            el("strong", {}, selo.nome),
            el("p", { className: "field-hint", style: "margin:2px 0 4px;" }, selo.descricao),
            el(
              "span",
              { className: `badge ${conquistado ? "badge-recebido" : "badge-pendente"}` },
              criarIcone(conquistado ? "sucesso" : "pendente", { tamanho: 13 }),
              conquistado ? "Conquistado" : "A desbloquear"
            )
          )
        );
      })
    )
  );

  const resumoAporteMapa = simulacao?.concluida
    ? el(
        "p",
        { className: "field-hint num", style: "margin:0;" },
        `Simulação ativa nas lições: ${formatarMoeda(simulacao.cents.aporteCents, "BRL")} no ${
          simulacao.cenario.nome
        } (${simulacao.cents.cotasBig.toString()} cotas, sobra ${formatarMoeda(
          simulacao.cents.saldoRestanteUsdCents,
          "USD"
        )}).`
      )
    : null;

  clearAndAppend(container, balaoMapa, resumoAporteMapa, listaNos, painelConquistas);
}

// =========================================================================
// VISÃO 2 — LIÇÃO CURTA EM TELAS ÚNICAS (UM CONCEITO / ATIVIDADE POR VEZ)
// =========================================================================
function renderLicaoModulo(
  container,
  modulo,
  totalModulos,
  proximoModuloId,
  simulacao,
  parametros,
  estadoUI,
  callbacks
) {
  const atividades = modulo.atividades || [];
  // 0: Explicação simples, 1: Aprofundamento (5 perguntas), 2..(1+N): Mini-atividades, última: Conclusão
  const totalTelas = 2 + atividades.length + 1;
  if (typeof estadoUI.telaModulo[modulo.id] !== "number") {
    estadoUI.telaModulo[modulo.id] = 0;
  }
  let telaIdx = Math.max(0, Math.min(totalTelas - 1, estadoUI.telaModulo[modulo.id]));
  estadoUI.telaModulo[modulo.id] = telaIdx;

  const pct = Math.round(((telaIdx + 1) / totalTelas) * 100);
  const termosExplicados = new Set();

  const headerLicao = el(
    "div",
    { className: "licao-topo" },
    el(
      "div",
      { className: "licao-topo-linha" },
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary btn-compacto",
          onClick: () => callbacks.onVoltarMapa(),
        },
        criarIcone("voltar", { tamanho: 16 }),
        "Voltar ao mapa"
      ),
      el(
        "span",
        { className: `mov-badge mov-${modulo.categoriaMovimento}` },
        criarIcone(modulo.categoriaMovimento, { tamanho: 15 }),
        `Módulo ${modulo.numero} de ${totalModulos}`
      ),
      el("span", { className: "hud-chip num" }, `${estadoUI.progresso.xp} XP`)
    ),
    el("h3", { id: "modulo-titulo-ativo", tabindex: "-1", style: "margin:0.45rem 0 0.35rem;" }, modulo.titulo),
    el(
      "div",
      { className: "progresso-header" },
      el("span", { className: "num" }, `Tela ${telaIdx + 1} de ${totalTelas}`),
      el("span", { className: "num" }, `${pct}%`)
    ),
    el(
      "div",
      {
        className: "progresso-trilha",
        role: "progressbar",
        "aria-label": `Progresso no módulo ${modulo.titulo}`,
        "aria-valuenow": telaIdx + 1,
        "aria-valuemin": 1,
        "aria-valuemax": totalTelas,
      },
      el("div", { className: "progresso-barra", style: `width:${pct}%` })
    )
  );

  function irParaTela(novoIdx) {
    const limitado = Math.max(0, Math.min(totalTelas - 1, novoIdx));
    estadoUI.telaModulo[modulo.id] = limitado;

    // Ao entrar na tela de conclusão, garante conclusão do módulo uma única vez
    if (limitado === totalTelas - 1) {
      const pistaTotal = Object.entries(estadoUI.pistasAtividade || {})
        .filter(([k]) => k.startsWith(`${modulo.id}-`))
        .reduce((acc, [, v]) => acc + (v || 0), 0);
      callbacks.onConcluirModulo(modulo.id, { semPistas: pistaTotal === 0 });
    }

    renderLicaoModulo(
      container,
      modulo,
      totalModulos,
      proximoModuloId,
      simulacao,
      parametros,
      estadoUI,
      callbacks
    );
    document.getElementById("licao-tela-foco")?.focus({ preventScroll: false });
  }

  let corpoTela;
  let rodapeAcao;

  // -----------------------------------------------------------------------
  // TELA 0: EXPLICAÇÃO SIMPLES + CONTA DESTACADA
  // -----------------------------------------------------------------------
  if (telaIdx === 0) {
    const balaoIntro = renderBalaoGuia({
      expressao: "neutra",
      falas: modulo.falaGuiaIntro,
      ocultarGuia: estadoUI.progresso.preferencias.ocultarGuia,
      termosExplicados,
    });

    const cardConta = el(
      "div",
      { className: `conta-destaque-card mov-${modulo.categoriaMovimento}` },
      el("span", { className: "field-hint" }, modulo.contaDestaque.rotulo),
      el("p", { className: "conta-destaque-expr num" }, modulo.contaDestaque.expressao),
      el("strong", { className: "conta-destaque-res num" }, `→ ${modulo.contaDestaque.resultado}`)
    );

    corpoTela = el(
      "div",
      { className: "licao-tela-card" },
      el("h4", { id: "licao-tela-foco", tabindex: "-1" }, "1. Entendendo com seus números"),
      balaoIntro,
      cardConta,
      el(
        "div",
        { className: "explicacao-simples-lista" },
        modulo.explicacaoSimples.map((frase) =>
          el("p", { className: "frase-curta" }, ...renderizarTextoComGlossario(frase, termosExplicados))
        )
      )
    );

    rodapeAcao = el(
      "div",
      { className: "licao-rodape-acao" },
      el("div", { className: "licao-rodape-botoes" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => irParaTela(1),
          },
          "Continuar",
          criarIcone("avancar")
        )
      )
    );
  }
  // -----------------------------------------------------------------------
  // TELA 1: "QUERO ENTENDER MELHOR" (ACORDEÃO 5 PERGUNTAS)
  // -----------------------------------------------------------------------
  else if (telaIdx === 1) {
    const balaoPensativa = renderBalaoGuia({
      expressao: "pensativa",
      falas: [
        "Quer ir mais fundo? Abra as 5 perguntas abaixo para ver o porquê de cada regra.",
        "Se preferir praticar agora, é só tocar em Continuar.",
      ],
      ocultarGuia: estadoUI.progresso.preferencias.ocultarGuia,
      compacto: true,
    });

    const acordeao = el(
      "details",
      { className: "acordeao-aprofundar" },
      el(
        "summary",
        {},
        el(
          "span",
          { style: "display:inline-flex;align-items:center;gap:8px;" },
          criarIcone("ajuda", { tamanho: 18 }),
          "Quero entender melhor (5 perguntas)"
        )
      ),
      el(
        "div",
        { className: "acordeao-corpo" },
        modulo.aprofundamentos.map((aba) =>
          el(
            "div",
            { className: "aprofundamento-grupo" },
            modulo.aprofundamentos.length > 1
              ? el("h5", { style: "margin:0.4rem 0;" }, aba.titulo)
              : null,
            aba.perguntas.map((p, pIdx) =>
              el(
                "div",
                { className: `pergunta-card${pIdx === 4 ? " destaque" : ""}` },
                el(
                  "h6",
                  { style: "margin:0 0 4px;display:flex;align-items:center;gap:6px;font-size:0.98rem;" },
                  criarIcone(ICONE_PERGUNTA[pIdx] || "info", { tamanho: 15 }),
                  `${pIdx + 1}. ${p.pergunta}`
                ),
                el(
                  "p",
                  { style: "margin:0;" },
                  ...renderizarTextoComGlossario(p.resposta, termosExplicados)
                )
              )
            )
          )
        )
      )
    );

    corpoTela = el(
      "div",
      { className: "licao-tela-card" },
      el("h4", { id: "licao-tela-foco", tabindex: "-1" }, "2. Aprofundamento opcional (por quê?)"),
      balaoPensativa,
      acordeao
    );

    rodapeAcao = el(
      "div",
      { className: "licao-rodape-acao" },
      el(
        "div",
        { className: "licao-rodape-botoes" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => irParaTela(0),
          },
          criarIcone("voltar"),
          "Voltar"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => irParaTela(2),
          },
          "Continuar para praticar",
          criarIcone("avancar")
        )
      )
    );
  }
  // -----------------------------------------------------------------------
  // TELAS 2 .. (1 + N): MINI-ATIVIDADES INDIVIDUAIS
  // -----------------------------------------------------------------------
  else if (telaIdx < totalTelas - 1) {
    const ativIdx = telaIdx - 2;
    const ativ = atividades[ativIdx];
    const resultadoTela = renderTelaMiniAtividade(
      modulo,
      ativ,
      ativIdx,
      atividades.length,
      estadoUI,
      {
        rerender: () =>
          renderLicaoModulo(
            container,
            modulo,
            totalModulos,
            proximoModuloId,
            simulacao,
            parametros,
            estadoUI,
            callbacks
          ),
        onVerificar: (resultadoAvaliacao) => {
          const st = estadoUI.estadoAtividades[ativ.id];
          if (!resultadoAvaliacao.completo) {
            st.erroPreenchimento = resultadoAvaliacao.avisoFalta;
            callbacks.onRenderParcial?.();
            renderLicaoModulo(
              container,
              modulo,
              totalModulos,
              proximoModuloId,
              simulacao,
              parametros,
              estadoUI,
              callbacks
            );
            document.getElementById("feedback-atividade-foco")?.focus({ preventScroll: false });
            return;
          }

          st.erroPreenchimento = null;
          st.verificado = true;
          st.acertou = resultadoAvaliacao.acertou;
          st.detalheErro = resultadoAvaliacao.detalheErro || null;

          if (resultadoAvaliacao.acertou) {
            const pistasUsadas = estadoUI.pistasAtividade[ativ.id] || 0;
            const resXp = callbacks.onRegistrarAcerto({
              atividadeId: ativ.id,
              moduloId: modulo.id,
              pistasUsadas,
            });
            st.xpGanho = resXp.xpGanho;
            st.novasConquistas = resXp.novasConquistas;
          } else {
            st.xpGanho = 0;
            st.novasConquistas = [];
            callbacks.onRegistrarErro();
          }

          renderLicaoModulo(
            container,
            modulo,
            totalModulos,
            proximoModuloId,
            simulacao,
            parametros,
            estadoUI,
            callbacks
          );
          document.getElementById("feedback-atividade-foco")?.focus({ preventScroll: false });
        },
        onPularTela: () => {
          callbacks.onPularModuloSePendente(modulo.id);
          irParaTela(telaIdx + 1);
        },
        onContinuar: () => irParaTela(telaIdx + 1),
        onVoltarTela: () => irParaTela(telaIdx - 1),
      }
    );

    corpoTela = resultadoTela.corpo;
    rodapeAcao = resultadoTela.rodape;
  }
  // -----------------------------------------------------------------------
  // TELA FINAL: CONCLUSÃO DO MÓDULO COM CELEBRAÇÃO
  // -----------------------------------------------------------------------
  else {
    const infoConcl = estadoUI.ultimoResumoConclusao?.[modulo.id] || {
      xpGanho: 0,
      novasConquistas: [],
    };
    const balaoComemorando = renderBalaoGuia({
      expressao: "comemorando",
      falas: modulo.falaGuiaConclusao,
      ocultarGuia: estadoUI.progresso.preferencias.ocultarGuia,
      tom: "ok",
    });

    corpoTela = el(
      "div",
      { className: "licao-tela-card celebracao-box" },
      el(
        "div",
        { className: "celebracao-topo" },
        criarIcone("trofeu", { tamanho: 28 }),
        el(
          "h4",
          { id: "licao-tela-foco", tabindex: "-1", style: "margin:0;" },
          `Módulo ${modulo.numero} concluído!`
        )
      ),
      balaoComemorando,
      el(
        "div",
        { className: "callout callout-success", style: "margin:0;" },
        el(
          "div",
          { className: "callout-head" },
          criarIcone("sucesso"),
          el(
            "strong",
            {},
            infoConcl.xpGanho > 0
              ? `Você ganhou +${infoConcl.xpGanho} XP bônus de conclusão!${textoNovasConquistas(
                  infoConcl.novasConquistas
                )}`
              : "Módulo revisado com sucesso!"
          )
        ),
        el(
          "ul",
          { style: "margin:0.4rem 0 0;padding-left:1.25rem;" },
          modulo.resumoAprendido.map((item) => el("li", {}, item))
        )
      )
    );

    rodapeAcao = el(
      "div",
      { className: "licao-rodape-acao" },
      el(
        "div",
        { className: "licao-rodape-botoes" },
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => callbacks.onVoltarMapa(),
          },
          "Voltar ao mapa"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => callbacks.onAbrirModulo(proximoModuloId),
          },
          proximoModuloId === "situacao-nova"
            ? "Ir para Situação nova"
            : `Próximo módulo (${modulo.numero + 1} de ${totalModulos})`,
          criarIcone("avancar")
        )
      )
    );
  }

  clearAndAppend(container, headerLicao, corpoTela, rodapeAcao);
}

// =========================================================================
// RENDERIZAÇÃO INDIVIDUAL DE CADA UM DOS 6 FORMATOS + RODAPÉ DUOLINGO
// =========================================================================
function inicializarEstadoAtividade(estadoUI, ativ) {
  if (!estadoUI.estadoAtividades[ativ.id]) {
    const base = {
      verificado: false,
      acertou: null,
      erroPreenchimento: null,
      detalheErro: null,
      xpGanho: 0,
      novasConquistas: [],
    };
    if (ativ.tipo === "banco_palavras") {
      base.lacunas = {};
    } else if (ativ.tipo === "verdadeiro_falso") {
      base.respostas = {};
    } else if (ativ.tipo === "escolha_conta") {
      base.escolhaId = null;
    } else if (ativ.tipo === "ordenar_passos") {
      base.ordem = [...ativ.ordemInicial];
    } else if (ativ.tipo === "classificar_movimento") {
      base.indice = 0;
      base.respostas = {};
    } else if (ativ.tipo === "digitar_resultado") {
      base.texto = "";
    }
    estadoUI.estadoAtividades[ativ.id] = base;
  }
  return estadoUI.estadoAtividades[ativ.id];
}

function avaliarAtividade(ativ, st) {
  if (ativ.tipo === "banco_palavras") {
    const lacunasIds = ativ.partes.filter((p) => typeof p === "object").map((p) => p.lacunaId);
    const completo = lacunasIds.every((id) => Boolean(st.lacunas[id]));
    if (!completo) {
      return {
        completo: false,
        avisoFalta: "Preencha todas as lacunas tocando nas palavras do banco.",
      };
    }
    const acertou = ativ.partes
      .filter((p) => typeof p === "object")
      .every((p) => st.lacunas[p.lacunaId] === p.resposta);
    return { completo: true, acertou };
  }

  if (ativ.tipo === "verdadeiro_falso") {
    const completo = ativ.itens.every((it) => typeof st.respostas[it.id] === "boolean");
    if (!completo) {
      return {
        completo: false,
        avisoFalta: "Marque Verdadeiro ou Falso em todas as afirmações acima antes de verificar.",
      };
    }
    const acertou = ativ.itens.every((it) => st.respostas[it.id] === it.correta);
    return { completo: true, acertou };
  }

  if (ativ.tipo === "escolha_conta") {
    if (!st.escolhaId) {
      return {
        completo: false,
        avisoFalta: "Escolha uma das três opções de conta antes de verificar.",
      };
    }
    const op = ativ.opcoes.find((o) => o.id === st.escolhaId);
    return {
      completo: true,
      acertou: Boolean(op?.correta),
      detalheErro: op && !op.correta ? op.explicacao : null,
    };
  }

  if (ativ.tipo === "ordenar_passos") {
    const acertou = ativ.passosCorretos.every((p, idx) => st.ordem[idx] === p.id);
    return { completo: true, acertou };
  }

  if (ativ.tipo === "classificar_movimento") {
    const itens = ativ.itens || [];
    const faltantes = itens.filter((it) => !st.respostas[it.id]).length;
    if (faltantes > 0) {
      return {
        completo: false,
        avisoFalta: `Falta classificar ${faltantes} item(ns). Use "Próximo item" para percorrer todos antes de verificar.`,
      };
    }
    const acertos = itens.filter((it) => st.respostas[it.id] === it.categoriaMovimento).length;
    return {
      completo: true,
      acertou: acertos === itens.length,
      detalheErro:
        acertos < itens.length
          ? `Você acertou ${acertos} de ${itens.length}. Observe a moeda e se houve taxa, margem, troca ou compra.`
          : null,
    };
  }

  if (ativ.tipo === "digitar_resultado") {
    const bruto = (st.texto || "").trim();
    if (!bruto) {
      return {
        completo: false,
        avisoFalta: "Digite sua resposta no campo acima antes de verificar.",
      };
    }
    if (ativ.unidade === "cotas") {
      if (!/^\d+$/.test(bruto)) {
        return {
          completo: false,
          avisoFalta: "Digite um número inteiro de cotas (ex.: 0, 18, 197).",
        };
      }
      return {
        completo: true,
        acertou: BigInt(bruto) === ativ.respostaEsperadaInteiro,
      };
    }
    const parsed = parseValorMonetario(bruto);
    if (!parsed.ok || parsed.cents < 0n) {
      return {
        completo: false,
        avisoFalta: "Digite um valor numérico válido com vírgula ou ponto (ex.: 102,00).",
      };
    }
    return {
      completo: true,
      acertou: parsed.cents === ativ.respostaEsperadaCents,
    };
  }

  return { completo: false, avisoFalta: "Formato de atividade não reconhecido." };
}

function limparRespostaAtividade(ativ, st) {
  st.verificado = false;
  st.acertou = null;
  st.erroPreenchimento = null;
  st.detalheErro = null;
  if (ativ.tipo === "banco_palavras") st.lacunas = {};
  else if (ativ.tipo === "verdadeiro_falso") st.respostas = {};
  else if (ativ.tipo === "escolha_conta") st.escolhaId = null;
  else if (ativ.tipo === "ordenar_passos") st.ordem = [...ativ.ordemInicial];
  else if (ativ.tipo === "classificar_movimento") {
    st.indice = 0;
    st.respostas = {};
  } else if (ativ.tipo === "digitar_resultado") {
    st.texto = "";
  }
}

function renderTelaMiniAtividade(modulo, ativ, ativIdx, totalAtivs, estadoUI, acoes) {
  const st = inicializarEstadoAtividade(estadoUI, ativ);
  const pistasUsadas = estadoUI.pistasAtividade?.[ativ.id] || 0;
  const ocultarGuia = estadoUI.progresso.preferencias.ocultarGuia;

  let expressaoGuia = "neutra";
  let textoGuia = [`Prática ${ativIdx + 1} de ${totalAtivs}: ${ativ.instrucao}`];
  let tomGuia = "padrao";

  if (pistasUsadas > 0 && !st.verificado) {
    expressaoGuia = "pensativa";
    textoGuia = [
      `Sem problema consultar pistas (Pista ${pistasUsadas} de 3 aberta abaixo).`,
      "Leia a dica e confira seu raciocínio antes de verificar.",
    ];
  } else if (st.verificado && st.acertou) {
    expressaoGuia = "feliz";
    tomGuia = "ok";
    textoGuia = [
      st.xpGanho > 0 ? `Isso mesmo! Você ganhou +${st.xpGanho} XP.` : "Isso mesmo! Resposta exata.",
      ativ.explicacaoAcerto,
    ];
  } else if (st.verificado && !st.acertou) {
    expressaoGuia = "incentivando";
    tomGuia = "warn";
    textoGuia = [
      "Quase! Veja o porquê na explicação abaixo.",
      "Errar aqui não tira pontos: você pode tentar de novo ou seguir em frente.",
    ];
  }

  const balao = renderBalaoGuia({
    expressao: expressaoGuia,
    falas: textoGuia,
    ocultarGuia,
    compacto: true,
    tom: tomGuia,
  });

  // Conteúdo específico do formato
  let conteudoFormato;

  if (ativ.tipo === "banco_palavras") {
    const lacunasIds = ativ.partes.filter((p) => typeof p === "object").map((p) => p.lacunaId);
    const fraseEl = el(
      "p",
      { className: "frase-lacunas" },
      ativ.partes.map((parte) => {
        if (typeof parte === "string") return parte;
        const val = st.lacunas[parte.lacunaId] || "";
        return el(
          "button",
          {
            type: "button",
            className: `lacuna-btn${val ? " preenchida" : ""}`,
            "aria-label": val
              ? `Espaço preenchido com "${val}". Toque para limpar.`
              : "Espaço vazio. Escolha uma palavra do banco abaixo.",
            onClick: () => {
              if (val) {
                delete st.lacunas[parte.lacunaId];
                st.verificado = false;
                st.erroPreenchimento = null;
                acoes.rerender();
              }
            },
          },
          val || "________"
        );
      })
    );

    const usadas = new Set(Object.values(st.lacunas));
    const bancoEl = el(
      "div",
      { className: "pistas-controles", role: "group", "aria-label": "Banco de palavras" },
      ativ.bancoPalavras.map((palavra) =>
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            disabled: usadas.has(palavra),
            onClick: () => {
              const vaga = lacunasIds.find((id) => !st.lacunas[id]);
              if (vaga) {
                st.lacunas[vaga] = palavra;
                st.verificado = false;
                st.erroPreenchimento = null;
                acoes.rerender();
              }
            },
          },
          palavra
        )
      )
    );
    conteudoFormato = el("div", {}, fraseEl, bancoEl);
  } else if (ativ.tipo === "verdadeiro_falso") {
    conteudoFormato = el(
      "div",
      { className: "vf-lista" },
      ativ.itens.map((item) => {
        const escolha = st.respostas[item.id];
        const mostrarDetalhe = st.verificado;
        const certoItem = escolha === item.correta;
        return el(
          "div",
          { className: "atividade-card-unico", style: "margin-bottom:10px;" },
          el("p", { style: "margin:0 0 8px;font-weight:700;" }, item.afirmacao),
          el(
            "div",
            { className: "pistas-controles", role: "group", "aria-label": item.afirmacao },
            [
              { val: true, label: "Verdadeiro" },
              { val: false, label: "Falso" },
            ].map((op) =>
              el(
                "button",
                {
                  type: "button",
                  className: "btn btn-secondary",
                  "aria-pressed": escolha === op.val ? "true" : "false",
                  onClick: () => {
                    st.respostas[item.id] = op.val;
                    st.verificado = false;
                    st.erroPreenchimento = null;
                    acoes.rerender();
                  },
                },
                op.label
              )
            )
          ),
          mostrarDetalhe
            ? el(
                "p",
                { className: "field-hint", style: "margin:8px 0 0;" },
                `${certoItem ? "✓ " : "✕ "}${item.explicacao}`
              )
            : null
        );
      })
    );
  } else if (ativ.tipo === "escolha_conta") {
    conteudoFormato = el(
      "div",
      { className: "pistas-degraus", role: "radiogroup", "aria-label": ativ.instrucao },
      ativ.opcoes.map((op) =>
        el(
          "button",
          {
            type: "button",
            role: "radio",
            className: "opcao-mov-btn mov-troca",
            "aria-checked": st.escolhaId === op.id ? "true" : "false",
            onClick: () => {
              st.escolhaId = op.id;
              st.verificado = false;
              st.erroPreenchimento = null;
              acoes.rerender();
            },
          },
          criarIcone("troca", { tamanho: 16 }),
          el("span", { className: "num" }, op.texto)
        )
      )
    );
  } else if (ativ.tipo === "ordenar_passos") {
    const porId = Object.fromEntries(ativ.passosCorretos.map((p) => [p.id, p]));
    conteudoFormato = el(
      "ol",
      { className: "ordenar-lista" },
      st.ordem.map((idPasso, idx) => {
        const passo = porId[idPasso];
        return el(
          "li",
          { className: "ordenar-item" },
          el("span", { className: "ordenar-texto" }, `${idx + 1}. ${passo.texto}`),
          el(
            "div",
            { className: "ordenar-acoes" },
            el(
              "button",
              {
                type: "button",
                className: "btn btn-secondary",
                disabled: idx === 0,
                "aria-label": `Subir passo: ${passo.texto}`,
                onClick: () => {
                  const copia = [...st.ordem];
                  [copia[idx - 1], copia[idx]] = [copia[idx], copia[idx - 1]];
                  st.ordem = copia;
                  st.verificado = false;
                  st.erroPreenchimento = null;
                  acoes.rerender();
                },
              },
              criarIcone("seta_cima", { tamanho: 15 }),
              "Subir"
            ),
            el(
              "button",
              {
                type: "button",
                className: "btn btn-secondary",
                disabled: idx === st.ordem.length - 1,
                "aria-label": `Descer passo: ${passo.texto}`,
                onClick: () => {
                  const copia = [...st.ordem];
                  [copia[idx + 1], copia[idx]] = [copia[idx], copia[idx + 1]];
                  st.ordem = copia;
                  st.verificado = false;
                  st.erroPreenchimento = null;
                  acoes.rerender();
                },
              },
              criarIcone("seta_baixo", { tamanho: 15 }),
              "Descer"
            )
          )
        );
      })
    );
  } else if (ativ.tipo === "classificar_movimento") {
    const itens = ativ.itens || [];
    const idx = Math.min(st.indice || 0, Math.max(0, itens.length - 1));
    const item = itens[idx];
    const respondidos = itens.filter((it) => Boolean(st.respostas[it.id])).length;

    if (!item) {
      conteudoFormato = el("p", {}, "Simule um aporte válido na Parte 1 para classificar.");
    } else {
      const escolha = st.respostas[item.id];
      conteudoFormato = el(
        "div",
        {},
        el(
          "div",
          { className: "legenda-movimentos", "aria-label": "5 categorias de movimento" },
          CATEGORIAS_MOVIMENTO.map((cat) =>
            el(
              "span",
              { className: `mov-badge mov-${cat.id}` },
              criarIcone(cat.id, { tamanho: 14 }),
              cat.rotulo
            )
          )
        ),
        el(
          "p",
          { className: "field-hint num", style: "margin:0.4rem 0;" },
          `Item ${idx + 1} de ${itens.length} · ${respondidos} de ${itens.length} classificados`
        ),
        el(
          "div",
          { className: "atividade-card-unico" },
          el("strong", {}, `${item.rotulo} (${item.valorFormatado})`),
          el("p", { className: "field-hint num", style: "margin:4px 0 0;" }, `Conta: ${item.conta}`),
          el(
            "div",
            { className: "opcoes-grid", role: "radiogroup", "aria-label": `Classificar ${item.rotulo}` },
            CATEGORIAS_MOVIMENTO.map((cat) =>
              el(
                "button",
                {
                  type: "button",
                  role: "radio",
                  className: `opcao-mov-btn mov-${cat.id}`,
                  "aria-checked": escolha === cat.id ? "true" : "false",
                  onClick: () => {
                    st.respostas[item.id] = cat.id;
                    st.verificado = false;
                    st.erroPreenchimento = null;
                    acoes.rerender();
                  },
                },
                criarIcone(cat.id, { tamanho: 16 }),
                cat.rotulo
              )
            )
          )
        ),
        el(
          "div",
          { className: "pistas-controles" },
          el(
            "button",
            {
              type: "button",
              className: "btn btn-secondary",
              disabled: idx === 0,
              onClick: () => {
                st.indice = Math.max(0, idx - 1);
                acoes.rerender();
              },
            },
            criarIcone("voltar"),
            "Item anterior"
          ),
          el(
            "button",
            {
              type: "button",
              className: "btn btn-secondary",
              disabled: idx >= itens.length - 1,
              onClick: () => {
                st.indice = Math.min(itens.length - 1, idx + 1);
                acoes.rerender();
              },
            },
            "Próximo item",
            criarIcone("avancar")
          )
        )
      );
    }
  } else if (ativ.tipo === "digitar_resultado") {
    const inputId = `input-${ativ.id}`;
    conteudoFormato = el(
      "div",
      { className: "atividade-card-unico" },
      el(
        "div",
        { className: "conta-destaque-card mov-troca", style: "margin-bottom:0.75rem;" },
        el("span", { className: "field-hint" }, "Conta guiada"),
        el("p", { className: "conta-destaque-expr num" }, ativ.contaGuiada)
      ),
      el(
        "div",
        { className: "field" },
        el("label", { for: inputId }, ativ.rotuloCampo),
        el("input", {
          id: inputId,
          type: "text",
          inputmode: ativ.unidade === "cotas" ? "numeric" : "decimal",
          autocomplete: "off",
          placeholder: ativ.placeholder,
          value: st.texto || "",
          onInput: (e) => {
            // Não chama rerender durante digitação para manter foco e teclado virtual intactos
            st.texto = e.target.value;
            st.verificado = false;
            st.erroPreenchimento = null;
          },
          onKeydown: (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              acoes.onVerificar(avaliarAtividade(ativ, st));
            }
          },
        })
      )
    );
  }

  // Degraus de pistas (1 a 3)
  const degraus = [];
  for (let n = 1; n <= pistasUsadas; n++) {
    const pista = modulo.pistas.find((p) => p.nivel === n);
    if (pista) {
      degraus.push(
        el(
          "div",
          { className: "callout callout-info", style: "margin:0;" },
          el("div", { className: "callout-head" }, criarIcone("pista"), el("strong", {}, pista.titulo)),
          el("p", { style: "margin:0;" }, pista.texto)
        )
      );
    }
  }

  const apoios = el(
    "div",
    { className: "pistas-controles" },
    el(
      "button",
      {
        type: "button",
        className: "btn btn-secondary",
        onClick: () => {
          estadoUI.pistasAtividade[ativ.id] = Math.min(3, pistasUsadas + 1);
          estadoUI.pistasModulo[modulo.id] = Math.max(
            estadoUI.pistasModulo[modulo.id] || 0,
            estadoUI.pistasAtividade[ativ.id]
          );
          acoes.rerender();
        },
      },
      criarIcone("pista"),
      pistasUsadas >= 3 ? "Todas as 3 pistas abertas" : `Pedir pista (Pista ${pistasUsadas + 1} de 3)`
    ),
    el(
      "button",
      {
        type: "button",
        className: "btn btn-tertiary",
        onClick: () => acoes.onPularTela(),
      },
      criarIcone("pular", { tamanho: 15 }),
      "Pular por enquanto"
    )
  );

  const corpo = el(
    "div",
    { className: "licao-tela-card" },
    el(
      "span",
      { className: "field-hint num" },
      `Prática ${ativIdx + 1} de ${totalAtivs}`
    ),
    el("h4", { id: "licao-tela-foco", tabindex: "-1", style: "margin:0.2rem 0 0.5rem;" }, ativ.titulo),
    balao,
    conteudoFormato,
    apoios,
    degraus.length ? el("div", { className: "pistas-degraus", "aria-live": "polite" }, degraus) : null
  );

  // Rodapé de ação estilo Duolingo: faixa de feedback + botões grandes
  let faixaFeedback = null;
  if (st.erroPreenchimento) {
    faixaFeedback = el(
      "div",
      {
        id: "feedback-atividade-foco",
        tabindex: "-1",
        className: "feedback-faixa feedback-aviso",
        role: "status",
        "aria-live": "polite",
      },
      el("div", { className: "callout-head" }, criarIcone("info"), el("strong", {}, st.erroPreenchimento))
    );
  } else if (st.verificado && st.acertou) {
    faixaFeedback = el(
      "div",
      {
        id: "feedback-atividade-foco",
        tabindex: "-1",
        className: "feedback-faixa feedback-ok",
        role: "status",
        "aria-live": "polite",
      },
      el(
        "div",
        { className: "callout-head" },
        criarIcone("sucesso"),
        el(
          "strong",
          {},
          st.xpGanho > 0
            ? `Isso mesmo! +${st.xpGanho} XP${textoNovasConquistas(st.novasConquistas)}`
            : "Isso mesmo!"
        )
      ),
      el("p", { style: "margin:0;" }, ativ.explicacaoAcerto)
    );
  } else if (st.verificado && !st.acertou) {
    faixaFeedback = el(
      "div",
      {
        id: "feedback-atividade-foco",
        tabindex: "-1",
        className: "feedback-faixa feedback-warn",
        role: "status",
        "aria-live": "polite",
      },
      el("div", { className: "callout-head" }, criarIcone("alerta"), el("strong", {}, "Quase! Veja por quê…")),
      el("p", { style: "margin:0;" }, st.detalheErro || ativ.explicacaoErro)
    );
  }

  const botoesRodape = !st.verificado
    ? [
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => acoes.onVoltarTela(),
          },
          criarIcone("voltar"),
          "Voltar"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => acoes.onVerificar(avaliarAtividade(ativ, st)),
          },
          "Verificar"
        ),
      ]
    : st.acertou
    ? [
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => acoes.onContinuar(),
          },
          "Continuar",
          criarIcone("avancar")
        ),
      ]
    : [
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary",
            onClick: () => {
              limparRespostaAtividade(ativ, st);
              acoes.rerender();
            },
          },
          "Tentar de novo"
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-acao-principal",
            onClick: () => acoes.onContinuar(),
          },
          "Continuar mesmo assim",
          criarIcone("avancar")
        ),
      ];

  const rodape = el(
    "div",
    { className: "licao-rodape-acao" },
    faixaFeedback,
    el("div", { className: "licao-rodape-botoes" }, botoesRodape)
  );

  return { corpo, rodape };
}

// =========================================================================
// VISÃO 3 — NÓ ESPECIAL: SITUAÇÃO NOVA (TESTE CENTRAL DO EDITAL)
// =========================================================================
function renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks) {
  const catalogo = parametros.situacoesNovas || [];
  const alternativas = catalogo.filter(
    (d) =>
      !simulacao?.valido ||
      d.cenarioId !== simulacao.cenario.id ||
      toCents(d.aporteBrl) !== simulacao.cents.aporteCents
  );
  const desafios = alternativas.length ? alternativas : catalogo;
  const desafio = desafios[estadoUI.indiceSituacaoNova % desafios.length];

  if (estadoUI.desafioAtualId !== desafio.id) {
    estadoUI.desafioAtualId = desafio.id;
    estadoUI.tentativaNovaCotas = "";
    estadoUI.tentativaNovaSobra = "";
    estadoUI.nivelPistaNova = 0;
    estadoUI.resultadoSituacaoNova = null;
  }

  const gabarito = simularAporte(desafio.aporteBrl, desafio.cenarioId, parametros);
  const r = estadoUI.resultadoSituacaoNova;
  const expGuia = r?.acertou
    ? "comemorando"
    : estadoUI.nivelPistaNova > 0 && !r
    ? "pensativa"
    : "incentivando";
  const falaGuia = r?.acertou
    ? [
        "Você resolveu uma situação nova! Esse é o objetivo principal de toda a trilha.",
        "Se quiser, teste outro cenário abaixo ou avance para conferir seu recibo.",
      ]
    : r && !r.acertou
    ? [
        "Quase! Veja a memória de cálculo completa para conferir onde a conta desviou.",
        "Você pode ajustar seus números e tentar de novo sem perder XP.",
      ]
    : [
        "Chegou a hora de resolver uma situação nova sozinho, com outro aporte e cenário!",
        "Use a ordem das 5 etapas (IOF, câmbio efetivo, conversão, taxa fixa e cotas inteiras).",
      ];

  const balao = renderBalaoGuia({
    expressao: expGuia,
    falas: falaGuia,
    ocultarGuia: estadoUI.progresso.preferencias.ocultarGuia,
    tom: r ? (r.acertou ? "ok" : "warn") : "padrao",
  });

  const topo = el(
    "div",
    { className: "licao-topo" },
    el(
      "div",
      { className: "licao-topo-linha" },
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary btn-compacto",
          onClick: () => callbacks.onVoltarMapa(),
        },
        criarIcone("voltar", { tamanho: 16 }),
        "Voltar ao mapa"
      ),
      el(
        "span",
        { className: "mov-badge mov-troca" },
        criarIcone("estrela", { tamanho: 15 }),
        "Nó especial · Situação nova"
      ),
      el("span", { className: "hud-chip num" }, `${estadoUI.progresso.xp} XP`)
    ),
    el(
      "h3",
      { id: "modulo-titulo-ativo", tabindex: "-1", style: "margin:0.45rem 0 0.2rem;" },
      "Desafio final — Resolva uma situação nova sozinho"
    )
  );

  const inputCotas = el("input", {
    id: "nova-cotas-input",
    type: "number",
    min: "0",
    step: "1",
    inputmode: "numeric",
    value: estadoUI.tentativaNovaCotas,
    onInput: (e) => {
      estadoUI.tentativaNovaCotas = e.target.value;
    },
  });

  const inputSobra = el("input", {
    id: "nova-sobra-input",
    type: "text",
    inputmode: "decimal",
    placeholder: "Valor em dólares (vírgula ou ponto)",
    value: estadoUI.tentativaNovaSobra,
    onInput: (e) => {
      estadoUI.tentativaNovaSobra = e.target.value;
    },
  });

  function renderMemoria() {
    return el(
      "div",
      { className: "callout callout-info", style: "margin-top:0.75rem;" },
      el("strong", {}, "Memória de cálculo deste desafio:"),
      el(
        "ol",
        { className: "num", style: "margin:0.4rem 0 0;padding-left:1.25rem;" },
        gabarito.linhasRecibo
          .filter((l) => l.id !== "entrada")
          .map((l) => el("li", {}, `${l.rotulo}: ${l.conta}`))
      )
    );
  }

  const degraus = [];
  for (let n = 1; n <= estadoUI.nivelPistaNova; n++) {
    const p = gerarPistasSituacaoNova(desafio, parametros, n);
    degraus.push(
      el(
        "div",
        { className: "callout callout-info", style: "margin:0;" },
        el("div", { className: "callout-head" }, criarIcone("pista"), el("strong", {}, p.titulo)),
        el("p", { style: "margin:0;" }, p.texto)
      )
    );
  }

  const formId = "form-situacao-nova";
  const corpo = el(
    "div",
    { className: "licao-tela-card" },
    balao,
    el(
      "p",
      { className: "num" },
      el("strong", {}, `${desafio.titulo}: `),
      `Regras da tabela v${parametros.versaoTabela}: IOF de ${formatarPercentual(
        parametros.regras.iofSimuladoPercentual
      )} em reais, câmbio efetivo de ${formatarMoeda(
        gabarito.cotacaoEfetivaBrl,
        "BRL"
      )}, taxa fixa de ${formatarMoeda(
        parametros.regras.taxaEstruturaUsd,
        "USD"
      )} e cota a ${formatarMoeda(parametros.regras.precoInicialCotaUsd, "USD")}.`
    ),
    el(
      "form",
      {
        id: formId,
        className: "simulador-form",
        novalidate: true,
        onSubmit: (e) => {
          e.preventDefault();
          const cTxt = (inputCotas.value || "").trim();
          const sTxt = (inputSobra.value || "").trim();
          estadoUI.tentativaNovaCotas = cTxt;
          estadoUI.tentativaNovaSobra = sTxt;

          const cotasDigitadas = Number(cTxt);
          const sobraParsed = parseValorMonetario(sTxt || "0");

          if (
            !cTxt ||
            !Number.isInteger(cotasDigitadas) ||
            cotasDigitadas < 0 ||
            !sobraParsed.ok ||
            sobraParsed.cents < 0n
          ) {
            estadoUI.resultadoSituacaoNova = {
              acertou: false,
              mostrarMemoria: false,
              titulo: "Preencha números válidos",
              texto: "Informe uma quantidade inteira de cotas e a sobra em dólares.",
            };
            renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks);
            document.getElementById("feedback-nova-foco")?.focus();
            return;
          }

          const acertouCotas = BigInt(cotasDigitadas) === gabarito.cents.cotasBig;
          const acertouSobra = sobraParsed.cents === gabarito.cents.saldoRestanteUsdCents;

          if (acertouCotas && acertouSobra) {
            const resXp = callbacks.onRegistrarAcerto({
              atividadeId: `nova-${desafio.id}`,
              moduloId: "situacao-nova",
              pistasUsadas: estadoUI.nivelPistaNova,
            });
            const resConcl = callbacks.onConcluirModulo("situacao-nova", {
              semPistas: estadoUI.nivelPistaNova === 0,
            });
            const xpTotal = (resXp?.xpGanho || 0) + (resConcl?.xpGanho || 0);
            const selos = [
              ...(resXp?.novasConquistas || []),
              ...(resConcl?.novasConquistas || []),
            ];

            estadoUI.resultadoSituacaoNova = {
              acertou: true,
              mostrarMemoria: true,
              titulo:
                estadoUI.nivelPistaNova > 0
                  ? `Isso mesmo! Você resolveu usando pistas (nível ${estadoUI.nivelPistaNova}).`
                  : "Isso mesmo! Você resolveu sozinho sem pistas!",
              texto: `${xpTotal > 0 ? `+${xpTotal} XP! ` : ""}Resultado exato: ${
                gabarito.cotas
              } cotas inteiras e ${formatarMoeda(
                gabarito.saldoRestanteUsd,
                "USD"
              )} de sobra.${textoNovasConquistas(selos)}`,
            };
          } else {
            callbacks.onRegistrarErro();
            estadoUI.resultadoSituacaoNova = {
              acertou: false,
              mostrarMemoria: true,
              titulo: "Quase! Veja a memória de cálculo abaixo",
              texto: `${
                acertouCotas
                  ? "As cotas estão certas, mas a sobra ficou diferente."
                  : acertouSobra
                  ? "A sobra está certa, mas as cotas ficaram diferentes."
                  : "Cotas e sobra ficaram diferentes da tabela."
              } Confira as contas ou tente outro valor.`,
            };
          }
          renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks);
          document.getElementById("feedback-nova-foco")?.focus();
        },
      },
      el(
        "div",
        { className: "form-grid" },
        el(
          "div",
          { className: "field" },
          el("label", { for: "nova-cotas-input" }, "Quantas cotas inteiras?"),
          inputCotas
        ),
        el(
          "div",
          { className: "field" },
          el("label", { for: "nova-sobra-input" }, "Quanto sobra em dólar (USD)?"),
          inputSobra
        )
      )
    ),
    el(
      "div",
      { className: "pistas-controles" },
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: () => {
            estadoUI.nivelPistaNova = Math.min(3, estadoUI.nivelPistaNova + 1);
            renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks);
          },
        },
        criarIcone("pista"),
        estadoUI.nivelPistaNova >= 3
          ? "Todas as 3 pistas abertas"
          : `Pedir pista (Pista ${estadoUI.nivelPistaNova + 1} de 3)`
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: () => {
            estadoUI.indiceSituacaoNova = (estadoUI.indiceSituacaoNova + 1) % desafios.length;
            estadoUI.tentativaNovaCotas = "";
            estadoUI.tentativaNovaSobra = "";
            estadoUI.nivelPistaNova = 0;
            estadoUI.resultadoSituacaoNova = null;
            renderSituacaoNovaFinal(container, simulacao, parametros, estadoUI, callbacks);
          },
        },
        "Tentar outro valor/cenário"
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-tertiary",
          onClick: () => {
            callbacks.onPularModuloSePendente("situacao-nova");
            callbacks.onIrParaRecibo();
          },
        },
        criarIcone("pular", { tamanho: 15 }),
        "Pular por enquanto"
      )
    ),
    degraus.length ? el("div", { className: "pistas-degraus", "aria-live": "polite" }, degraus) : null,
    r && r.mostrarMemoria ? renderMemoria() : null
  );

  const faixa = r
    ? el(
        "div",
        {
          id: "feedback-nova-foco",
          tabindex: "-1",
          className: `feedback-faixa ${r.acertou ? "feedback-ok" : "feedback-warn"}`,
          role: "status",
          "aria-live": "polite",
        },
        el(
          "div",
          { className: "callout-head" },
          criarIcone(r.acertou ? "sucesso" : "alerta"),
          el("strong", {}, r.titulo)
        ),
        el("p", { style: "margin:0;" }, r.texto)
      )
    : null;

  const acertouNova = Boolean(r?.acertou);
  const rodape = el(
    "div",
    { className: "licao-rodape-acao" },
    faixa,
    el(
      "div",
      { className: "licao-rodape-botoes" },
      el(
        "button",
        {
          type: "submit",
          form: formId,
          className: acertouNova ? "btn btn-secondary" : "btn btn-primary btn-acao-principal",
        },
        "Verificar resposta"
      ),
      el(
        "button",
        {
          type: "button",
          className: acertouNova ? "btn btn-primary btn-acao-principal" : "btn btn-secondary",
          onClick: () => callbacks.onIrParaRecibo(),
        },
        "Continuar para o Recibo",
        criarIcone("avancar")
      )
    )
  );

  clearAndAppend(container, topo, corpo, rodape);
}

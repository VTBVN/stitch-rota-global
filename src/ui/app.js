import { formatarMoeda } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { obterFalaGuiaInicialComecar, obterNomeGuia } from "../conteudo/marca.js";
import {
  apagarProgressoLocal,
  atualizarPreferencias,
  carregarProgressoLocal,
  CATALOGO_CONQUISTAS,
  concluirNo,
  entrarNo,
  pularNo,
  registrarAcerto,
  registrarErro,
  resetarProgresso,
  salvarProgressoLocal,
} from "../progresso/progresso.js";
import { renderCarteira } from "./carteira.js";
import { renderComparacao } from "./comparacao.js";
import { clearAndAppend, el } from "./dom.js";
import { renderBalaoGuia } from "./guia.js";
import { renderKyc } from "./kyc.js";
import { renderProjecao } from "./projecao.js";
import { renderRecibo, renderResumoEntradaComecar } from "./recibo.js";
import { tocarSomFeedback } from "./som.js";
import { renderTrilha } from "./trilha.js";

const STEPS_VALIDOS = new Set([
  "comecar",
  "aprender",
  "recibo",
  "projecao",
  "documentos",
]);

const SUBPASSOS_VALIDOS = new Set([
  "mapa",
  "iof",
  "cambio",
  "conversao",
  "taxa",
  "cotas",
  "situacao-nova",
]);

async function carregarJson(caminho) {
  const resposta = await fetch(caminho, { cache: "no-store" });
  if (!resposta.ok) {
    throw new Error(`Falha ao carregar ${caminho} (HTTP ${resposta.status})`);
  }
  return resposta.json();
}

function formatarValorInput(numero) {
  return numero.toFixed(2).replace(".", ",");
}

function resolverRotaDoHash() {
  const bruto = (window.location.hash || "").replace(/^#/, "");
  const [stepBruto, subBruto] = bruto.split("/");
  const step = STEPS_VALIDOS.has(stepBruto) ? stepBruto : "comecar";
  let subpasso = null;
  if (step === "aprender") {
    subpasso = SUBPASSOS_VALIDOS.has(subBruto) ? subBruto : "mapa";
  }
  return { step, subpasso };
}

function obterTemaEfetivoEscuro(temaPreferido) {
  if (temaPreferido === "escuro") return true;
  if (temaPreferido === "claro") return false;
  return Boolean(
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function aplicarTemaNoDocumento(temaPreferido) {
  if (temaPreferido === "escuro") {
    document.documentElement.dataset.theme = "dark";
  } else if (temaPreferido === "claro") {
    document.documentElement.dataset.theme = "light";
  } else {
    delete document.documentElement.dataset.theme;
  }
}

async function iniciar() {
  const [parametros, kycData, projecaoConfig] = await Promise.all([
    carregarJson("./data/parametros.json"),
    carregarJson("./data/kyc-documentos.json"),
    carregarJson("./data/projecao.json"),
  ]);

  const avisoTopo = document.getElementById("aviso-topo");
  const avisoRodape = document.getElementById("aviso-rodape");
  const versaoBadge = document.getElementById("versao-tabela-badge");
  if (avisoTopo) avisoTopo.textContent = parametros.aviso;
  if (avisoRodape) avisoRodape.textContent = parametros.aviso;
  if (versaoBadge) versaoBadge.textContent = `Tabela v${parametros.versaoTabela}`;

  const form = document.getElementById("form-simulador");
  const aporteInput = document.getElementById("aporte-input");
  const erroAporte = document.getElementById("erro-aporte");
  const cenarioRadiogroup = document.getElementById("cenario-radiogroup");
  const botoesDemoWrap = document.getElementById("botoes-demo");

  const containerResumoComecar = document.getElementById("resumo-comecar");
  const containerTrilha = document.getElementById("conteudo-trilha");
  const containerRecibo = document.getElementById("resultado-recibo");
  const containerComparacao = document.getElementById("conteudo-comparacao");
  const containerProjecao = document.getElementById("conteudo-projecao");
  const containerCarteira = document.getElementById("conteudo-carteira");
  const containerKyc = document.getElementById("conteudo-kyc");

  const containerGuiaComecar = document.getElementById("guia-comecar");
  const containerGuiaRecibo = document.getElementById("guia-recibo");
  const containerGuiaProjecao = document.getElementById("guia-projecao");
  const containerGuiaDocumentos = document.getElementById("guia-documentos");

  const hudXp = document.getElementById("hud-xp");
  const hudSequencia = document.getElementById("hud-sequencia");
  const btnAbrirConquistas = document.getElementById("btn-abrir-conquistas");
  const btnToggleGuia = document.getElementById("btn-toggle-guia");
  const btnToggleSom = document.getElementById("btn-toggle-som");
  const btnToggleTema = document.getElementById("btn-toggle-tema");
  const btnResetProgresso = document.getElementById("btn-reset-progresso");
  const confirmResetWrap = document.getElementById("confirm-reset-wrap");
  const btnConfirmResetSim = document.getElementById("btn-confirm-reset-sim");
  const btnConfirmResetNao = document.getElementById("btn-confirm-reset-nao");
  const statusGlobal = document.getElementById("status-progresso-global");

  const txtExplicacao = document.getElementById("texto-explicacao-usuario");
  const btnExplicacao = document.getElementById("btn-registrar-explicacao");
  const feedbackExplicacao = document.getElementById("feedback-explicacao-usuario");

  const listaCenarios = Object.values(parametros.cenarios);
  const rotaInicial = resolverRotaDoHash();
  const progressoInicial = carregarProgressoLocal(window.localStorage);

  const estadoUI = {
    stepAtivo: rotaInicial.step,
    subpassoAprender: rotaInicial.subpasso || "mapa",
    aporteTexto: formatarValorInput(parametros.carteiraReferencia.aporteBrl),
    cenarioId: parametros.carteiraReferencia.cenarioId,
    progresso: progressoInicial,
    telaModulo: {},
    estadoAtividades: {},
    pistasAtividade: {},
    pistasModulo: {},
    ultimoResumoConclusao: {},
    indiceSituacaoNova: 0,
    desafioAtualId: null,
    tentativaNovaCotas: "",
    tentativaNovaSobra: "",
    nivelPistaNova: 0,
    resultadoSituacaoNova: null,
    projecaoHorizonteId: projecaoConfig.horizontes[1]?.id || "1a",
    projecaoCambioId: "estavel",
    eventoCarteiraId: parametros.eventosCarteira[0]?.id || "registro-inicial",
    casoKycId: kycData.casosTesteKyc?.[0]?.id || "todos_presentes",
  };

  function persistirProgresso() {
    salvarProgressoLocal(window.localStorage, estadoUI.progresso);
  }

  function anunciarStatusGlobal(msg) {
    if (statusGlobal) statusGlobal.textContent = msg;
  }

  function atualizarHudEPreferencias() {
    const p = estadoUI.progresso;
    aplicarTemaNoDocumento(p.preferencias.tema);

    if (hudXp) hudXp.textContent = `${p.xp} XP`;
    if (hudSequencia) hudSequencia.textContent = `Sequência: ${p.sequenciaAcertos}`;
    if (btnAbrirConquistas) {
      btnAbrirConquistas.textContent = `Conquistas (${p.conquistas.length}/${CATALOGO_CONQUISTAS.length})`;
    }
    if (btnToggleGuia) {
      const oculta = Boolean(p.preferencias.ocultarGuia);
      btnToggleGuia.setAttribute("aria-pressed", oculta ? "true" : "false");
      btnToggleGuia.textContent = oculta ? "Mostrar a guia" : "Ocultar a guia";
    }
    if (btnToggleSom) {
      const ativo = Boolean(p.preferencias.somAtivo);
      btnToggleSom.setAttribute("aria-pressed", ativo ? "true" : "false");
      btnToggleSom.textContent = ativo ? "Som: ligado" : "Som: desligado";
    }
    if (btnToggleTema) {
      const escuro = obterTemaEfetivoEscuro(p.preferencias.tema);
      btnToggleTema.setAttribute("aria-pressed", escuro ? "true" : "false");
      btnToggleTema.textContent = escuro ? "Tema claro" : "Tema escuro";
    }
  }

  function renderGuiasNasTelas(simulacao) {
    const ocultar = Boolean(estadoUI.progresso.preferencias.ocultarGuia);
    const nomeGuia = obterNomeGuia();

    if (containerGuiaComecar) {
      let falasComecar = obterFalaGuiaInicialComecar();
      let expComecar = "neutra";
      let tomComecar = "padrao";
      if (simulacao?.valido && !simulacao.concluida) {
        expComecar = "incentivando";
        tomComecar = "warn";
        falasComecar = [
          "Esse valor ainda não cobre a taxa fixa em dólar mais uma cota inteira.",
          `Sem problema! Use o botão "Usar valor mínimo sugerido" abaixo para testar na hora.`,
        ];
      }
      const no = renderBalaoGuia({
        expressao: expComecar,
        falas: falasComecar,
        ocultarGuia: ocultar,
        tom: tomComecar,
      });
      clearAndAppend(containerGuiaComecar, no);
    }

    if (containerGuiaRecibo) {
      const no = renderBalaoGuia({
        expressao: "comemorando",
        falas: [
          "Você chegou ao recibo! Agora todo o caminho do seu dinheiro está aberto linha por linha.",
          "Explique com suas palavras o que aconteceu com seu dinheiro no campo abaixo para consolidar o aprendizado.",
        ],
        ocultarGuia: ocultar,
        tom: "ok",
      });
      clearAndAppend(containerGuiaRecibo, no);
    }

    if (containerGuiaProjecao) {
      const no = renderBalaoGuia({
        expressao: "pensativa",
        falas: [
          "Nesta etapa usamos números inventados só para ensinar como prazo e câmbio mudam os resultados.",
          `Lembre-se: ${nomeGuia} nunca promete retorno — experimente inclusive o cenário negativo.`,
        ],
        ocultarGuia: ocultar,
      });
      clearAndAppend(containerGuiaProjecao, no);
    }

    if (containerGuiaDocumentos) {
      const no = renderBalaoGuia({
        expressao: "neutra",
        falas: [
          "Aqui simulamos a conferência de cadastro (KYC) com o perfil fictício TESTE-001.",
          "Mesmo quando falta um documento, seu cálculo financeiro e suas cotas continuam exatamente iguais.",
        ],
        ocultarGuia: ocultar,
      });
      clearAndAppend(containerGuiaDocumentos, no);
    }
  }

  function aplicarRotaVisual(stepId, subpasso, moverFoco = false) {
    estadoUI.stepAtivo = STEPS_VALIDOS.has(stepId) ? stepId : "comecar";
    if (subpasso && SUBPASSOS_VALIDOS.has(subpasso)) {
      estadoUI.subpassoAprender = subpasso;
    } else if (estadoUI.stepAtivo === "aprender") {
      estadoUI.subpassoAprender = "mapa";
    }

    if (
      estadoUI.stepAtivo === "aprender" &&
      estadoUI.subpassoAprender !== "mapa"
    ) {
      estadoUI.progresso = entrarNo(estadoUI.progresso, estadoUI.subpassoAprender);
      persistirProgresso();
    } else if (estadoUI.stepAtivo === "recibo") {
      const res = concluirNo(estadoUI.progresso, "recibo");
      estadoUI.progresso = res.progresso;
      persistirProgresso();
    } else if (estadoUI.stepAtivo === "projecao") {
      const res = concluirNo(estadoUI.progresso, "projecao");
      estadoUI.progresso = res.progresso;
      persistirProgresso();
    }

    document.querySelectorAll("[data-step-panel]").forEach((painel) => {
      painel.hidden = painel.dataset.stepPanel !== estadoUI.stepAtivo;
    });

    document.querySelectorAll("nav [data-step]").forEach((link) => {
      if (link.dataset.step === estadoUI.stepAtivo) {
        link.setAttribute("aria-current", "step");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (moverFoco) {
      const painelAtivo = document.querySelector(
        `[data-step-panel="${estadoUI.stepAtivo}"]`
      );
      const heading = painelAtivo?.querySelector("h2");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: false });
      }
    }
  }

  function limparEstadoTransitorioDeSimulacao() {
    estadoUI.estadoAtividades = {};
    estadoUI.pistasAtividade = {};
    estadoUI.telaModulo = {};
  }

  function renderSeletorCenario() {
    clearAndAppend(
      cenarioRadiogroup,
      listaCenarios.map((cen, idx) => {
        const selecionado = cen.id === estadoUI.cenarioId;
        return el(
          "button",
          {
            type: "button",
            role: "radio",
            className: "radio-card-btn",
            "aria-checked": selecionado ? "true" : "false",
            tabindex: selecionado ? "0" : "-1",
            dataset: { cenarioId: cen.id },
            onClick: () => {
              estadoUI.cenarioId = cen.id;
              limparEstadoTransitorioDeSimulacao();
              renderSeletorCenario();
              atualizarTudo(false);
            },
            onKeydown: (e) => {
              let novoIdx = null;
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                novoIdx = (idx + 1) % listaCenarios.length;
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                novoIdx = (idx - 1 + listaCenarios.length) % listaCenarios.length;
              }
              if (novoIdx !== null) {
                e.preventDefault();
                estadoUI.cenarioId = listaCenarios[novoIdx].id;
                limparEstadoTransitorioDeSimulacao();
                renderSeletorCenario();
                const proximo = cenarioRadiogroup.querySelector(
                  `[data-cenario-id="${estadoUI.cenarioId}"]`
                );
                if (proximo) proximo.focus();
                atualizarTudo(false);
              }
            },
          },
          el("span", { className: "radio-card-titulo" }, cen.nome),
          el(
            "span",
            { className: "radio-card-sub num" },
            `Câmbio efetivo: ${formatarMoeda(cen.cotacaoEfetivaBrl, "BRL")}`
          )
        );
      })
    );
  }

  aporteInput.value = estadoUI.aporteTexto;
  renderSeletorCenario();

  clearAndAppend(
    botoesDemoWrap,
    parametros.aportesDemonstracaoBrl.map((valor) =>
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary",
          onClick: () => {
            estadoUI.aporteTexto = formatarValorInput(valor);
            aporteInput.value = estadoUI.aporteTexto;
            limparEstadoTransitorioDeSimulacao();
            atualizarTudo(false);
          },
        },
        formatarMoeda(valor, "BRL")
      )
    )
  );

  function criarCallbacksTrilha() {
    return {
      onVoltarMapa: () => {
        estadoUI.subpassoAprender = "mapa";
        if (window.location.hash !== "#aprender/mapa") {
          window.location.hash = "#aprender/mapa";
        } else {
          atualizarTudo(false);
        }
        window.scrollTo({ top: 0 });
      },
      onAbrirModulo: (subId) => {
        estadoUI.progresso = entrarNo(estadoUI.progresso, subId);
        persistirProgresso();
        atualizarHudEPreferencias();
        estadoUI.subpassoAprender = subId;
        estadoUI.telaModulo[subId] = 0;
        if (window.location.hash !== `#aprender/${subId}`) {
          window.location.hash = `#aprender/${subId}`;
        } else {
          atualizarTudo(false);
        }
        window.scrollTo({ top: 0 });
        document.getElementById("modulo-titulo-ativo")?.focus({ preventScroll: false });
      },
      onRegistrarAcerto: (opcoes) => {
        const res = registrarAcerto(estadoUI.progresso, opcoes);
        estadoUI.progresso = res.progresso;
        persistirProgresso();
        atualizarHudEPreferencias();
        tocarSomFeedback("acerto", estadoUI.progresso.preferencias.somAtivo);
        return res;
      },
      onRegistrarErro: () => {
        estadoUI.progresso = registrarErro(estadoUI.progresso);
        persistirProgresso();
        atualizarHudEPreferencias();
        tocarSomFeedback("erro", estadoUI.progresso.preferencias.somAtivo);
      },
      onConcluirModulo: (noId, opcoes) => {
        const res = concluirNo(estadoUI.progresso, noId, opcoes);
        estadoUI.progresso = res.progresso;
        estadoUI.ultimoResumoConclusao[noId] = {
          xpGanho: res.xpGanho,
          novasConquistas: res.novasConquistas,
        };
        persistirProgresso();
        atualizarHudEPreferencias();
        tocarSomFeedback("conclusao", estadoUI.progresso.preferencias.somAtivo);
        return res;
      },
      onPularModuloSePendente: (noId) => {
        estadoUI.progresso = pularNo(estadoUI.progresso, noId);
        persistirProgresso();
        atualizarHudEPreferencias();
      },
      onIrParaRecibo: () => {
        window.location.hash = "#recibo";
        window.scrollTo({ top: 0 });
      },
      onIrParaProjecao: () => {
        window.location.hash = "#projecao";
        window.scrollTo({ top: 0 });
      },
    };
  }

  function atualizarTudo(focarResultado = false) {
    const simulacao = simularAporte(
      estadoUI.aporteTexto,
      estadoUI.cenarioId,
      parametros
    );

    if (!simulacao.valido) {
      erroAporte.hidden = false;
      erroAporte.textContent = simulacao.motivo;
      aporteInput.setAttribute("aria-invalid", "true");
    } else {
      erroAporte.hidden = true;
      erroAporte.textContent = "";
      aporteInput.removeAttribute("aria-invalid");
    }

    const onUsarMinimo = (minimoBrl) => {
      estadoUI.aporteTexto = formatarValorInput(minimoBrl);
      aporteInput.value = estadoUI.aporteTexto;
      limparEstadoTransitorioDeSimulacao();
      atualizarTudo(true);
    };

    atualizarHudEPreferencias();
    renderGuiasNasTelas(simulacao);

    renderResumoEntradaComecar(containerResumoComecar, simulacao, parametros, {
      onUsarMinimo,
    });

    renderTrilha(
      containerTrilha,
      simulacao,
      parametros,
      estadoUI,
      criarCallbacksTrilha()
    );

    renderRecibo(containerRecibo, simulacao, parametros, { onUsarMinimo });
    renderComparacao(
      containerComparacao,
      estadoUI.aporteTexto,
      estadoUI.cenarioId,
      parametros
    );
    renderProjecao(
      containerProjecao,
      simulacao,
      parametros,
      projecaoConfig,
      estadoUI,
      {
        onTrocarAporte: (novoValor) => {
          estadoUI.aporteTexto = formatarValorInput(novoValor);
          aporteInput.value = estadoUI.aporteTexto;
          limparEstadoTransitorioDeSimulacao();
          atualizarTudo(false);
        },
      }
    );
    renderCarteira(containerCarteira, parametros, estadoUI);
    renderKyc(containerKyc, kycData, simulacao, estadoUI);

    if (focarResultado) {
      const alvoFoco =
        document.getElementById("comecar-status-focus") ||
        document.getElementById("recibo-status-focus");
      if (alvoFoco) {
        alvoFoco.focus({ preventScroll: false });
      } else if (!simulacao.valido) {
        aporteInput.focus();
      }
    }
  }

  // Eventos dos controles globais (preferências + progresso)
  if (btnAbrirConquistas) {
    btnAbrirConquistas.addEventListener("click", () => {
      estadoUI.subpassoAprender = "mapa";
      if (window.location.hash !== "#aprender/mapa") {
        window.location.hash = "#aprender/mapa";
      } else {
        aplicarRotaVisual("aprender", "mapa", false);
        atualizarTudo(false);
      }
      setTimeout(() => {
        const painel = document.getElementById("painel-conquistas");
        painel?.scrollIntoView({ behavior: "smooth", block: "start" });
        painel?.focus({ preventScroll: true });
      }, 40);
    });
  }

  if (btnToggleGuia) {
    btnToggleGuia.addEventListener("click", () => {
      const oculta = !estadoUI.progresso.preferencias.ocultarGuia;
      estadoUI.progresso = atualizarPreferencias(estadoUI.progresso, {
        ocultarGuia: oculta,
      });
      persistirProgresso();
      atualizarTudo(false);
      anunciarStatusGlobal(
        oculta
          ? `Guia ${obterNomeGuia()} ocultada localmente.`
          : `Guia ${obterNomeGuia()} exibida novamente.`
      );
    });
  }

  if (btnToggleSom) {
    btnToggleSom.addEventListener("click", () => {
      const ativo = !estadoUI.progresso.preferencias.somAtivo;
      estadoUI.progresso = atualizarPreferencias(estadoUI.progresso, {
        somAtivo: ativo,
      });
      persistirProgresso();
      atualizarHudEPreferencias();
      if (ativo) {
        tocarSomFeedback("acerto", true);
      }
      anunciarStatusGlobal(
        ativo ? "Sons de feedback ativados." : "Sons de feedback desligados."
      );
    });
  }

  if (btnToggleTema) {
    btnToggleTema.addEventListener("click", () => {
      const escuroAtual = obterTemaEfetivoEscuro(
        estadoUI.progresso.preferencias.tema
      );
      const novoTema = escuroAtual ? "claro" : "escuro";
      estadoUI.progresso = atualizarPreferencias(estadoUI.progresso, {
        tema: novoTema,
      });
      persistirProgresso();
      atualizarHudEPreferencias();
      anunciarStatusGlobal(
        novoTema === "escuro" ? "Modo escuro ativado." : "Modo claro ativado."
      );
    });
  }

  if (btnResetProgresso && confirmResetWrap) {
    btnResetProgresso.addEventListener("click", () => {
      confirmResetWrap.hidden = false;
      btnConfirmResetSim?.focus();
    });
  }

  if (btnConfirmResetNao && confirmResetWrap) {
    btnConfirmResetNao.addEventListener("click", () => {
      confirmResetWrap.hidden = true;
      btnResetProgresso?.focus();
    });
  }

  if (btnConfirmResetSim && confirmResetWrap) {
    btnConfirmResetSim.addEventListener("click", () => {
      apagarProgressoLocal(window.localStorage);
      estadoUI.progresso = resetarProgresso(estadoUI.progresso.preferencias);
      limparEstadoTransitorioDeSimulacao();
      estadoUI.ultimoResumoConclusao = {};
      estadoUI.subpassoAprender = "mapa";
      confirmResetWrap.hidden = true;
      atualizarTudo(false);
      anunciarStatusGlobal("Seu progresso de XP e conquistas foi apagado deste navegador.");
      btnResetProgresso?.focus();
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    estadoUI.aporteTexto = aporteInput.value;
    limparEstadoTransitorioDeSimulacao();
    atualizarTudo(true);
  });

  if (btnExplicacao && txtExplicacao && feedbackExplicacao) {
    btnExplicacao.addEventListener("click", () => {
      const texto = txtExplicacao.value.trim();
      if (!texto) {
        feedbackExplicacao.textContent =
          "Escreva uma ou duas frases resumindo o caminho do dinheiro com suas palavras.";
        txtExplicacao.focus();
        return;
      }
      const pontos = [
        { termo: /iof|imposto/i, rotulo: "imposto (IOF)" },
        { termo: /c[âa]mbio|spread|d[óo]lar/i, rotulo: "câmbio/spread" },
        { termo: /taxa/i, rotulo: "taxa fixa" },
        { termo: /cota|sobra/i, rotulo: "cotas/sobra" },
      ];
      const citados = pontos.filter((p) => p.termo.test(texto)).map((p) => p.rotulo);
      feedbackExplicacao.textContent =
        citados.length >= 3
          ? `Ótima síntese! Você mencionou: ${citados.join(", ")}.`
          : `Explicação registrada localmente. Dica: verifique se citou imposto (IOF), câmbio/spread, taxa fixa e cotas/sobra.`;
    });
  }

  window.addEventListener("hashchange", () => {
    const novaRota = resolverRotaDoHash();
    const mudouStep = novaRota.step !== estadoUI.stepAtivo;
    if (novaRota.subpasso && novaRota.subpasso !== "mapa") {
      if (estadoUI.telaModulo[novaRota.subpasso] === undefined) {
        estadoUI.telaModulo[novaRota.subpasso] = 0;
      }
    }
    aplicarRotaVisual(novaRota.step, novaRota.subpasso, mudouStep);
    atualizarTudo(false);
    if (!mudouStep && novaRota.subpasso) {
      document.getElementById("modulo-titulo-ativo")?.focus({ preventScroll: false });
    }
  });

  document.querySelectorAll("[data-go-step]").forEach((link) => {
    link.addEventListener("click", () => {
      window.scrollTo({ top: 0 });
    });
  });

  aplicarRotaVisual(estadoUI.stepAtivo, rotaInicial.subpasso, false);
  atualizarTudo(false);
}

iniciar().catch((err) => {
  const container =
    document.getElementById("resumo-comecar") ||
    document.getElementById("resultado-recibo");
  if (container) {
    clearAndAppend(
      container,
      el(
        "div",
        { className: "callout callout-danger", role: "alert" },
        el("strong", {}, "Não foi possível carregar os parâmetros da simulação."),
        el("p", {}, err?.message || String(err))
      )
    );
  }
});

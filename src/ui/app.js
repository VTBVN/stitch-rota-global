import { formatarMoeda } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { renderCarteira } from "./carteira.js";
import { renderComparacao } from "./comparacao.js";
import { clearAndAppend, el } from "./dom.js";
import { renderKyc } from "./kyc.js";
import { renderProjecao } from "./projecao.js";
import { renderRecibo, renderResumoEntradaComecar } from "./recibo.js";
import { renderTrilha } from "./trilha.js";

const STEPS_VALIDOS = new Set([
  "comecar",
  "aprender",
  "recibo",
  "projecao",
  "documentos",
]);

const SUBPASSOS_VALIDOS = new Set([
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
  const subpasso =
    step === "aprender" && SUBPASSOS_VALIDOS.has(subBruto) ? subBruto : null;
  return { step, subpasso };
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

  const txtExplicacao = document.getElementById("texto-explicacao-usuario");
  const btnExplicacao = document.getElementById("btn-registrar-explicacao");
  const feedbackExplicacao = document.getElementById("feedback-explicacao-usuario");

  const listaCenarios = Object.values(parametros.cenarios);
  const rotaInicial = resolverRotaDoHash();

  const estadoUI = {
    stepAtivo: rotaInicial.step,
    subpassoAprender: rotaInicial.subpasso || "iof",
    aporteTexto: formatarValorInput(parametros.carteiraReferencia.aporteBrl),
    cenarioId: parametros.carteiraReferencia.cenarioId,
    modulosStatus: {},
    estadoAtividades: {},
    pistasModulo: {},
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

  function aplicarRotaVisual(stepId, subpasso, moverFoco = false) {
    estadoUI.stepAtivo = STEPS_VALIDOS.has(stepId) ? stepId : "comecar";
    if (subpasso && SUBPASSOS_VALIDOS.has(subpasso)) {
      estadoUI.subpassoAprender = subpasso;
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
              estadoUI.estadoAtividades = {};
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
                estadoUI.estadoAtividades = {};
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
            estadoUI.estadoAtividades = {};
            atualizarTudo(false);
          },
        },
        formatarMoeda(valor, "BRL")
      )
    )
  );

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
      estadoUI.estadoAtividades = {};
      atualizarTudo(true);
    };

    renderResumoEntradaComecar(containerResumoComecar, simulacao, parametros, {
      onUsarMinimo,
    });

    renderTrilha(containerTrilha, simulacao, parametros, estadoUI, {
      onIrParaModulo: (subId) => {
        estadoUI.subpassoAprender = subId;
        if (window.location.hash !== `#aprender/${subId}`) {
          window.location.hash = `#aprender/${subId}`;
        } else {
          renderTrilha(containerTrilha, simulacao, parametros, estadoUI, {
            onIrParaModulo: (id) => {
              estadoUI.subpassoAprender = id;
              window.location.hash = `#aprender/${id}`;
            },
            onIrParaRecibo: () => {
              window.location.hash = "#recibo";
            },
          });
        }
        document.getElementById("modulo-titulo-ativo")?.focus({ preventScroll: false });
      },
      onIrParaRecibo: () => {
        window.location.hash = "#recibo";
      },
    });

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
          estadoUI.estadoAtividades = {};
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    estadoUI.aporteTexto = aporteInput.value;
    estadoUI.estadoAtividades = {};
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

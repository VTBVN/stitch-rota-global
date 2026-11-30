import { formatarMoeda } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { renderAbas } from "./abas.js";
import { renderAtividades } from "./atividades.js";
import { renderCarteira } from "./carteira.js";
import { renderComparacao } from "./comparacao.js";
import { clearAndAppend, el } from "./dom.js";
import { renderKyc } from "./kyc.js";
import { renderRecibo } from "./recibo.js";

const STEPS_VALIDOS = new Set([
  "simular",
  "entender",
  "praticar",
  "depois",
  "documentos",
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

function resolverStepDoHash() {
  const bruto = (window.location.hash || "").replace(/^#/, "");
  if (STEPS_VALIDOS.has(bruto)) {
    return bruto;
  }
  return "simular";
}

async function iniciar() {
  const [parametros, kycData] = await Promise.all([
    carregarJson("./data/parametros.json"),
    carregarJson("./data/kyc-documentos.json"),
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

  const containerRecibo = document.getElementById("resultado-recibo");
  const containerComparacao = document.getElementById("conteudo-comparacao");
  const containerAbas = document.getElementById("conteudo-abas");
  const containerAtividades = document.getElementById("conteudo-atividades");
  const containerCarteira = document.getElementById("conteudo-carteira");
  const containerKyc = document.getElementById("conteudo-kyc");

  const listaCenarios = Object.values(parametros.cenarios);

  const estadoUI = {
    stepAtivo: resolverStepDoHash(),
    aporteTexto: formatarValorInput(parametros.carteiraReferencia.aporteBrl),
    cenarioId: parametros.carteiraReferencia.cenarioId,
    abaAtivaId: "iof",
    indiceItemOnde: 0,
    respostasOnde: {},
    nivelPistaOnde: 0,
    concluiuOnde: false,
    indiceSituacaoNova: 0,
    desafioAtualId: null,
    tentativaNovaCotas: "",
    tentativaNovaSobra: "",
    nivelPistaNova: 0,
    resultadoSituacaoNova: null,
    eventoCarteiraId: parametros.eventosCarteira[0]?.id || "registro-inicial",
    casoKycId: kycData.casosTesteKyc?.[0]?.id || "todos_presentes",
  };

  function aplicarStepVisual(stepId, moverFoco = false) {
    estadoUI.stepAtivo = STEPS_VALIDOS.has(stepId) ? stepId : "simular";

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
              estadoUI.respostasOnde = {};
              estadoUI.indiceItemOnde = 0;
              estadoUI.concluiuOnde = false;
              estadoUI.nivelPistaOnde = 0;
              renderSeletorCenario();
              atualizarTudo();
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
                renderSeletorCenario();
                const proximo = cenarioRadiogroup.querySelector(
                  `[data-cenario-id="${estadoUI.cenarioId}"]`
                );
                if (proximo) proximo.focus();
                atualizarTudo();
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
            estadoUI.respostasOnde = {};
            estadoUI.indiceItemOnde = 0;
            estadoUI.concluiuOnde = false;
            estadoUI.nivelPistaOnde = 0;
            atualizarTudo();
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

    renderRecibo(containerRecibo, simulacao, parametros, {
      onUsarMinimo: (minimoBrl) => {
        estadoUI.aporteTexto = formatarValorInput(minimoBrl);
        aporteInput.value = estadoUI.aporteTexto;
        atualizarTudo(true);
      },
    });
    renderComparacao(
      containerComparacao,
      estadoUI.aporteTexto,
      estadoUI.cenarioId,
      parametros
    );
    renderAbas(containerAbas, simulacao, parametros, estadoUI);
    renderAtividades(containerAtividades, simulacao, parametros, estadoUI);
    renderCarteira(containerCarteira, parametros, estadoUI);
    renderKyc(containerKyc, kycData, simulacao, estadoUI);

    if (focarResultado) {
      const alvoFoco = document.getElementById("recibo-status-focus");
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
    estadoUI.respostasOnde = {};
    estadoUI.indiceItemOnde = 0;
    estadoUI.concluiuOnde = false;
    estadoUI.nivelPistaOnde = 0;
    atualizarTudo(true);
  });

  window.addEventListener("hashchange", () => {
    aplicarStepVisual(resolverStepDoHash(), true);
  });

  document.querySelectorAll("[data-go-step]").forEach((link) => {
    link.addEventListener("click", () => {
      window.scrollTo({ top: 0 });
    });
  });

  aplicarStepVisual(estadoUI.stepAtivo, false);
  atualizarTudo(false);
}

iniciar().catch((err) => {
  const container = document.getElementById("resultado-recibo");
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

import { formatarMoeda } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { renderAbas } from "./abas.js";
import { renderAtividades } from "./atividades.js";
import { renderCarteira } from "./carteira.js";
import { renderComparacao } from "./comparacao.js";
import { clearAndAppend, el } from "./dom.js";
import { renderKyc } from "./kyc.js";
import { renderRecibo } from "./recibo.js";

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

async function iniciar() {
  const [parametros, kycData] = await Promise.all([
    carregarJson("./data/parametros.json"),
    carregarJson("./data/kyc-documentos.json"),
  ]);

  // Preenche textos vindos do JSON sem valores fixos
  const avisoTopo = document.getElementById("aviso-topo");
  const avisoRodape = document.getElementById("aviso-rodape");
  const versaoBadge = document.getElementById("versao-tabela-badge");
  if (avisoTopo) avisoTopo.textContent = parametros.aviso;
  if (avisoRodape) avisoRodape.textContent = parametros.aviso;
  if (versaoBadge) versaoBadge.textContent = `v${parametros.versaoTabela}`;

  const form = document.getElementById("form-simulador");
  const aporteInput = document.getElementById("aporte-input");
  const erroAporte = document.getElementById("erro-aporte");
  const cenarioSelect = document.getElementById("cenario-select");
  const botoesDemoWrap = document.getElementById("botoes-demo");

  const containerRecibo = document.getElementById("resultado-recibo");
  const containerComparacao = document.getElementById("conteudo-comparacao");
  const containerAbas = document.getElementById("conteudo-abas");
  const containerAtividades = document.getElementById("conteudo-atividades");
  const containerCarteira = document.getElementById("conteudo-carteira");
  const containerKyc = document.getElementById("conteudo-kyc");

  const estadoUI = {
    aporteTexto: formatarValorInput(parametros.carteiraReferencia.aporteBrl),
    cenarioId: parametros.carteiraReferencia.cenarioId,
    abaAtivaId: "iof",
    respostasOnde: {},
    nivelPistaOnde: 0,
    indiceSituacaoNova: 0,
    tentativaNovaCotas: "",
    tentativaNovaSobra: "",
    nivelPistaNova: 0,
    resultadoSituacaoNova: null,
    eventoCarteiraId: parametros.eventosCarteira[0]?.id || "registro-inicial",
    casoKycId: kycData.casosTesteKyc?.[0]?.id || "todos_presentes",
  };

  // Preenche cenários a partir de data/parametros.json
  clearAndAppend(
    cenarioSelect,
    Object.values(parametros.cenarios).map((cen) =>
      el(
        "option",
        { value: cen.id, selected: cen.id === estadoUI.cenarioId },
        `${cen.nome} — câmbio efetivo ${formatarMoeda(cen.cotacaoEfetivaBrl, "BRL")}`
      )
    )
  );

  aporteInput.value = estadoUI.aporteTexto;

  // Preenche atalhos de demonstração a partir de data/parametros.json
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
            estadoUI.nivelPistaOnde = 0;
            atualizarTudo();
          },
        },
        formatarMoeda(valor, "BRL")
      )
    )
  );

  function atualizarTudo() {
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

    renderRecibo(containerRecibo, simulacao, parametros);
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
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    estadoUI.aporteTexto = aporteInput.value;
    estadoUI.cenarioId = cenarioSelect.value;
    estadoUI.respostasOnde = {};
    estadoUI.nivelPistaOnde = 0;
    atualizarTudo();
  });

  cenarioSelect.addEventListener("change", () => {
    estadoUI.aporteTexto = aporteInput.value;
    estadoUI.cenarioId = cenarioSelect.value;
    estadoUI.respostasOnde = {};
    estadoUI.nivelPistaOnde = 0;
    atualizarTudo();
  });

  atualizarTudo();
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

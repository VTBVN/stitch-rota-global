import { receiptRows, receiptProgress, addReceiptStep } from "./recibo.js";
import { concepts, getDefinition, tokenizeTerms } from "./glossario.js";
const GUIDE_THINKING = "./lina-pensativa.svg";
const GUIDE_CELEBRATE = "./lina-comemorando.svg";
const GUIDE_SRC = "./lina.svg";
import { canEnterStep, firstPendingStep, completeStep, restartJourney } from "./jornada.js";
import { simularAporte, gerarReciboTexto } from "./simulador.js";
import {
  formatarMoeda as money,
  parseValorMonetario,
  divRoundHalfUp,
} from "./dinheiro.js";
import { gerarAbasAprofundamento } from "./aprofundamento.js";
import { lessons, judgeGame, lessonContext } from "./licoes.js";
import { answerQuestion } from "./perguntas.js";
import {
  STORAGE_KEY,
  emptyState,
  normalizeState,
  saveState,
  newPosition,
  mergePositions,
  summarize,
  valuePosition,
  EVENTS,
  minimumDeposit,
} from "./carteira.js";
import {
  cloudEnabled,
  sendCode,
  verifyCode,
  currentSession,
  syncPositions,
  logout,
} from "./sincronizacao.js";
const $ = (s) => document.querySelector(s);
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const attr = esc;
const paths = {
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  map: "m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2Zm3 5h6m-6 4h6",
  wallet: "M3 6h16v14H3Zm0 0V4h13v2m-1 5h6v5h-6Z",
  chat: "M4 3h16v14H9l-5 4Zm4 5h8m-8 4h5",
  globe:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z",
  tag: "M3 3h8l10 10-8 8L3 11Zm4 4h.01",
  exchange: "M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Zm13 0v3m0 3v2m0 3v3",
  check: "m5 12 4 4L19 6",
  star: "m12 3 3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1Z",
  plane: "m3 13 7-2 7-8 3 1-5 9 5 3-1 2-7-2-3 4-2-1 1-4Z",
  lock: "M6 10h12v11H6Zm3 0V6a3 3 0 0 1 6 0v4m-3 5v2",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2",
  game: "M7 8h10l4 10-3 2-4-4h-4l-4 4-3-2Zm0 4h4m-2-2v4m7-2h.01",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-1v6m0-10h.01",
  download: "M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
  close: "m6 6 12 12M18 6 6 18",
};
function icon(name) {
  return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.star}"/></svg>`;
}
function button(text, action, cls = "primary", extras = "") {
  return `<button class="btn ${cls}" data-action="${action}" ${extras}>${text}</button>`;
}
function notice(text, warn = false) {
  return `<div class="notice${warn ? " warn" : ""}">${icon("info")}<div>${text}</div></div>`;
}
function pageTitle(eyebrow, title, description) {
  return `<div class="page-title"><div class="eyebrow"><span class="dot"></span>${eyebrow}</div><h1 tabindex="-1" id="page-heading">${title}</h1><p>${description}</p></div>`;
}
let parameters,
  kyc,
  storage,
  session = null,
  state,
  storageKey = STORAGE_KEY,
  storageFailed = false,
  currentSim,
  receiptPosition = null,
  lastSaved = null,
  eventId = "initial",
  gameStates = {},
  chat = [],
  otpEmail = "",
  cloudBusy = false,
  saveBusy = false,
  transfer = {
    cotas: "",
    saldo: "",
    attempts: 0,
    revealed: false,
    result: null,
  };
let toastTimer;
let receiptFeedback = "";
let resultReason = "iof",
  lastTermTrigger = null,
  expandDeepAfterRender = false,
  renderedTerms = new Set();
function toast(text) {
  $("#toasts").innerHTML = `<div class="toast">${esc(text)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $("#toasts").innerHTML = "";
  }, 6000);
}
function readLocal(key) {
  try {
    return normalizeState(JSON.parse(storage?.getItem(key) || "null"));
  } catch {
    storageFailed = true;
    try {
      const raw = storage?.getItem(key);
      if (raw) storage.setItem(key + ":recovery:" + Date.now(), raw);
    } catch {}
    return emptyState();
  }
}
function persist() {
  state.updatedAt = new Date().toISOString();
  try {
    storage?.setItem(storageKey, JSON.stringify(state));
    if (!storage) throw Error();
  } catch {
    if (!storageFailed)
      toast(
        "Não foi possível salvar neste aparelho. Exporte uma cópia do histórico.",
      );
    storageFailed = true;
  }
}
function compute() {
  const s = simularAporte(state.draft, state.scenario, parameters);
  if (s.valido && s.cents.aporteCents > 10000000000000n)
    return {
      valido: false,
      motivo: "Use até R$ 100 bilhões neste demonstrador.",
    };
  return s;
}
function route() {
  const [name = "simular", id] = location.hash.slice(1).split("/");
  return {
    name: [
      "montar-recibo",
      "resultado",
      "acompanhar",
      "simular",
      "aprender",
      "recibo",
      "carteira",
      "duvidas",
      "documentos",
    ].includes(name)
      ? name
      : "simular",
    id,
  };
}
function go(hash) {
  if (location.hash === `#${hash}`) {
    render();
    focusPage();
  } else location.hash = hash;
}
function focusPage() {
  requestAnimationFrame(() => {
    $("#page-heading")?.focus({ preventScroll: true });
    if (route().name === "recibo" && route().id === "comparar") {
      $("#receipt-comparison summary")?.focus({ preventScroll: true });
      $("#receipt-comparison")?.scrollIntoView({ block: "start", behavior: "instant" });
    } else window.scrollTo({ top: 0, behavior: "instant" });
  });
}
function validContent() {
  return notice(
    `${esc(currentSim?.motivo || currentSim?.motivoNaoConclusao || "Informe um aporte que cubra os custos e uma cota inteira.")}<br><a href="#simular">Voltar à simulação</a>`,
    true,
  );
}
function footer() {
  return `<footer class="quiet-footer"><span>Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.</span><a href="#documentos">Regras e créditos</a><a href="../index.html">Voltar ao simulador original</a></footer>`;
}
function shell() {
  const r = route(),
    focused = r.name === "aprender" && r.id;
  const portal =
    r.name !== "aprender" && r.name !== "montar-recibo" &&
    !(!receiptPosition && !firstPendingStep(state.learning) && !receiptProgress(state.learning.receipt).complete && ["resultado", "recibo"].includes(r.name)) &&
    (!firstPendingStep(state.learning) ||
      state.positions.length > 0 ||
      receiptPosition);
  const nav = [
    ["resultado", "home", "Visão geral"],
    ["carteira", "wallet", "Minha carteira"],
    ["simular", "exchange", "Fazer uma conta"],
    ["acompanhar", "globe", "Acompanhar"],
    ["duvidas", "chat", "Minhas dúvidas"],
  ];
  const labels = {
    resultado: "Visão geral",
    carteira: "Minha carteira",
    simular: "Nova simulação",
    acompanhar: "Acompanhar mudanças",
    duvidas: "Minhas dúvidas",
    recibo: "Recibo detalhado",
    documentos: "Regras e documentos",
  };
  const brand = `<a href="#${portal ? "resultado" : "simular"}" class="brand"><img src="./favicon.svg" alt=""><span>rota global<small>seu dinheiro, sem mistério</small></span></a>`;
  if (portal) {
    $("#app").innerHTML =
      `<div class="portal-layout"><aside class="portal-sidebar">${brand}<div class="portal-nav-label">Seu espaço</div><nav class="portal-nav" aria-label="Menu do seu espaço">${nav.map(([id, ico, label]) => `<a href="#${id}" class="${r.name === id || (r.name === "recibo" && id === "resultado") ? "active" : ""}" ${r.name === id ? 'aria-current="page"' : ""}>${icon(ico)}<span>${label}</span>${id === "carteira" && state.positions.length ? `<small>${state.positions.length}</small>` : ""}</a>`).join("")}</nav><div class="portal-guide-card"><img src="${GUIDE_SRC}" alt=""><span class="lina-signature">Lina · sua guia de bolso</span><strong>Vamos conferir juntas?</strong><p>Se algum número parecer estranho, me pergunte. Eu mostro o caminho.</p><a href="#duvidas">Perguntar à Lina</a></div><div class="portal-bottom"><a href="#aprender">${icon("map")} Rever minha viagem</a><a href="#documentos">${icon("info")} Regras e créditos</a></div></aside><div class="portal-workspace"><header class="portal-top"><div class="portal-breadcrumb">Meu espaço <span>/</span> <strong>${labels[r.name] || "Rota Global"}</strong></div><button class="account-button" data-action="account"><span class="avatar">${icon("user")}</span><span>${session ? "Minha conta" : cloudEnabled() ? "Entrar por e-mail" : "Histórico neste aparelho"}</span></button></header><main id="main" class="portal-main" tabindex="-1">${renderView(r)}</main>${footer()}</div></div>`;
  } else {
    $("#app").innerHTML =
      `<div class="quiet-shell"><header class="quiet-top">${brand}<div class="quiet-top-right">${focused ? '<a href="#aprender" class="quiet-link">Ver caminho</a>' : ""}${!focused ? `<button class="quiet-account" data-action="account" aria-label="${session ? "Minha conta" : "Acesso ao histórico"}">${icon("user")}</button>` : ""}</div></header><main id="main" class="quiet-main ${focused ? "focused" : ""}" tabindex="-1">${renderView(r)}</main>${footer()}</div>`;
  }
  if (storageFailed)
    $("#main").insertAdjacentHTML(
      "afterbegin",
      notice(
        "O navegador não conseguiu guardar os dados. Exporte uma cópia da carteira ao terminar.",
        true,
      ),
    );
}

function render() {
  currentSim = compute();
  renderedTerms.clear();
  shell();
  if (expandDeepAfterRender) {
    expandDeepAfterRender = false;
    requestAnimationFrame(() => {
      const deep = $(".deep");
      if (deep) {
        deep.open = true;
        deep.querySelector("summary")?.focus();
        deep.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }
}
function renderView(r) {
  if (r.name === "montar-recibo") return firstPendingStep(state.learning) ? renderLocked("montar-recibo") : renderReceiptBuilder();
  if (r.name === "resultado") {
    if (
      firstPendingStep(state.learning) &&
      !receiptPosition &&
      state.positions.length
    )
      receiptPosition = state.positions[0];
    if (!receiptPosition && !firstPendingStep(state.learning) && !receiptProgress(state.learning.receipt).complete) return renderReceiptBuilder();
    return firstPendingStep(state.learning) && !receiptPosition
      ? renderLocked("resultado")
      : renderResult();
  }
  if (r.name === "acompanhar") return renderWatch();
  if (r.name === "simular") return renderHome();
  if (r.name === "aprender") return r.id ? renderLesson(r.id) : renderMap();
  if (r.name === "recibo" && !receiptPosition && !firstPendingStep(state.learning) && !receiptProgress(state.learning.receipt).complete) return renderReceiptBuilder();
  if (r.name === "recibo")
    return !receiptPosition && firstPendingStep(state.learning)
      ? renderLocked("recibo")
      : renderReceipt();
  if (r.name === "carteira") return renderWallet();
  if (r.name === "duvidas") return renderChat();
  return renderDocuments();
}
function stitchArt(cls = "") {
  return `<div class="stitch-scene lina-hero ${cls}"><div class="lina-orbit" aria-hidden="true"></div><div class="stitch-halo"></div><span class="travel-stamp" aria-hidden="true">${icon("plane")} BRL / USD</span><span class="flying-note note-one" aria-hidden="true">R$</span><span class="flying-note note-two" aria-hidden="true">US$</span><div class="lina-hello"><span>OI, EU SOU A LINA.</span><p>Seu dinheiro tem um caminho.<br>Eu vou com você.</p></div><img src="${GUIDE_SRC}" alt="Lina, sua guia de bolso em forma de mala"><div class="lina-passport"><span>${icon("ticket")} GUIA DE BOLSO</span><strong>Lina</strong><small>Uma parada. Uma descoberta.</small></div></div>`;
}
function renderHome() {
  return `<section class="start-scene"><div class="start-copy"><div class="lina-mobile-intro"><img src="${GUIDE_SRC}" alt="Lina, sua guia"><p><strong>Oi, eu sou a Lina.</strong><span>Vou com você, uma parada por vez.</span></p></div><div class="eyebrow">Uma viagem com a Lina</div><h1 id="page-heading" tabindex="-1">Do real ao dólar.<br><span>Sem mistério.</span></h1><p>Do real ao dólar, sem deixar dúvidas pelo caminho. Eu te ajudo a entender cada custo e montar seu próprio recibo.</p><form id="simulate-form" class="start-form"><div class="boarding-caption"><span>SEU PONTO DE PARTIDA</span>${icon("ticket")}</div><label for="amount">Quanto você quer investir?</label><div class="money-input"><span>R$</span><input id="amount" inputmode="decimal" autocomplete="off" value="${attr(state.draft)}" aria-describedby="amount-help amount-error" maxlength="26"></div><span id="amount-help" class="footnote">Pode testar com um valor inventado.</span><p id="amount-error" class="error" role="alert"></p><button class="btn primary full" type="submit">${icon("plane")} Começar minha viagem</button></form><p class="start-reassure">${icon("check")} Sem cadastro. Sem movimentar dinheiro.</p></div>${stitchArt("welcome-stitch")}</section>`;
}
function renderMap() {
  const pending = firstPendingStep(state.learning);
  return `<div class="path-page">${pageTitle("Seu caminho", "Cada parada prepara a próxima.", "Entenda a ideia, faça o desafio e continue. As etapas já concluídas ficam disponíveis para rever.")}<ol class="ordered-path">${lessons
    .map((l, i) => {
      const open = canEnterStep(state.learning, l.id),
        done = state.learning[l.id]?.flowComplete;
      return `<li class="path-stop ${done ? "done" : open ? "current" : "locked"}"><span class="path-dot">${done ? icon("check") : open ? icon(l.icon) : icon("lock")}</span><div><span class="path-kicker">Parada ${i + 1}</span><strong>${l.label}</strong><span class="small muted">${done ? "Concluída" : open ? "Seu próximo passo" : "Conclua a parada anterior"}</span></div>${open ? `<a href="#aprender/${l.id}" class="btn ${done ? "secondary" : "primary"}">${done ? "Rever" : "Continuar"}</a>` : `<span class="locked-label">Bloqueada</span>`}</li>`;
    })
    .join(
      "",
    )}</ol>${!pending ? `<a class="btn primary full" href="#resultado">Ver meu resultado</a>` : ""}</div>`;
}
function journeyProgress(id) {
  const index = lessons.findIndex((l) => l.id === id);
  return `<div class="journey-progress"><div><a href="#aprender" class="quiet-link">Sua viagem</a><span>Parada ${index + 1} de ${lessons.length}</span></div><ol aria-label="Progresso da viagem">${lessons.map((l, i) => `<li class="${i < index ? "done" : i === index ? "current" : ""}" aria-label="${esc(l.label)}${i === index ? ", etapa atual" : ""}"></li>`).join("")}</ol></div>`;
}
function renderLocked(id) {
  const pending = firstPendingStep(state.learning) || "iof";
  return `<div class="locked-screen"><span class="round-icon blue">${icon("lock")}</span><h1 id="page-heading" tabindex="-1">Vamos por partes?</h1><p>Esta parada usa uma ideia que vem antes. A Lina te encontra no próximo passo disponível.</p><a href="#aprender/${pending}" class="btn primary">Continuar de onde parei</a></div>`;
}
function lessonAmount(id) {
  const c = currentSim.cents;
  return {
    iof: {
      value: money(c.disponivelCambioCents),
      text: `Dos ${money(c.aporteCents)}, ${money(c.iofCents)} foram separados para o imposto fictício. Este valor segue para o câmbio.`,
    },
    cotacao: {
      value: money(c.cotacaoReferenciaCents) + " por dólar",
      text: "Esse é o preço de referência. Na próxima parada, você vai conhecer a margem que compõe o preço oferecido.",
    },
    spread: {
      value: money(c.cotacaoEfetivaCents) + " por dólar",
      text: `A referência de ${money(c.cotacaoReferenciaCents)} recebeu a margem fictícia de 2%. Ela já está no preço e não será cobrada de novo.`,
    },
    conversao: {
      value: money(c.valorConvertidoUsdCents, "USD"),
      text: `Dividimos ${money(c.disponivelCambioCents)} pelo preço de ${money(c.cotacaoEfetivaCents)} por dólar. Mudou a moeda, não apareceu uma taxa nova.`,
    },
    taxa: {
      value: money(c.disponivelCotasUsdCents, "USD"),
      text: `Dos ${money(c.valorConvertidoUsdCents, "USD")}, saem ${money(c.taxaEstruturaUsdCents, "USD")} pelo serviço fictício. O restante pode comprar cotas.`,
    },
    cotas: {
      value: currentSim.cotas + " cotas",
      text: `As cotas usam ${money(c.valorInvestidoCotasUsdCents, "USD")}. Os ${money(c.saldoRestanteUsdCents, "USD")} restantes continuam na sua carteira.`,
    },
  }[id];
}
function explainTerms(text) {
  return tokenizeTerms(text)
    .map((t) => {
      if (!t.key || renderedTerms.has(t.key)) return esc(t.text);
      renderedTerms.add(t.key);
      return `<button class="term-link" data-action="term" data-value="${t.key}" aria-haspopup="dialog">${esc(t.text)}</button>`;
    })
    .join("");
}
function guideImage(pose) {
  return pose === "thinking"
    ? GUIDE_THINKING
    : pose === "celebrate"
      ? GUIDE_CELEBRATE
      : GUIDE_SRC;
}
function renderLesson(id) {
  const l = lessons.find((x) => x.id === id);
  if (!l) return renderMap();
  if (!canEnterStep(state.learning, id)) return renderLocked(id);
  if (!currentSim.concluida)
    return (
      pageTitle(
        "Antes de embarcar",
        "Vamos ajustar o aporte.",
        "A viagem precisa começar com uma simulação válida.",
      ) + validContent()
    );
  const concept = concepts[id],
    i = lessons.indexOf(l),
    g = getGame(id),
    page = state.learning[id]?.page || "explain";
  const deepIds =
    id === "cotas"
      ? ["cotas", "arredondamento"]
      : id === "conversao"
        ? ["cotacao"]
        : [id];
  const tabs = gerarAbasAprofundamento(currentSim, parameters).filter((t) =>
    deepIds.includes(t.id),
  );
  const helper = `<button class="quiet-help" data-action="lesson-help" data-lesson="${id}">${icon("chat")} Lina, me ajuda nesta etapa</button>`;
  if (page === "game") {
    let game = renderGame(l);
    const result = lessonAmount(id),
      correct = g.feedback === true || state.learning[id]?.flowComplete;
    const next = correct
      ? `<div class="stitch-success-stamp"><img src="${GUIDE_CELEBRATE}" alt="Lina comemorando"><span>Conceito aplicado.<strong>Passaporte carimbado!</strong></span><span class="passport-seal" aria-hidden="true">${icon("check")}</span></div><details class="your-amount"><summary>E no meu aporte?</summary><strong>${result.value}</strong><p>${explainTerms(result.text)}</p></details><button class="btn primary full continue-stop" data-action="lesson-next" data-lesson="${id}">${i === lessons.length - 1 ? "Agora vou montar meu recibo" : "Próxima parada"}</button>`
      : "";
    return (
      journeyProgress(id) +
      `<div class="lesson-mini-guide active-guide"><img src="${guideImage(g.feedback === true ? "celebrate" : g.feedback === false ? "thinking" : concept.pose)}" alt=""><div><span>${g.feedback === true ? "Lina comemora com você" : g.feedback === false ? "Lina está pensando com você" : "Hora de colocar a ideia em prática"}</span><strong>${explainTerms(concept.name)}</strong></div><button class="quiet-link" data-action="lesson-explain" data-lesson="${id}">Rever conceito</button></div><h1 class="sr-only" id="page-heading" tabindex="-1">Desafio: ${l.term}</h1>${game.replace("</section>", next + "</section>")}<div class="lesson-help-row">${helper}</div>`
    );
  }
  const deepTitles = [
    "Definição econômica",
    "Por que existe?",
    "Como isso afeta meu dinheiro?",
    "Por que esse valor pode variar?",
    "Como conferir nesta simulação?",
  ];
  return (
    journeyProgress(id) +
    `<article class="one-idea-card concept-card"><div class="guide-intro concept-guide"><div class="guide-photo"><img src="${guideImage(concept.pose)}" alt="Lina acompanhando a explicação"><span class="guide-prop" aria-hidden="true">${icon(l.icon)}</span></div><div><span>Lina · sua guia de bolso</span><small>${concept.subtitle}</small></div></div><h1 id="page-heading" tabindex="-1">${explainTerms(concept.name)}</h1><div class="definition-first"><span class="definition-label">O que é?</span><p>${explainTerms(concept.definition)}</p></div><p class="concept-why">${explainTerms(concept.why)}</p><div class="daily-story"><span>Agora imagine no dia a dia</span><p>${explainTerms(l.everyday)}</p></div><p class="tap-tip">${icon("info")} Um nome novo? Toque nos termos destacados que eu explico em uma frase.</p><details class="deep"><summary>Fiquei curioso: quero entender mais</summary><p class="deep-intro">${esc(concept.focus)}</p>${tabs.map((t) => `<h2>${esc(t.titulo)}</h2>${t.perguntas.map((p, j) => `<article><h3>${deepTitles[j]}</h3><p>${explainTerms(p.resposta)}</p></article>`).join("")}`).join("")}</details><button class="btn primary full" data-action="lesson-game" data-lesson="${id}">Entendi o conceito. Quero experimentar.</button></article><div class="lesson-help-row">${helper}</div>`
  );
}
function openTerm(key, trigger) {
  const data = getDefinition(key);
  if (!data) return;
  const pop = $("#term-popover");
  pop.hidePopover?.();
  lastTermTrigger = trigger;
  pop.innerHTML = `<button class="term-close" data-action="close-term" aria-label="Fechar definição">×</button><span class="term-label">Em uma frase</span><h2 id="term-pop-title">${esc(data.name)}</h2><p>${esc(data.definition)}</p><button class="term-more" data-action="term-more" data-value="${key}">Entender com mais detalhes</button>`;
  const box = trigger.getBoundingClientRect(),
    width = Math.min(325, innerWidth - 32);
  pop.style.width = width + "px";
  pop.style.left =
    Math.max(16, Math.min(box.left, innerWidth - width - 16)) + "px";
  pop.style.top =
    Math.max(16, Math.min(box.bottom + 10, innerHeight - 255)) + "px";
  if (pop.showPopover) pop.showPopover();
  else pop.setAttribute("data-open", "true");
  pop.querySelector(".term-close")?.focus({ preventScroll: true });
}
function closeTerm() {
  const pop = $("#term-popover");
  pop.hidePopover?.();
  pop.removeAttribute("data-open");
  if (lastTermTrigger?.isConnected)
    lastTermTrigger.focus({ preventScroll: true });
}

function getGame(id) {
  return (
    gameStates[id] ||
    (gameStates[id] = {
      value:
        id === "conversao"
          ? []
          : ["iof", "cotacao", "cotas"].includes(id)
            ? 0
            : null,
      feedback: null,
      hint: false,
      attempts: 0,
    })
  );
}
function renderGame(l) {
  const g = getGame(l.id);
  let zone = "";
  if (l.game === "split")
    zone = `<div class="split-envelopes"><div class="envelope">Imposto<strong>${money(g.value)}</strong></div><div class="envelope">Continua a viagem<strong>${money(200 - g.value)}</strong></div></div>${stepper(l.id, g.value, "R$")}`;
  if (l.game === "coins")
    zone = `${stepper(l.id, g.value, "US$")}<div class="token-row" aria-label="Dólares escolhidos">${Array.from({ length: g.value }, () => '<span class="cota-tile">US$ 1</span>').join("")}</div><p class="small muted" style="text-align:center;margin-top:15px">Custo: ${money(g.value * 6)} de R$ 30</p>`;
  if (l.game === "detective")
    zone = `<div class="game-options">${[
      ["reference", "Referência: R$ 5 por dólar"],
      ["effective", "Oferta com spread: R$ 5,10 por dólar"],
      ["duplicated", "Desconto adicional de 2% de spread"],
    ]
      .map(([v, t]) => option(l.id, v, t, g.value === v))
      .join("")}</div>`;
  if (l.game === "order")
    zone = `<div class="token-row" aria-live="polite">${g.value.length ? g.value.map((v) => `<span class="token used">${v === "divide" ? "÷" : v === "100" ? "R$ 100" : "R$ 5 por dólar"}</span>`).join("") : '<p class="muted">Toque nas peças na ordem da conta.</p>'}</div><div class="token-row" style="margin-top:20px">${[
      ["5", "R$ 5 por dólar"],
      ["100", "R$ 100"],
      ["divide", "÷"],
    ]
      .map(
        ([v, t]) =>
          `<button class="token" data-action="game-order" data-lesson="${l.id}" data-value="${v}" ${g.value.includes(v) ? "disabled" : ""}>${t}</button>`,
      )
      .join(
        "",
      )}</div>${button("Recomeçar as peças", "game-reset", "ghost", `data-lesson="${l.id}"`)}`;
  if (l.game === "compare")
    zone = `<div class="game-options">${option(l.id, "small", "Carteira A · US$ 50", g.value === "small")}${option(l.id, "large", "Carteira B · US$ 200", g.value === "large")}</div>`;
  if (l.game === "basket")
    zone = `<div class="suitcase-game" aria-label="Cotas na mala">${g.value ? Array.from({ length: g.value }, () => '<span class="cota-tile">US$ 5</span>').join("") : '<span class="muted">Sua mala de cotas</span>'}</div>${stepper(l.id, g.value, "cotas")}<p class="small" style="text-align:center">${g.value * 5 <= 23 ? `Saldo disponível: <strong>${money(23 - g.value * 5, "USD")}</strong>` : "Opa! Essas cotas ultrapassam os US$ 23 disponíveis."}</p>`;
  return `<section class="card game" aria-label="Atividade: ${attr(l.term)}"><div class="mission-label">${icon("game")} Sua vez de experimentar</div><h3>${l.mission}</h3><div class="game-zone">${zone}</div><div class="actions">${button("Conferir meu raciocínio", "game-check", "primary", `data-lesson="${l.id}"`)}${button("Preciso de uma pista", "game-hint", "ghost", `data-lesson="${l.id}"`)}</div>${g.hint ? notice(esc(l.hint)) : ""}${g.feedback !== null ? `<div tabindex="-1" class="feedback ${g.feedback ? "" : "wrong"}" role="status"><strong>${g.feedback ? (g.hint || g.attempts > 1 ? "Você chegou lá, com apoio." : "Isso! Você aplicou a ideia.") : "Vamos ajustar uma parte?"}</strong><p>${g.feedback ? l.explain : l.hint}</p>${!g.feedback ? "<p>Use a pista, ajuste sua resposta e tente de novo. Não há limite de tentativas.</p>" : ""}</div>` : ""}</section>`;
}
function stepper(id, value, unit) {
  return `<div class="stepper-game"><button id="minus-${id}" data-action="game-step" data-lesson="${id}" data-delta="-1" aria-label="Diminuir ${unit}" ${value === 0 ? "disabled" : ""}>−</button><strong aria-live="polite">${unit === "cotas" ? value : unit + " " + value}${unit === "cotas" ? " cotas" : ""}</strong><button id="plus-${id}" data-action="game-step" data-lesson="${id}" data-delta="1" aria-label="Aumentar ${unit}">+</button></div>`;
}
function option(id, value, text, selected) {
  return `<button class="option ${selected ? "selected" : ""}" aria-pressed="${selected}" data-action="game-option" data-lesson="${id}" data-value="${value}"><span class="radio" aria-hidden="true"></span>${text}</button>`;
}
function receiptData() {
  return receiptPosition
    ? simularAporte(
        receiptPosition.amount,
        receiptPosition.scenario,
        receiptPosition.parameters,
      )
    : currentSim;
}
function renderReceipt() {
  const s = receiptData();
  if (!s?.concluida)
    return (
      pageTitle(
        "Seu comprovante",
        "Ainda falta uma etapa.",
        "A operação não foi concluída. Nenhuma cobrança foi registrada.",
      ) + validContent()
    );
  const c = s.cents,
    p = receiptPosition?.parameters || parameters;
  const line = (label, value, detail = "", total = false) =>
    `<div class="receipt-line${total ? " total" : ""}"><div>${label}${detail ? `<small>${detail}</small>` : ""}</div><strong>${value}</strong></div>`;
  const altId = s.cenario.id === "A" ? "B" : "A",
    alt = simularAporte(s.aporteBrl, altId, p);
  return (
    pageTitle(
      "Recibo explicado · dados fictícios",
      "Aqui está o caminho do seu dinheiro.",
      "Pense na notinha de uma compra: ela ajuda a conferir o que aconteceu. Aqui você vê quanto enviou, o que foi cobrado e o que continua seu. É uma simulação, sem compra real.",
    ) +
    `<article class="card receipt" aria-label="Recibo explicado"><header class="receipt-head"><div class="section-head"><span class="eyebrow" style="margin:0">${icon("ticket")} Rota Global · Recibo da simulação</span><span class="chip" style="background:transparent;color:white;border-color:#82a89b">${receiptPosition ? "Histórico" : "Simulação"}</span></div><h2>${s.cotas} cotas no destino.</h2><p>Do aporte de ${money(c.aporteCents)} à sua carteira em dólar. A Lina te ajuda a conferir o que foi cobrado e o que continua seu.</p></header><div class="receipt-body">${receiptRows(s, p).map((row, index) => line(`${index + 1} · ${esc(row.title)}`, row.value, `<span class="receipt-term">${explainTerms(row.label)}</span>${explainTerms(row.text)}`, row.id === "cotas")).join("")}</div><footer class="receipt-bottom"><div class="actions no-print">${button(lastSaved === s.cenario.id + ":" + s.aporteBrl ? "✓ Guardado na carteira" : "Guardar na minha carteira", "save", "primary", lastSaved === s.cenario.id + ":" + s.aporteBrl || receiptPosition ? "disabled" : "")}${button(icon("download") + " Baixar recibo em texto", "download-receipt", "secondary")}</div><p class="footnote">${receiptPosition ? "Registro de " + esc(new Date(receiptPosition.createdAt).toLocaleString("pt-BR")) : "Cenário " + esc(s.cenario.id)} · Parâmetros v${esc(p.versaoTabela)} · Referência ${esc(p.dataReferencia)}.<br>Simulação educativa. Nenhum dinheiro foi movimentado.</p></footer></article><details class="card receipt-extra"><summary style="cursor:pointer;font-weight:650;min-height:32px">Passo a passo: conferir cada conta e a origem dos números</summary><div class="table-scroll"><table class="calc-table"><thead><tr><th>Etapa</th><th>Cálculo aplicado</th></tr></thead><tbody>${s.linhasRecibo.map((l) => `<tr><th scope="row">${esc(l.rotulo)}</th><td>${esc(l.conta)}<br><span class="muted">${esc(l.explicacaoCurta)}</span></td></tr>`).join("")}</tbody></table></div><p class="small" style="margin-top:18px"><strong>Prova real em dólar:</strong> cotas (${money(c.valorInvestidoCotasUsdCents, "USD")}) + taxa (${money(c.taxaEstruturaUsdCents, "USD")}) + saldo (${money(c.saldoRestanteUsdCents, "USD")}) = ${money(c.valorConvertidoUsdCents, "USD")}.</p><p class="small muted">Arredondamento monetário half-up em centavos a cada etapa. Cotas inteiras arredondadas para baixo. A margem já está no câmbio: não é descontada outra vez.</p></details><details id="receipt-comparison" class="card receipt-extra" ${route().id === "comparar" ? "open" : ""}><summary style="cursor:pointer;font-weight:650;min-height:32px">Comparar dois cenários: e com outro preço do dólar?</summary><p class="small muted" style="margin-top:14px">Mesmo aporte, imposto, spread, taxa e preço da cota. Só o dólar de referência muda; o câmbio efetivo acompanha.</p><div class="scenario-comparison"><div class="compare-box">Sua rota · ${money(c.cotacaoReferenciaCents)}<strong>${s.cotas} cotas</strong><p class="small">Câmbio efetivo: ${money(c.cotacaoEfetivaCents)}</p></div><div class="compare-box">Outra rota · ${money(alt.cotacaoReferenciaBrl)}<strong>${alt.concluida ? alt.cotas + " cotas" : "Não conclui"}</strong><p class="small">Câmbio efetivo: ${money(alt.cotacaoEfetivaBrl)}</p></div></div><p class="small">${alt.concluida ? "Um dólar mais caro compra menos unidades da moeda com o mesmo saldo em reais. As cotas também podem mudar por causa do arredondamento." : "Com essa cotação, o aporte não cobre a taxa e uma cota inteira. Nenhuma operação seria registrada."}</p>${!receiptPosition ? button("Usar o cenário " + altId, "scenario", "secondary", `data-value="${altId}"`) : ""}</details>${renderTransfer()}<div class="actions receipt-extra no-print"><a href="#resultado" class="btn primary">Ver meu resultado e minha carteira</a>${!receiptPosition ? `<a href="#montar-recibo" class="btn ghost">Montar o recibo novamente</a>` : ""}<a href="#duvidas" class="btn secondary">${icon("chat")} Por que recebi essa quantidade?</a>${button("Imprimir recibo", "print", "ghost")}<a href="#documentos" class="btn ghost">Parâmetros e documentos</a></div>`
  );
}
function signed(v, currency = "BRL") {
  return (v > 0n ? "+ " : "") + money(v, currency);
}
function renderWallet() {
  const summary = summarize(state.positions, eventId);
  const ev = EVENTS.find((e) => e.id === eventId) || EVENTS[0];
  const logged = Boolean(session);
  return (
    pageTitle(
      "Sua carteira de viagens",
      state.name
        ? `Seu dinheiro explicado, ${esc(state.name)}.`
        : "Acompanhe sem perder o fio.",
      "Seus recibos ficam guardados. Explore como uma mudança na cota ou no dólar afetaria cada operação.",
    ) +
    `<div class="section-head no-print"><div class="chip">${icon(logged ? "lock" : "wallet")}${logged ? "Histórico da sua conta" : "Histórico neste aparelho"}</div><div class="actions" style="margin:0">${logged ? button(cloudBusy ? "Sincronizando…" : "Sincronizar agora", "sync", "secondary", cloudBusy ? "disabled" : "") : button("Entrar por e-mail", "account", "secondary")} ${button(icon("download") + " Backup", "backup", "secondary")}</div></div>` +
    (!state.positions.length
      ? `<div class="empty"><span class="round-icon">${icon("wallet")}</span><h2>Sua primeira viagem começa aqui.</h2><p>Faça uma simulação e toque em “Guardar na minha carteira”. O recibo e os parâmetros da compra ficam juntos.</p><a href="#simular" class="btn primary">Fazer minha primeira conta</a></div>${notice("Você pode experimentar tudo sem criar uma conta. O login por e-mail é opcional e serve para sincronizar o histórico entre aparelhos.")}`
      : `<section class="metric-grid"><div class="metric primary"><span class="label">Patrimônio simulado · cotas + saldo</span><strong>${money(summary.usd, "USD")}</strong><small>Equivalente indicativo: ${money(summary.brl)}</small></div><div class="metric"><span class="label">Você separou no total</span><strong>${money(summary.aporte)}</strong><small class="muted">${state.positions.length} operação(ões) guardada(s)</small></div><div class="metric"><span class="label">Saldo livre em dólar</span><strong>${money(summary.residual, "USD")}</strong><small class="muted">Incluído no patrimônio total</small></div></section><section class="card"><div class="section-head"><div><div class="eyebrow" style="margin-bottom:8px">Laboratório de acontecimentos</div><h2 style="font-size:1.45rem">E se isso acontecesse?</h2></div><span class="round-icon violet">${icon("globe")}</span></div><p class="small muted">Cenários independentes em relação a cada compra. Não são cotações atuais, previsões ou uma sequência de dias.</p><div class="segmented" role="group" aria-label="Acontecimento hipotético">${EVENTS.map((e) => `<button data-action="event" data-value="${e.id}" class="${eventId === e.id ? "active" : ""}" aria-pressed="${eventId === e.id}">${e.title}</button>`).join("")}</div>${notice(esc(ev.text))}<div class="scenario-comparison"><div class="compare-box"><span class="small">Mudança de mercado desde o registro</span><strong class="${summary.market < 0n ? "negative" : "positive"}">${signed(summary.market)}</strong><p class="small muted">Compara o patrimônio com o ponto de partida após os custos.</p></div><div class="compare-box"><span class="small">Diferença para o aporte original</span><strong class="${summary.brl - summary.aporte < 0n ? "negative" : "positive"}">${signed(summary.brl - summary.aporte)}</strong><p class="small muted">Inclui os custos de entrada e a mudança de mercado, considerando o saldo livre.</p></div></div><p class="footnote">Equivalentes pela cotação de referência de cada cenário, antes de custos de saída. Não são valores líquidos de resgate. Nenhuma nova taxa é cobrada nestes acontecimentos.</p></section><section style="margin-top:28px"><div class="section-head"><h2 style="font-size:1.45rem">Suas viagens guardadas</h2><a href="#simular" class="btn ghost">Nova simulação</a></div><div class="positions">${summary.rows.map((r) => `<article class="position"><span class="round-icon ${r.position.scenario === "A" ? "blue" : "violet"}">${icon("ticket")}</span><div class="grow"><h3>${esc(r.position.title)} · ${r.sim.cotas} cotas</h3><p>${money(r.sim.cents.aporteCents)} · Cenário ${r.position.scenario} · ${esc(new Date(r.position.createdAt).toLocaleDateString("pt-BR"))}</p></div><strong>${money(r.totalUsd, "USD")}<span class="small muted" style="display:block;margin-top:4px">${money(r.totalBrl)}*</span></strong>${button("Ver recibo", "open-position", "secondary", `data-id="${attr(r.position.id)}"`)}</article>`).join("")}</div></section>`) +
    `<section class="card" style="margin-top:24px"><h3>${icon("lock")} Seu histórico, sob seu controle</h3><p class="small muted">${logged ? "A sessão fica aberta nesta aba. Saia da conta em aparelhos compartilhados. Recibos são sincronizados após salvar e ao tocar em “Sincronizar”." : "As operações ficam apenas neste navegador até você entrar por e-mail e escolher sincronizá-las. Limpar os dados do navegador pode removê-las."}</p><div class="actions">${button("Importar backup", "import", "secondary")}${button("Dar um nome ao meu espaço", "profile", "ghost")}<a href="#duvidas" class="btn ghost">Entender uma mudança</a></div><input type="file" id="import-file" accept="application/json,.json" hidden></section>`
  );
}
function renderChat() {
  return (
    `<a href="${firstPendingStep(state.learning) ? "#aprender/" + firstPendingStep(state.learning) : "#resultado"}" class="back-link">${firstPendingStep(state.learning) ? "Voltar à minha etapa" : "Voltar ao meu resultado"}</a>` +
    pageTitle(
      "Dúvida boa é dúvida feita",
      "Pode perguntar do seu jeito.",
      "Respostas sobre esta simulação, com o número e a regra que explicam cada etapa.",
    ) +
    `<div class="chat-layout"><section class="card"><div class="section-head"><div class="title-row"><span class="round-icon coral">${icon("chat")}</span><div><h3 style="margin:0">Guia da Rota</h3><span class="small muted">Base explicativa · sem previsão de mercado</span></div></div></div><div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Conversa de dúvidas"><div class="bubble">Oi! Vamos desembolar essa conta? Posso explicar o imposto, o câmbio, a taxa e o que ficou na carteira.<small>Uso as regras fictícias e a simulação atual. Não sou um atendimento humano.</small></div>${chat.map((m) => `<div class="bubble ${m.role === "user" ? "user" : ""}">${esc(m.text)}${m.source ? `<small>Origem: ${esc(m.source)} · Tabela v${esc(parameters.versaoTabela)}</small>` : ""}${m.lesson ? `<div style="margin-top:8px"><a href="#aprender/${m.lesson}" class="small">Ver exemplo e atividade</a></div>` : ""}</div>`).join("")}</div><form class="chat-input" id="question-form"><label class="sr-only" for="question">Sua dúvida</label><input id="question" class="inline-input" placeholder="Ex.: onde ficou o dinheiro que sobrou?" maxlength="350" required autocomplete="off"><button class="btn primary" type="submit">Perguntar</button></form><p class="footnote">As perguntas ficam só nesta aba. Sem envio para um serviço de IA. Respostas por tópicos verificados; dúvidas fora da base não são inventadas.</p></section><aside class="chat-side"><section class="card"><h3>Não sabe por onde começar?</h3><div class="quick-questions">${["Por que recebi menos cotas?", "O spread foi cobrado duas vezes?", "Onde ficou a sobra?", "A cota subiu e o dólar caiu. E agora?", "Qual é o IOF da minha simulação?"].map((q) => `<button data-action="question" data-value="${attr(q)}">${q}</button>`).join("")}</div></section><div class="notice">${icon("info")}<div>Não sabe uma palavra? Nas paradas da viagem, comece pelo exemplo do dia a dia e abra o conceito quando quiser.</div></div></aside></div>`
  );
}
function renderDocuments() {
  return (
    pageTitle(
      "Bastidores sem caixa-preta",
      "Regras claras. Documentos de mentirinha.",
      "Esta área mostra os parâmetros e um checklist separado dos custos. Nenhum documento pessoal é solicitado.",
    ) +
    `<section class="card"><h2 style="font-size:1.4rem">Tabela de parâmetros fictícios</h2><div class="table-scroll"><table class="calc-table"><tbody><tr><th>Imposto simulado</th><td>1% do aporte em reais, antes da conversão</td></tr><tr><th>Câmbio A / B</th><td>Referência R$ 5 / R$ 5,50 · spread de 2% · efetivo R$ 5,10 / R$ 5,61</td></tr><tr><th>Taxa fixa</th><td>US$ 10 por compra fictícia · processamento e registro</td></tr><tr><th>Preço inicial da cota</th><td>US$ 10 · somente unidades inteiras</td></tr><tr><th>Saldo residual</th><td>Continua disponível em dólar e integra o patrimônio</td></tr><tr><th>Arredondamento</th><td>Centavos inteiros half-up a cada etapa; quantidade de cotas para baixo</td></tr><tr><th>Referência / versão</th><td>${esc(parameters.dataReferencia)} / ${esc(parameters.versaoTabela)}</td></tr></tbody></table></div><div class="actions"><a href="https://github.com/VTBVN/stitch-rota-global/blob/main/data/parametros.json" target="_blank" rel="noopener" class="btn secondary">Abrir tabela completa</a><a href="https://github.com/VTBVN/stitch-rota-global/blob/main/docs/memoria-de-calculo.md" target="_blank" rel="noopener" class="btn secondary">Memória de cálculo</a></div></section><section class="card" style="margin-top:22px"><h2 style="font-size:1.4rem">Checklist fictício · TESTE-001</h2><p class="small muted">KYC significa conhecer e verificar o cliente. Aqui só demonstramos a documentação. Nada é validado de verdade.</p><label for="kyc-case" class="small">Experimente um caso documental</label><select class="inline-input" id="kyc-case" style="margin:10px 0 20px">${kyc.casosTesteKyc.map((c, i) => `<option value="${c.id}" ${i === 0 ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select><div id="kyc-content">${kycCards(kyc.casosTesteKyc[0])}</div>${notice("Uma pendência documental não é uma cobrança. Pode impedir a conclusão formal do cadastro, mas não altera as contas da simulação.")}<a href="https://github.com/VTBVN/stitch-rota-global/blob/main/data/kyc-documentos.json" target="_blank" rel="noopener" class="btn secondary">Abrir documentos fictícios completos</a></section><p class="small muted" style="margin-top:20px">Para informações reais sobre câmbio e tributos, consulte as fontes oficiais relacionadas em <a href="https://github.com/VTBVN/stitch-rota-global/blob/main/docs/referencias.md" target="_blank" rel="noopener">Referências</a>. O aplicativo não consulta cotações em tempo real.</p><details class="card" style="margin-top:20px"><summary>Quem é a Lina? Identidade e créditos</summary><p class="small" style="margin-top:15px">Lina é a guia de bolso do Rota Global: uma mala viajante que ajuda a entender cada parada. As ilustrações vetoriais desta versão foram construídas em SVG para o projeto com auxílio do ChatGPT, sem imagens de personagens de terceiros. Grupo STITCH é o nome da equipe.</p><a href="./README.md" target="_blank" rel="noopener">Ver registro da identidade visual</a></details>`
  );
}
function kycCards(test) {
  return kyc.documentos
    .map((doc) => {
      const st = test.estados[doc.id];
      return `<article class="doc-card"><strong>${esc(doc.titulo || doc.nome || doc.id)} · ${esc(st?.status || "Não informado")}</strong><p class="small muted" style="margin:7px 0">${esc(st?.orientacao || "Documento fictício para conferência.")}</p></article>`;
    })
    .join("");
}
function dialog(content) {
  const d = $("#dialog");
  d.innerHTML = `<button class="close" data-action="close-dialog" aria-label="Fechar janela">×</button>${content}`;
  if (!d.open) d.showModal();
  requestAnimationFrame(() => {
    d.querySelector("input,button:not(.close)")?.focus();
  });
}
function accountDialog() {
  if (session) {
    dialog(
      `<div class="eyebrow">Sua conta</div><h2 id="dialog-title">Seu histórico pode viajar com você.</h2><div class="account-state">Conectado como <strong>${esc(session.user.email)}</strong></div><p class="small muted" style="margin-top:18px">Só as operações desta conta são sincronizadas. Nome e progresso de aprendizagem ficam neste aparelho. A sessão é mantida nesta aba.</p><p id="account-feedback" class="small" role="status"></p><div class="actions">${button("Sincronizar histórico", "sync-dialog", "primary")}${button("Sair desta conta", "logout", "secondary")}</div>`,
    );
    return;
  }
  if (!cloudEnabled()) {
    dialog(
      `<div class="eyebrow">Leve sua rota com você</div><h2 id="dialog-title">Sua carteira já pode ficar guardada.</h2><p>Ao guardar uma simulação, ela fica neste navegador. Exporte um backup para abrir em outro aparelho; isso não sincroniza automaticamente.</p>${notice("Conta por e-mail em vários aparelhos: ainda não disponível nesta demonstração.")}<div class="actions">${button("Continuar neste aparelho", "close-dialog", "primary")}${button("Exportar meu histórico", "backup", "secondary")}</div><p class="footnote">Nenhuma senha ou e-mail é coletado neste modo.</p>`,
    );
    return;
  }
  dialog(
    `<div class="eyebrow">Seu histórico em outros aparelhos</div><h2 id="dialog-title">Entre com seu e-mail.</h2><p class="small muted">Você recebe um código de acesso. Se for sua primeira visita, uma conta será criada ao confirmar o código. Não precisa inventar uma senha.</p><form id="email-form"><label for="login-email">Seu e-mail</label><input id="login-email" class="inline-input" type="email" autocomplete="email" maxlength="254" required value="${attr(otpEmail)}"><label class="small" style="display:flex;gap:10px;font-weight:400;line-height:1.5"><input type="checkbox" required style="width:18px;height:18px;flex-shrink:0">Entendo que meu e-mail será usado para autenticação no Supabase. Minhas simulações serão enviadas ao banco da equipe quando eu escolher sincronizar.</label><button type="submit" class="btn primary full" style="margin-top:16px">Receber código</button><p id="account-feedback" class="small" role="status"></p></form><p class="footnote">Em aparelhos compartilhados, saia ao terminar. A simulação continua livre, sem conta.</p>`,
  );
}
function codeDialog() {
  dialog(
    `<div class="eyebrow">Confira seu e-mail</div><h2 id="dialog-title">Seu código de embarque.</h2><p class="small muted">Enviamos uma solicitação de acesso para <strong>${esc(otpEmail)}</strong>. Confira também o spam. Se o serviço não conseguir enviar, aguarde e tente novamente.</p><form id="code-form"><label for="login-code">Código recebido</label><input id="login-code" class="inline-input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required><button class="btn primary full" style="margin-top:18px">Confirmar e entrar</button><p id="account-feedback" class="small" role="status"></p></form>${button("Usar outro e-mail", "account", "ghost")}`,
  );
}
async function syncCloud() {
  if (cloudBusy) return;
  const uid = session?.user.id;
  if (!uid) throw Error("Entre por e-mail primeiro.");
  cloudBusy = true;
  render();
  try {
    const rows = await syncPositions(state.positions);
    if (session?.user.id !== uid) return;
    state.positions = mergePositions(state.positions, rows);
    persist();
    toast("Histórico sincronizado com sua conta.");
  } finally {
    cloudBusy = false;
    render();
  }
}
async function finishLogin(s) {
  const guest = readLocal(STORAGE_KEY);
  session = s;
  storageKey = `${STORAGE_KEY}:${session.user.id}`;
  state = readLocal(storageKey);
  receiptPosition = null;
  lastSaved = null;
  gameStates = {};
  chat = [];
  $("#dialog").close();
  try {
    await syncCloud();
  } catch (err) {
    toast("Conta conectada. " + err.message);
  }
  if (guest.positions.length) {
    dialog(
      `<h2 id="dialog-title">Trazer as viagens deste aparelho?</h2><p>Há ${guest.positions.length} simulação(ões) no modo sem conta. Quer adicionar uma cópia ao seu histórico pessoal?</p><p class="small muted">Escolha apenas se essas simulações forem suas. A cópia local de visitante será preservada.</p><div class="actions">${button("Adicionar e sincronizar", "adopt-guest", "primary")}${button("Manter separadas", "close-dialog", "secondary")}</div>`,
    );
  }
  go("carteira");
}
function profileDialog() {
  dialog(
    `<h2 id="dialog-title">Como chamamos seu espaço?</h2><p class="small muted">Um apelido já basta. Ele fica neste navegador.</p><form id="profile-form"><label for="profile-name">Nome ou apelido</label><input id="profile-name" class="inline-input" value="${attr(state.name)}" maxlength="40" autocomplete="nickname"><button class="btn primary full" style="margin-top:20px">Guardar nome</button></form>`,
  );
}
function downloadFile(name, text, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function submitQuestion(q) {
  q = String(q).trim().slice(0, 350);
  if (!q) return;
  const context = receiptPosition ? receiptData() : currentSim;
  const a = answerQuestion(q, context);
  a.sourceVersion = context?.origem?.versaoTabela || parameters.versaoTabela;
  chat.push({ role: "user", text: q }, { role: "assistant", ...a });
  chat = chat.slice(-20);
  render();
  requestAnimationFrame(() => {
    const log = $("#chat-log");
    if (log) log.scrollTop = log.scrollHeight;
    if (route().name === "resultado") {
      $("#result-answer")?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      $("#result-question")?.focus({ preventScroll: true });
    } else $("#question")?.focus();
  });
}
async function saveCurrent() {
  if (saveBusy) return;
  const s = receiptData();
  if (!s?.concluida || receiptPosition) return;
  const key = s.cenario.id + ":" + s.aporteBrl;
  if (lastSaved === key) {
    toast("Este recibo já está na carteira.");
    return;
  }
  if (state.positions.length >= 500) {
    toast("Limite de 500 operações nesta versão. Exporte seu histórico.");
    return;
  }
  saveBusy = true;
  try {
    const p = newPosition(
      s,
      parameters,
      crypto.randomUUID(),
      new Date().toISOString(),
    );
    state.positions.unshift(p);
    lastSaved = key;
    persist();
    render();
    toast(
      session
        ? "Recibo guardado. Sincronizando sua conta…"
        : "Recibo guardado neste aparelho. Veja sua carteira.",
    );
    if (session) await syncCloud();
  } finally {
    saveBusy = false;
  }
}
async function handleAction(el) {
  const a = el.dataset.action,
    id = el.dataset.lesson,
    v = el.dataset.value;
  if (a === "term") {
    openTerm(v, el);
    return;
  }
  if (a === "close-term") {
    closeTerm();
    return;
  }
  if (a === "term-more") {
    closeTerm();
    const data = getDefinition(v),
      r = route();
    if (r.name === "aprender" && r.id) {
      state.learning[r.id] = {
        ...(state.learning[r.id] || {}),
        page: "explain",
      };
      persist();
      expandDeepAfterRender = true;
      render();
    } else if (data && canEnterStep(state.learning, data.lesson)) {
      state.learning[data.lesson] = {
        ...(state.learning[data.lesson] || {}),
        page: "explain",
      };
      persist();
      expandDeepAfterRender = true;
      go("aprender/" + data.lesson);
    }
    return;
  }
  if (a === "receipt-pick") {
    if (firstPendingStep(state.learning)) return;
    const next = addReceiptStep(state.learning.receipt, v);
    state.learning.receipt = next;
    receiptFeedback = next.accepted ? "Isso! Essa parte entrou no seu recibo." : "Ainda não. Vamos lembrar o que vem antes?";
    persist(); render();
    requestAnimationFrame(() => {
      $("#receipt-feedback")?.focus({ preventScroll: true });
      $("#receipt-feedback")?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    return;
  }
  if (a === "receipt-restart") {
    state.learning.receipt = {}; receiptFeedback = ""; persist(); render(); return;
  }
  if (a === "result-reason") {
    resultReason = v;
    render();
    document
      .querySelector(
        `[data-action="result-reason"][data-value="${CSS.escape(v)}"]`,
      )
      ?.focus({ preventScroll: true });
    return;
  }
  if (a === "result-question") {
    submitQuestion(v);
    return;
  }
  if (a === "lesson-game" || a === "lesson-explain") {
    if (!canEnterStep(state.learning, id)) return;
    state.learning[id] = {
      ...(state.learning[id] || {}),
      page: a === "lesson-game" ? "game" : "explain",
      visited: true,
    };
    persist();
    render();
    focusPage();
    return;
  }
  if (a === "lesson-next") {
    const correct =
      getGame(id).feedback === true ||
      state.learning[id]?.flowComplete === true;
    state.learning = completeStep(state.learning, id, correct);
    persist();
    if (!state.learning[id]?.flowComplete) return;
    const i = lessons.findIndex((l) => l.id === id);
    go(
      i === lessons.length - 1 ? "montar-recibo" : "aprender/" + lessons[i + 1].id,
    );
    return;
  }
  if (a === "lesson-help") {
    go("duvidas");
    return;
  }
  if (a === "preset") {
    state.draft = Number(v).toFixed(2).replace(".", ",");
    lastSaved = null;
    persist();
    render();
    $("#amount")?.focus();
  }
  if (a === "account") accountDialog();
  if (a === "close-dialog") $("#dialog").close();
  if (a === "profile") profileDialog();
  if (a === "scenario") {
    state.scenario = v;
    receiptPosition = null;
    lastSaved = null;
    chat = [];
    persist();
    render();
  }
  if (a === "event") {
    eventId = v;
    render();
  }
  if (a === "save") await saveCurrent();
  if (a === "open-position") {
    receiptPosition =
      state.positions.find((p) => p.id === el.dataset.id) || null;
    go("recibo");
  }
  if (a === "download-receipt") {
    const s = receiptData();
    if (s?.concluida)
      downloadFile(
        "recibo-rota-global.txt",
        ["MEU RECIBO EXPLICADO — ROTA GLOBAL", ...receiptRows(s, receiptPosition?.parameters || parameters).map((row, i) => `${i + 1}. ${row.title}: ${row.value}\n${row.label}\n${row.text}`), "Simulação educativa. Nenhuma compra real foi feita.", "CONTAS E PARÂMETROS PARA CONFERÊNCIA", gerarReciboTexto(s, receiptPosition?.parameters || parameters)].join("\n\n"),
        "text/plain;charset=utf-8",
      );
  }
  if (a === "print") window.print();
  if (a === "transfer-hint") {
    transfer.revealed = true;
    render();
  }
  if (a === "question") submitQuestion(v);
  if (a === "backup") {
    downloadFile(
      "rota-global-historico.json",
      JSON.stringify(
        { version: 2, positions: state.positions, name: state.name },
        null,
        2,
      ),
    );
    toast("Cópia exportada. Ela contém apenas seu histórico e seu apelido.");
  }
  if (a === "import") $("#import-file")?.click();
  if (a === "sync" || a === "sync-dialog") {
    if ($("#dialog").open) $("#dialog").close();
    await syncCloud();
  }
  if (a === "logout") {
    try {
      await logout();
    } finally {
      session = null;
      storageKey = STORAGE_KEY;
      state = readLocal(storageKey);
      receiptPosition = null;
      lastSaved = null;
      chat = [];
      gameStates = {};
      $("#dialog").close();
      render();
      toast("Você saiu. O histórico da conta foi separado do modo visitante.");
    }
  }
  if (a === "adopt-guest") {
    const guest = readLocal(STORAGE_KEY);
    state.positions = mergePositions(state.positions, guest.positions);
    persist();
    $("#dialog").close();
    await syncCloud();
  }
  if (a?.startsWith("game-")) {
    const g = getGame(id);
    let focusId = el.id;
    if (a === "game-step") {
      const limit = id === "iof" ? 10 : id === "cotacao" ? 8 : 6;
      g.value = Math.min(
        limit,
        Math.max(0, g.value + Number(el.dataset.delta)),
      );
      g.feedback = null;
    }
    if (a === "game-option") {
      g.value = v;
      g.feedback = null;
    }
    if (a === "game-order") {
      if (!g.value.includes(v)) g.value.push(v);
      g.feedback = null;
    }
    if (a === "game-reset") {
      g.value = [];
      g.feedback = null;
    }
    if (a === "game-hint") g.hint = true;
    if (a === "game-check") {
      g.attempts++;
      g.feedback = judgeGame(
        id,
        Array.isArray(g.value) ? g.value.join(",") : g.value,
      );
      const prev = state.learning[id] || {};
      state.learning[id] = {
        ...prev,
        visited: true,
        correct: Boolean(prev.correct || g.feedback),
        independent: Boolean(
          prev.independent || (g.feedback && !g.hint && g.attempts === 1),
        ),
        attempts: (prev.attempts || 0) + 1,
      };
      persist();
    }
    render();
    requestAnimationFrame(() => {
      if (focusId)
        document.getElementById(focusId)?.focus({ preventScroll: true });
      else if (a === "game-check") {
        $(".feedback")?.focus({ preventScroll: true });
        $(".feedback")?.scrollIntoView({
          block: "nearest",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      } else if (a === "game-option")
        document
          .querySelector(
            `[data-action="game-option"][data-value="${CSS.escape(v)}"]`,
          )
          ?.focus({ preventScroll: true });
    });
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".skip")) {
    e.preventDefault();
    $("#main")?.focus();
    return;
  }
  const btn = e.target.closest("[data-action]");
  if (btn && !btn.disabled) {
    e.preventDefault();
    Promise.resolve(handleAction(btn)).catch((err) => {
      toast(err.message || "Não foi possível concluir.");
      render();
    });
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "amount") {
    state.draft = e.target.value;
    lastSaved = null;
    receiptPosition = null;
    chat = [];
    persist();
  }
});
document.addEventListener("change", async (e) => {
  if (e.target.id === "kyc-case") {
    const test = kyc.casosTesteKyc.find((c) => c.id === e.target.value);
    if (test) $("#kyc-content").innerHTML = kycCards(test);
  }
  if (e.target.id === "import-file") {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error("O backup deve ter até 2 MB.");
      const raw = JSON.parse(await file.text());
      if (raw.version !== 2 || !Array.isArray(raw.positions))
        throw Error("Formato de backup incompatível.");
      const merged = mergePositions(state.positions, raw.positions);
      if (merged.length > 500) throw Error("O total ultrapassa 500 operações.");
      state.positions = merged;
      persist();
      render();
      toast("Backup importado sem substituir seus recibos.");
      if (session) await syncCloud();
    } catch (err) {
      toast(err.message || "Não foi possível importar esse arquivo.");
    }
  }
});
document.addEventListener("submit", async (e) => {
  const id = e.target.id;
  if (
    ![
      "simulate-form",
      "question-form",
      "result-question-form",
      "email-form",
      "code-form",
      "profile-form",
      "transfer-form",
    ].includes(id)
  )
    return;
  e.preventDefault();
  if (id === "simulate-form") {
    state.draft = $("#amount").value;
    receiptPosition = null;
    lastSaved = null;
    currentSim = compute();
    persist();
    if (!currentSim.concluida) {
      const error = $("#amount-error");
      let min = "";
      if (currentSim.valido)
        min = ` Experimente ao menos ${money(minimumDeposit(parameters, state.scenario))} neste cenário.`;
      error.textContent =
        (currentSim.motivo ||
          "O valor não cobre os custos e uma cota inteira. Nenhuma operação foi registrada.") +
        min;
      $("#amount").setAttribute("aria-invalid", "true");
      $("#amount").focus();
      return;
    }
    // Cada envio válido começa uma nova viagem; a carteira permanece intacta.
    state = restartJourney(state);
    receiptFeedback = "";
    chat = [];
    resultReason = "iof";
    transfer = { cotas: "", saldo: "", attempts: 0, revealed: false, result: null };
    for (const key of Object.keys(gameStates)) delete gameStates[key];
    persist();
    go("aprender/iof");
  }
  if (id === "transfer-form") {
    transfer.cotas = $("#transfer-cotas").value.trim();
    transfer.saldo = $("#transfer-saldo").value.trim();
    const parsed = parseValorMonetario(transfer.saldo);
    if (
      !/^\d+$/.test(transfer.cotas) ||
      !transfer.saldo ||
      !parsed.ok ||
      parsed.cents < 0n
    ) {
      toast("Preencha as cotas inteiras e a sobra, mesmo que seja zero.");
      return;
    }
    transfer.attempts++;
    const s = simularAporte(2040, "B", parameters);
    transfer.result =
      BigInt(transfer.cotas) === s.cents.cotasBig &&
      parsed.cents === s.cents.saldoRestanteUsdCents;
    if (transfer.result) {
      state.learning.transfer = {
        correct: true,
        independent: !transfer.revealed && transfer.attempts === 1,
      };
      persist();
    }
    render();
  }
  if (id === "question-form") submitQuestion($("#question").value);
  if (id === "result-question-form")
    submitQuestion($("#result-question").value);
  if (id === "profile-form") {
    state.name = $("#profile-name").value.trim();
    persist();
    $("#dialog").close();
    render();
    toast("Nome guardado neste aparelho.");
  }
  if (id === "email-form" || id === "code-form") {
    const submit = e.target.querySelector(
      'button[type="submit"],button:not([type])',
    );
    if (submit?.disabled) return;
    submit.disabled = true;
    const feedback = $("#account-feedback");
    feedback.textContent =
      id === "email-form" ? "Enviando solicitação…" : "Confirmando código…";
    try {
      if (id === "email-form") {
        otpEmail = $("#login-email").value.trim();
        await sendCode(otpEmail);
        codeDialog();
      } else {
        const code = $("#login-code").value.trim();
        const s = await verifyCode(otpEmail, code);
        await finishLogin(s);
      }
    } catch (err) {
      if (feedback.isConnected) feedback.textContent = err.message;
      else toast(err.message);
    } finally {
      if (submit?.isConnected) submit.disabled = false;
    }
  }
});
window.addEventListener("hashchange", () => {
  $("#term-popover")?.hidePopover?.();
  const r = route();
  if (r.name === "aprender" && lessons.some((l) => l.id === r.id)) {
    state.learning[r.id] = { ...(state.learning[r.id] || {}), visited: true };
    persist();
  }
  render();
  focusPage();
});
window.addEventListener("storage", (e) => {
  if (e.key === storageKey) {
    const incoming = readLocal(storageKey);
    state.positions = mergePositions(state.positions, incoming.positions);
    render();
  }
});
async function init() {
  $("#app").innerHTML = '<div class="loading">Preparando sua rota…</div>';
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
    storageFailed = true;
  }
  const fetchJson = async url => structuredClone({"./data/parametros.json": {"projeto": "Rota Global — investimento demonstrativo", "grupo": "STITCH", "desafio": "D-2 — Quanto vira em dólar?", "evento": "Hacklab Glina 2026", "versaoTabela": "1.0.0", "precisaoCasasDecimais": 2, "aviso": "Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.", "dataReferencia": "2026-11-30", "regraArredondamentoMonetario": "Centavos inteiros (half-up) em cada etapa do cálculo", "regras": {"moedaEntrada": "BRL", "moedaInvestimento": "USD", "iofSimuladoPercentual": 0.01, "iofRotulo": "IOF simulado — parâmetro didático", "iofBaseCalculo": "Aporte em BRL, descontado antes do câmbio", "spreadPercentual": 0.02, "spreadBaseCalculo": "Sobre a cotação de referência, incorporado uma única vez ao câmbio efetivo", "taxaEstruturaUsd": 10.0, "taxaEstruturaServico": "Processamento e registro da compra fictícia", "taxaEstruturaBase": "Após a conversão, em USD", "precoInicialCotaUsd": 10.0, "permiteFracoes": false, "regraArredondamentoCotas": "floor", "regraArredondamentoCotasDescricao": "Arredondada para baixo (somente cotas inteiras)", "destinoSobra": "Saldo disponível em dólar na carteira simulada", "cobrancasPosteriores": "Nenhuma cobrança recorrente no cenário inicial", "retorno": "Variável nos cenários; sem rendimento prometido"}, "cenarios": {"A": {"id": "A", "nome": "Cenário A (Referência R$ 5,00)", "cotacaoReferenciaBrl": 5.0, "cotacaoEfetivaBrl": 5.1, "descricao": "Cenário base de demonstração com dólar de referência a R$ 5,00 e spread fictício de 2% (R$ 5,10 efetivo)."}, "B": {"id": "B", "nome": "Cenário B (Referência R$ 5,50)", "cotacaoReferenciaBrl": 5.5, "cotacaoEfetivaBrl": 5.61, "descricao": "Cenário comparativo alterando apenas a cotação de referência para R$ 5,50 e spread fictício de 2% (R$ 5,61 efetivo)."}}, "aportesDemonstracaoBrl": [1020, 5100, 10200], "exemplosDidaticos": {"exemploMenorAporteBrl": 1020, "exemploCotacaoBrl": 100, "exemploCotacaoAltaBrl": 6.0, "exemploArredondamentoUsd": 23, "exemploArredondamentoCotaUsd": 5, "exemploTaxaPequenaUsd": 100, "exemploTaxaGrandeUsd": 1000}, "situacoesNovas": [{"id": "nova-b-2040", "cenarioId": "B", "aporteBrl": 2040, "titulo": "Desafio 1: Aporte de R$ 2.040,00 no Cenário B"}, {"id": "nova-a-1020", "cenarioId": "A", "aporteBrl": 1020, "titulo": "Desafio 2: Aporte de R$ 1.020,00 no Cenário A"}, {"id": "nova-b-1400", "cenarioId": "B", "aporteBrl": 1400, "titulo": "Desafio 3: Aporte de R$ 1.400,00 no Cenário B"}], "carteiraReferencia": {"aporteBrl": 10200, "cenarioId": "A", "cotasEsperadas": 197, "precoCotaInicialUsd": 10.0, "cambioReferenciaInicialBrl": 5.0}, "eventosCarteira": [{"id": "registro-inicial", "titulo": "Registro inicial", "precoCotaUsd": 10.0, "cambioReferenciaBrl": 5.0, "oQueMudou": "Compra inicial registrada com 197 cotas a US$ 10,00 cada (dólar de referência R$ 5,00).", "porQueAconteceu": "Valor de entrada definido na operação simulada do Cenário A.", "cobrancaAdicionalUsd": 0}, {"id": "so-cota-sobe", "titulo": "Só a cota sobe", "precoCotaUsd": 11.0, "cambioReferenciaBrl": 5.0, "oQueMudou": "O preço da cota subiu 10% (de US$ 10,00 para US$ 11,00), mantendo o câmbio de referência em R$ 5,00.", "porQueAconteceu": "Os ativos da cesta fictícia se valorizaram em dólar sem mudança na cotação da moeda.", "cobrancaAdicionalUsd": 0}, {"id": "so-dolar-cai", "titulo": "Só o dólar cai", "precoCotaUsd": 10.0, "cambioReferenciaBrl": 4.5, "oQueMudou": "O preço da cota ficou em US$ 10,00, mas o câmbio de referência caiu 10% (de R$ 5,00 para R$ 4,50).", "porQueAconteceu": "O valor em dólar das cotas permaneceu igual, porém cada dólar passou a equivaler a menos reais.", "cobrancaAdicionalUsd": 0}, {"id": "cota-sobe-dolar-cai", "titulo": "A cota sobe e o dólar cai", "precoCotaUsd": 11.0, "cambioReferenciaBrl": 4.5, "oQueMudou": "Suas cotas passaram a valer 10% a mais em dólares (US$ 11,00), enquanto cada dólar passou a valer 10% menos em reais (R$ 4,50).", "porQueAconteceu": "Os dois movimentos atuaram em direções opostas e deixaram o equivalente em reais 1% abaixo do registro inicial (1,10 × 0,90 = 0,99).", "cobrancaAdicionalUsd": 0}]}, "./data/kyc-documentos.json": {"aviso": "Documentos cadastrais (KYC) totalmente fictícios para fins educativos no Hacklab Glina 2026. Não geram CPF válido, imagem de documento real ou assinatura de terceiro. Uma pendência ou revisão documental nunca aparece como desconto financeiro nem representa aprovação real de identidade.", "impactaCustos": false, "separadoDoCalculo": true, "statusPermitidos": ["recebido", "pendente", "precisa de revisão"], "documentos": [{"id": "ficha_cadastral", "nome": "Ficha Cadastral Simplificada (Fictícia)", "descricao": "Dados básicos sintéticos de identificação do participante na simulação educativa.", "status": "recebido", "obrigatorio": true, "proximaAcao": "Nenhuma ação necessária — ficha sintética recebida na simulação.", "impactaCustos": false, "dadosFicticios": {"identificador": "TESTE-001", "nomeCompleto": "Marina Oliveira Santos (Fictício)", "paisResidencia": "Brasil", "perfilSimulado": "Investidor iniciante — ambiente didático"}}, {"id": "comprovante_endereco", "nome": "Comprovante de Endereço Inventado (Fictício)", "descricao": "Registro didático para demonstrar a verificação de endereço em operações internacionais, sem imagem real.", "status": "recebido", "obrigatorio": true, "proximaAcao": "Nenhuma ação necessária — endereço inventado confirmado para o cenário demonstrativo.", "impactaCustos": false, "dadosFicticios": {"identificador": "TESTE-001", "tipoDocumento": "Comprovante sintético de residência (texto simulado)", "endereco": "Rua da Transparência, 100 — Cidade Exemplo/SP (Inventado)", "dataEmissao": "2026-11-10"}}, {"id": "declaracao_origem_recursos", "nome": "Declaração de Origem dos Recursos (Fictícia)", "descricao": "Informação declaratória fictícia sobre a origem dos reais usados no aporte simulado, sem assinatura de terceiro.", "status": "recebido", "obrigatorio": true, "proximaAcao": "Nenhuma no caso completo; nos demais casos, consulte o checklist específico.", "impactaCustos": false, "dadosFicticios": {"identificador": "TESTE-001", "origemDeclarada": "Reserva fictícia de salário — cenário documental completo", "moeda": "BRL", "observacao": "Documento sintético do caso completo. Os estados de cada casoTesteKyc substituem o status de referência; pendências não criam cobranças."}}], "casosTesteKyc": [{"id": "todos_presentes", "nome": "Caso 1 — Todos os documentos presentes", "identificador": "TESTE-001", "impactaCustos": false, "estados": {"ficha_cadastral": {"status": "recebido", "orientacao": "Ficha TESTE-001 recebida e conferida na simulação."}, "comprovante_endereco": {"status": "recebido", "orientacao": "Comprovante de endereço inventado recebido."}, "declaracao_origem_recursos": {"status": "recebido", "orientacao": "Declaração de origem dos recursos recebida. Checklist completo."}}}, {"id": "comprovante_ausente", "nome": "Caso 2 — Comprovante ausente", "identificador": "TESTE-001", "impactaCustos": false, "estados": {"ficha_cadastral": {"status": "recebido", "orientacao": "Ficha TESTE-001 recebida."}, "comprovante_endereco": {"status": "pendente", "orientacao": "Envie um comprovante de endereço fictício recente para concluir o checklist. Os valores da simulação não mudam."}, "declaracao_origem_recursos": {"status": "recebido", "orientacao": "Declaração de origem dos recursos recebida."}}}, {"id": "dados_inconsistentes", "nome": "Caso 3 — Dados inconsistentes", "identificador": "TESTE-001", "impactaCustos": false, "estados": {"ficha_cadastral": {"status": "recebido", "orientacao": "Ficha TESTE-001 recebida."}, "comprovante_endereco": {"status": "recebido", "orientacao": "Comprovante de endereço inventado recebido."}, "declaracao_origem_recursos": {"status": "precisa de revisão", "orientacao": "O nome ou a origem declarada diverge da ficha TESTE-001. Revise os dados fictícios informados; não há cobrança nem multa por isso."}}}]}})[url];
  [parameters, kyc] = await Promise.all([
    fetchJson("./data/parametros.json"),
    fetchJson("./data/kyc-documentos.json"),
  ]);
  if (cloudEnabled()) session = await currentSession();
  if (session) storageKey = `${STORAGE_KEY}:${session.user.id}`;
  state = readLocal(storageKey);
  render();
  if (session) {
    try {
      await syncCloud();
    } catch (err) {
      toast("Histórico local aberto. " + err.message);
    }
  }
  if (
    false && "serviceWorker" in navigator &&
    !["localhost", "127.0.0.1"].includes(location.hostname)
  ) {
    navigator.serviceWorker
      .register("./sw.js")
      .then((r) => {
        r.addEventListener("updatefound", () => {
          const worker = r.installing;
          worker?.addEventListener("statechange", () => {
            if (
              worker.state === "installed" &&
              navigator.serviceWorker.controller
            )
              toast(
                "Uma nova versão está pronta. Feche e reabra o aplicativo para atualizar.",
              );
          });
        });
      })
      .catch(() => {});
  }
}
init().catch((err) => {
  $("#app").innerHTML =
    `<main class="card" style="max-width:600px;margin:60px auto"><h1 style="font-size:2rem">A rota não carregou.</h1><p>${esc(err.message)}</p><p class="small">Abra pelo link publicado ou execute npm start na pasta do projeto. Não abra o HTML diretamente por file://.</p><button class="btn primary" onclick="location.reload()">Tentar novamente</button></main>`;
});
function renderTransfer() {
  const s = simularAporte(2040, "B", parameters);
  return `<details class="card receipt-extra no-print" ${transfer.attempts || transfer.revealed ? "open" : ""}><summary style="cursor:pointer;font-weight:650;min-height:32px">Desafio extra: consegue conferir outra viagem?</summary><p class="small" style="margin-top:18px">Um amigo separou <strong>R$ 2.040</strong>. Use o cenário B: imposto fictício de 1%, dólar de referência a R$ 5,50, margem de 2%, taxa de US$ 10 e cotas de US$ 10. Quantas cotas inteiras ele recebe e quanto sobra?</p><form id="transfer-form"><label class="small" for="transfer-cotas">Cotas inteiras</label><input class="inline-input" id="transfer-cotas" inputmode="numeric" value="${attr(transfer.cotas)}" required><label class="small" for="transfer-saldo" style="display:block;margin-top:12px">Saldo restante em dólar</label><input class="inline-input" id="transfer-saldo" inputmode="decimal" value="${attr(transfer.saldo)}" required><div class="actions"><button class="btn primary">Conferir outra viagem</button><button type="button" class="btn secondary" data-action="transfer-hint">Ver a resolução</button></div></form>${transfer.result === null ? "" : `<div class="feedback ${transfer.result ? "" : "wrong"}" role="status"><strong>${transfer.result ? (transfer.revealed || transfer.attempts > 1 ? "Você conferiu a conta com apoio." : "Você aplicou a ideia em outro cenário!") : "Ainda há uma diferença."}</strong><p>${transfer.result ? "Cotas e sobra estão corretas." : "Confira a ordem: imposto em reais, divisão pelo câmbio efetivo, taxa em dólar e compra de cotas inteiras."}</p></div>`}${transfer.revealed ? `<div class="notice"><div><strong>Resolução consultada</strong><p>R$ 2.040 − R$ 20,40 = R$ 2.019,60.<br>R$ 5,50 × 1,02 = R$ 5,61 por dólar.<br>R$ 2.019,60 ÷ R$ 5,61 = US$ 360.<br>US$ 360 − US$ 10 = US$ 350.<br>Resultado: ${s.cotas} cotas e ${money(s.cents.saldoRestanteUsdCents, "USD")} de sobra.</p></div></div>` : ""}</details>`;
}
function resultExplanation(s, id) {
  const c = s.cents;
  return (
    {
      iof: {
        title: "Primeiro, o imposto",
        term: "IOF",
        text: `Do aporte de ${money(c.aporteCents)}, ${money(c.iofCents)} foram separados para o IOF fictício. Ficaram ${money(c.disponivelCambioCents)} para o câmbio. O imposto não é a remuneração da corretora.`,
        value: money(c.iofCents),
        unit: "imposto simulado, em reais",
      },
      spread: {
        title: "Depois, o preço oferecido pelo dólar",
        term: "Spread",
        text: `A cotação de referência de ${money(c.cotacaoReferenciaCents)} recebeu uma margem de 2%. A cotação efetiva foi ${money(c.cotacaoEfetivaCents)} por dólar. Sem a margem seriam ${money(c.valorSemSpreadUsdCents, "USD")}; com ela, ${money(c.valorConvertidoUsdCents, "USD")}. O spread já está no preço.`,
        value: money(c.cotacaoEfetivaCents),
        unit: "preço de cada dólar, já com a margem",
      },
      taxa: {
        title: "Um serviço, uma cobrança separada",
        term: "Taxa da estrutura",
        text: `Após a conversão, o processamento e registro da compra fictícia custaram ${money(c.taxaEstruturaUsdCents, "USD")}. A taxa fixa deixou ${money(c.disponivelCotasUsdCents, "USD")} disponíveis para comprar cotas.`,
        value: money(c.taxaEstruturaUsdCents, "USD"),
        unit: "taxa fixa, descontada uma vez",
      },
      cotas: {
        title: "O dinheiro virou participação — e a sobra é sua",
        term: "Cotas e saldo livre",
        text: `Cada cota custa ${money(c.precoCotaUsdCents, "USD")}. Os ${money(c.disponivelCotasUsdCents, "USD")} disponíveis compraram ${s.cotas} cotas inteiras. O saldo residual de ${money(c.saldoRestanteUsdCents, "USD")} continua na carteira: não foi perdido nem virou taxa.`,
        value: `${s.cotas} cotas`,
        unit: `+ ${money(c.saldoRestanteUsdCents, "USD")} de saldo livre`,
      },
    }[id] || resultExplanation(s, "iof")
  );
}
function renderResult() {
  const s = receiptData();
  if (!s?.concluida)
    return (
      pageTitle(
        "Sua visão geral",
        "Vamos começar pela simulação.",
        "Escolha um valor para descobrir o resultado da viagem.",
      ) + validContent()
    );
  const c = s.cents,
    reason = resultExplanation(s, resultReason),
    saved = Boolean(
      receiptPosition || lastSaved === s.cenario.id + ":" + s.aporteBrl,
    ),
    answer = chat.at(-1)?.role === "assistant" ? chat.at(-1) : null;
  const idealCotas =
    (c.aporteCents * 100n) / c.cotacaoReferenciaCents / c.precoCotaUsdCents;
  return `<div class="dashboard-heading"><div><span class="eyebrow">Destino alcançado</span><h1 id="page-heading" tabindex="-1">Pronto. Agora faz sentido.</h1><p>O resultado da sua viagem, com cada parte explicada.</p></div><span class="journey-done-badge">${icon("check")} ${receiptPosition ? "Viagem guardada" : "6 paradas concluídas"}</span></div><section class="arrival-card"><div class="arrival-content"><span class="arrival-kicker">Seu aporte de ${money(c.aporteCents)} chegou em</span><div class="arrival-number">${s.cotas}<span>cotas</span></div><p>Você tem ${money(c.valorInvestidoCotasUsdCents, "USD")} em cotas e ${money(c.saldoRestanteUsdCents, "USD")} de saldo livre.</p><div class="arrival-actions">${button(saved ? "✓ Já está na sua carteira" : "Guardar na minha carteira", "save", "primary", saved ? "disabled" : "")}<a href="#recibo" class="btn secondary">${icon("receipt")} Conferir recibo</a></div><span class="arrival-footnote">Cenário ${s.cenario.id} · cotas de ${money(c.precoCotaUsdCents, "USD")} · números fictícios</span></div><div class="arrival-stitch"><span class="arrival-bubble">Você chegou!<br>Vamos conferir seu dinheiro?</span><img src="${GUIDE_CELEBRATE}" alt="Lina pulando e comemorando a conclusão da viagem"><div class="arrival-passport" aria-hidden="true">${icon("ticket")} PASSAPORTE CARIMBADO <span>✓</span></div><span class="confetti one" aria-hidden="true"></span><span class="confetti two" aria-hidden="true"></span><span class="confetti three" aria-hidden="true"></span></div></section><div class="result-numbers"><div><span>Depois do câmbio</span><strong>${money(c.valorConvertidoUsdCents, "USD")}</strong><small>antes da taxa de serviço</small></div><div><span>Virou investimento</span><strong>${money(c.valorInvestidoCotasUsdCents, "USD")}</strong><small>${s.cotas} cotas na carteira</small></div><div><span>Continua disponível</span><strong>${money(c.saldoRestanteUsdCents, "USD")}</strong><small>também faz parte do patrimônio</small></div></div><section class="receipt-invitation no-print" aria-labelledby="receipt-invite-title"><span class="round-icon blue">${icon("receipt")}</span><div><span class="section-kicker">O fechamento da sua viagem</span><h2 id="receipt-invite-title">Seu recibo explicado está pronto.</h2><p>É o resumo que mostra onde cada valor foi parar: reais enviados → custos e câmbio → cotas + sobra. Você pode conferir e guardar.</p></div><a href="#recibo" class="btn primary">Abrir meu recibo ${icon("receipt")}</a></section><div class="dashboard-lower"><section class="card why-result"><div class="result-section-title"><span class="round-icon blue">${icon("info")}</span><div><span class="section-kicker">Entenda o resultado</span><h2>${idealCotas > c.cotasBig ? `Por que ${s.cotas} cotas, e não ${idealCotas}?` : "O que aconteceu no caminho?"}</h2></div></div><p class="small muted">${idealCotas > c.cotasBig ? "A comparação sem custos usaria só o aporte, a referência do dólar e o preço da cota. A operação também considera estas etapas:" : "Escolha uma etapa para conferir o efeito no seu aporte."}</p><div class="reason-tabs" role="group" aria-label="Motivos que explicam o resultado">${[
    ["iof", "IOF"],
    ["spread", "Spread"],
    ["taxa", "Serviço"],
    ["cotas", "Cotas e sobra"],
  ]
    .map(
      ([id, label]) =>
        `<button data-action="result-reason" data-value="${id}" aria-pressed="${resultReason === id}" class="${resultReason === id ? "active" : ""}">${label}</button>`,
    )
    .join(
      "",
    )}</div><div class="reason-content" aria-live="polite"><h3>${reason.title}</h3><div class="reason-number">${reason.value}<span>${reason.unit}</span></div><p>${explainTerms(reason.text)}</p></div><a href="#recibo" class="reason-receipt">Ver todas as contas do recibo</a><a href="#recibo/comparar" class="reason-receipt compare-receipt-link">Comparar cenários A e B</a></section><section class="card result-questions"><div class="result-section-title"><img src="${GUIDE_THINKING}" alt="Lina pensando" class="question-stitch"><div><span class="section-kicker">Pode perguntar</span><h2>O que ainda não ficou claro?</h2></div></div><p class="small muted">Escreva do seu jeito ou comece com uma destas dúvidas.</p><form id="result-question-form" class="result-question-form"><label for="result-question" class="sr-only">Sua dúvida sobre o resultado</label><input id="result-question" class="inline-input" maxlength="350" placeholder="Ex.: esse saldo que sobrou é meu?" required autocomplete="off"><button class="btn primary" type="submit">Perguntar</button></form><div class="suggested-questions">${["Por que recebi menos cotas?", "Onde ficou a sobra?", "E se o dólar cair?"].map((q) => `<button data-action="result-question" data-value="${attr(q)}">${q}</button>`).join("")}</div>${answer ? `<div class="result-answer" id="result-answer" role="status"><span>A Lina explica</span><p>${explainTerms(answer.text)}</p><small>Origem: ${esc(answer.source)} · tabela v${esc(answer.sourceVersion || parameters.versaoTabela)}</small></div>` : `<div class="question-empty">${icon("chat")} Sem vergonha de perguntar. As respostas usam as regras e os números desta simulação.</div>`}<a href="#duvidas" class="reason-receipt">Abrir a conversa completa</a></section></div><section class="next-journey"><div><span class="round-icon violet">${icon("wallet")}</span><div><h2>E depois da compra?</h2><p>Guarde esta viagem para explorar como a cota e o dólar podem mudar seu patrimônio.</p></div></div><a href="#${state.positions.length ? "acompanhar" : "carteira"}" class="btn secondary">${state.positions.length ? "Explorar mudanças" : "Conhecer minha carteira"}</a></section>`;
}
function renderWatch() {
  if (!state.positions.length)
    return (
      pageTitle(
        "Depois da compra",
        "Uma viagem guardada é o ponto de partida.",
        "Salve a simulação para explorar como mudanças no dólar e na cota afetariam seu patrimônio.",
      ) +
      `<div class="empty"><span class="round-icon blue">${icon("wallet")}</span><h2>Sua carteira ainda está vazia.</h2><p>No resultado, toque em “Guardar na minha carteira”. Depois volte aqui para experimentar os acontecimentos.</p><a class="btn primary" href="#resultado">Voltar ao meu resultado</a></div>`
    );
  const summary = summarize(state.positions, eventId),
    ev = EVENTS.find((e) => e.id === eventId) || EVENTS[0],
    base = summarize(state.positions, "initial");
  return (
    pageTitle(
      "Laboratório da carteira",
      "O que muda no seu dinheiro?",
      "Escolha um acontecimento e veja a diferença nas operações guardadas. Estes são cenários inventados, não preços de mercado.",
    ) +
    `<section class="card watch-controls"><div class="watch-guide"><img src="${GUIDE_THINKING}" alt="Lina pensando nos cenários"><div><strong>Vamos mudar uma coisa por vez?</strong><p>Quantidade de cotas e custos já pagos ficam registrados. Aqui exploramos os preços.</p></div></div><div class="segmented" role="group" aria-label="Acontecimento hipotético">${EVENTS.map((e) => `<button data-action="event" data-value="${e.id}" aria-pressed="${eventId === e.id}" class="${eventId === e.id ? "active" : ""}">${e.title}</button>`).join("")}</div></section><section class="watch-comparison"><div class="watch-before"><span>No registro inicial</span><strong>${money(base.usd, "USD")}</strong><p>${money(base.brl)} em reais</p><small>Depois dos custos de entrada</small></div><div class="watch-after"><span>No cenário escolhido</span><strong>${money(summary.usd, "USD")}</strong><p>${money(summary.brl)} em reais</p><small>Cotas + saldo livre</small></div></section><section class="card watch-explanation"><span class="section-kicker">O que explica a mudança</span><h2>${ev.title}</h2><p>${explainTerms(ev.text)}</p><div class="scenario-comparison"><div class="compare-box"><span class="small">Efeito do mercado desde o registro</span><strong class="${summary.market < 0n ? "negative" : "positive"}">${signed(summary.market)}</strong><p class="small muted">Compara com o patrimônio inicial, depois dos custos.</p></div><div class="compare-box"><span class="small">Diferença para o dinheiro enviado</span><strong class="${summary.brl - summary.aporte < 0n ? "negative" : "positive"}">${signed(summary.brl - summary.aporte)}</strong><p class="small muted">Inclui custos de entrada e mudanças posteriores.</p></div></div><p class="footnote">Equivalente indicativo pela referência de cada cenário, sem descontar custos de saída. Saldo livre incluído. Não é previsão, rendimento garantido ou valor líquido de resgate.</p><div class="actions"><a href="#carteira" class="btn secondary">Ver operações guardadas</a><a href="#duvidas" class="btn ghost">Perguntar sobre essa mudança</a></div></section>`
  );
}

function renderReceiptBuilder() {
  const s = currentSim;
  if (!s?.concluida) return validContent();
  const progress = receiptProgress(state.learning.receipt);
  const rows = receiptRows(s, parameters);
  const selected = [rows[0], ...progress.order.map(id => rows.find(row => row.id === id))];
  const choices = ["cotas", "servico", "imposto", "sobra", "troca", "preco"].filter(id => !progress.order.includes(id));
  const expected = rows[progress.order.length + 1];
  return `<div class="receipt-builder"><div class="builder-guide"><img src="${progress.complete ? GUIDE_CELEBRATE : GUIDE_THINKING}" alt="Lina acompanhando a montagem"><div><span class="eyebrow">Última missão da viagem</span><h1 id="page-heading" tabindex="-1">Agora o recibo é seu.</h1><p>Vamos montar a notinha desta viagem? Escolha o que aconteceu depois. Os valores vêm da sua simulação.</p></div></div><div class="builder-progress"><span>${progress.order.length} de 6 partes montadas</span><progress max="6" value="${progress.order.length}">${progress.order.length} de 6</progress></div><section class="builder-paper" aria-label="Seu recibo em construção"><header>${icon("receipt")} MINHA VIAGEM · ${money(s.cents.aporteCents)}</header><ol>${selected.map((row, index) => index === selected.length - 1 ? `<li><div><strong>${esc(row.title)}</strong><span>${explainTerms(row.text)}</span></div><b>${row.value}</b></li>` : `<li class="builder-previous"><details><summary>${esc(row.title)}<b>${row.value}</b></summary><p>${explainTerms(row.text)}</p></details></li>`).join("")}</ol>${!progress.complete ? `<div class="builder-empty">Qual foi o próximo passo?</div>` : ""}</section><div id="receipt-feedback" class="builder-feedback" role="status" tabindex="-1">${receiptFeedback ? `<strong>${receiptFeedback}</strong>` : ""}${receiptFeedback.startsWith("Ainda") && expected ? `<p>${expected.hint}</p>` : ""}</div>${progress.complete ? `<section class="builder-finish"><h2>Você reconstruiu o caminho do dinheiro!</h2><p>Um recibo serve para isso: conferir o que entrou, o que foi cobrado e o que ficou para você. ${progress.assisted ? "Você montou com apoio das dicas. Pode tentar novamente quando quiser." : "As seis partes estão na ordem da sua simulação."}</p><a href="#recibo" class="btn primary full">Abrir o recibo que eu montei ${icon("receipt")}</a><button class="quiet-link" data-action="receipt-restart">Quero montar outra vez</button></section>` : `<section class="builder-choices" aria-labelledby="builder-question"><h2 id="builder-question">${progress.order.length ? "E depois disso?" : "O valor já está na notinha. O que veio primeiro?"}</h2><p>Toque em uma opção. Se precisar, a Lina te dá uma pista.</p><div>${choices.map(id => { const row = rows.find(row => row.id === id); return `<button data-action="receipt-pick" data-value="${id}">${esc(row.title)}</button>`; }).join("")}</div></section>`}</div>`;
}

/**
 * Módulo puro de progresso, XP, sequência não punitiva, conquistas e preferências locais.
 * Zero dependências de Node.js, rede ou cálculo financeiro.
 */

export const CHAVE_STORAGE = "rota_global_progresso_v1";

export const ORDEM_NOS_TRILHA = [
  "iof",
  "cambio",
  "conversao",
  "taxa",
  "cotas",
  "situacao-nova",
  "recibo",
  "projecao",
];

export const CATALOGO_CONQUISTAS = [
  {
    id: "entendi_iof",
    icone: "iof",
    nome: "Entendi o IOF",
    descricao: "Concluiu o módulo sobre imposto simulado em reais.",
  },
  {
    id: "achei_spread",
    icone: "spread",
    nome: "Achei o spread",
    descricao: "Identificou onde a margem entra no câmbio efetivo.",
  },
  {
    id: "sem_pistas",
    icone: "pista",
    nome: "Resolvi sozinho",
    descricao: "Concluiu uma atividade prática sem precisar de pistas.",
  },
  {
    id: "sequencia_3",
    icone: "fogo",
    nome: "Ritmo firme",
    descricao: "Acertou 3 atividades seguidas sem pressa.",
  },
  {
    id: "situacao_nova",
    icone: "estrela",
    nome: "Teste superado",
    descricao: "Resolveu o desafio Situação nova calculando cotas e sobra.",
  },
  {
    id: "recibo_desvendado",
    icone: "trofeu",
    nome: "Recibo desvendado",
    descricao: "Chegou ao recibo completo com memória de cálculo.",
  },
];

const ESTADOS_VALIDOS = new Set([
  "bloqueado",
  "disponivel",
  "em_andamento",
  "concluido",
  "pulado",
]);

function cloneProgresso(p) {
  return {
    versao: 1,
    xp: typeof p.xp === "number" && Number.isFinite(p.xp) ? Math.max(0, Math.floor(p.xp)) : 0,
    sequenciaAcertos:
      typeof p.sequenciaAcertos === "number" && Number.isFinite(p.sequenciaAcertos)
        ? Math.max(0, Math.floor(p.sequenciaAcertos))
        : 0,
    melhorSequencia:
      typeof p.melhorSequencia === "number" && Number.isFinite(p.melhorSequencia)
        ? Math.max(0, Math.floor(p.melhorSequencia))
        : 0,
    nos: { ...(p.nos || {}) },
    atividadesConcluidas: { ...(p.atividadesConcluidas || {}) },
    modulosBonusXp: { ...(p.modulosBonusXp || {}) },
    conquistas: Array.isArray(p.conquistas) ? [...new Set(p.conquistas)] : [],
    explicacaoRegistrada: Boolean(p.explicacaoRegistrada),
    preferencias: {
      ocultarGuia: Boolean(p.preferencias?.ocultarGuia),
      somAtivo: Boolean(p.preferencias?.somAtivo),
      tema: ["sistema", "claro", "escuro"].includes(p.preferencias?.tema)
        ? p.preferencias.tema
        : "sistema",
    },
  };
}

/**
 * Cria o estado inicial limpo do aprendizado.
 * Som vem desligado por padrão.
 */
export function criarProgressoInicial() {
  const nos = {};
  for (let i = 0; i < ORDEM_NOS_TRILHA.length; i++) {
    nos[ORDEM_NOS_TRILHA[i]] = i === 0 ? "disponivel" : "bloqueado";
  }
  return {
    versao: 1,
    xp: 0,
    sequenciaAcertos: 0,
    melhorSequencia: 0,
    nos,
    atividadesConcluidas: {},
    modulosBonusXp: {},
    conquistas: [],
    explicacaoRegistrada: false,
    preferencias: {
      ocultarGuia: false,
      somAtivo: false,
      tema: "sistema",
    },
  };
}

/**
 * Normaliza dados restaurados garantindo estrutura válida e segura.
 */
export function normalizarProgresso(bruto) {
  const base = criarProgressoInicial();
  if (!bruto || typeof bruto !== "object") return base;

  const copia = cloneProgresso(bruto);
  for (const id of ORDEM_NOS_TRILHA) {
    const estado = copia.nos[id];
    copia.nos[id] = ESTADOS_VALIDOS.has(estado) ? estado : base.nos[id];
  }
  const idsCatalogo = new Set(CATALOGO_CONQUISTAS.map((c) => c.id));
  copia.conquistas = copia.conquistas.filter((id) => idsCatalogo.has(id));
  return copia;
}

/**
 * Calcula XP de uma atividade com redução leve quando pistas foram consultadas.
 * Nunca retorna XP negativo nem bloqueia avanço.
 * @param {number} pistasUsadas
 * @returns {number}
 */
export function calcularXpAtividade(pistasUsadas = 0) {
  const n = Math.max(0, Number(pistasUsadas) || 0);
  if (n === 0) return 20;
  if (n === 1) return 15;
  if (n === 2) return 10;
  return 5;
}

/**
 * Retorna o estado semântico atual de um nó.
 */
export function obterEstadoNo(progresso, noId) {
  const est = progresso?.nos?.[noId];
  if (ESTADOS_VALIDOS.has(est)) return est;
  return noId === ORDEM_NOS_TRILHA[0] ? "disponivel" : "bloqueado";
}

function adicionarConquistaSeNova(listaConquistas, id, acumuladas) {
  if (!listaConquistas.includes(id)) {
    listaConquistas.push(id);
    acumuladas.push(id);
  }
}

function liberarProximoNo(nos, noId) {
  const idx = ORDEM_NOS_TRILHA.indexOf(noId);
  if (idx >= 0 && idx + 1 < ORDEM_NOS_TRILHA.length) {
    const proxId = ORDEM_NOS_TRILHA[idx + 1];
    if (!nos[proxId] || nos[proxId] === "bloqueado") {
      nos[proxId] = "disponivel";
    }
  }
}

/**
 * Marca o nó como "em_andamento" caso ainda não esteja concluído.
 * Permite navegação livre inclusive em nós inicialmente bloqueados.
 */
export function entrarNo(progresso, noId) {
  const prox = normalizarProgresso(progresso);
  if (!ORDEM_NOS_TRILHA.includes(noId)) return prox;
  if (prox.nos[noId] !== "concluido") {
    prox.nos[noId] = "em_andamento";
  }
  return prox;
}

/**
 * Registra acerto em uma mini-atividade: soma XP (sem duplicar na mesma atividade),
 * aumenta a sequência atual e desbloqueia conquistas elegíveis.
 */
export function registrarAcerto(progresso, { atividadeId, moduloId, pistasUsadas = 0 } = {}) {
  const prox = normalizarProgresso(progresso);
  const novasConquistas = [];

  if (moduloId && prox.nos[moduloId] && prox.nos[moduloId] !== "concluido") {
    prox.nos[moduloId] = "em_andamento";
  }

  let xpGanho = 0;
  if (atividadeId && !prox.atividadesConcluidas[atividadeId]) {
    xpGanho = calcularXpAtividade(pistasUsadas);
    prox.xp += xpGanho;
    prox.atividadesConcluidas[atividadeId] = true;
  }

  prox.sequenciaAcertos += 1;
  if (prox.sequenciaAcertos > prox.melhorSequencia) {
    prox.melhorSequencia = prox.sequenciaAcertos;
  }

  if ((Number(pistasUsadas) || 0) === 0) {
    adicionarConquistaSeNova(prox.conquistas, "sem_pistas", novasConquistas);
  }
  if (prox.sequenciaAcertos >= 3) {
    adicionarConquistaSeNova(prox.conquistas, "sequencia_3", novasConquistas);
  }

  return { progresso: prox, xpGanho, novasConquistas };
}

/**
 * Registra erro acolhedor: apenas reinicia a sequência de acertos.
 * Nunca remove XP, nunca remove conquistas e nunca trava o progresso.
 */
export function registrarErro(progresso) {
  const prox = normalizarProgresso(progresso);
  prox.sequenciaAcertos = 0;
  return prox;
}

/**
 * Conclui um nó da trilha, desbloqueia o seguinte e concede bônus único de +10 XP.
 */
export function concluirNo(progresso, noId, { semPistas = false } = {}) {
  const prox = normalizarProgresso(progresso);
  const novasConquistas = [];
  let xpGanho = 0;

  if (ORDEM_NOS_TRILHA.includes(noId)) {
    prox.nos[noId] = "concluido";
    liberarProximoNo(prox.nos, noId);

    if (!prox.modulosBonusXp[noId]) {
      xpGanho = 10;
      prox.xp += xpGanho;
      prox.modulosBonusXp[noId] = true;
    }
  }

  if (noId === "iof") adicionarConquistaSeNova(prox.conquistas, "entendi_iof", novasConquistas);
  if (noId === "cambio") adicionarConquistaSeNova(prox.conquistas, "achei_spread", novasConquistas);
  if (noId === "situacao-nova") {
    adicionarConquistaSeNova(prox.conquistas, "situacao_nova", novasConquistas);
  }
  if (noId === "recibo") {
    adicionarConquistaSeNova(prox.conquistas, "recibo_desvendado", novasConquistas);
  }
  if (semPistas) {
    adicionarConquistaSeNova(prox.conquistas, "sem_pistas", novasConquistas);
  }

  return { progresso: prox, xpGanho, novasConquistas };
}

/**
 * Marca um nó como pulado sem penalizar XP e libera o próximo nó.
 */
export function pularNo(progresso, noId) {
  const prox = normalizarProgresso(progresso);
  if (!ORDEM_NOS_TRILHA.includes(noId)) return prox;
  if (prox.nos[noId] !== "concluido") {
    prox.nos[noId] = "pulado";
  }
  liberarProximoNo(prox.nos, noId);
  return prox;
}

export function atualizarPreferencias(progresso, parcial = {}) {
  const prox = normalizarProgresso(progresso);
  prox.preferencias = {
    ...prox.preferencias,
    ...parcial,
  };
  if (!["sistema", "claro", "escuro"].includes(prox.preferencias.tema)) {
    prox.preferencias.tema = "sistema";
  }
  prox.preferencias.ocultarGuia = Boolean(prox.preferencias.ocultarGuia);
  prox.preferencias.somAtivo = Boolean(prox.preferencias.somAtivo);
  return prox;
}

export function resetarProgresso(preservarPreferencias = null) {
  const limpo = criarProgressoInicial();
  if (preservarPreferencias) {
    return atualizarPreferencias(limpo, preservarPreferencias);
  }
  return limpo;
}

export function carregarProgressoLocal(storage) {
  try {
    if (!storage || typeof storage.getItem !== "function") {
      return criarProgressoInicial();
    }
    const bruto = storage.getItem(CHAVE_STORAGE);
    if (!bruto) return criarProgressoInicial();
    const parsed = JSON.parse(bruto);
    return normalizarProgresso(parsed);
  } catch {
    return criarProgressoInicial();
  }
}

export function salvarProgressoLocal(storage, progresso) {
  try {
    if (!storage || typeof storage.setItem !== "function") return false;
    storage.setItem(CHAVE_STORAGE, JSON.stringify(normalizarProgresso(progresso)));
    return true;
  } catch {
    return false;
  }
}

export function apagarProgressoLocal(storage) {
  try {
    if (storage && typeof storage.removeItem === "function") {
      storage.removeItem(CHAVE_STORAGE);
    }
    return true;
  } catch {
    return false;
  }
}

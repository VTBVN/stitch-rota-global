import { simularAporte } from "./simulador.js";
import { toCents, divRoundHalfUp } from "./dinheiro.js";
export const STORAGE_KEY = "rota-global-v2";
export function emptyState() {
  return {
    version: 2,
    draft: "10200,00",
    scenario: "A",
    name: "",
    positions: [],
    learning: {},
    savedAnswers: [],
    updatedAt: null,
  };
}
export function validatePosition(p) {
  if (
    !p ||
    typeof p.id !== "string" ||
    p.id.length > 100 ||
    !["A", "B"].includes(p.scenario) ||
    !p.parameters ||
    !Number.isFinite(Date.parse(p.createdAt))
  )
    throw Error("Operação inválida no histórico.");
  const s = simularAporte(p.amount, p.scenario, p.parameters);
  if (!s.concluida || s.cents.aporteCents > 10000000000000n)
    throw Error("Operação fora dos limites do demonstrador.");
  return {
    id: p.id,
    amount: s.aporteBrl.toString(),
    scenario: p.scenario,
    createdAt: p.createdAt,
    parameters: structuredClone(p.parameters),
    title: String(p.title || "Minha viagem").slice(0, 70),
  };
}
export function normalizeState(raw) {
  const base = emptyState();
  if (!raw || raw.version !== 2) return base;
  base.draft = String(raw.draft || base.draft).slice(0, 30);
  base.scenario = ["A", "B"].includes(raw.scenario) ? raw.scenario : "A";
  base.name = String(raw.name || "").slice(0, 50);
  base.positions = (Array.isArray(raw.positions) ? raw.positions : [])
    .slice(0, 500)
    .map(validatePosition);
  base.learning =
    raw.learning &&
    typeof raw.learning === "object" &&
    !Array.isArray(raw.learning)
      ? raw.learning
      : {};
  base.savedAnswers = (Array.isArray(raw.savedAnswers) ? raw.savedAnswers : [])
    .slice(-10)
    .map((x) => String(x).slice(0, 1000));
  base.updatedAt = raw.updatedAt || null;
  return base;
}
export function loadState(storage) {
  try {
    return {
      state: normalizeState(JSON.parse(storage.getItem(STORAGE_KEY))),
      ok: true,
    };
  } catch {
    return { state: emptyState(), ok: false };
  }
}
export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function newPosition(sim, parameters, id, date) {
  if (!sim?.concluida) throw Error("Conclua uma simulação antes de salvar.");
  return validatePosition({
    id,
    createdAt: date,
    amount: sim.aporteBrl.toString(),
    scenario: sim.cenario.id,
    parameters,
    title: "Viagem " + new Date(date).toLocaleDateString("pt-BR"),
  });
}
// Cenários independentes, sempre relativos ao registro de cada posição, nunca uma série temporal.
export const EVENTS = [
  {
    id: "initial",
    title: "Ponto de partida",
    cota: 10000n,
    fx: 10000n,
    text: "Os custos de entrada já foram pagos. Nenhuma mudança de mercado foi aplicada.",
  },
  {
    id: "asset",
    title: "Cota sobe 10%",
    cota: 11000n,
    fx: 10000n,
    text: "A cesta fictícia valorizou em dólar. O câmbio de cada compra permanece igual.",
  },
  {
    id: "dollar",
    title: "Dólar cai 10%",
    cota: 10000n,
    fx: 9000n,
    text: "Cada dólar vale menos reais. A quantidade e o preço em dólar das cotas permanecem iguais.",
  },
  {
    id: "both",
    title: "Os dois acontecem",
    cota: 11000n,
    fx: 9000n,
    text: "A cota sobe 10% e o dólar cai 10%. Nas cotas, os fatores se multiplicam: 1,10 × 0,90 = 0,99. O saldo livre não recebe a alta da cota.",
  },
];
export function valuePosition(position, eventId = "initial") {
  const s = simularAporte(
    position.amount,
    position.scenario,
    position.parameters,
  );
  const event = EVENTS.find((e) => e.id === eventId) || EVENTS[0];
  const c = s.cents;
  const price = divRoundHalfUp(c.precoCotaUsdCents * event.cota, 10000n);
  const fx = divRoundHalfUp(c.cotacaoReferenciaCents * event.fx, 10000n);
  const invested = c.cotasBig * price;
  const totalUsd = invested + c.saldoRestanteUsdCents;
  const totalBrl = divRoundHalfUp(totalUsd * fx, 100n);
  const initialBrl = divRoundHalfUp(
    (c.valorInvestidoCotasUsdCents + c.saldoRestanteUsdCents) *
      c.cotacaoReferenciaCents,
    100n,
  );
  return {
    sim: s,
    event,
    price,
    fx,
    invested,
    totalUsd,
    totalBrl,
    initialBrl,
    market: totalBrl - initialBrl,
    vsDeposit: totalBrl - c.aporteCents,
  };
}
export function mergePositions(local, remote) {
  const map = new Map();
  for (const p of [...remote, ...local]) {
    const clean = validatePosition(p);
    map.set(clean.id, clean);
  }
  return [...map.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}
export function summarize(positions, eventId = "initial") {
  const rows = positions.map((p) => ({
    ...valuePosition(p, eventId),
    position: p,
  }));
  return rows.reduce(
    (a, r) => {
      a.rows.push(r);
      a.usd += r.totalUsd;
      a.brl += r.totalBrl;
      a.aporte += r.sim.cents.aporteCents;
      a.market += r.market;
      a.initial += r.initialBrl;
      a.residual += r.sim.cents.saldoRestanteUsdCents;
      return a;
    },
    {
      rows: [],
      usd: 0n,
      brl: 0n,
      aporte: 0n,
      market: 0n,
      initial: 0n,
      residual: 0n,
    },
  );
}
export function minimumDeposit(parameters, scenario = "A") {
  let lo = 1n,
    hi = 10000000n;
  while (lo < hi) {
    const mid = (lo + hi) / 2n;
    const s = simularAporte(
      `${mid / 100n},${String(mid % 100n).padStart(2, "0")}`,
      scenario,
      parameters,
    );
    if (s.concluida) hi = mid;
    else lo = mid + 1n;
  }
  return lo;
}

export const STEP_IDS = [
  "iof",
  "cotacao",
  "spread",
  "conversao",
  "taxa",
  "cotas",
];
export function canEnterStep(learning, id) {
  const index = STEP_IDS.indexOf(id);
  return (
    index >= 0 &&
    STEP_IDS.slice(0, index).every((k) => learning?.[k]?.flowComplete === true)
  );
}
export function firstPendingStep(learning) {
  return STEP_IDS.find((k) => !learning?.[k]?.flowComplete) || null;
}
export function completeStep(learning, id, gameCorrect) {
  if (!canEnterStep(learning, id) || !gameCorrect) return learning;
  return {
    ...learning,
    [id]: {
      ...(learning[id] || {}),
      correct: true,
      flowComplete: true,
      page: "explain",
    },
  };
}

// Progresso é de cada viagem; operações e perfil pertencem ao histórico.
export function restartJourney(state) {
  return { ...state, learning: {} };
}

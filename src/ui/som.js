/**
 * Sintetizador de áudio curto e opcional gerado localmente com Web Audio API.
 * Permanece desligado por padrão; nenhuma funcionalidade depende de som.
 */

let ctxAudio = null;

function obterContextoAudio() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctxAudio) {
    ctxAudio = new Ctor();
  }
  return ctxAudio;
}

function tocarNota(ctx, frequencia, inicioOffsetSec, duracaoSec, tipoOnda, volume) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tipoOnda;
  osc.frequency.setValueAtTime(frequencia, ctx.currentTime + inicioOffsetSec);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + inicioOffsetSec);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + inicioOffsetSec + 0.015);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + inicioOffsetSec + duracaoSec
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + inicioOffsetSec);
  osc.stop(ctx.currentTime + inicioOffsetSec + duracaoSec + 0.02);
}

/**
 * Toca um retorno sonoro suave apenas quando `somAtivo` for explicitamente true.
 * @param {"acerto"|"erro"|"conclusao"} tipo
 * @param {boolean} somAtivo
 */
export function tocarSomFeedback(tipo, somAtivo = false) {
  if (!somAtivo) return;
  try {
    const ctx = obterContextoAudio();
    if (!ctx) return;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      ctx.resume().catch(() => {});
    }

    if (tipo === "acerto") {
      tocarNota(ctx, 523.25, 0, 0.1, "sine", 0.08);
      tocarNota(ctx, 659.25, 0.08, 0.14, "sine", 0.08);
    } else if (tipo === "erro") {
      tocarNota(ctx, 329.63, 0, 0.12, "triangle", 0.06);
      tocarNota(ctx, 293.66, 0.09, 0.13, "triangle", 0.05);
    } else if (tipo === "conclusao") {
      tocarNota(ctx, 523.25, 0, 0.1, "sine", 0.08);
      tocarNota(ctx, 659.25, 0.08, 0.1, "sine", 0.08);
      tocarNota(ctx, 783.99, 0.16, 0.18, "sine", 0.09);
    }
  } catch {
    // Nunca falha o fluxo se o navegador bloquear áudio
  }
}

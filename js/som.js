/* Sons feitos na hora (sem arquivos) e vibração. */
import { EU } from './estado.js';

let audio = null;

function nota(freq, quando = 0, dur = 0.14, tipo = 'triangle', volume = 0.16) {
  if (!EU.som) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator(), ganho = audio.createGain(), t = audio.currentTime + quando;
    osc.type = tipo;
    osc.frequency.value = freq;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(ganho).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* navegador sem áudio */ }
}

/* escala pentatônica: qualquer sequência de acertos soa bem */
const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const grau = i => ESCALA[Math.min(i, ESCALA.length - 1)];

export const som = {
  toque: () => nota(660, 0, 0.07, 'sine', 0.08),
  letra: i => nota(grau(i % 8) / 2, 0, 0.05, 'sine', 0.05),
  achou: combo => { nota(grau(combo)); nota(grau(combo + 2), 0.08, 0.22); },
  errou: () => nota(196, 0, 0.12, 'sine', 0.09),
  dica: () => { nota(880, 0, 0.1, 'sine'); nota(1175, 0.1, 0.2, 'sine'); },
  venceu: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.1, 0.3)),
  perdeu: () => { nota(392, 0, 0.2); nota(330, 0.18, 0.35); },
};

export const temVibracao = !!navigator.vibrate;
export function vibra(padrao) {
  if (EU.vib && temVibracao) try { navigator.vibrate(padrao); } catch { /* bloqueado */ }
}

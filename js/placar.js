/* Placar de uma rodada online: quem está na frente e o desenho durante a partida. */
import { $, escapa } from './util.js';
import { dados, nomeDe, souEu } from './mensagens.js';

/**
 * Do primeiro ao último: mais palavras e, no empate, quem terminou antes.
 * Guarda em sala.placar o último número de cada um: quem cai ou sai continua no resultado.
 */
export function classificacao(sala, { pal, achou }) {
  for (const p of sala.pessoas) {
    const d = dados(p);
    if (souEu(p) || !d.nome || +d.rodada !== sala.rodada) continue;
    sala.placar[p.peer] = { nome: nomeDe(p), achou: Math.min(pal.length, +d.achou || 0), fim: +d.fim || 0 };
  }
  return [{ nome: 'Você', achou: achou.length, fim: sala.fim, eu: true }, ...Object.values(sala.placar)]
    .sort((a, b) => b.achou - a.achou || (a.fim || Infinity) - (b.fim || Infinity) || 0);
}

export const empatou = ([a, b]) => !!b && a.achou === b.achou && !a.fim && !b.fim;

export function desenhaPlacar(lista) {
  $('rivais').innerHTML = lista
    .map(j => `<span class="${j.eu ? 'eu' : ''}">${escapa(j.nome)} ${j.achou}</span>`).join('');
}

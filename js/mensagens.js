/* O que viaja entre os aparelhos numa sala: os dados de cada pessoa e a grade da rodada.
   Nada que chega de fora é usado sem passar por aqui. Não mexe na tela nem na conexão. */
import { linha } from './util.js';
import { chave } from './palavras.js';
import { NIVEIS, TEMPO_ONLINE } from './gerador.js';

/* ---------- pessoas ---------- */
export const dados = p => (p && p.presence) || {};
export const souEu = p => p.isMe && p.sameTab !== false;
/* sem quebras de linha nem caracteres invisíveis que embaralham o texto */
const limpa = (texto, maximo) => String(texto).replace(/[\p{Cc}\p{Cf}]/gu, '').slice(0, maximo);
export const nomeDe = p => limpa(dados(p).nome ?? '', 14) || 'Sem nome';

/* ---------- mandar e receber a grade ---------- */
export const compacta = (p, st, rod) => ({
  st, rod, dur: p.dur || TEMPO_ONLINE, n: p.n, tema: p.tema, nv: p.nv, g: p.grade.join(''),
  pal: p.pal.map(w => [w.label, w.r, w.c, w.er, w.ec, ...(w.p ? [1] : [])]),
});

/* a palavra precisa mesmo estar na grade; a quebrada só diz onde começa e termina */
function existe(w, g, n) {
  const dentro = v => Number.isInteger(v) && v >= 0 && v < n;
  if (![w.r, w.c, w.er, w.ec].every(dentro)) return false;
  if (w.p) return g[w.r * n + w.c] === w.key[0] && g[w.er * n + w.ec] === w.key.at(-1);
  const dr = Math.abs(w.er - w.r), dc = Math.abs(w.ec - w.c);
  return (!dr || !dc || dr === dc) && linha([w.r, w.c], [w.er, w.ec]).map(([r, c]) => g[r * n + c]).join('') === w.key;
}

/* confere tudo que vem do outro lado antes de usar */
export function abreGrade(j) {
  const n = +j.n, g = String(j.g || '');
  if (!Number.isInteger(n) || n < 6 || n > 15 || g.length !== n * n || !/^[A-Z]+$/.test(g) || !Array.isArray(j.pal)) return null;
  const pal = j.pal.slice(0, 40).filter(Array.isArray)
    .map(([l, r, c, er, ec, p]) => ({ label: limpa(l, 20), key: chave(limpa(l, 20)), r: +r, c: +c, er: +er, ec: +ec, p: !!p }))
    .filter((w, i, todas) => w.key.length >= 3 && existe(w, g, n) && todas.findIndex(x => x.key === w.key) === i);
  if (!pal.length) return null;
  return {
    n, pal, tema: limpa(j.tema, 20), nv: NIVEIS[j.nv] ? +j.nv : 1,
    dur: Math.max(60000, Math.min(600000, +j.dur || TEMPO_ONLINE)),
    grade: Array.from({ length: n }, (_, i) => g.slice(i * n, i * n + n)),
  };
}

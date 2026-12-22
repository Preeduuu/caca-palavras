/* Funções pequenas usadas em todo o jogo. */

export const $ = id => document.getElementById(id);
export const todos = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];

/* todo texto que vem de outro jogador passa por aqui antes de ir para a tela */
export const escapa = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

export const tempo = ms => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

export const sorteia = (lista, rnd = Math.random) => lista[Math.floor(rnd() * lista.length)];

/* ---------- datas, sempre no horário do aparelho ---------- */
export const dataDe = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const diasAtras = n => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dataDe(d);
};
export const hoje = () => diasAtras(0);

/* ---------- sorteio com semente: a mesma semente dá sempre a mesma grade ---------- */
export const hash = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
export const semente = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* células em linha reta (ou diagonal) entre duas posições */
export const linha = ([r, c], [r2, c2]) => {
  const passos = Math.max(Math.abs(r2 - r), Math.abs(c2 - c));
  const dr = Math.sign(r2 - r), dc = Math.sign(c2 - c);
  return Array.from({ length: passos + 1 }, (_, i) => [r + dr * i, c + dc * i]);
};

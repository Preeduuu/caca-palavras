/* Transforma dedo, mouse e teclado em uma lista de casas [linha, coluna].
   O traço guarda duas leituras: a reta até o dedo e o caminho letra por letra. Se o dedo saiu da reta, a palavra é quebrada. */
import { linha } from './util.js';

const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
const PERTO_DO_CENTRO = 0.42;

/**
 * @param {HTMLElement} quadro
 * @param {{tamanho:()=>number, ativo:()=>boolean, tenta:(casas:number[][])=>boolean, mudou:()=>void, errou:()=>void}} jogo
 */
export function criaGesto(quadro, jogo) {
  let traco = null;   // dedo na tela: { casas, reta, ponto }
  let ancora = null;  // letras marcadas por toque
  let cursor = null;  // casa escolhida pelo teclado

  const ponto = e => {
    const b = quadro.getBoundingClientRect(), n = jogo.tamanho();
    const limita = v => Math.max(0, Math.min(n - 0.001, v * n));
    return [limita((e.clientY - b.top) / b.height), limita((e.clientX - b.left) / b.width)];
  };

  /* prende na reta ou diagonal mais próxima */
  function alinha([r, c], [r2, c2]) {
    const dr = r2 - r, dc = c2 - c, n = jogo.tamanho();
    if (!dr && !dc) return [[r, c]];
    const angulo = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * Math.PI / 4;
    const sr = Math.round(Math.sin(angulo)), sc = Math.round(Math.cos(angulo));
    let k = Math.max(Math.abs(dr), Math.abs(dc));
    const cabe = () => r + sr * k >= 0 && r + sr * k < n && c + sc * k >= 0 && c + sc * k < n;
    while (k > 0 && !cabe()) k--;
    return linha([r, c], [r + sr * k, c + sc * k]);
  }

  /* só conta a letra quando o dedo passa perto do centro dela; voltar pelo caminho desfaz */
  function anda(y, x) {
    const casa = [Math.floor(y), Math.floor(x)], { casas } = traco;
    if (Math.hypot(y - casa[0] - 0.5, x - casa[1] - 0.5) > PERTO_DO_CENTRO) return;
    let [r, c] = casas[casas.length - 1];
    while (!igual([r, c], casa)) {
      r += Math.sign(casa[0] - r);
      c += Math.sign(casa[1] - c);
      const i = casas.findIndex(q => igual(q, [r, c]));
      if (i >= 0) casas.length = i + 1; else casas.push([r, c]);
    }
  }

  function caminhoDoTraco() {
    const { casas, reta } = traco, [r, c] = reta[0], [er, ec] = reta[reta.length - 1], d = Math.hypot(er - r, ec - c);
    const saiu = casas.some(([a, b]) => (d ? Math.abs((ec - c) * (a - r) - (er - r) * (b - c)) / d > 0.6 : a !== r || b !== c));
    return saiu ? casas : reta;
  }

  /* tocar também vale: primeira e última letra de uma reta, ou letra por letra se fizer curva */
  function toca(casa) {
    if (!ancora) { ancora = [casa]; return; }
    const i = ancora.findIndex(q => igual(q, casa)), ultima = ancora[ancora.length - 1];
    if (i >= 0) {
      ancora.length = i === ancora.length - 1 ? i : i + 1;
      if (!ancora.length) ancora = null;
      return;
    }
    const dr = Math.abs(casa[0] - ancora[0][0]), dc = Math.abs(casa[1] - ancora[0][1]);
    if ((!dr || !dc || dr === dc) && jogo.tenta(linha(ancora[0], casa))) { ancora = null; return; }
    if (Math.max(Math.abs(casa[0] - ultima[0]), Math.abs(casa[1] - ultima[1])) > 1) { ancora = [casa]; return; }
    ancora.push(casa);
    if (jogo.tenta(ancora)) ancora = null;
  }

  quadro.addEventListener('pointerdown', e => {
    if (!jogo.ativo()) return;
    e.preventDefault();
    cursor = null;
    const p = ponto(e), casa = p.map(Math.floor);
    try { quadro.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
    traco = { casas: [casa], reta: [casa], ponto: p };
    jogo.mudou();
  });
  quadro.addEventListener('pointermove', e => {
    if (!traco || !jogo.ativo()) return;
    const [y, x] = traco.ponto, [y2, x2] = ponto(e);
    const passos = Math.ceil(Math.max(Math.abs(y2 - y), Math.abs(x2 - x)) / 0.15);
    for (let i = 1; i <= passos; i++) anda(y + (y2 - y) * i / passos, x + (x2 - x) * i / passos);
    traco.ponto = [y2, x2];
    traco.reta = alinha(traco.casas[0], [Math.floor(y2), Math.floor(x2)]);
    jogo.mudou();
  });
  quadro.addEventListener('pointercancel', () => { traco = null; jogo.mudou(); });
  quadro.addEventListener('pointerup', () => {
    if (!traco) return;
    const { casas, reta } = traco;
    traco = null;
    if (!jogo.ativo()) return;
    if (casas.length === 1 && reta.length === 1) toca(casas[0]);
    else {
      ancora = null;
      if (!jogo.tenta(reta) && !jogo.tenta(casas)) jogo.errou();
    }
    jogo.mudou();
  });
  quadro.addEventListener('keydown', e => {
    if (!jogo.ativo()) return;
    const anda1 = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    const limita = v => Math.max(0, Math.min(jogo.tamanho() - 1, v));
    if (anda1) cursor = cursor ? [limita(cursor[0] + anda1[0]), limita(cursor[1] + anda1[1])] : [0, 0];
    else if ((e.key === 'Enter' || e.key === ' ') && cursor) toca(cursor);
    else return;
    e.preventDefault();
    jogo.mudou();
  });

  return {
    casas: () => (traco ? caminhoDoTraco() : ancora),
    cursor: () => cursor,
    limpa() { traco = ancora = cursor = null; },
  };
}

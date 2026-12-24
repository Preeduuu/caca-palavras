/* Como jogar: uma grade pequena em que a caneta mostra e a pessoa repete. */
import { $ } from './util.js';
import { salvar } from './estado.js';
import { inicia, partida, abandona } from './partida.js';

const GRADE = ['SOLME', 'RIPUA', 'GABEN', 'DTOFI', 'UECRA'];
const PASSOS = [
  { label: 'Sol', key: 'SOL', caminho: [[0, 0], [0, 1], [0, 2]], texto: 'Arraste o dedo por cima da palavra SOL.' },
  { label: 'Gato', key: 'GATO', caminho: [[2, 0], [2, 1], [3, 1], [3, 2]],
    texto: 'Algumas fazem curva. Passe por cada letra de GATO, sem soltar.' },
];
let depois = null, animacao = null;

export function ensina(aoTerminar) {
  depois = aoTerminar;
  const pal = PASSOS.map(({ label, key, caminho: p }) => {
    const [r, c] = p[0], [er, ec] = p[p.length - 1];
    return { label, key, r, c, er, ec, p };
  });
  inicia({ n: 5, tema: 'Como jogar', nv: 0, dur: 0, grade: GRADE, pal }, 'treino');
  mostraPasso();
}

/* mostra o próximo que falta, em qualquer ordem que a pessoa ache */
export function mostraPasso() {
  const G = partida(), passo = PASSOS.find(p => !G.achou.some(a => a.key === p.key));
  paraMao();
  if (!passo) return;
  $('instrucao').textContent = passo.texto;
  const mao = $('mao'), lugar = ([r, c]) => ({ left: `${(c + 0.5) * 20}%`, top: `${(r + 0.5) * 20}%` });
  mao.removeAttribute('hidden'); // desenho SVG não tem a propriedade .hidden
  const passos = passo.caminho.map(lugar);
  animacao = mao.animate(
    [{ ...passos[0], opacity: 0 }, ...passos.map(p => ({ ...p, opacity: 1 })), { ...passos[passos.length - 1], opacity: 0 }],
    { duration: 700 * passos.length, iterations: Infinity, easing: 'ease-in-out' });
}

function paraMao() {
  if (animacao) animacao.cancel();
  animacao = null;
  $('mao').setAttribute('hidden', '');
}

export function terminaTutorial() {
  paraMao();
  salvar({ viuAjuda: true });
  abandona();
  depois();
}

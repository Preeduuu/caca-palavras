/* A partida em andamento: relógio, palavras achadas, combo, dica e desenho da grade.
   Não sabe o que acontece depois: avisa quem estiver ouvindo em `ao`. */
import { $, escapa, hash, hoje, sorteia, tempo } from './util.js';
import { EU, salvar } from './estado.js';
import { som, vibra } from './som.js';
import { TEMPO_ONLINE } from './gerador.js';
import { tela, fechaTudo } from './ui.js';
import { criaGesto } from './gesto.js';

const CORES = [
  '#a9dcf5', '#ffc9a0', '#bfe59a', '#d6c8fa', '#f6e27a', '#f9b9d2', '#9de5d0', '#d8c2a2',
  '#9dbcff', '#ffa79a', '#dcef7c', '#e6a6ee', '#5fd0d8', '#cdd0d4', '#86d38c', '#ffc04d',
];
const JANELA_DO_COMBO = 8000;
const CUSTO_DA_DICA = 10000;
const ELOGIOS = ['Boa!', 'Mandou bem!', 'Arrasou!', 'Tá voando!', 'Que isso, hein!'];

/* quem usa a partida preenche o que interessa: ao.completou = G => { ... } */
export const ao = { achou() {}, completou() {}, acabouTempo() {} };

let G = null, relogio = null, parado = false;
export const partida = () => G;
export const online = () => !!G && G.modo === 'online';

const achada = key => G.achou.find(a => a.key === key);
const faltam = () => G.pal.filter(w => !achada(w.key));

const gesto = criaGesto($('quadro'), {
  tamanho: () => G.n,
  ativo: () => !!G && !G.fim,
  tenta,
  mudou: () => { if (G) desenha(); },
  errou: () => som.errou(),
});

/* ---------- começar, continuar e encerrar ---------- */
/**
 * @param {object} p resultado de gerar()
 * @param {'solo'|'desafio'|'online'|'treino'} modo
 * @param {{achou:object[], ms:number, dicas:number}} [antes] para continuar de onde parou
 */
export function inicia(p, modo, antes) {
  G = {
    ...p, modo, fim: false,
    achou: antes ? antes.achou : [], ms: antes ? antes.ms : 0, dicas: antes ? antes.dicas : 0,
    combo: 0, maiorCombo: 0, achouEm: 0, ini: Date.now(), ult: Date.now(),
    cor: hash(p.grade.join('')) % CORES.length,
  };
  gesto.limpa();
  $('riscos').innerHTML = '';
  $('quadro').style.setProperty('--n', G.n);
  for (const camada of ['riscos', 'traco']) $(camada).setAttribute('viewBox', `0 0 ${G.n} ${G.n}`);
  $('letras').style.gridTemplate = `repeat(${G.n},1fr)/repeat(${G.n},1fr)`;
  $('letras').innerHTML = [...G.grade.join('')].map(c => `<span>${escapa(c)}</span>`).join('');
  $('lista').innerHTML = G.pal.map(w => `<li>${escapa(w.label)}</li>`).join('');
  $('lista').classList.toggle('muitas', G.pal.length > 9);
  G.achou.forEach(marcaNaLista);
  $('elogio').textContent = '';
  $('jogo').dataset.modo = modo;
  fechaTudo();
  tela('jogo');
  desenha();
  mostraContagem();
  clearInterval(relogio);
  relogio = setInterval(tique, 250);
  tique();
  guarda();
}

/* salva a partida para continuar depois; online e treino não são guardados */
export function guarda() {
  if (!G || G.fim || !['solo', 'desafio'].includes(G.modo)) return;
  const { n, tema, nv, dur, grade, pal, modo, achou, ms, dicas } = G;
  if (modo === 'solo' && !achou.length) return;
  salvar({ aberta: { p: { n, tema, nv, dur, grade, pal }, modo, achou, ms, dicas, data: hoje() } });
}

export function encerra() {
  if (!G) return;
  G.fim = true;
  clearInterval(relogio);
  gesto.limpa();
  desenha();
  if (['solo', 'desafio'].includes(G.modo)) salvar({ aberta: null });
}

export function abandona() {
  guarda();
  clearInterval(relogio);
  G = null;
}

export const palavrasQueFaltaram = () => faltam().map(w => w.label);

/* ---------- relógio ---------- */
export const pausa = sim => { parado = sim; };

function tique() {
  if (!G || G.fim) return;
  const agora = Date.now();
  if (online()) {
    const resta = (G.dur || TEMPO_ONLINE) - (agora - G.ini);
    $('tempo').textContent = tempo(resta + 999);
    if (resta <= 0) ao.acabouTempo(G);
    return;
  }
  /* o tempo para quando o jogador sai do app */
  if (!document.hidden && !parado) G.ms += Math.min(agora - G.ult, 1500);
  G.ult = agora;
  $('tempo').textContent = tempo(G.dur ? G.dur - G.ms + 999 : G.ms);
  $('tempo').classList.toggle('acabando', !!G.dur && G.dur - G.ms < 11000);
  if (G.dur && G.ms >= G.dur) ao.acabouTempo(G);
}
document.addEventListener('visibilitychange', () => {
  if (!G) return;
  if (document.hidden) guarda(); else G.ult = Date.now();
});

/* ---------- achar palavras ---------- */
function tenta(casas) {
  const lida = casas.map(([r, c]) => G.grade[r][c]).join(''), inversa = [...lida].reverse().join('');
  const palavra = G.pal.find(w => (w.key === lida || w.key === inversa) && !achada(w.key));
  if (!palavra) return false;

  const agora = Date.now(), marca = { key: palavra.key, p: casas.slice(), cor: CORES[(G.cor + G.achou.length) % CORES.length] };
  G.combo = agora - G.achouEm < JANELA_DO_COMBO ? G.combo + 1 : 1;
  G.maiorCombo = Math.max(G.maiorCombo, G.combo);
  G.achouEm = agora;
  G.achou.push(marca);

  marcaNaLista(marca);
  desenha();
  pula(casas);
  som.achou(G.combo - 1);
  vibra(20);
  mostraContagem();
  const falta = faltam().length;
  if (falta === 1 && G.pal.length > 2) elogia('Só falta uma!');
  else if (falta && G.combo > 1) elogia(ELOGIOS[Math.min(G.combo - 2, ELOGIOS.length - 1)]);
  guarda();
  ao.achou(G, palavra);
  if (!falta) ao.completou(G);
  return true;
}

export function dica() {
  if (!G || G.fim) return;
  const w = sorteia(faltam()), casa = $('letras').children[w.r * G.n + w.c];
  casa.classList.remove('pisca');
  void casa.offsetWidth; // reinicia a animação
  casa.classList.add('pisca');
  setTimeout(() => casa.classList.remove('pisca'), 3000);
  G.ms += CUSTO_DA_DICA;
  G.dicas++;
  som.dica();
  elogia(`${w.label} começa aqui${w.p ? ' e faz curva' : ''}`, true);
}

/* ---------- desenho ---------- */
function mostraContagem() {
  $('ondeTema').textContent = (G.modo === 'desafio' ? 'Desafio: ' : '') + G.tema;
  $('ondeQtd').textContent = `${G.achou.length} de ${G.pal.length}`;
}

function marcaNaLista({ key, cor }) {
  const li = $('lista').children[G.pal.findIndex(w => w.key === key)];
  li.classList.add('ok');
  li.style.setProperty('--cor', cor);
}

const risco = (casas, classe, cor) => {
  const pontos = (casas.length > 1 ? casas : [casas[0], casas[0]]).map(([r, c], i) => `${c + 0.5 + (i ? 0.001 : 0)},${r + 0.5}`);
  return `<polyline points="${pontos.join(' ')}" class="${classe}" stroke="${cor}"/>`;
};

function desenha() {
  const letras = $('letras').children, marcadas = new Set(), casas = gesto.casas(), cursor = gesto.cursor();
  G.achou.forEach(a => a.p.forEach(([r, c]) => marcadas.add(r * G.n + c)));
  /* as já achadas têm filtro de marca-texto, caro de redesenhar: só muda quando entra uma nova */
  if ($('riscos').childElementCount !== G.achou.length || !G.achou.length) {
    $('riscos').innerHTML = G.achou.map(a => risco(a.p, 'feito', a.cor)).join('');
  }
  $('traco').innerHTML = casas ? risco(casas, 'sel', 'var(--marca)') : '';
  for (let i = 0; i < letras.length; i++) {
    letras[i].classList.toggle('em', marcadas.has(i));
    letras[i].classList.toggle('cursor', !!cursor && cursor[0] * G.n + cursor[1] === i);
  }
}

const semMovimento = matchMedia('(prefers-reduced-motion:reduce)');

/* as letras da palavra achada dão um pulinho, uma atrás da outra */
function pula(casas) {
  if (semMovimento.matches) return;
  casas.forEach(([r, c], i) => $('letras').children[r * G.n + c].animate(
    [{ transform: 'none' }, { transform: 'translateY(-34%) scale(1.22)' }, { transform: 'none' }],
    { duration: 340, delay: i * 38, easing: 'cubic-bezier(.3,.7,.4,1)' }));
}

function elogia(texto, demora) {
  const e = $('elogio');
  e.textContent = texto;
  e.getAnimations().forEach(a => a.cancel());
  e.animate(
    [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)', offset: 0.12 },
      { opacity: 1, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(1)' }],
    { duration: demora ? 3000 : 1300, easing: 'ease-out' });
}

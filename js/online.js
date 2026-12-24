/* A sala com amigos: entrar, sair e jogar as rodadas.
   Cada jogador publica só os próprios dados; quem criou a sala publica também a grade.
   Ganha quem achar tudo primeiro ou, quando o tempo acaba, quem achou mais.
   As regras do Firebase aceitam apenas: nome, host, jogo, rodada, achou, fim, pontos e ts.
   O que viaja entre os aparelhos está em mensagens.js; a conta do placar, em placar.js. */
import { $, escapa, sorteia } from './util.js';
import { chave } from './palavras.js';
import { EU, salvar } from './estado.js';
import { encerra, inicia, online, partida } from './partida.js';
import { anotaPartida } from './progresso.js';
import { mostraFim } from './fim.js';
import { confete } from './confete.js';
import { entraNaRede } from './rede.js';
import { abreGrade, compacta, dados, nomeDe, souEu } from './mensagens.js';
import { classificacao, desenhaPlacar, empatou } from './placar.js';
import { som } from './som.js';
import { aviso, compartilha, tela } from './ui.js';

const LETRAS_DO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sem I e O, que confundem
const MAXIMO_DE_PESSOAS = 12; // o resto é ignorado, para ninguém encher a tela de nomes falsos
const ESPERA_ACHAR_SALA = 12000;
const ESPERA_DONO_VOLTAR = 20000;

let SALA = null; // { cod, dono, jogo, rodada, fim, pessoas, placar, viuDono, visto, rede }
let sairDoJogo = () => {};

const azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32; // código difícil de adivinhar

function publica() {
  if (!SALA || !SALA.rede) return Promise.resolve();
  return SALA.rede.publica({
    nome: EU.nome, host: SALA.dono || null, jogo: SALA.dono ? SALA.jogo : null, rodada: SALA.rodada,
    achou: online() ? partida().achou.length : 0, fim: SALA.fim || null,
  });
}
const atualiza = () => publica().catch(() => {});

/* você e quem criou a sala nunca ficam de fora do limite */
const quemCabe = pessoas => {
  const garantido = p => souEu(p) || dados(p).host;
  return [...pessoas.filter(garantido), ...pessoas.filter(p => !garantido(p))].slice(0, MAXIMO_DE_PESSOAS);
};

/* ---------- entrar e sair ---------- */
export async function entra(cod, dono) {
  const nome = $('nome').value.trim().slice(0, 14);
  if (!nome) { aviso('Escreva seu nome primeiro.'); $('nome').focus(); return; }
  salvar({ nome });
  const botoes = [$('bCriar'), $('bEntrar')];
  botoes.forEach(b => { b.disabled = true; });
  try {
    const rede = await entraNaRede('sala-' + cod.toLowerCase());
    const S = SALA = {
      cod, dono, rede, idDono: null, viuDono: dono, visto: null,
      jogo: dono ? { st: 'espera', rod: 0 } : null, rodada: 0, fim: 0,
      pessoas: [], placar: Object.create(null),
    };
    $('salaCod').textContent = cod;
    $('salaGente').innerHTML = '';
    $('salaTxt').textContent = dono ? 'Mande o código e espere alguém entrar.' : 'Procurando a sala…';
    $('bComecar').hidden = $('salaCfg').hidden = !dono;
    await publica();
    tela('sala');
    S.paraDeOuvir = rede.ouve(pessoas => {
      if (SALA !== S) return;
      S.pessoas = quemCabe(pessoas);
      processa();
    }, () => {
      if (SALA !== S) return;
      sairDoJogo();
      aviso('A conexão com a sala caiu.');
    });
    if (!dono) S.procura = setTimeout(() => {
      if (SALA !== S || S.viuDono) return;
      saiDaSala();
      tela('amigos');
      aviso('Não achei essa sala. Confira o código com seu amigo.');
    }, ESPERA_ACHAR_SALA);
  } catch (e) {
    console.error(e);
    saiDaSala();
    aviso('Não deu para conectar. Confira a internet e tente de novo.');
  }
  botoes.forEach(b => { b.disabled = false; });
}

export function saiDaSala() {
  if (!SALA) return;
  const S = SALA;
  SALA = null;
  clearTimeout(S.procura);
  clearTimeout(S.donoSumiu);
  try { if (typeof S.paraDeOuvir === 'function') S.paraDeOuvir(); } catch { /* já parou */ }
  Promise.resolve(S.rede.sai()).catch(() => {});
}

/* ---------- rodadas ---------- */
function comeca(p) {
  SALA.fim = 0;
  SALA.placar = Object.create(null);
  inicia(p, 'online');
  atualiza();
  mostraPlacar();
}

/* chamado toda vez que alguém entra, sai, acha palavra ou começa rodada */
function processa() {
  const S = SALA, gente = S.pessoas.filter(p => dados(p).nome);
  if (!S.dono && segueDono(S)) return;
  $('salaGente').innerHTML = gente.map(p =>
    `<li><span>${escapa(nomeDe(p))}</span><em>${souEu(p) ? 'você' : p.peer === S.idDono ? 'criou a sala' : ''}</em></li>`).join('');
  if (S.dono) {
    $('bComecar').disabled = gente.length < 2;
    $('salaTxt').textContent = gente.length < 2 ? 'Mande o código e espere alguém entrar.' : '';
  }
  if (online()) mostraPlacar();
}

/* convidado: acompanha quem criou a sala. Devolve true se uma rodada começou agora. */
function segueDono(S) {
  /* depois de achar quem criou a sala, só obedece a essa pessoa: outro convidado não consegue se passar por ela */
  const donos = S.pessoas.filter(p => dados(p).host && dados(p).jogo && !souEu(p));
  const dono = S.idDono ? donos.find(p => p.peer === S.idDono) : donos[0];
  if (!dono) {
    if (S.viuDono && !S.donoSumiu) S.donoSumiu = setTimeout(() => {
      if (SALA === S) { sairDoJogo(); aviso('Quem criou a sala saiu.'); }
    }, ESPERA_DONO_VOLTAR);
    return false;
  }
  S.idDono = dono.peer;
  clearTimeout(S.donoSumiu);
  S.donoSumiu = null;
  const { jogo } = dados(dono), rodada = +jogo.rod || 0;
  if (!S.viuDono) {
    S.viuDono = true;
    S.visto = jogo.st === 'espera' ? 0 : rodada;
    $('salaTxt').textContent = S.visto
      ? 'Eles estão no meio de uma partida. Você entra na próxima.'
      : `Esperando ${nomeDe(dono)} começar…`;
  }
  const p = jogo.st === 'jogando' && rodada !== S.visto && abreGrade(jogo);
  if (!p) return false;
  S.visto = S.rodada = rodada;
  comeca(p);
  return true;
}

/* ---------- placar e resultado ---------- */
function mostraPlacar() {
  const G = partida(), lista = classificacao(SALA, G);
  desenhaPlacar(lista);
  if (!G.fim && lista.some(j => !j.eu && j.achou >= G.pal.length)) terminaRodada();
  else if (G.fim && $('dFim').open) mostraResultado(lista);
}

export function terminaRodada() {
  const G = partida();
  if (G.fim) return;
  encerra();
  if (G.achou.length === G.pal.length) SALA.fim = Date.now();
  if (SALA.dono) SALA.jogo = { ...SALA.jogo, st: 'fim' };
  atualiza();
  /* dá tempo de chegar o placar final de todo mundo */
  setTimeout(() => {
    if (partida() !== G || !SALA) return;
    const lista = classificacao(SALA, G), venceu = lista[0].eu && lista.length > 1 && !empatou(lista);
    G.carimbos = anotaPartida(G, { venceu });
    mostraResultado(lista);
    if (venceu) { som.venceu(); setTimeout(confete, 250); } else som.perdeu();
  }, 1200);
}

function mostraResultado(lista) {
  const G = partida(), [primeiro] = lista;
  mostraFim({
    selo: ['Você em', `${lista.findIndex(j => j.eu) + 1}º`],
    titulo: empatou(lista) ? 'Deu empate!' : primeiro.eu ? 'Você ganhou!' : `${primeiro.nome} ganhou!`,
    texto: SALA.dono ? '' : 'Quem criou a sala começa a próxima.',
    botao: SALA.dono ? 'Jogar de novo' : '',
    gente: lista.map(j => ({ nome: j.nome, valor: `${j.achou} de ${G.pal.length}` })),
    carimbos: G.carimbos,
  });
}

/* ---------- ligar os botões ---------- */
export function montaOnline({ novaGrade, sair }) {
  sairDoJogo = sair;
  $('bCriar').onclick = () => entra(Array.from({ length: 4 }, () => sorteia(LETRAS_DO_CODIGO, azar)).join(''), true);
  $('fEntrar').onsubmit = e => {
    e.preventDefault();
    const cod = chave($('cod').value);
    if (cod.length === 4) entra(cod, false); else aviso('O código tem 4 letras.');
  };
  $('bConvidar').onclick = () =>
    compartilha(`Bora jogar caça-palavras? Código da sala: ${SALA.cod}`, `${location.origin}${location.pathname}?sala=${SALA.cod}`);
  $('bComecar').onclick = novaRodada;
  function novaRodada() {
    if (!SALA || !SALA.dono) return;
    const p = novaGrade();
    SALA.rodada++;
    SALA.jogo = compacta(p, 'jogando', SALA.rodada);
    comeca(p);
  }
  return { novaRodada, avisaAcerto: () => { atualiza(); mostraPlacar(); } };
}

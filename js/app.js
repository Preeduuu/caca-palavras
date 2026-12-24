/* Ponto de partida: junta as peças e liga os botões.

   palavras.js   temas e listas de palavras        partida.js    jogo em andamento
   gerador.js    monta a grade                     gesto.js      dedo, mouse e teclado
   estado.js     o que fica salvo no aparelho      fim.js        resultado e compartilhar
   visuais.js    cores e letras de cada capa       progresso.js  nota, recordes e carimbos
   cenas.js      desenhos das capas                tutorial.js   como jogar
   inicio.js     tela inicial e configurações      online.js     salas com amigos
   placar.js     quem está na frente na sala       mensagens.js  o que viaja entre os aparelhos
   rede.js       conexão das salas                 anuncios.js   anúncios (liga em anuncios-config.js) */
import { $, hash, hoje, semente, sorteia, todos } from './util.js';
import { NOMES_DOS_TEMAS, SURPRESA, chave } from './palavras.js';
import { MONTAR, NIVEIS, gerar, nivelMontado } from './gerador.js';
import { EU, partidaAberta, salvar } from './estado.js';
import { abandona, ao, dica, inicia, online, partida, pausa } from './partida.js';
import { acabouOTempo, completouSozinho, mandaResultado } from './fim.js';
import { montaOnline, saiDaSala, terminaRodada } from './online.js';
import { desenhaInicio, montaInicio, telaGrande } from './inicio.js';
import { ensina, mostraPasso, terminaTutorial } from './tutorial.js';
import { ajustaTitulo } from './titulo.js';
import { montaVisuais } from './visuais.js';
import { entrePartidas, mostraBlocos } from './anuncios.js';
import { abre, aviso, fecha, fechaTudo, noClaude, quandoAbrir, tela } from './ui.js';

const NIVEL_DO_DESAFIO = 1;

/* ---------- sortear a grade ---------- */
/* lembra do que já saiu: a Surpresa não repete os 6 últimos temas, e as palavras só voltam depois que as outras saíram */
function novaGrade(grande = false) {
  const tema = EU.tema === SURPRESA ? sorteia(NOMES_DOS_TEMAS.filter(t => !EU.ultTemas.includes(t))) : EU.tema;
  const nivel = EU.nv === MONTAR ? nivelMontado(EU.meu) : NIVEIS[EU.nv], vistas = EU.vistas[tema] || [];
  const p = { ...gerar(tema, nivel, { grande, recentes: vistas }), nv: EU.nv }, usadas = p.pal.map(w => w.key);
  EU.ultTemas = [...EU.ultTemas.filter(t => t !== tema), tema].slice(-6);
  EU.vistas[tema] = [...vistas.filter(k => !usadas.includes(k)), ...usadas];
  salvar();
  return p;
}

/* a mesma grade para todo mundo no mesmo dia, em qualquer aparelho */
function desafio() {
  const numero = hash('cps-' + hoje());
  return { tema: NOMES_DOS_TEMAS[numero % NOMES_DOS_TEMAS.length], numero };
}

/* ---------- começar e sair ---------- */
/* na primeira vez, ensina antes de jogar */
const depoisDeAprender = fn => (EU.viuAjuda ? fn() : ensina(fn));

const joga = () => inicia(novaGrade(telaGrande()), 'solo');

function continua() {
  const a = partidaAberta();
  if (a) inicia(a.p, a.modo, a); else voltaAoInicio();
}

function jogaDesafio() {
  const a = partidaAberta();
  if (a && a.modo === 'desafio') { continua(); return; }
  const { tema, numero } = desafio();
  inicia({ ...gerar(tema, NIVEIS[NIVEL_DO_DESAFIO], { rnd: semente(numero) }), nv: NIVEL_DO_DESAFIO }, 'desafio');
}

function voltaAoInicio() {
  fechaTudo();
  abandona();
  saiDaSala();
  tela('inicio');
}

/* sozinho não precisa confirmar: a partida fica guardada */
function pedeParaSair() {
  const G = partida();
  if (G && G.modo === 'treino') terminaTutorial();
  else if (G && !G.fim && online()) abre('dSair');
  else voltaAoInicio();
}

/* ---------- ligar tudo ---------- */
const { novaRodada, avisaAcerto } = montaOnline({ novaGrade, sair: voltaAoInicio });

ao.achou = G => {
  if (G.modo === 'online') avisaAcerto();
  if (G.modo === 'treino') mostraPasso();
};
ao.completou = G => {
  if (G.modo === 'online') terminaRodada();
  else if (G.modo === 'treino') setTimeout(() => { if (partida() === G) terminaTutorial(); }, 900);
  else completouSozinho(G);
};
ao.acabouTempo = G => (G.modo === 'online' ? terminaRodada() : acabouOTempo(G));

const redesenha = () => desenhaInicio(desafio().tema);
montaVisuais();
montaInicio(redesenha);
quandoAbrir('inicio', () => { redesenha(); mostraBlocos(); });
quandoAbrir('sala', redesenha);
quandoAbrir('amigos', () => { $('nome').value = EU.nome; ajustaTitulo(); });

$('bJogar').onclick = () => depoisDeAprender(joga);
$('bContinuar').onclick = continua;
$('bDesafio').onclick = () => depoisDeAprender(jogaDesafio);
$('bAmigos').onclick = () => tela('amigos');
$('bAjuda').onclick = () => { fecha('dConfig'); ensina(() => tela('inicio')); };
$('bDica').onclick = dica;
$('bSair').onclick = pedeParaSair;
$('bPular').onclick = pedeParaSair;
$('sairSim').onclick = voltaAoInicio;
/* nas salas não há anúncio: os amigos estão esperando */
const saiDoFim = segue => { if (online()) segue(); else entrePartidas(segue, { som: EU.som, pausa }); };
$('fimInicio').onclick = () => saiDoFim(voltaAoInicio);
$('fimDe').onclick = () => saiDoFim(online() ? novaRodada : joga);
$('fimMandar').onclick = mandaResultado;
$('links').hidden = noClaude; // lá só existe a página do jogo
todos('[data-volta]').forEach(b => { b.onclick = voltaAoInicio; });

/* link de convite: ?sala=ABCD */
const convite = chave(new URLSearchParams(location.search).get('sala') || '');
if (convite.length === 4) {
  tela('amigos');
  $('cod').value = convite;
  history.replaceState(null, '', location.pathname);
  aviso(EU.nome ? 'Toque em Entrar para jogar.' : 'Escreva seu nome e toque em Entrar.');
} else tela('inicio');

if ('serviceWorker' in navigator && !noClaude && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

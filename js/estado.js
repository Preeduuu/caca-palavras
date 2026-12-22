/* O que fica salvo no aparelho do jogador. A chave 'cps' é a mesma das versões anteriores: ninguém perde nada. */
import { TEMAS, SURPRESA } from './palavras.js';
import { NIVEIS, MONTAR, QUANTIDADES } from './gerador.js';
import { hoje, diasAtras } from './util.js';

const CHAVE = 'cps';
const PADRAO = {
  nome: '',
  tema: SURPRESA, nv: 0,             // última escolha na tela inicial
  meu: null,                         // opções de Montar partida
  visual: '', som: true, vib: true, letrao: false,
  rec: {},                           // melhor tempo por nível
  des: null, seq: 0, seqDia: '',     // desafio do dia e dias seguidos
  dias: [],                          // últimos dias com desafio feito
  vistas: {}, ultTemas: [],          // para não repetir palavras nem temas
  aberta: null,                      // partida para continuar
  viuAjuda: false,
  medalhas: [], temasFeitos: [],
  num: { partidas: 0, palavras: 0, dez: 0, maiorSeq: 0, vitorias: 0 },
};
const MEU_PADRAO = { n: 9, q: 1, min: 0, curva: true, diag: true, tras: false };

function ler(chave) {
  try { return JSON.parse(localStorage.getItem(chave)); } catch { return null; }
}

/* quem jogou o caça-palavras completo começa com o mesmo nome e a mesma sequência; aquele perfil não é alterado */
function doJogoAntigo() {
  const p = ler('cp-perfil') || {};
  return { nome: String(p.nome || '').slice(0, 14), seq: Number(p.streak) || 0, seqDia: String(p.streakDia || '') };
}

const salvo = ler(CHAVE);
export const EU = { ...structuredClone(PADRAO), ...(salvo || doJogoAntigo()) };
EU.num = { ...PADRAO.num, ...EU.num };
EU.meu = { ...MEU_PADRAO, ...EU.meu };
if (!QUANTIDADES[EU.meu.n] || ![0, 1, 2].includes(EU.meu.q)) EU.meu = { ...MEU_PADRAO };
if (EU.tema !== SURPRESA && !TEMAS[EU.tema]) EU.tema = SURPRESA;
if (!NIVEIS[EU.nv] && EU.nv !== MONTAR) EU.nv = 0;
if (!EU.visual) {
  /* aproveita a cor e o fundo escolhidos na versão anterior */
  const escuro = EU.fundo === 'dark' || (EU.fundo !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
  EU.visual = { Rosa: 'cerejeira', Lilás: 'borboletas', Verde: 'futebol' }[EU.cor] || (escuro ? 'noturno' : 'classico');
}
if (Object.keys(EU.rec).length) EU.viuAjuda = true; // já sabe jogar
delete EU.cor; delete EU.fundo; delete EU.vezes;

export function salvar(mudancas) {
  if (mudancas) Object.assign(EU, mudancas);
  try { localStorage.setItem(CHAVE, JSON.stringify(EU)); } catch { /* sem espaço ou bloqueado: segue sem salvar */ }
}

export const sequencia = () => ([hoje(), diasAtras(1)].includes(EU.seqDia) ? EU.seq : 0);
export const desafioFeito = () => !!EU.des && EU.des.data === hoje();

export function marcaDesafio(ms, tema, estrelas) {
  const primeira = !desafioFeito();
  if (primeira) EU.des = { data: hoje(), ms, tema, estrelas };
  if (EU.seqDia !== hoje()) {
    EU.seq = sequencia() + 1;
    EU.seqDia = hoje();
    EU.num.maiorSeq = Math.max(EU.num.maiorSeq, EU.seq);
  }
  EU.dias = [...new Set([...EU.dias, hoje()])].slice(-30);
  return primeira;
}

/* partida interrompida; a do desafio só vale no mesmo dia */
export function partidaAberta() {
  const a = EU.aberta;
  /* estragada ou de outra versão: descarta em vez de travar o jogo */
  const inteira = a && a.p && Array.isArray(a.p.pal) && Array.isArray(a.achou) && Array.isArray(a.p.grade) && a.p.grade.length === a.p.n
    && a.achou.every(x => Array.isArray(x.p) && a.p.pal.some(w => w.key === x.key));
  if (!inteira) return null;
  return a.modo === 'desafio' && a.data !== hoje() ? null : a;
}

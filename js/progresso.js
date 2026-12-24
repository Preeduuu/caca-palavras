/* Nota, recordes, números e carimbos. */
import { $, dataDe, hoje, tempo } from './util.js';
import { EU, salvar, sequencia } from './estado.js';
import { NIVEIS, MONTAR } from './gerador.js';

/* ---------- nota: achar tudo, sem dica e dentro do tempo. Três certos valem 10. ---------- */
const SEGUNDOS_POR_PALAVRA = [10, 12, 14, 12]; // Fácil, Médio, Difícil, Montar

export const notaDe = certos => 7 + certos;

export function criteriosDe(G) {
  const alvo = Math.ceil(G.pal.length * SEGUNDOS_POR_PALAVRA[G.nv] / 10) * 10000;
  return [
    { ok: true, texto: 'Achou tudo' },
    { ok: G.dicas === 0, texto: 'Sem dica' },
    { ok: G.ms <= alvo, texto: `Em até ${tempo(alvo)}` },
  ];
}

/* ---------- recorde de cada nível ---------- */
export function anotaRecorde(G) {
  const montada = G.nv === MONTAR, chave = montada ? 'm' + Object.values(EU.meu).join('-') : G.nv;
  const onde = montada ? 'nesta partida montada' : 'no ' + NIVEIS[G.nv].nome, antes = EU.rec[chave];
  if (antes && G.ms >= antes) return `Seu recorde ${onde}: ${tempo(antes)}.`;
  EU.rec[chave] = G.ms;
  return antes ? `Novo recorde ${onde}! Antes: ${tempo(antes)}.` : '';
}

/* ---------- carimbos (no aparelho ficam salvos como 'medalhas') ---------- */
export const carimbo = (m, tem = true) =>
  `<span class="carimbo ${tem ? 'tem' : ''}" aria-label="${tem ? 'ganhou' : 'ainda não ganhou'}">${m.texto}</span>`;

const MEDALHAS = [
  { id: 'primeira', texto: '1ª', nome: 'Primeira caçada', como: 'Termine uma partida',
    ganhou: () => EU.num.partidas >= 1 },
  { id: 'cem', texto: '100', nome: 'Come-letra', como: 'Ache 100 palavras',
    ganhou: () => EU.num.palavras >= 100 },
  { id: 'mil', texto: '1.000', nome: 'Dicionário ambulante', como: 'Ache 1.000 palavras',
    ganhou: () => EU.num.palavras >= 1000 },
  { id: 'vapt', texto: '30 s', nome: 'Vapt-vupt', como: 'Termine o Fácil em até 30 segundos',
    ganhou: G => G && G.nv === 0 && G.ms <= 30000 },
  { id: 'aguia', texto: 'sem dica', nome: 'Olho de águia', como: 'Termine o Difícil sem dica',
    ganhou: G => G && G.nv === 2 && !G.dicas },
  { id: 'combo', texto: '5 em série', nome: 'Ninguém segura', como: 'Ache 5 palavras seguidas, com até 8 segundos entre elas',
    ganhou: G => G && G.maiorCombo >= 5 },
  { id: 'temas', texto: '10 temas', nome: 'Sabe de tudo', como: 'Termine 10 temas diferentes',
    ganhou: () => EU.temasFeitos.length >= 10 },
  { id: 'semana', texto: '7 dias', nome: 'Semana cheia', como: 'Faça o desafio 7 dias seguidos',
    ganhou: () => EU.num.maiorSeq >= 7 },
  { id: 'mes', texto: '30 dias', nome: 'Já é da casa', como: 'Faça o desafio 30 dias seguidos',
    ganhou: () => EU.num.maiorSeq >= 30 },
  { id: 'amigos', texto: 'venceu', nome: 'Desculpa, amigos', como: 'Ganhe uma partida online',
    ganhou: () => EU.num.vitorias >= 1 },
];

/* soma a partida nos números e devolve os carimbos ganhos agora */
export function anotaPartida(G, { nota = 0, venceu = false } = {}) {
  const { num } = EU;
  num.palavras += G.achou.length;
  if (G.achou.length === G.pal.length) {
    num.partidas++;
    EU.temasFeitos = [...new Set([...EU.temasFeitos, G.tema])];
  }
  if (nota === 10) num.dez++;
  if (venceu) num.vitorias++;
  const sozinho = G.modo === 'online' ? null : G;
  const novas = MEDALHAS.filter(m => !EU.medalhas.includes(m.id) && m.ganhou(sozinho));
  EU.medalhas.push(...novas.map(m => m.id));
  salvar();
  return novas;
}

/* ---------- janela Progresso ---------- */
export function desenhaProgresso() {
  const { num } = EU;
  const numeros = [
    [num.partidas, 'partidas'], [num.palavras, 'palavras'],
    [num.dez, 'notas 10'], [num.maiorSeq, 'maior sequência de dias'],
  ];
  $('numeros').innerHTML = numeros.map(([n, t]) => `<div><span>${t}</span><b>${n.toLocaleString('pt-BR')}</b></div>`).join('');
  $('medalhas').innerHTML = MEDALHAS.map(m => {
    const tem = EU.medalhas.includes(m.id);
    return `<li>${carimbo(m, tem)}<div><b>${m.nome}</b><small>${m.como}</small></div></li>`;
  }).join('');
  $('medalhasT').textContent = `Carimbos (${EU.medalhas.length} de ${MEDALHAS.length})`;
  const dias = semana().map(x =>
    `<i class="${x.feito ? 'feito' : ''} ${x.hoje ? 'hoje' : ''}">${x.letra}${x.feito ? '<span class="so-leitor"> feito</span>' : ''}</i>`);
  const legenda = sequencia() > 1 ? `${sequencia()} dias seguidos` : 'desafio do dia';
  $('semana').innerHTML = `${dias.join('')}<small>${legenda}</small>`;
}

/* os 7 dias desta semana, de domingo a sábado, com os desafios feitos */
export function semana() {
  const d = new Date(), feitos = new Set(EU.dias);
  /* quem já tinha uma sequência antes desta versão não tem a lista de dias: reconstrói pela contagem */
  if (sequencia()) for (let i = 0; i < sequencia(); i++) {
    const [a, m, dia] = EU.seqDia.split('-').map(Number);
    feitos.add(dataDe(new Date(a, m - 1, dia - i)));
  }
  d.setDate(d.getDate() - d.getDay());
  return [...'DSTQQSS'].map((letra, i) => {
    const data = dataDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i));
    return { letra, feito: feitos.has(data), hoje: data === hoje() };
  });
}

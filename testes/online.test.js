import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVEIS, TEMPO_ONLINE, gerar } from '../js/gerador.js';
import { abreGrade, compacta, nomeDe } from '../js/mensagens.js';
import { classificacao, empatou } from '../js/placar.js';
import { semente } from '../js/util.js';

const grade = () => ({ ...gerar('Animais', NIVEIS[2], { rnd: semente(5) }), nv: 2 });
const mensagem = mudancas => ({ ...JSON.parse(JSON.stringify(compacta(grade(), 'jogando', 1))), ...mudancas });

test('a grade chega igual do outro lado', () => {
  const p = grade(), veio = abreGrade(mensagem());
  assert.deepEqual(veio.grade, p.grade);
  assert.deepEqual(veio.pal.map(w => w.key), p.pal.map(w => w.key));
  assert.equal(veio.dur, TEMPO_ONLINE);
});

test('grade estragada ou falsa é recusada', () => {
  const ruins = [
    { n: 99 }, { n: 'x' }, { g: '' }, { g: 'a'.repeat(100) },
    { pal: null }, { pal: [] }, { pal: [['Mentira', 0, 0, 0, 6]] },
  ];
  for (const ruim of ruins) assert.equal(abreGrade(mensagem(ruim)), null, JSON.stringify(ruim));
});

test('duração e nível absurdos viram valores aceitáveis', () => {
  const p = abreGrade(mensagem({ dur: 9e12, nv: 50 }));
  assert.equal(p.dur, 600000);
  assert.equal(p.nv, 1);
});

test('nome é cortado e perde caracteres invisíveis', () => {
  const invisivel = String.fromCharCode(0x202e);
  assert.equal(nomeDe({ presence: { nome: `Be${invisivel}to` } }), 'Beto');
  assert.equal(nomeDe({ presence: { nome: 'x'.repeat(50) } }).length, 14);
  assert.equal(nomeDe({}), 'Sem nome');
});

const pessoa = (peer, presence) => ({ peer, isMe: false, presence });
const sala = (pessoas, fim = 0) => ({ rodada: 1, fim, pessoas, placar: {} });
const jogo = achou => ({ pal: Array(10).fill(0), achou: Array(achou).fill(0) });

test('ganha quem achou mais e, no empate, quem terminou antes', () => {
  const nomes = ana => classificacao(sala([pessoa('a', { nome: 'Ana', rodada: 1, ...ana })], 500), jogo(10)).map(j => j.nome);
  assert.deepEqual(nomes({ achou: 7 }), ['Você', 'Ana']);
  assert.deepEqual(nomes({ achou: 10, fim: 400 }), ['Ana', 'Você']);
});

test('placar ignora rodada velha, limita número impossível e guarda quem saiu', () => {
  const s = sala([
    pessoa('a', { nome: 'Ana', achou: 999, rodada: 1 }),
    pessoa('b', { nome: 'Velho', achou: 5, rodada: 0 }),
  ]);
  assert.deepEqual(classificacao(s, jogo(3)).map(j => [j.nome, j.achou]), [['Ana', 10], ['Você', 3]]);
  s.pessoas = [];
  assert.equal(classificacao(s, jogo(3)).length, 2);
});

test('empate só quando ninguém terminou', () => {
  assert.equal(empatou([{ achou: 4 }, { achou: 4 }]), true);
  assert.equal(empatou([{ achou: 4, fim: 1 }, { achou: 4 }]), false);
  assert.equal(empatou([{ achou: 4 }]), false);
});

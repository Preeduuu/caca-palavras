import './navegador.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { diasAtras, hoje } from '../js/util.js';

/* o que já estava salvo quando o jogo abriu, com um tema que não existe mais */
localStorage.setItem('cps', JSON.stringify({
  nome: 'Bia', tema: 'Tema antigo', nv: 77, visual: 'lacos', seq: 3, seqDia: diasAtras(1),
}));
const { EU, desafioFeito, marcaDesafio, partidaAberta, sequencia } = await import('../js/estado.js');
const { anotaPartida, anotaRecorde, criteriosDe, notaDe, semana } = await import('../js/progresso.js');

const partida = mudancas => ({
  nv: 0, tema: 'Animais', modo: 'solo', pal: Array(6).fill(0), achou: Array(6).fill(0),
  ms: 20000, dicas: 0, maiorCombo: 1, ...mudancas,
});

test('conserta o que foi salvo por versões antigas sem perder o resto', () => {
  assert.equal(EU.nome, 'Bia');
  assert.equal(EU.visual, 'lacos');
  assert.equal(EU.tema, 'Surpresa');
  assert.equal(EU.nv, 0);
});

test('desafio aumenta a sequência uma vez por dia', () => {
  assert.equal(sequencia(), 3);
  assert.equal(marcaDesafio(60000, 'Animais', 3), true);
  assert.equal(sequencia(), 4);
  assert.equal(marcaDesafio(1000, 'Animais', 3), false);
  assert.equal(sequencia(), 4);
  assert.equal(EU.des.ms, 60000, 'vale o primeiro tempo');
  assert.ok(desafioFeito());
  assert.equal(semana().filter(d => d.hoje && d.feito).length, 1);
});

test('nota: três certos valem 10; dica e demora tiram um ponto cada', () => {
  const nota = G => notaDe(criteriosDe(G).filter(c => c.ok).length);
  assert.equal(nota(partida()), 10);
  assert.equal(nota(partida({ dicas: 1 })), 9);
  assert.equal(nota(partida({ dicas: 1, ms: 9e6 })), 8);
});

test('recorde só melhora', () => {
  assert.equal(anotaRecorde(partida({ ms: 40000 })), '');
  assert.match(anotaRecorde(partida({ ms: 30000 })), /^Novo recorde/);
  assert.match(anotaRecorde(partida({ ms: 50000 })), /^Seu recorde no Fácil: 0:30/);
  assert.equal(EU.rec[0], 30000);
});

test('carimbo é dado uma vez só', () => {
  assert.ok(anotaPartida(partida()).some(m => m.id === 'primeira'));
  assert.deepEqual(anotaPartida(partida()), []);
});

test('partida guardada: estragada ou de desafio velho é descartada', () => {
  const p = { n: 2, grade: ['AB', 'CD'], pal: [{ key: 'AB' }] };
  EU.aberta = { p, modo: 'solo', achou: [], data: hoje() };
  assert.ok(partidaAberta());
  EU.aberta = { p, modo: 'desafio', achou: [], data: diasAtras(1) };
  assert.equal(partidaAberta(), null);
  EU.aberta = { p: { ...p, grade: ['AB'] }, modo: 'solo', achou: [] };
  assert.equal(partidaAberta(), null);
});

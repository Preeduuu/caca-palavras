import test from 'node:test';
import assert from 'node:assert/strict';
import { MONTAR, NIVEIS, QUANTIDADES, gerar, nivelMontado } from '../js/gerador.js';
import { NOMES_DOS_TEMAS, chave, palavrasDoTema } from '../js/palavras.js';
import { linha, semente } from '../js/util.js';

const casasDe = w => w.p || linha([w.r, w.c], [w.er, w.ec]);
const vizinhas = ([r, c], [r2, c2]) => Math.abs(r - r2) + Math.abs(c - c2) === 1;

function confere(p, onde) {
  assert.equal(p.grade.length, p.n, onde);
  assert.ok(p.grade.every(l => l.length === p.n && /^[A-Z]+$/.test(l)), `${onde}: só letras`);
  const chaves = p.pal.map(w => w.key);
  assert.equal(new Set(chaves).size, chaves.length, `${onde}: palavra repetida`);
  for (const w of p.pal) {
    assert.equal(casasDe(w).map(([r, c]) => p.grade[r][c]).join(''), w.key, `${onde}: ${w.key} está na grade`);
    if (w.p) assert.ok(w.p.every((casa, i) => !i || vizinhas(w.p[i - 1], casa)), `${onde}: ${w.key} anda de casa em casa`);
    assert.ok(!chaves.some(k => k !== w.key && k.includes(w.key)), `${onde}: ${w.key} dentro de outra`);
  }
}

for (const [nv, nivel] of NIVEIS.entries()) {
  test(`nível ${nivel.nome}: todos os temas, no celular e no computador`, () => {
    for (const tema of NOMES_DOS_TEMAS) for (const grande of [false, true]) {
      const p = gerar(tema, nivel, { rnd: semente(nv * 100 + 7), grande });
      const onde = `${tema}, ${grande ? 'computador' : 'celular'}`;
      confere(p, onde);
      assert.equal(p.n, grande ? nivel.nGrande : nivel.n);
      assert.ok(p.pal.length >= (grande ? nivel.qtdGrande : nivel.qtd) - 1, `${onde}: ${p.pal.length} palavras`);
      assert.ok(p.pal.some(w => w.p), `${onde}: tem palavra com curva`);
      const casas = p.pal.flatMap(w => casasDe(w).map(String));
      assert.ok(new Set(casas).size < casas.length, `${onde}: tem palavras cruzadas`);
    }
  });
}

test('a mesma semente dá a mesma grade (desafio do dia)', () => {
  const faz = () => gerar('Frutas', NIVEIS[1], { rnd: semente(2026) });
  assert.deepEqual(faz(), faz());
});

test('partida montada respeita as escolhas', () => {
  assert.equal(MONTAR, NIVEIS.length);
  for (const n of Object.keys(QUANTIDADES).map(Number)) {
    const nivel = nivelMontado({ n, q: 0, min: 2, curva: false, diag: false, tras: false });
    const p = gerar('Animais', nivel, { rnd: semente(n), grande: true });
    confere(p, `montada ${n}`);
    assert.equal(p.n, n);
    assert.equal(p.dur, 120000);
    assert.ok(p.pal.every(w => !w.p && (w.r === w.er || w.c === w.ec)), 'só palavras retas');
  }
});

test('todo tema tem palavras suficientes e sem repetição', () => {
  for (const tema of NOMES_DOS_TEMAS) {
    const chaves = palavrasDoTema(tema).map(p => p.key);
    assert.ok(chaves.length >= 40, `${tema}: ${chaves.length} palavras`);
    assert.deepEqual(chaves.filter((k, i) => chaves.indexOf(k) !== i), [], `${tema}: repetidas`);
  }
});

test('chave tira acento, espaço e hífen', () => {
  assert.equal(chave('Pão de açúcar'), 'PAODEACUCAR');
  assert.equal(chave('guarda-chuva'), 'GUARDACHUVA');
});

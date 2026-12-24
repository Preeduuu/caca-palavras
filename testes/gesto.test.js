import test from 'node:test';
import assert from 'node:assert/strict';
import { criaGesto } from '../js/gesto.js';

/* quadro de mentira, 8×8 com 10 px por casa; `certa` é o caminho que vale palavra */
function monta(certa) {
  const ouvintes = {}, igual = casas => JSON.stringify(casas) === JSON.stringify(certa);
  const quadro = {
    addEventListener: (tipo, fn) => { ouvintes[tipo] = fn; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 80, height: 80 }),
    setPointerCapture() {},
  };
  const jogo = { achou: 0, erros: 0 };
  criaGesto(quadro, {
    tamanho: () => 8,
    ativo: () => true,
    mudou() {},
    errou() { jogo.erros++; },
    tenta(casas) { if (igual(casas)) jogo.achou++; return igual(casas); },
  });
  const dedo = (tipo, [r, c]) =>
    ouvintes[tipo]({ clientX: c * 10 + 5, clientY: r * 10 + 5, pointerId: 1, preventDefault() {} });
  jogo.arrasta = casas => {
    dedo('pointerdown', casas[0]);
    casas.slice(1).forEach(c => dedo('pointermove', c));
    dedo('pointerup', casas.at(-1));
  };
  return jogo;
}

test('arrastar em linha reta na diagonal', () => {
  const jogo = monta([[1, 1], [2, 2], [3, 3]]);
  jogo.arrasta([[1, 1], [3, 3]]);
  assert.deepEqual([jogo.achou, jogo.erros], [1, 0]);
});

test('arrastar fazendo curva', () => {
  const curva = [[0, 0], [0, 1], [1, 1], [2, 1]], jogo = monta(curva);
  jogo.arrasta(curva);
  assert.deepEqual([jogo.achou, jogo.erros], [1, 0]);
});

test('tocar na primeira e na última letra', () => {
  const jogo = monta([[4, 1], [4, 2], [4, 3]]);
  jogo.arrasta([[4, 1]]);
  jogo.arrasta([[4, 3]]);
  assert.equal(jogo.achou, 1);
});

test('traço errado avisa uma vez', () => {
  const jogo = monta([]);
  jogo.arrasta([[0, 0], [0, 4]]);
  assert.deepEqual([jogo.achou, jogo.erros], [0, 1]);
});

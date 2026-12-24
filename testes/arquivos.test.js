/* Pega os esquecimentos mais comuns: arquivo fora da lista do sw.js, id que não existe, import errado. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { CENAS } from '../js/cenas.js';

const raiz = new URL('../', import.meta.url);
const le = nome => readFileSync(new URL(nome, raiz), 'utf8');
const modulos = readdirSync(new URL('js/', raiz)).filter(n => n.endsWith('.js'));

test('todo módulo está na lista do sw.js, para abrir sem internet', () => {
  const lista = /const MODULOS = \[([^\]]*)\]/.exec(le('sw.js'))[1].match(/[\w-]+/g).map(n => n + '.js');
  assert.deepEqual(lista.sort(), modulos.sort());
});

test('todo import aponta para algo que existe', () => {
  for (const nome of modulos) {
    for (const [, nomes, alvo] of le('js/' + nome).matchAll(/^import \{([^}]+)\} from '\.\/([^']+)'/gm)) {
      assert.ok(modulos.includes(alvo), `${nome}: ${alvo} não existe`);
      const codigo = le('js/' + alvo);
      for (const n of nomes.split(',').map(x => x.trim()).filter(Boolean)) {
        const sai = ['const', 'let', 'function', 'async function'].some(tipo => codigo.includes(`export ${tipo} ${n}`));
        assert.ok(sai, `${nome}: ${n} não sai de ${alvo}`);
      }
    }
  }
});

test("todo $('id') usado no código existe no index.html", () => {
  const pagina = le('index.html');
  for (const nome of modulos) {
    for (const [, id] of le('js/' + nome).matchAll(/\$\('([\w-]+)'\)/g)) {
      assert.ok(pagina.includes(`id="${id}"`), `${nome}: #${id}`);
    }
  }
});

test('arquivos citados nas páginas existem', () => {
  for (const pagina of ['index.html', 'como-jogar.html', 'privacidade.html', 'contato.html']) {
    for (const [, alvo] of le(pagina).matchAll(/(?:src|href)="(?!https?:|mailto:|data:|#|\.\/")([^"?#]+)"/g)) {
      assert.ok(existsSync(new URL(alvo, raiz)), `${pagina}: ${alvo}`);
    }
  }
});

test('toda capa tem desenho', () => {
  const capas = [...le('js/visuais.js').matchAll(/^ {2}(\w+): \{$/gm)].map(m => m[1]);
  assert.ok(capas.length >= 10);
  for (const capa of capas) assert.equal(typeof CENAS[capa], 'function', capa);
});

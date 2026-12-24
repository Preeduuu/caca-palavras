/* Monta a grade: escolhe as palavras e encaixa cada uma. Não mexe na tela.
   Toda grade dos níveis prontos tem palavras que se cruzam, na diagonal e quebradas (com curva). */
import { palavrasDoTema } from './palavras.js';
import { linha } from './util.js';

const RETAS = [[0, 1], [1, 0]];
const DIAGONAIS = [[1, 1], [-1, 1]];
const LADOS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const comVolta = dirs => [...dirs, ...dirs.map(([r, c]) => [-r, -c])];

/* n/qtd: celular e online (letras grandes, no máximo 10×10); nGrande/qtdGrande: tablet e computador */
export const NIVEIS = [
  { nome: 'Fácil', n: 7, qtd: 6, nGrande: 8, qtdGrande: 8, curvas: 2, dirs: [...RETAS, [1, 1]] },
  { nome: 'Médio', n: 9, qtd: 9, nGrande: 10, qtdGrande: 12, curvas: 3, dirs: [...RETAS, ...DIAGONAIS] },
  { nome: 'Difícil', n: 10, qtd: 12, nGrande: 12, qtdGrande: 16, curvas: 5, dirs: comVolta([...RETAS, ...DIAGONAIS]) },
];
export const MONTAR = 3;
export const TEMPO_ONLINE = 180000; // duração de uma rodada com amigos, em ms

/* opções de quantidade de palavras para cada tamanho, na tela Montar partida */
export const QUANTIDADES = { 7: [4, 6, 8], 8: [5, 8, 10], 9: [6, 9, 12], 10: [8, 12, 15], 12: [10, 16, 20] };

export function nivelMontado(meu) {
  const n = Math.min(meu.n, 10), qtd = QUANTIDADES[n][meu.q];
  const dirs = meu.diag ? [...RETAS, ...DIAGONAIS] : RETAS;
  return {
    n, qtd, nGrande: meu.n, qtdGrande: QUANTIDADES[meu.n][meu.q],
    curvas: meu.curva ? Math.max(2, Math.round(qtd * 0.35)) : 0,
    dirs: meu.tras ? comVolta(dirs) : dirs,
    dur: meu.min * 60000, tentativas: 40,
  };
}

const LETRAS_SOLTAS = 'AAAAAAEEEEEOOOOOSSSSRRRRIIIINNNDDDMMMUUUTTTCCCLLLPPVVGGHQBFZJX';
const EIXO_CURVA = 4;
const eixoDe = (dr, dc) => (dr && dc ? (dr === dc ? 3 : 1) : dr ? 0 : 2);

/* tabuleiro em montagem: as letras e quem já usa cada casa */
class Tabuleiro {
  constructor(n) {
    this.n = n;
    this.letras = Array.from({ length: n }, () => Array(n).fill(''));
    this.usos = new Map();
    this.palavras = [];
    this.cruzadas = new Set();
    this.diagonais = 0;
    this.curvas = 0;
  }
  dentro(r, c) { return r >= 0 && c >= 0 && r < this.n && c < this.n; }
  usoDe(r, c) { return this.usos.get(r * this.n + c) || []; }

  /* 'livre', 'cruza' ou null (não cabe). Só cruza com palavra de outra direção, senão elas ficariam emendadas. */
  encaixe(r, c, letra, eixo) {
    const atual = this.letras[r][c];
    if (!atual) return 'livre';
    return atual === letra && !this.usoDe(r, c).some(u => u.eixo === eixo) ? 'cruza' : null;
  }

  poe(palavra, caminho, eixo) {
    caminho.forEach(([r, c], i) => {
      const uso = this.usoDe(r, c);
      if (uso.length) [palavra.key, ...uso.map(u => u.key)].forEach(k => this.cruzadas.add(k));
      this.usos.set(r * this.n + c, [...uso, { eixo, key: palavra.key }]);
      this.letras[r][c] = palavra.key[i];
    });
    if (eixo === EIXO_CURVA) this.curvas++;
    if (eixo === 1 || eixo === 3) this.diagonais++;
    const [r, c] = caminho[0], [er, ec] = caminho[caminho.length - 1];
    this.palavras.push({ ...palavra, r, c, er, ec, ...(eixo === EIXO_CURVA && { p: caminho }) });
  }

  /* primeiro ter diagonais e curvas, depois caber tudo, depois cruzar bastante */
  nota(querDiagonais) {
    return this.palavras.length * 100 + this.cruzadas.size + (Math.min(this.diagonais, querDiagonais) + this.curvas) * 150;
  }
}

/* melhor lugar reto para a palavra: olha todas as posições e fica com a que cruza mais */
function lugarReto(tab, key, dirs, rnd) {
  let bons = [], melhor = -1;
  for (const [dr, dc] of dirs) {
    const eixo = eixoDe(dr, dc);
    for (let r = 0; r < tab.n; r++) for (let c = 0; c < tab.n; c++) {
      if (!tab.dentro(r + dr * (key.length - 1), c + dc * (key.length - 1))) continue;
      let cruza = 0, anterior = '', cabe = true;
      for (let i = 0; i < key.length && cabe; i++) {
        const e = tab.encaixe(r + dr * i, c + dc * i, key[i], eixo);
        if (!e || (e === 'cruza' && anterior === 'cruza')) cabe = false;
        if (e === 'cruza') cruza++;
        anterior = e;
      }
      if (!cabe || cruza < melhor) continue;
      if (cruza > melhor) { melhor = cruza; bons = []; }
      bons.push([r, c, dr, dc]);
    }
  }
  if (!bons.length) return null;
  const [r, c, dr, dc] = bons[Math.floor(rnd() * bons.length)];
  return { eixo: eixoDe(dr, dc), caminho: linha([r, c], [r + dr * (key.length - 1), c + dc * (key.length - 1)]) };
}

/* palavra quebrada: anda de letra em letra (lado, cima, baixo) e vira pelo menos uma vez */
function lugarCurvo(tab, key, rnd) {
  let bom = null, melhor = -1;
  for (let t = 0; t < 300; t++) {
    let dir = LADOS[Math.floor(rnd() * 4)], viradas = 0, cruza = 0, anterior = '';
    let r = Math.floor(rnd() * tab.n), c = Math.floor(rnd() * tab.n);
    const caminho = [], usadas = new Set();
    const serve = (y, x, i) => {
      if (!tab.dentro(y, x) || usadas.has(y * tab.n + x)) return false;
      const e = tab.encaixe(y, x, key[i], EIXO_CURVA);
      return e === 'livre' || (e === 'cruza' && anterior !== 'cruza');
    };
    for (let i = 0; i < key.length; i++) {
      if (i) {
        const viradasPossiveis = [[dir[1], dir[0]], [-dir[1], -dir[0]]];
        if (rnd() < 0.5) viradasPossiveis.reverse();
        const opcoes = rnd() < 0.6 ? [dir, ...viradasPossiveis] : [...viradasPossiveis, dir];
        const d = opcoes.find(([dr, dc]) => serve(r + dr, c + dc, i));
        if (!d) break;
        if (d !== dir && i > 1) viradas++;
        dir = d; r += d[0]; c += d[1];
      } else if (!serve(r, c, 0)) break;
      anterior = tab.letras[r][c] ? 'cruza' : 'livre';
      if (anterior === 'cruza') cruza++;
      caminho.push([r, c]);
      usadas.add(r * tab.n + c);
    }
    if (caminho.length < key.length || !viradas) continue;
    const nota = cruza * 2 + Math.min(viradas, 2);
    if (nota > melhor) { melhor = nota; bom = caminho; }
  }
  return bom;
}

const embaralha = (lista, rnd) => {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
};

/* uma palavra nunca fica dentro de outra (ex.: SOL em GIRASSOL), nem de trás para frente */
const contem = (a, b) => {
  const inv = [...b].reverse().join('');
  return a.includes(b) || a.includes(inv) || b.includes(a) || inv.includes(a);
};

function escolhe(todas, qtd, recentes, rnd) {
  /* as vistas há pouco vão para o fim da fila, as mais antigas primeiro */
  const fila = embaralha([...todas], rnd).sort((a, b) => recentes.indexOf(a.key) - recentes.indexOf(b.key));
  const escolhidas = [];
  for (const p of fila) {
    if (escolhidas.length >= qtd) break;
    if (!escolhidas.some(x => contem(x.key, p.key))) escolhidas.push(p);
  }
  return escolhidas.sort((a, b) => b.key.length - a.key.length);
}

/**
 * @param {string} tema nome em palavras.js
 * @param {object} nivel item de NIVEIS ou nivelMontado()
 * @param {{rnd?:Function, grande?:boolean, recentes?:string[]}} opcoes
 */
export function gerar(tema, nivel, { rnd = Math.random, grande = false, recentes = [] } = {}) {
  const n = grande ? nivel.nGrande : nivel.n, qtd = grande ? nivel.qtdGrande : nivel.qtd;
  const diagonais = nivel.dirs.filter(([r, c]) => r && c), querDiagonais = diagonais.length ? 2 : 0;
  const todas = palavrasDoTema(tema).filter(p => p.key.length >= 3 && p.key.length <= n);
  /* evita no máximo metade do tema: a outra metade precisa sobrar para dar sorteio */
  const evitar = recentes.filter(k => todas.some(p => p.key === k)).slice(-(todas.length >> 1));

  let melhor = null;
  for (let t = 0; t < (nivel.tentativas || 150); t++) {
    const tab = new Tabuleiro(n), escolhidas = escolhe(todas, qtd, evitar, rnd);
    for (const palavra of escolhidas) {
      const faltaDiagonal = tab.diagonais < querDiagonais;
      if (!faltaDiagonal && tab.curvas < nivel.curvas && palavra.key.length >= 4) {
        const caminho = lugarCurvo(tab, palavra.key, rnd);
        if (caminho) { tab.poe(palavra, caminho, EIXO_CURVA); continue; }
      }
      const lugar = (faltaDiagonal && lugarReto(tab, palavra.key, diagonais, rnd)) || lugarReto(tab, palavra.key, nivel.dirs, rnd);
      if (lugar) tab.poe(palavra, lugar.caminho, lugar.eixo);
    }
    if (!melhor || tab.nota(querDiagonais) > melhor.nota(querDiagonais)) melhor = tab;
    const completa = tab.palavras.length === escolhidas.length && tab.diagonais >= querDiagonais
      && tab.curvas >= nivel.curvas && tab.cruzadas.size >= tab.palavras.length * 0.8;
    if (completa) break;
  }

  const solta = () => LETRAS_SOLTAS[Math.floor(rnd() * LETRAS_SOLTAS.length)];
  return {
    n, tema, dur: nivel.dur || 0,
    grade: melhor.letras.map(l => l.map(x => x || solta()).join('')),
    pal: melhor.palavras.sort((a, b) => a.label.localeCompare(b.label, 'pt')),
  };
}

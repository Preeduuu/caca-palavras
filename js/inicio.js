/* Tela inicial e as janelas de escolha: tema, montar partida e configurações. */
import { $, todos } from './util.js';
import { NOMES_DOS_TEMAS, SURPRESA } from './palavras.js';
import { MONTAR, NIVEIS, QUANTIDADES } from './gerador.js';
import { EU, desafioFeito, partidaAberta, salvar } from './estado.js';
import { desenhaProgresso, notaDe } from './progresso.js';
import { ajustaTitulo, estouro } from './titulo.js';
import { som, temVibracao, vibra } from './som.js';
import { abre, fecha } from './ui.js';

export const telaGrande = () => Math.min(innerWidth, innerHeight) >= 600;
const marca = (botoes, atual) => botoes.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(atual)));
const botao = (v, texto, atual) => `<button data-v="${v}" aria-pressed="${v === atual}">${texto}</button>`;

function desenhaMontar() {
  const m = EU.meu, tamanhos = [7, 8, 9, 10, ...(telaGrande() ? [12] : [])];
  if (!tamanhos.includes(m.n)) m.n = 10;
  const opcoes = {
    n: tamanhos.map(v => [v, `${v}×${v}`]),
    q: QUANTIDADES[m.n].map((v, i) => [i, v]),
    min: [[0, 'Livre'], [1, '1 min'], [3, '3 min'], [5, '5 min']],
  };
  todos('[data-op]').forEach(e => { const k = e.dataset.op; e.innerHTML = opcoes[k].map(([v, t]) => botao(v, t, m[k])).join(''); });
  todos('[data-ch]').forEach(b => b.setAttribute('aria-checked', !!m[b.dataset.ch]));
  todos('[data-montar]').forEach(b => {
    b.hidden = EU.nv !== MONTAR;
    b.textContent = `${m.n}×${m.n}, ${QUANTIDADES[m.n][m.q]} palavras, ${m.min ? m.min + ' min' : 'sem tempo'}. Mudar`;
  });
}

export function desenhaInicio(temaDoDia) {
  ajustaTitulo();
  todos('.temaNome').forEach(e => { e.textContent = EU.tema; });
  todos('.nivel').forEach(e => marca(todos('button', e), EU.nv));
  marca(todos('#temas button'), EU.tema);
  desenhaMontar();
  $('desafioTxt').textContent = desafioFeito() ? `Nota ${notaDe(EU.des.estrelas || 1)}` : temaDoDia;
  const a = partidaAberta();
  $('bContinuar').hidden = !a;
  if (a) $('continuarTxt').textContent = `${a.p.tema}, ${a.achou.length} de ${a.p.pal.length}`;
}

function desenhaAjustes() {
  for (const k of ['som', 'vib', 'letrao']) $('c-' + k).setAttribute('aria-checked', !!EU[k]);
  document.body.classList.toggle('letrao', EU.letrao);
}

export function montaInicio(redesenha) {
  todos('[data-estouro]').forEach(p => p.setAttribute('d', estouro()));
  todos('.nivel').forEach(e => {
    e.innerHTML = [...NIVEIS.map(n => n.nome), 'Montar'].map((nome, i) => botao(i, nome, EU.nv)).join('');
    e.onclick = ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      salvar({ nv: +b.dataset.v });
      som.toque();
      redesenha();
      if (EU.nv === MONTAR) abre('dMontar');
    };
  });

  $('temas').innerHTML = [SURPRESA, ...NOMES_DOS_TEMAS].map(t => botao(t, t, EU.tema)).join('');
  $('temas').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    salvar({ tema: b.dataset.v });
    redesenha();
    fecha('dTema');
  };
  todos('[data-tema]').forEach(b => { b.onclick = () => abre('dTema'); });

  todos('[data-montar]').forEach(b => { b.onclick = () => abre('dMontar'); });
  $('dMontar').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { op } = b.parentElement.dataset, { ch } = b.dataset;
    if (op) EU.meu[op] = +b.dataset.v;
    else if (ch) EU.meu[ch] = !EU.meu[ch];
    else return;
    salvar();
    redesenha();
  });

  const ajuste = (k, depois) => { $('c-' + k).onclick = () => { salvar({ [k]: !EU[k] }); desenhaAjustes(); if (depois) depois(); }; };
  ajuste('som', som.toque);
  ajuste('vib', () => vibra(30));
  ajuste('letrao');
  $('c-vib').hidden = !temVibracao;
  $('c-nome').oninput = () => salvar({ nome: $('c-nome').value.trim() });
  $('bConfig').onclick = () => { $('c-nome').value = EU.nome; abre('dConfig'); };
  $('bVisual').onclick = () => abre('dVisual');
  $('bProgresso').onclick = () => { desenhaProgresso(); abre('dProgresso'); };
  desenhaAjustes();
}

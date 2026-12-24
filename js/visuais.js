/* Os visuais do jogo: cores, letra dos títulos, confete e cenário (o desenho fica em cenas.js).
   ceu/chao = fundo da tela; papel/tinta = cartões e texto; botao = ação principal; marca = destaque e traço do dedo. */
import { EU, salvar } from './estado.js';
import { cena } from './cenas.js';
import { ajustaTitulo } from './titulo.js';
import { $, todos } from './util.js';

const CLARO = { papel: '#ffffff', escuro: false };
const FRANKLIN = { fonte: 'Libre Franklin', peso: 900, maiuscula: true };

export const VISUAIS = {
  classico: {
    nome: 'Clássico', ...CLARO, ...FRANKLIN,
    ceu: '#ffd23f', chao: '#3d7bd9', tinta: '#121212', suave: '#5f5f5f', linha: '#e2dfd5', ficha: '#f0eee7',
    botao: '#cf2a27', noBotao: '#ffffff', marca: '#ff9a62',
    confete: 'papel', cores: ['#ffc93c', '#3d7bd9', '#ff8f8f', '#7cc46b'],
  },
  noturno: {
    nome: 'Noturno', escuro: true, ...FRANKLIN,
    ceu: '#15161d', chao: '#262936', papel: '#20222d', tinta: '#f4f2ea', suave: '#adb0c0', linha: '#3b3f50', ficha: '#2d3040',
    botao: '#ffd45e', noBotao: '#15161d', marca: '#ffd45e',
    confete: 'estrela', cores: ['#ffd45e', '#ffe9a8', '#8fa0ff'],
  },
  cerejeira: {
    nome: 'Cerejeira', ...CLARO, fonte: 'Zen Maru Gothic', peso: 900,
    ceu: '#ffe3ea', chao: '#f7a3bd', tinta: '#4a1f33', suave: '#855a6b', linha: '#f6d3de', ficha: '#ffeef3',
    botao: '#c42b55', noBotao: '#ffffff', marca: '#ff9dba',
    confete: 'petala', cores: ['#ffb7cd', '#f58fb0', '#ffffff'],
  },
  lacos: {
    nome: 'Laços', ...CLARO, fonte: 'Berkshire Swash', peso: 400,
    papel: '#fffafa', ceu: '#fde8e6', chao: '#b3223f', tinta: '#5a1024', suave: '#8c5560', linha: '#f5cfd2', ficha: '#fdebec',
    botao: '#b3223f', noBotao: '#ffffff', marca: '#f59aad',
    confete: 'coracao', cores: ['#d92b4f', '#f28da0', '#ffffff'],
  },
  confeitaria: {
    nome: 'Confeitaria', ...CLARO, fonte: 'Baloo 2', peso: 800,
    ceu: '#c9f2e6', chao: '#ff8fab', tinta: '#4b2330', suave: '#7d5964', linha: '#f7d5de', ficha: '#fff0f3',
    botao: '#d93a6e', noBotao: '#ffffff', marca: '#ffa7c4',
    confete: 'papel', cores: ['#ff6f9c', '#ffd84d', '#6fd3e8', '#a77bea'],
  },
  borboletas: {
    nome: 'Borboletas', ...CLARO, fonte: 'Chicle', peso: 400,
    ceu: '#e9e0ff', chao: '#7d62cc', tinta: '#33215a', suave: '#6b5c8c', linha: '#ddd1f7', ficha: '#f3eeff',
    botao: '#5f3fb8', noBotao: '#ffffff', marca: '#c9b0ff',
    confete: 'petala', cores: ['#ff8a5c', '#ff7fb0', '#4fb7e8', '#ffb84d'],
  },
  futebol: {
    nome: 'Futebol', ...CLARO, fonte: 'Barlow Condensed', peso: 800, maiuscula: true,
    ceu: '#bfe6ff', chao: '#2f9e4f', tinta: '#10264d', suave: '#52658a', linha: '#d3e0ee', ficha: '#eaf2f9',
    botao: '#1f3f7c', noBotao: '#ffffff', marca: '#ffd84d',
    confete: 'papel', cores: ['#ffd84d', '#2f9e4f', '#1f3f7c', '#ffffff'],
  },
  corrida: {
    nome: 'Corrida', ...CLARO, fonte: 'Racing Sans One', peso: 400, maiuscula: true,
    papel: '#fffaf2', ceu: '#ffd08a', chao: '#34363f', tinta: '#26201f', suave: '#6e5a4e', linha: '#ecd9bf', ficha: '#fbeed9',
    botao: '#cf2623', noBotao: '#ffffff', marca: '#ffb04a',
    confete: 'papel', cores: ['#ffffff', '#1b1c22', '#e0322f'],
  },
  espaco: {
    nome: 'Espaço', escuro: true, fonte: 'Oxanium', peso: 800, maiuscula: true,
    ceu: '#161b4a', chao: '#4a53a8', papel: '#212869', tinta: '#f2f4ff', suave: '#b6bdf0', linha: '#3d4798', ficha: '#2d3580',
    botao: '#ff9a62', noBotao: '#1a1033', marca: '#5fd0d8',
    confete: 'estrela', cores: ['#ffd98a', '#5fd0d8', '#ff9a62', '#ffffff'],
  },
  aventura: {
    nome: 'Aventura', escuro: true, fonte: 'Alfa Slab One', peso: 400,
    ceu: '#1d4650', chao: '#12302f', papel: '#173a40', tinta: '#fdf3dc', suave: '#b5cfca', linha: '#35646a', ficha: '#245058',
    botao: '#ff8a3d', noBotao: '#2b1206', marca: '#ffb347',
    confete: 'estrela', cores: ['#ff8a3d', '#ffe27a', '#ffe9b0'],
  },
};

export const visual = () => VISUAIS[EU.visual];
export const nanquim = v => (v.escuro ? '#07080f' : v.tinta);

/* a letra dos títulos só é baixada quando o visual é usado */
function carregaFonte({ fonte, peso }) {
  const id = 'fonte-' + fonte.replace(/ /g, '-');
  if (fonte === 'Libre Franklin' || $(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${fonte.replace(/ /g, '+')}${peso === 400 ? '' : ':wght@' + peso}&display=swap`;
  document.head.append(link);
}

export function aplicaVisual() {
  if (!VISUAIS[EU.visual]) EU.visual = 'classico';
  const v = visual(), raiz = document.documentElement;
  for (const nome of ['ceu', 'chao', 'papel', 'tinta', 'suave', 'linha', 'ficha', 'botao', 'marca']) {
    raiz.style.setProperty('--' + nome, v[nome]);
  }
  raiz.style.setProperty('--no-botao', v.noBotao);
  raiz.style.setProperty('--titulo', `"${v.fonte}"`);
  raiz.style.setProperty('--titulo-peso', v.peso);
  raiz.style.setProperty('--titulo-caixa', v.maiuscula ? 'uppercase' : 'none');
  raiz.style.setProperty('--nanquim', nanquim(v));
  raiz.style.setProperty('--forca-marca', v.escuro ? 0.5 : 0.85);
  raiz.style.colorScheme = v.escuro ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = v.ceu;
  carregaFonte(v);
  todos('[data-cena]').forEach(e => { e.innerHTML = cena(EU.visual, nanquim(v)); });
  ajustaTitulo(v);
  todos('#visuais button').forEach(b => b.setAttribute('aria-pressed', b.dataset.visual === EU.visual));
}

/* o título de cada miniatura cabe na largura, qualquer que seja a letra */
function ajustaMiniaturas() {
  for (const t of todos('#visuais i')) {
    const largura = t.parentElement.clientWidth;
    if (!largura) return; // janela fechada
    t.style.fontSize = '30px';
    t.style.fontSize = Math.min(36, 30 * (largura - 16) / (t.offsetWidth - 8)) + 'px';
  }
}

/* cada opção é uma miniatura da capa; as letras das dez só são baixadas quando a pessoa abre a janela */
export function montaVisuais() {
  $('visuais').innerHTML = Object.entries(VISUAIS).map(([id, v]) => `
    <button data-visual="${id}">
      <span class="miniatura" style="background:${v.ceu};color:${v.tinta};--marca:${v.marca}">
        <i style="font:${v.peso} 30px/.86 '${v.fonte}',sans-serif;text-transform:${v.maiuscula ? 'uppercase' : 'none'}">Caça<br>Palavras</i>${cena(id, nanquim(v))}
      </span>${v.nome}
    </button>`).join('');
  $('bVisual').addEventListener('click', () => {
    Object.values(VISUAIS).forEach(carregaFonte);
    requestAnimationFrame(ajustaMiniaturas);
  });
  document.fonts.addEventListener('loadingdone', ajustaMiniaturas);
  $('visuais').onclick = e => {
    const b = e.target.closest('button');
    if (b) { salvar({ visual: b.dataset.visual }); aplicaVisual(); }
  };
  aplicaVisual();
}

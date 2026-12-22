/* O título de cada capa ocupa a largura toda, qualquer que seja a letra do visual. */
import { todos } from './util.js';

const PROVA = 100; // mede com letra de 100px e calcula a proporção
let atual = null;

function mede() {
  for (const titulo of todos('.titulo')) {
    if (!titulo.clientWidth) continue; // tela fechada
    titulo.style.fontSize = PROVA + 'px';
    const largura = Math.max(...[...titulo.children].map(linha => linha.getBoundingClientRect().width));
    const cabe = titulo.clientWidth / largura * PROVA * 0.985;
    titulo.style.fontSize = (titulo.closest('.lado') ? Math.min(cabe, innerHeight * 0.25) : cabe) + 'px';
  }
}

export async function ajustaTitulo(visual) {
  if (visual) atual = visual;
  mede();
  const { fonte, peso } = atual;
  try { await document.fonts.load(`${peso} 40px "${fonte}"`, 'Caça'); } catch { /* sem internet: fica a letra padrão */ }
  mede();
}

addEventListener('resize', mede);
/* a folha de estilo da letra pode chegar depois */
document.fonts.addEventListener('loadingdone', mede);

/* contorno do selo: um estouro de 16 pontas */
export const estouro = (pontas = 16) => 'M' + Array.from({ length: pontas * 2 }, (_, i) => {
  const r = i % 2 ? 40.5 : 48.5, a = i * Math.PI / pontas;
  return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`;
}).join('L') + 'Z';

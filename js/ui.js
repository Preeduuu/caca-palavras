/* Troca de telas, janelas, avisos e compartilhar. */
import { $, todos } from './util.js';

const aoAbrir = {};
/* registra o que redesenhar quando uma tela aparece */
export const quandoAbrir = (id, fn) => { aoAbrir[id] = fn; };

export function tela(id) {
  todos('.tela').forEach(t => t.classList.toggle('on', t.id === id));
  document.body.dataset.tela = id;
  scrollTo(0, 0);
  if (aoAbrir[id]) aoAbrir[id]();
}

export const abre = id => { if (!$(id).open) $(id).showModal(); };
export const fecha = id => { if ($(id).open) $(id).close(); };
export const fechaTudo = () => todos('dialog[open]').forEach(d => d.close());

/* tocar fora fecha a janela, menos nas que pedem uma escolha */
todos('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d && !d.hasAttribute('data-fixa')) d.close(); });
  d.addEventListener('cancel', e => { if (d.hasAttribute('data-fixa')) e.preventDefault(); });
});
todos('[data-fecha]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

let relogio;
export function aviso(texto) {
  $('aviso').textContent = texto;
  $('aviso').classList.add('on');
  clearTimeout(relogio);
  relogio = setTimeout(() => $('aviso').classList.remove('on'), 2800);
}

/* no claude.ai o endereço da página não serve de convite, então vai só o texto */
export const noClaude = !!(window.claude && window.claude.use);

export async function compartilha(texto, endereco) {
  const tudo = endereco && !noClaude ? `${texto}\n${endereco}` : texto;
  if (navigator.share) {
    try { await navigator.share({ text: tudo }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(tudo); aviso('Copiado! É só colar na conversa.'); }
  catch { aviso('Não deu para copiar.'); }
}

/* O que acontece quando a partida acaba e a janela de resultado. */
import { $, escapa, hoje, sorteia, tempo } from './util.js';
import { EU, marcaDesafio, sequencia } from './estado.js';
import { encerra, palavrasQueFaltaram, partida } from './partida.js';
import { anotaPartida, anotaRecorde, carimbo, criteriosDe, notaDe } from './progresso.js';
import { som, vibra } from './som.js';
import { abre, aviso, fecha, noClaude } from './ui.js';
import { confete } from './confete.js';
import { imagemDoResultado } from './imagem.js';

const PARABENS = ['Você achou tudo!', 'Mandou muito bem!', 'Olho afiado!', 'Limpou a grade!'];
let resultado = null; // última partida terminada, para compartilhar

/* preenche a janela; o que não vier fica escondido. selo = [texto pequeno, texto grande] */
export function mostraFim({
  titulo, selo, texto = '', criterios = [], carimbos = [], gente = [], botao = '', podeMandar = false,
}) {
  const poe = (id, html) => { $(id).innerHTML = html; $(id).hidden = !html; };
  $('fimT').textContent = titulo;
  $('fimSelo').innerHTML = `<small>${selo[0]}</small><b class="${selo[1].length > 2 ? 'longo' : ''}">${selo[1]}</b>`;
  poe('fimGente', gente.map(g => `<li><span>${escapa(g.nome)}</span><b>${escapa(g.valor)}</b></li>`).join(''));
  poe('fimEstrelas', criterios.map(c =>
    `<li class="${c.ok ? 'ok' : ''}">${c.texto}<span class="so-leitor">${c.ok ? ': sim' : ': não'}</span></li>`).join(''));
  poe('fimTxt', escapa(texto));
  poe('fimMedalhas', carimbos.map(m =>
    `<li>${carimbo(m)}<b><span class="so-leitor">Carimbo novo: </span>${m.nome}</b></li>`).join(''));
  poe('fimDe', escapa(botao));
  $('fimMandar').hidden = !podeMandar;
  $('fimMandar').classList.toggle('claro', !!botao); // sem "Jogar de novo", compartilhar vira o botão principal
  fecha('dSair');
  abre('dFim');
}

export function completouSozinho(G) {
  encerra();
  vibra([30, 50, 30]);
  const criterios = criteriosDe(G), certos = criterios.filter(c => c.ok).length, nota = notaDe(certos);
  let texto;
  if (G.modo === 'desafio') {
    const primeira = marcaDesafio(G.ms, G.tema, certos), dias = sequencia();
    texto = !primeira ? `Vale o primeiro tempo de hoje: ${tempo(EU.des.ms)}.`
      : dias > 1 ? `${dias} dias seguidos! Amanhã tem outro.` : 'Amanhã tem outro.';
  } else texto = anotaRecorde(G);
  const carimbos = anotaPartida(G, { nota });
  resultado = { G, nota };
  /* espera as letras da última palavra terminarem de pular */
  setTimeout(() => {
    if (partida() !== G) return;
    mostraFim({
      titulo: sorteia(PARABENS),
      selo: ['Nota', String(nota)],
      gente: [{ nome: G.tema, valor: tempo(G.ms) }],
      texto, criterios, carimbos,
      botao: G.modo === 'desafio' ? '' : 'Jogar de novo',
      podeMandar: true,
    });
    som.venceu();
    if (nota === 10) setTimeout(confete, 250); // depois que a janela terminou de entrar
  }, 750);
}

export function acabouOTempo(G) {
  encerra();
  som.perdeu();
  anotaPartida(G);
  mostraFim({
    titulo: 'Acabou o tempo!',
    selo: ['Achou', `${G.achou.length} de ${G.pal.length}`],
    texto: `Faltou: ${palavrasQueFaltaram().join(', ')}.`,
    botao: 'Jogar de novo',
  });
}

/* ---------- compartilhar: mostra a imagem e as formas de mandar que o aparelho aceita ---------- */
export async function mandaResultado() {
  const { G, nota } = resultado, dia = hoje().split('-').reverse().slice(0, 2).join('/');
  const qual = (G.modo === 'desafio' ? `desafio de ${dia}, ` : '') + G.tema;
  const texto = `Caça-palavras: ${qual}\nTirei ${nota} e achei tudo em ${tempo(G.ms)}. E você?`
    + (noClaude ? '' : `\n${location.origin}${location.pathname}`);
  /* desenhar a imagem leva um ou dois segundos */
  const botao = $('fimMandar'), rotulo = botao.textContent;
  let blob = null;
  botao.disabled = true;
  botao.textContent = 'Preparando…';
  try { blob = await imagemDoResultado(G, nota); } catch { /* sem a imagem, vai só o texto */ }
  botao.textContent = rotulo;
  botao.disabled = false;
  const arquivo = blob && new File([blob], 'caca-palavras.png', { type: 'image/png' });
  const mandaArquivo = !!arquivo && !noClaude && !!navigator.canShare && navigator.canShare({ files: [arquivo] });

  $('mandarImg').hidden = !blob;
  if (blob) $('mandarImg').src = await comoEndereco(blob);
  $('mandarJa').hidden = !mandaArquivo;
  $('mandarJa').onclick = () => navigator.share({ files: [arquivo], text: texto }).catch(() => {});
  $('mandarZap').hidden = mandaArquivo; // o botão Mandar já leva a imagem para o WhatsApp
  $('mandarZap').href = 'https://wa.me/?text=' + encodeURIComponent(texto);
  $('mandarCopia').textContent = blob && window.ClipboardItem ? 'Copiar' : 'Copiar texto';
  $('mandarCopia').onclick = () => copia(blob, texto);
  $('mandarBaixa').hidden = !blob || noClaude;
  if (blob) $('mandarBaixa').href = $('mandarImg').src;
  abre('dMandar');
}

const comoEndereco = blob => new Promise((ok, erro) => {
  const leitor = new FileReader();
  leitor.onload = () => ok(leitor.result);
  leitor.onerror = erro;
  leitor.readAsDataURL(blob);
});

async function copia(blob, texto) {
  try {
    if (blob && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    else await navigator.clipboard.writeText(texto);
    aviso('Copiado! É só colar na conversa.');
  } catch { aviso('Não deu para copiar.'); }
}

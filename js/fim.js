/* O que acontece quando a partida acaba e a janela de resultado. */
import { $, escapa, hoje, sorteia, tempo } from './util.js';
import { EU, marcaDesafio, sequencia } from './estado.js';
import { encerra, palavrasQueFaltaram, partida } from './partida.js';
import { anotaPartida, anotaRecorde, carimbo, criteriosDe, notaDe } from './progresso.js';
import { som, vibra } from './som.js';
import { abre, compartilha, fecha, noClaude } from './ui.js';
import { confete } from './confete.js';
import { imagemDoResultado } from './imagem.js';

const PARABENS = ['Você achou tudo!', 'Mandou muito bem!', 'Olho afiado!', 'Limpou a grade!'];
let resultado = null; // última partida terminada, para compartilhar

/* preenche a janela; o que não vier fica escondido */
export function mostraFim({ titulo, nota = 0, relogio = '', texto = '', criterios = [], carimbos = [], gente = [], botao = '', podeMandar = false }) {
  const poe = (id, html) => { $(id).innerHTML = html; $(id).hidden = !html; };
  $('fimT').textContent = titulo;
  poe('fimNota', nota && `<b>Nota ${nota}</b><span>em ${relogio}</span>`);
  poe('fimTxt', escapa(texto));
  poe('fimEstrelas', criterios.map(c => `<li class="${c.ok ? 'ok' : ''}">${c.texto}<span class="so-leitor">${c.ok ? ': sim' : ': não'}</span></li>`).join(''));
  poe('fimMedalhas', carimbos.map(m => `<li>${carimbo(m)}<div><small>Carimbo novo</small><b>${m.nome}</b></div></li>`).join(''));
  poe('fimGente', gente.map(g => `<li><span>${escapa(g.nome)}</span><b>${escapa(g.valor)}</b></li>`).join(''));
  poe('fimDe', escapa(botao));
  $('fimMandar').hidden = !podeMandar;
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
    mostraFim({ titulo: sorteia(PARABENS), nota, relogio: tempo(G.ms), texto, criterios, carimbos, botao: G.modo === 'desafio' ? '' : 'Jogar de novo', podeMandar: true });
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
    texto: `Você achou ${G.achou.length} de ${G.pal.length}. Faltou: ${palavrasQueFaltaram().join(', ')}.`,
    botao: 'Jogar de novo',
  });
}

export async function mandaResultado() {
  const { G, nota } = resultado, dia = hoje().split('-').reverse().slice(0, 2).join('/');
  const texto = `Caça-palavras: ${G.modo === 'desafio' ? `desafio de ${dia}, ` : ''}${G.tema}\nNota ${nota}, achei tudo em ${tempo(G.ms)}. E você?`;
  const endereco = location.origin + location.pathname;
  if (!noClaude && navigator.canShare) {
    try {
      const arquivo = new File([await imagemDoResultado(G, nota)], 'caca-palavras.png', { type: 'image/png' });
      if (navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], text: `${texto}\n${endereco}` });
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  compartilha(texto, endereco);
}

/* Mostra os anúncios. O que ligar e onde fica em anuncios-config.js.
   Nunca há anúncio durante a partida, nas salas com amigos nem no claude.ai. */
import { ANUNCIOS } from './anuncios-config.js';
import { noClaude } from './ui.js';
import { todos } from './util.js';

const SCRIPT = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
const ESPERA_ANUNCIO = 1500; // se o Google não responder, o jogo segue

const noSite = location.hostname === ANUNCIOS.site || location.hostname.endsWith('.' + ANUNCIOS.site);
const ligado = !!ANUNCIOS.editor && noSite && !noClaude;
const pede = o => window.adsbygoogle.push(o);
let carregou = false, terminadas = 0;

function carrega() {
  if (window.adsbygoogle) return;
  window.adsbygoogle = [];
  if (!ANUNCIOS.personalizados) window.adsbygoogle.requestNonPersonalizedAds = 1;
  const s = document.createElement('script');
  Object.assign(s, {
    async: true, crossOrigin: 'anonymous',
    src: `${SCRIPT}?client=${ANUNCIOS.editor}`,
    onload: () => { carregou = true; },
  });
  document.head.append(s);
}

/* preenche os espaços <aside data-anuncio> que estão à vista, uma vez por visita */
export function mostraBlocos() {
  if (!ligado) return;
  carrega();
  if (!ANUNCIOS.bloco) return;
  for (const lugar of todos('[data-anuncio]')) {
    if (lugar.childElementCount) continue;
    lugar.hidden = false;
    if (!lugar.offsetWidth) { lugar.hidden = true; continue; } // tela fechada: fica para quando abrir
    lugar.innerHTML = `<small>Publicidade</small><ins class="adsbygoogle"
      data-ad-client="${ANUNCIOS.editor}" data-ad-slot="${ANUNCIOS.bloco}"
      data-ad-format="horizontal" data-full-width-responsive="false"></ins>`;
    pede({});
  }
}

/**
 * Chamado quando a pessoa sai do resultado: de vez em quando mostra um anúncio de tela cheia e depois segue.
 * Precisa vir de um toque num botão, senão o Google não mostra.
 * @param {() => void} segue o que o botão faz
 * @param {{som:boolean, pausa:(parado:boolean)=>void}} jogo
 */
export function entrePartidas(segue, { som, pausa }) {
  terminadas++;
  if (!ligado || !ANUNCIOS.telaCheia || !carregou || terminadas % ANUNCIOS.aCadaPartidas) { segue(); return; }
  let seguiu = false;
  const continua = () => { clearTimeout(espera); if (!seguiu) { seguiu = true; segue(); } };
  const espera = setTimeout(continua, ESPERA_ANUNCIO);
  pede({ sound: som ? 'on' : 'off' });
  pede({
    type: 'next',
    name: 'entre-partidas',
    beforeAd: () => { clearTimeout(espera); pausa(true); }, // se chegar atrasado, o relógio da partida nova para
    afterAd: () => pausa(false),
    adBreakDone: continua,
  });
}
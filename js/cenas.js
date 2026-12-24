/* Ilustrações dos visuais. Cada cena é um SVG de 800×200 com o chão embaixo e o céu transparente.
   No celular só aparece o miolo (x de 140 a 660), então o desenho principal fica perto de x = 400. */

/* ---------- peças básicas ---------- */
/* contorno de nanquim nas formas grandes; detalhes pequenos e brilhos ficam sem */
const tinta = grande => (grande ? 'class="t"' : '');
const bola = (x, y, r, cor, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" ${tinta(r >= 9 && !extra)} ${extra}/>`;
const oval = (x, y, rx, ry, cor, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cor}" ${extra}/>`;
const caixa = (x, y, l, a, cor, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" fill="${cor}" ${tinta(l >= 24 && a >= 12 && !extra && cor.length === 7)} ${extra}/>`;
const forma = (d, cor, extra = '') => `<path d="${d}" fill="${cor}" ${tinta(!extra)} ${extra}/>`;
const traco = (d, cor, largura, extra = '') =>
  `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const grupo = (x, y, conteudo, { escala = 1, giro = 0, espelho = false } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${espelho ? -escala : escala} ${escala})">${conteudo}</g>`;
const repete = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
/* número "aleatório" fixo: o desenho sai sempre igual */
const acaso = (i, max) => ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1 * max;
const estrelas = (n, cor, altura = 110) =>
  repete(n, i => bola(acaso(i, 800), 4 + acaso(i + 50, altura), 0.7
    + acaso(i + 90, 1.3), cor, `opacity="${0.45 + acaso(i + 20, 0.55)}"`));

/* ---------- objetos ---------- */
const peca = (letra, cor, tinta) =>
  caixa(-17, -15, 34, 34, '#00000022', 7) + caixa(-17, -17, 34, 34, cor, 7)
  + `<text y="8" text-anchor="middle" font-family="Libre Franklin,sans-serif" font-weight="800" font-size="23" fill="${tinta}">${letra}</text>`;

const flor = (petala, miolo) => repete(5, i => `<ellipse cy="-5.500" rx="4.200" ry="5.800" fill="${petala}" transform="rotate(${i * 72})"/>`) + bola(0, 0, 2.6, miolo);

const laco = (cor, sombra, brilho) => {
  const lado = forma('M2 0C-26 -52 -96 -58 -102 -18C-106 20 -52 30 2 4Z', cor)
    + forma('M2 2C-30 -20 -70 -26 -86 -12C-74 8 -34 12 2 4Z', sombra)
    + traco('M-88 -30C-72 -44 -46 -40 -28 -24', brilho, 4);
  const ponta = forma('M-4 4C-20 34 -44 52 -72 66L-44 68L-36 88C-12 66 2 38 6 6Z', cor)
    + traco('M-8 16C-20 38 -34 52 -48 62', sombra, 3);
  return grupo(0, 0, ponta) + grupo(0, 0, ponta, { espelho: true }) + grupo(0, 0, lado)
    + grupo(0, 0, lado, { espelho: true })
    + caixa(-14, -15, 28, 32, cor, 10) + traco('M-6 -7V9M4 -8V8', sombra, 2.5);
};

const borboleta = (cor, clara, corpo) => {
  const asa = forma('M0 0C-8 -34 -46 -42 -48 -16C-49 2 -22 8 0 4Z', cor)
    + forma('M0 4C-26 6 -40 20 -30 34C-20 44 -4 24 0 8Z', clara)
    + bola(-32, -16, 5.5, clara) + bola(-20, -9, 3, clara) + bola(-20, 24, 4, cor);
  return asa + grupo(0, 0, asa, { espelho: true }) + caixa(-2.5, -10, 5, 32, corpo, 2.5)
    + traco('M-1 -9C-4 -18 -9 -21 -12 -20M1 -9C4 -18 9 -21 12 -20', corpo, 1.6);
};

const pinheiro = (cor, clara) => caixa(-3, -8, 6, 12, '#4a2f27')
  + [[0, 26], [-16, 21], [-31, 15]].map(([y, l]) => forma(`M${-l} ${y - 6}L0 ${y - 34}L${l} ${y - 6}Z`, cor)
    + forma(`M0 ${y - 34}L${l} ${y - 6}H${l * 0.25}Z`, clara)).join('');

const roda = r => bola(0, 0, r, '#17181d') + bola(0, 0, r * 0.6, '#dfe3ea')
  + repete(5, i => caixa(-1.2, -r * 0.56, 2.4, r * 0.5, '#7b8190', 1, `transform="rotate(${i * 72})"`))
  + bola(0, 0, r * 0.16, '#17181d');

const bandeirada = () => caixa(-2, -66, 4, 82, '#5a3b2e', 2) + repete(20, i => {
  const x = i % 5, y = Math.floor(i / 5);
  return caixa(2 + x * 9, -66 + y * 9 + Math.sin(x) * 2, 9.2, 9.2, (x + y) % 2 ? '#fff' : '#1b1c22');
});

/* ---------- cenas ---------- */
export const CENAS = {
  classico: () =>
    forma('M0 128C120 92 230 108 330 132S560 96 800 126V200H0Z', '#6fa0ec')
    + forma('M0 156C160 128 300 150 420 158S650 132 800 154V200H0Z', '#3d7bd9')
    /* lápis */
    + grupo(286, 118, caixa(-58, -9, 100, 18, '#3fa863') + caixa(-58, -3, 100, 6, '#7fcf98')
      + forma('M42 -9L68 0L42 9Z', '#f3d3a4') + forma('M59 -3L68 0L59 3Z', '#121212')
      + caixa(-70, -9, 14, 18, '#ff8f8f', 4) + caixa(-60, -9, 6, 18, '#cfd3da'), { giro: 38 })
    /* lupa com a letra em destaque */
    + grupo(400, 86, caixa(-8, 50, 16, 62, '#121212', 8) + bola(0, 0, 57, '#121212') + bola(0, 0, 47, '#e8f6ff')
      + '<text y="24" text-anchor="middle" font-family="Libre Franklin,sans-serif" font-weight="800" font-size="70" fill="#121212">Ç</text>'
      + traco('M-34 -14A37 37 0 0 1 -12 -35', '#fff', 6), { giro: 24 })
    + grupo(492, 140, peca('A', '#fff', '#121212'), { giro: -10 })
    + grupo(531, 146, peca('Ç', '#ffe08a', '#121212'), { giro: 8 })
    + grupo(511, 104, peca('C', '#ffb3a7', '#121212'), { giro: 4 })
    + grupo(120, 142, peca('P', '#c8e6a4', '#121212'), { giro: -8 })
    + grupo(690, 136, peca('S', '#d8ccf6', '#121212'), { giro: 12 }),

  noturno: () => {
    const casa = (x, l, a, cor, telhado) => caixa(x, 158 - a, l, a + 10, cor)
      + (telhado ? forma(`M${x - 6} ${158 - a}L${x + l / 2} ${132 - a}L${x + l + 6} ${158 - a}Z`, '#2d3042') : caixa(x - 3, 154 - a, l + 6, 6, '#2d3042', 2))
      + repete(Math.floor(a / 24) * Math.floor(l / 20), i => {
        const cols = Math.floor(l / 20), cx = x + (l - cols * 20) / 2 + (i % cols) * 20 + 5, cy = 168 - a
          + Math.floor(i / cols) * 24;
        return caixa(cx, cy, 10, 13, acaso(x + i, 1) > 0.42 ? '#ffd45e' : '#3f4359', 1.5);
      });
    return estrelas(46, '#fff', 100) + bola(378, 58, 38, '#ffe9a8') + bola(362, 46, 6, '#f3d888')
      + bola(394, 40, 4, '#f3d888') + bola(400, 66, 7, '#f3d888')
      + forma('M0 140C140 112 260 132 400 120S680 114 800 136V200H0Z', '#1d1f2b')
      + casa(24, 54, 62, '#383c50', 1) + casa(88, 44, 90, '#30334a') + casa(146, 62, 56, '#434860', 1)
      + casa(218, 46, 100, '#383c50')
      + casa(276, 60, 66, '#4a4f6a', 1) + casa(350, 48, 84, '#383c50') + casa(410, 66, 54, '#434860', 1)
      + casa(488, 46, 76, '#30334a')
      + casa(546, 58, 60, '#4a4f6a', 1) + casa(618, 44, 96, '#383c50') + casa(674, 60, 58, '#434860', 1)
      + casa(744, 48, 80, '#30334a')
      /* gato no telhado */
      + grupo(374, 70, oval(0, 0, 9, 7, '#0b0c10') + bola(9, -9, 6, '#0b0c10')
        + forma('M4 -12L5 -20L10 -14ZM10 -14L15 -19L14 -10Z', '#0b0c10')
        + traco('M-8 1C-20 2 -19 -10 -14 -13', '#0b0c10', 3))
      + caixa(0, 164, 800, 36, '#262936');
  },

  cerejeira: () => {
    const copa = (x, y, e) => grupo(x, y,
      [[-46, 8, 26], [44, 6, 28], [-20, -18, 32], [22, -22, 30], [0, 8, 34]].map(([a, b, r]) => bola(a, b, r, '#f58fb0')).join('')
      + [[-40, 0, 19], [38, -4, 20], [-14, -26, 23], [20, -30, 19], [2, -2, 23]].map(([a, b, r]) => bola(a, b, r, '#ffb7cd')).join('')
      + repete(9, i => grupo(-50 + acaso(i, 100), -34
        + acaso(i + 9, 54), flor('#fff1f5', '#e8537f'), { escala: 0.75 })), { escala: e });
    const tronco = (x, e, espelho) => grupo(x, 166, forma('M-9 0C-4 -30 -12 -54 -30 -74L-24 -78C-10 -66 -3 -56 0 -46C4 -62 14 -74 28 -82L32 -77C14 -58 8 -30 12 0Z', '#7a4352'), { escala: e, espelho });
    return bola(400, 76, 54, '#ff9db2')
      + forma('M196 168L352 58Q400 30 448 58L604 168Z', '#a99bd0')
      + forma('M352 58Q400 30 448 58L482 82L456 78L440 94L418 78L398 98L376 78L356 92L322 80Z', '#fff')
      + forma('M0 146C130 118 250 140 360 148S620 122 800 142V200H0Z', '#f9c3d4')
      /* ponte */
      + traco('M322 166Q400 118 478 166', '#d63c56', 9) + traco('M322 146Q400 98 478 146', '#d63c56', 4.5)
      + repete(7, i => { const x = 334
        + i * 22, t = (x - 322) / 156, y = 166 - 96 * t * (1 - t); return traco(`M${x} ${y}V${y - 21}`, '#d63c56', 4); })
      + tronco(196, 1.05) + tronco(620, 1.15, true) + tronco(56, 0.8) + tronco(752, 0.8, true)
      + copa(196, 74, 1.02) + copa(620, 66, 1.12) + copa(52, 102, 0.8) + copa(756, 100, 0.8)
      + forma('M0 168C200 152 330 170 480 166S700 158 800 168V200H0Z', '#f7a3bd')
      + repete(16, i => oval(130 + acaso(i + 3, 540), 20
        + acaso(i + 31, 160), 3.4, 2, '#fff', `opacity=".85" transform="rotate(${acaso(i, 90)} ${130 + acaso(i + 3, 540)} ${20 + acaso(i + 31, 160)})"`));
  },

  lacos: () => {
    const cereja = () => traco('M-9 0C-8 -18 -2 -28 8 -34C10 -22 12 -12 13 -2', '#4d7a3a', 2.6)
      + forma('M8 -34C18 -44 32 -42 36 -36C28 -28 16 -28 8 -34Z', '#6fa352')
      + bola(-10, 8, 11, '#c21f40') + bola(14, 8, 11, '#d92b4f') + oval(-14, 4, 3, 2, '#ff9fb0')
      + oval(10, 4, 3, 2, '#ffb9c5');
    return forma('M0 132C200 118 600 118 800 132V200H0Z', '#f8c4c9')
      /* fio de pérolas */
      + repete(33, i => { const t = i / 32, x = 60 + t * 680, y = 22
        + 200 * t * (1 - t) - 20 * Math.sin(t * Math.PI); return bola(x, y, 5, '#fff')
        + bola(x - 1.5, y - 1.5, 1.5, '#f3c9ce'); })
      /* renda */
      + repete(21, i => bola(i * 40, 160, 21, '#fff'))
      + repete(21, i => bola(i * 40, 164, 5, '#f4a9b4') + bola(i * 40 - 11, 156, 2.6, '#f4a9b4')
        + bola(i * 40 + 11, 156, 2.6, '#f4a9b4'))
      + caixa(0, 166, 800, 40, '#b3223f')
      + grupo(400, 92, laco('#d92b4f', '#a01b39', '#ff8ea1'), { escala: 0.98 })
      + grupo(208, 108, laco('#f28da0', '#d8637b', '#ffd0d8'), { escala: 0.42, giro: -10 })
      + grupo(592, 108, laco('#f28da0', '#d8637b', '#ffd0d8'), { escala: 0.42, giro: 10 })
      + grupo(262, 142, cereja(), { escala: 0.82 }) + grupo(536, 142, cereja(), { escala: 0.82, espelho: true })
      + grupo(92, 112, cereja()) + grupo(706, 112, cereja(), { espelho: true });
  },

  confeitaria: () => {
    const granulado = (n, x, y, l, a, seed) => repete(n, i => {
      const px = x + acaso(i + seed, l), py = y + acaso(i + seed + 40, a);
      return caixa(px, py, 8, 3, ['#fff', '#ffd84d', '#6fd3e8', '#a77bea'][i % 4], 1.5, `transform="rotate(${acaso(i, 180)} ${px + 4} ${py + 1.5})"`);
    });
    const macaron = cor => forma('M-24 -3C-24 -19 24 -19 24 -3Z', cor) + caixa(-25, -4, 50, 5, '#fff4e0', 2.5)
      + forma('M-24 2C-24 16 24 16 24 2Z', cor);
    return forma('M0 126C160 100 280 128 400 118S640 104 800 124V200H0Z', '#8fdcc6')
      /* cupcake */
      + forma('M362 118H438L428 168H372Z', '#ffb84d')
      + repete(5, i => traco(`M${373 + i * 13.5} 121L${378 + i * 11} 166`, '#e8932b', 3))
      + forma('M350 118C340 96 362 88 368 90C362 70 386 62 392 66C392 48 402 40 412 34C410 48 420 54 418 66C436 64 440 82 432 90C452 90 462 104 450 118C430 126 370 126 350 118Z', '#ff6f9c')
      + traco('M362 104C388 114 420 112 440 102M374 84C392 92 410 90 426 82', '#ffa7c4', 5)
      + bola(408, 32, 9, '#d8213f') + traco('M409 24C410 14 418 10 424 10', '#4d7a3a', 2.5)
      + granulado(10, 368, 74, 60, 34, 5)
      /* rosquinha */
      + bola(272, 128, 38, '#e2a05a') + bola(272, 126, 34, '#8a4b2e') + bola(272, 128, 13, '#8fdcc6')
      + traco('M259 128A13 13 0 0 1 285 128', '#c9853f', 4)
      + repete(14, i => { const a = i * 0.449, r = 23
        + (i % 3) * 3; return caixa(268 + Math.cos(a) * r, 126
          + Math.sin(a) * r, 8, 3, ['#fff', '#ffd84d', '#ff8fb1', '#6fd3e8'][i % 4], 1.5, `transform="rotate(${i * 47} ${272 + Math.cos(a) * r} ${127 + Math.sin(a) * r})"`); })
      /* casquinha */
      + forma('M502 98H562L532 174Z', '#e9ae62')
      + traco('M512 100L540 154M530 100L548 134M552 100L524 154M534 100L516 134', '#c9853f', 2)
      + bola(532, 62, 25, '#fff1c9') + bola(515, 86, 23, '#a77bea') + bola(549, 86, 23, '#ff9fc0')
      + bola(507, 78, 5, '#cdb2f7') + bola(541, 78, 5, '#ffd0e0') + bola(524, 54, 5, '#fff')
      /* macarons e pirulito */
      + grupo(180, 152, macaron('#b08bf0')) + grupo(182, 126, macaron('#ff9fc0')) + grupo(178, 100, macaron('#ffd84d'))
      + caixa(624, 96, 6, 78, '#fff', 3) + bola(627, 78, 30, '#ff5f8f')
      + traco('M627 78A7 7 0 0 1 641 78A15 15 0 0 1 611 78A22 22 0 0 1 655 78', '#fff', 6)
      + grupo(76, 150, macaron('#7fd1ea')) + grupo(730, 150, macaron('#b08bf0'))
      /* cobertura */
      + forma('M0 160H800V200H0Z', '#ff8fab')
      + repete(18, i => forma(`M${i * 46 - 4} 160H${i * 46 + 28}V${168 + acaso(i, 14)}A16 16 0 0 1 ${i * 46 - 4} ${168 + acaso(i, 14)}Z`, '#ffabc0')) + granulado(26, 0, 182, 800, 12, 77);
  },

  borboletas: () => {
    const lavanda = (x, y, a, cor) => traco(`M${x} ${y}V${y - a}`, '#5f8f5a', 2)
      + repete(5, i => oval(x + (i % 2 ? 3 : -3), y - a + i * 5.5, 4.5, 4, cor)
        + oval(x + (i % 2 ? -3 : 3), y - a + 2 + i * 5.5, 4, 3.6, cor));
    return bola(300, 82, 38, '#fff0a6')
      + forma('M0 132C140 84 260 112 380 128S620 84 800 120V200H0Z', '#c5b0f5')
      + forma('M0 152C180 120 320 146 470 146S690 124 800 144V200H0Z', '#a78be8')
      + repete(40, i => lavanda(8 + i * 20 + acaso(i, 8), 176 + acaso(i + 7, 8), 34
        + acaso(i + 3, 18), i % 3 ? '#8a63d6' : '#b184f0'))
      + repete(13, i => grupo(20 + i * 62 + acaso(i, 20), 170 + acaso(i, 6), flor('#fff', '#ffc93c'), { escala: 0.95 }))
      + forma('M0 176C200 168 500 180 800 174V200H0Z', '#7d62cc')
      + grupo(408, 74, borboleta('#ff8a5c', '#ffd07a', '#40285f'), { escala: 1.12, giro: 14 })
      + grupo(548, 54, borboleta('#ff7fb0', '#ffd0e2', '#40285f'), { escala: 0.72, giro: -18 })
      + grupo(222, 60, borboleta('#4fb7e8', '#c4ecff', '#40285f'), { escala: 0.62, giro: 22 })
      + grupo(90, 74, borboleta('#ffb84d', '#ffe6ae', '#40285f'), { escala: 0.5, giro: -14 })
      + grupo(700, 80, borboleta('#7ad1a6', '#d6f7e4', '#40285f'), { escala: 0.58, giro: 10 });
  },

  futebol: () => {
    const refletor = x => caixa(x - 3, 30, 6, 100, '#5b6b86') + caixa(x - 25, 8, 50, 26, '#3b4a66', 4)
      + repete(8, i => bola(x - 17 + (i % 4) * 11.3, 15 + Math.floor(i / 4) * 11, 4.3, '#fffbe0'));
    const cores = ['#ffd84d', '#ffd84d', '#2f9e4f', '#fff', '#3d7bd9', '#ffd84d'];
    return refletor(196) + refletor(604) + refletor(24) + refletor(776)
      + forma('M0 66Q400 34 800 66V140H0Z', '#1f3f7c') + forma('M0 58Q400 26 800 58V68Q400 36 0 68Z', '#e9eef7')
      + repete(210, i => { const f = Math.floor(i / 42), x = (i % 42) * 19.4
        + (f % 2) * 9; return bola(x, 74 + f * 11 - 26 * (1 - ((x - 400) / 400) ** 2)
          + 6, 4.6, cores[Math.floor(acaso(i, 6))]); })
      + caixa(0, 124, 800, 20, '#ffd84d')
      + repete(8, i => caixa(i * 104 + 6, 128, 66, 12, i % 2 ? '#2f9e4f' : '#1f3f7c', 3))
      + caixa(0, 144, 800, 56, '#2f9e4f')
      + repete(6, i => forma(`M${i * 160 - 60} 200L${i * 128 + 20} 144H${i * 128 + 84}L${i * 160 + 20} 200Z`, '#38ad5b'))
      /* gol */
      + repete(13, i => traco(`M${328 + i * 12} 90V156`, '#ffffff', 1, 'opacity=".75"'))
      + repete(6, i => traco(`M328 ${98 + i * 11}H472`, '#ffffff', 1, 'opacity=".75"'))
      + traco('M326 160V88H474V160', '#fff', 6) + traco('M210 178H590', '#fff', 3)
      + traco('M210 178L232 160M590 178L568 160', '#fff', 3)
      /* bola */
      + oval(536, 176, 22, 4, '#1f7a3b')
      + grupo(536, 156, bola(0, 0, 20, '#fff') + forma('M0 -8L8 -2L5 7H-5L-8 -2Z', '#1b1c22')
        + traco('M0 -8V-19M8 -2L18 -6M5 7L11 16M-5 7L-11 16M-8 -2L-18 -6', '#1b1c22', 2)
        + forma('M-6 -19H6L0 -15ZM19 -8L20 3L16 -3ZM-19 -8L-20 3L-16 -3ZM14 14L6 19L9 13ZM-14 14L-6 19L-9 13Z', '#1b1c22'), { giro: 12 });
  },

  corrida: () =>
    bola(400, 76, 50, '#fff0bd')
    + forma('M0 128L60 84H132L160 104H226L262 74H326L356 132ZM470 132L508 88H582L606 108H666L700 78H760L800 116V140Z', '#ee9a63')
    + forma('M0 140L96 116H190L236 140ZM540 140L588 112H694L736 140Z', '#cf6a4c')
    + forma('M0 134H800V200H0Z', '#dd8a55')
    /* cactos */
    + [[150, 1], [664, 1.1], [52, 0.8]].map(([x, e]) => grupo(x, 146, traco('M0 0V-42M0 -14H-13V-28M0 -20H12V-34', '#3f7d57', 9), { escala: e })).join('')
    + caixa(0, 146, 800, 54, '#34363f') + caixa(0, 146, 800, 4, '#f4f4f0')
    + repete(12, i => caixa(i * 72 - 10, 180, 40, 5, '#ffd84d', 2))
    + grupo(252, 146, bandeirada()) + grupo(566, 146, bandeirada(), { espelho: true })
    /* carro */
    + oval(406, 178, 110, 6, '#22232a')
    + forma('M300 162C294 142 304 134 322 132L356 126C378 102 398 96 424 96H440C464 97 478 108 492 126L508 129C520 133 520 148 516 162Z', '#e0322f')
    + forma('M300 150H517V162Q517 168 510 168H308Q300 168 300 160Z', '#b3221f')
    + forma('M368 126C384 110 398 105 414 104V126ZM422 104H438C454 105 466 114 476 126H422Z', '#bfe9f7')
    + forma('M384 126L398 108L406 106L392 126Z', '#fff', 'opacity=".7"')
    + forma('M320 138L510 135V141L316 145Z', '#fff') + caixa(500, 126, 26, 5, '#b3221f', 2)
    + caixa(300, 141, 13, 9, '#fff3b0', 3) + caixa(508, 142, 9, 8, '#ff9a8a', 2)
    + caixa(424, 134, 12, 3, '#7d1715', 1.5) + grupo(346, 164, roda(17)) + grupo(476, 164, roda(17))
    + traco('M536 150H574M540 161H600M534 139H556', '#fff', 3, 'opacity=".8"'),

  espaco: () =>
    estrelas(70, '#fff', 140)
    + repete(5, i => grupo(170 + i * 118, 18
      + acaso(i, 70), forma('M0 -7L1.600 -1.600L7 0L1.600 1.600L0 7L-1.600 1.600L-7 0L-1.600 -1.600Z', '#fff6c9')))
    /* planeta com anel */
    + grupo(566, 66, traco('M-60 0A60 15 0 0 1 60 0', '#ffd98a', 6) + bola(0, 0, 35, '#ff9a62')
      + forma('M-34 -8C-12 -2 12 -14 32 -13A35 35 0 0 1 35 3C12 -2 -10 12 -35 4Z', '#ffbe85')
      + forma('M-29 19C-10 14 8 24 25 24A35 35 0 0 1 -29 19Z', '#e8743f')
      + traco('M-60 0A60 15 0 0 0 60 0', '#ffd98a', 6), { giro: -18 })
    + bola(226, 70, 24, '#5fd0d8')
    + forma('M203 64C214 58 226 68 249 60A24 24 0 0 1 250 74C234 84 214 70 202 76Z', '#9beaf0')
    + bola(108, 40, 10, '#ff8fb1') + bola(716, 110, 14, '#b08bf0')
    /* foguete */
    + grupo(402, 86, forma('M-12 46C-8 78 0 88 0 96C0 88 8 78 12 46Z', '#ff9a3d')
      + forma('M-6 46C-4 64 0 70 0 76C0 70 4 64 6 46Z', '#ffe27a')
      + forma('M-20 18C-38 28 -40 44 -38 54L-16 42ZM20 18C38 28 40 44 38 54L16 42Z', '#e0322f')
      + forma('M0 -62C24 -42 28 -4 18 44H-18C-28 -4 -24 -42 0 -62Z', '#f4f6fb')
      + forma('M0 -62C24 -42 28 -4 18 44H6C16 0 14 -40 0 -62Z', '#cdd5e6')
      + forma('M0 -62C10 -54 16 -42 19 -30H-19C-16 -42 -10 -54 0 -62Z', '#e0322f') + bola(0, -8, 11.5, '#33407e')
      + bola(0, -8, 8, '#8fe0ff') + traco('M-4 -11A5 5 0 0 1 0 -14', '#fff', 2)
      + caixa(-15, 40, 30, 8, '#33407e', 3), { giro: 24 })
    /* chão da lua */
    + forma('M0 160C130 140 250 158 400 162S660 142 800 158V200H0Z', '#6a74cf')
    + forma('M0 176C180 166 420 182 800 172V200H0Z', '#4a53a8')
    + oval(262, 164, 26, 6, '#525bb6') + oval(494, 168, 34, 7, '#525bb6') + oval(610, 160, 14, 4, '#525bb6')
    + oval(140, 162, 16, 4, '#525bb6'),

  aventura: () =>
    estrelas(44, '#fff4d0', 90) + bola(518, 44, 24, '#ffe9b0') + bola(510, 38, 5, '#f2d48c')
      + bola(526, 52, 4, '#f2d48c')
    + forma('M60 160L214 52L300 118L388 40L500 128L586 74L740 160Z', '#3a7a80')
    + forma('M388 40L500 128L586 160H388Z', '#2f686e') + forma('M214 52L300 118L330 160H214Z', '#2f686e')
    + forma('M388 40L426 70L410 78L396 66L380 82L366 72L354 72ZM214 52L248 78L230 84L216 74L200 82L186 72Z', '#f2fbfa')
    + forma('M0 144C160 120 300 142 420 146S660 126 800 140V200H0Z', '#1f525a')
    + [[40, 1.2], [88, 0.9], [142, 1.35], [196, 1], [246, 1.2], [560, 1.15], [606, 1.4], [658, 1], [706, 1.3], [764, 1.1]].map(([x, e], i) => grupo(x, 162, pinheiro(i % 2 ? '#17454a' : '#1c5450', i % 2 ? '#1f5a5e' : '#276a63'), { escala: e })).join('')
    /* barraca */
    + forma('M312 172L372 100L432 172Z', '#ff8a3d') + forma('M372 100L432 172H454L386 100Z', '#d9641f')
    + forma('M352 172L372 122L392 172Z', '#5b2a17') + forma('M372 122L392 172H380Z', '#ffd07a')
    + traco('M372 100L366 92M386 100L392 92M312 172L296 176M454 172L470 176', '#f2d9a6', 2.5)
    /* fogueira */
    + bola(500, 158, 34, '#ffb347', 'opacity=".22"')
    + forma('M500 124C514 142 520 150 514 164C510 174 490 174 486 164C480 152 494 146 500 124Z', '#ff7a2f')
    + forma('M500 144C508 154 508 160 505 166C502 171 497 171 495 166C492 160 498 156 500 144Z', '#ffe27a')
    + traco('M482 174L518 166M482 166L518 174', '#6b3f26', 6)
    + forma('M0 172C200 162 520 180 800 170V200H0Z', '#12302f'),
};

/* traco: cor do contorno */
export const cena = (id, traco) =>
  `<svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><style>.t{stroke:${traco};stroke-width:2.2;stroke-linejoin:round;vector-effect:non-scaling-stroke}</style>${CENAS[id]()}</svg>`;

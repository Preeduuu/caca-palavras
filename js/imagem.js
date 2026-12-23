/* Desenha a imagem para compartilhar: uma capa de revista com a grade riscada, o selo da nota e o tempo. */
import { EU } from './estado.js';
import { nanquim, visual } from './visuais.js';
import { cena } from './cenas.js';
import { estouro } from './titulo.js';
import { noClaude } from './ui.js';
import { hoje, tempo } from './util.js';

const LARGURA = 1080, ALTURA = 1350, BORDA = 60, LADO = 540, FAIXA = 150;

function carrega(svg) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

export async function imagemDoResultado(G, nota) {
  const v = visual(), traco = nanquim(v), tela = document.createElement('canvas'), c = tela.getContext('2d');
  const letra = (tam, peso = v.peso, fonte = v.fonte) => { c.font = `${peso} ${tam}px "${fonte}", "Libre Franklin", sans-serif`; };
  /* gira em volta de um ponto, como papel colado torto */
  const torto = (x, y, graus, desenha) => { c.save(); c.translate(x, y); c.rotate(graus * Math.PI / 180); desenha(); c.restore(); };
  tela.width = LARGURA;
  tela.height = ALTURA;

  /* céu com a retícula de gráfica */
  c.fillStyle = v.ceu;
  c.fillRect(0, 0, LARGURA, ALTURA);
  c.fillStyle = v.marca;
  for (let y = 300; y < ALTURA; y += 18) {
    c.globalAlpha = 0.6 * (y - 300) / (ALTURA - 300);
    for (let x = 9; x < LARGURA; x += 18) { c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); }
  }
  c.globalAlpha = 1;
  /* o desenho principal fica à direita, ao lado da grade */
  const fundo = await carrega(cena(EU.visual, traco).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1840" height="460"'));
  c.drawImage(fundo, 815 - 920, ALTURA - FAIXA - 440, 1840, 460);

  /* cabeçalho */
  const dia = hoje().split('-').reverse().join('/');
  c.fillStyle = v.tinta;
  letra(32, 700, 'Libre Franklin');
  c.textAlign = 'left';
  c.fillText((G.modo === 'desafio' ? 'Desafio do dia: ' : '') + G.tema, BORDA, 74);
  c.textAlign = 'right';
  c.fillText(dia, LARGURA - BORDA, 74);
  c.fillRect(BORDA, 94, LARGURA - 2 * BORDA, 4);

  /* título de ponta a ponta, com a segunda cor fora de registro */
  const linhas = v.maiuscula ? ['CAÇA', 'PALAVRAS'] : ['Caça', 'Palavras'];
  c.textAlign = 'left';
  letra(100);
  const tam = Math.min(210, 100 * (LARGURA - 2 * BORDA) / Math.max(...linhas.map(t => c.measureText(t).width)));
  letra(tam);
  linhas.forEach((t, i) => {
    const y = 110 + tam * (0.86 + i * 0.84);
    c.fillStyle = v.marca;
    c.fillText(t, BORDA + tam * 0.035, y + tam * 0.04);
    c.fillStyle = v.tinta;
    c.fillText(t, BORDA, y);
  });

  /* a página com a grade; no desafio as letras viram pontos, para não entregar */
  const casa = LADO / G.n, m = -LADO / 2;
  torto(BORDA + LADO / 2 + 34, 838, -3.5, () => {
    c.fillStyle = traco;
    c.fillRect(m - 20, m - 20, LADO + 56, LADO + 56);
    c.fillStyle = v.papel;
    c.fillRect(m - 28, m - 28, LADO + 56, LADO + 56);
    c.strokeStyle = traco;
    c.lineWidth = 6;
    c.strokeRect(m - 28, m - 28, LADO + 56, LADO + 56);
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = casa * 0.7;
    if (!v.escuro) c.globalCompositeOperation = 'multiply'; // as cores se misturam onde as palavras cruzam
    for (const { p, cor } of G.achou) {
      c.strokeStyle = cor;
      c.beginPath();
      p.forEach(([r, col]) => c.lineTo(m + (col + 0.5) * casa, m + (r + 0.5) * casa));
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    const marcadas = new Set(G.achou.flatMap(a => a.p.map(([r, col]) => r * G.n + col)));
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    letra(casa * 0.52, 700, 'Libre Franklin');
    G.grade.forEach((linha, r) => [...linha].forEach((l, col) => {
      c.fillStyle = marcadas.has(r * G.n + col) ? '#1b1420' : v.tinta;
      const x = m + (col + 0.5) * casa, y = m + (r + 0.5) * casa;
      if (G.modo !== 'desafio') c.fillText(l, x, y + casa * 0.03);
      else { c.beginPath(); c.arc(x, y, casa * 0.07, 0, 7); c.fill(); }
    }));
  });

  /* selo da nota */
  torto(862, 655, 9, () => {
    c.save();
    c.scale(3.5, 3.5);
    c.translate(-50, -50);
    const p = new Path2D(estouro());
    c.fillStyle = v.botao;
    c.fill(p);
    c.lineWidth = 1.6;
    c.lineJoin = 'round';
    c.strokeStyle = traco;
    c.stroke(p);
    c.restore();
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = v.noBotao;
    letra(46, 800, 'Libre Franklin');
    c.fillText('Nota', 0, -48);
    letra(150, 900, 'Libre Franklin');
    c.fillText(nota, 0, 74);
  });

  /* chamada no pé da capa */
  c.fillStyle = v.papel;
  c.fillRect(0, ALTURA - FAIXA, LARGURA, FAIXA);
  c.fillStyle = traco;
  c.fillRect(0, ALTURA - FAIXA, LARGURA, 6);
  c.fillStyle = v.tinta;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  letra(50, 800, 'Libre Franklin');
  c.fillText(`Achei ${G.pal.length} palavras em ${tempo(G.ms)}. E você?`, LARGURA / 2, ALTURA - (noClaude ? 58 : 80), LARGURA - 2 * BORDA);
  if (!noClaude) {
    letra(32, 600, 'Libre Franklin');
    c.fillText((location.host + location.pathname).replace(/\/$/, ''), LARGURA / 2, ALTURA - 30, LARGURA - 2 * BORDA);
  }
  return new Promise((ok, erro) => tela.toBlob(b => (b ? ok(b) : erro(new Error('imagem vazia'))), 'image/png'));
}

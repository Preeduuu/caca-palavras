/* Desenha a imagem para compartilhar: o cenário, os riscos coloridos (sem as letras, para não entregar) e o tempo. */
import { EU } from './estado.js';
import { nanquim, visual } from './visuais.js';
import { cena } from './cenas.js';
import { tempo } from './util.js';

const LARGURA = 1080, ALTURA = 1350, LADO = 640;

function carrega(svg) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

export async function imagemDoResultado(G, nota) {
  const v = visual(), tela = document.createElement('canvas'), c = tela.getContext('2d');
  const letra = (tam, peso = v.peso, fonte = v.fonte) => { c.font = `${peso} ${tam}px "${fonte}", "Libre Franklin", sans-serif`; };
  tela.width = LARGURA;
  tela.height = ALTURA;
  c.fillStyle = v.ceu;
  c.fillRect(0, 0, LARGURA, ALTURA);
  const fundo = await carrega(cena(EU.visual, nanquim(v)).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="400"'));
  c.drawImage(fundo, -260, ALTURA - 400, 1600, 400);

  c.textAlign = 'center';
  c.fillStyle = v.tinta;
  letra(100);
  const titulo = v.maiuscula ? 'CAÇA-PALAVRAS' : 'Caça-palavras';
  c.fillText(titulo, LARGURA / 2, 120, LARGURA - 100);
  letra(40, 600, 'Libre Franklin');
  c.fillText(`${G.modo === 'desafio' ? 'Desafio do dia: ' : ''}${G.tema}`, LARGURA / 2, 182);

  const x0 = (LARGURA - LADO) / 2, y0 = 226, casa = LADO / G.n;
  c.fillStyle = v.papel;
  c.beginPath();
  c.rect(x0 - 20, y0 - 20, LADO + 40, LADO + 40);
  c.fill();
  c.strokeStyle = v.tinta;
  c.lineWidth = 6;
  c.stroke();
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = casa * 0.7;
  for (const { p, cor } of G.achou) {
    c.strokeStyle = cor;
    c.beginPath();
    p.forEach(([r, col]) => c.lineTo(x0 + (col + 0.5) * casa, y0 + (r + 0.5) * casa));
    c.stroke();
  }

  /* a nota vai por cima, torta, como quem corrigiu a caneta */
  c.save();
  c.translate(LARGURA / 2, 975);
  c.rotate(-0.06);
  c.fillStyle = v.escuro ? '#ff8d85' : '#d3202a';
  letra(120, 400, 'Caveat Brush');
  c.fillText(`Nota ${nota}, em ${tempo(G.ms)}`, 0, 0);
  c.restore();
  return new Promise(ok => tela.toBlob(ok, 'image/png'));
}

/* Chuva de confete no fim da partida, com a forma que combina com o visual escolhido. */
import { visual } from './visuais.js';

const FORMAS = {
  papel: c => c.fillRect(-5, -3, 10, 6),
  petala: c => { c.beginPath(); c.ellipse(0, 0, 7, 4, 0, 0, 7); c.fill(); },
  coracao: c => {
    c.beginPath();
    c.moveTo(0, 7);
    c.bezierCurveTo(-12, -2, -6, -10, 0, -4);
    c.bezierCurveTo(6, -10, 12, -2, 0, 7);
    c.fill();
  },
  estrela: c => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 3 : 7, a = i * Math.PI / 5;
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    c.fill();
  },
};
const DURACAO = 2600;

/* o canvas entra dentro da janela aberta, senão ficaria escondido atrás dela */
export function confete() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const { confete: forma, cores } = visual(), tela = document.createElement('canvas'), c = tela.getContext('2d');
  tela.className = 'confete';
  tela.width = innerWidth;
  tela.height = innerHeight;
  (document.querySelector('dialog[open]') || document.body).append(tela);
  const papeis = Array.from({ length: 110 }, (_, i) => ({
    x: i % 2 ? 0 : tela.width, y: tela.height * 0.7,
    vx: (i % 2 ? 1 : -1) * (2 + Math.random() * tela.width / 70), vy: -9 - Math.random() * 13,
    giro: Math.random() * 6, vgiro: Math.random() * 0.3 - 0.15, escala: 0.8 + Math.random() * 0.9, cor: cores[i % cores.length],
  }));
  const inicio = performance.now();
  let antes = inicio;
  requestAnimationFrame(function quadro(agora) {
    const passou = agora - inicio, dt = Math.min(3, (agora - antes) / 16.7);
    antes = agora;
    if (passou > DURACAO || !tela.isConnected) { tela.remove(); return; }
    c.clearRect(0, 0, tela.width, tela.height);
    c.globalAlpha = Math.min(1, (DURACAO - passou) / 600);
    for (const p of papeis) {
      p.vy += 0.42 * dt; p.vx *= 0.985 ** dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vgiro * dt;
      c.save();
      c.translate(p.x, p.y); c.rotate(p.giro); c.scale(p.escala, p.escala * Math.cos(p.giro * 2));
      c.fillStyle = p.cor;
      FORMAS[forma](c);
      c.restore();
    }
    requestAnimationFrame(quadro);
  });
}

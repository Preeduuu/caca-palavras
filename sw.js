// Abre o jogo sem internet: tenta a rede primeiro e, se falhar, usa a última cópia salva.
// Ao criar um arquivo novo, inclua na lista. Ao mudar a lista, aumente o número da versão.
const CACHE = 'caca-simples-v6';
const MODULOS = [
  'anuncios', 'anuncios-config', 'app', 'cenas', 'confete', 'estado', 'fim',
  'gerador', 'gesto', 'imagem', 'inicio', 'mensagens', 'online', 'palavras',
  'partida', 'placar', 'progresso', 'rede', 'som', 'titulo', 'tutorial', 'ui',
  'util', 'visuais',
];
const BASE = [
  './', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'css/base.css', 'css/telas.css', 'css/partida.css', 'css/paginas.css',
  'como-jogar.html', 'privacidade.html', 'contato.html',
  ...MODULOS.map(m => `js/${m}.js`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting()));
});

// apaga também o que as versões antigas do jogo tinham guardado
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(nomes => Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  const fonte = /^fonts\.(gstatic|googleapis)\.com$/.test(url.hostname);
  if (request.method !== 'GET' || (url.origin !== location.origin && !fonte)) return;
  const convite = url.origin === location.origin && url.search; // links de convite não enchem a cópia
  e.respondWith(fetch(request).then(resposta => {
    if ((resposta.ok || resposta.type === 'opaque') && !convite) {
      const copia = resposta.clone();
      caches.open(CACHE).then(c => c.put(request, copia)).catch(() => {});
    }
    return resposta;
  }).catch(() => caches.match(request, { ignoreSearch: true })
    .then(r => r || (request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});

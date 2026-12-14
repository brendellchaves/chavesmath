/* ChavesMath · guarda os arquivos para abrir sem internet */
const CACHE = 'chavesmath-v3';
const BASE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* a planilha nunca passa por aqui */
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return;
  /* bibliotecas e letras (PDF, cubo 3D, fontes): guarda na primeira vez */
  if (/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(m => m || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  /* questões do ChavesEDU: o app guarda e confere a versão; não passam por aqui */
  if (/\/edu\//.test(url.pathname)) return;
  /* o app.html é guardado pelo próprio ChavesMath (e conferido pela versão): não passa por aqui */
  if (/app\.html$/.test(url.pathname)) return;
  /* arquivos do site: abre do aparelho na hora e atualiza por trás */
  const chave = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(c => c.match(chave, {ignoreSearch: true}).then(m => {
    const rede = fetch(req).then(r => { if (r.ok) c.put(chave, r.clone()); return r; }).catch(() => m);
    return m || rede;
  })));
});

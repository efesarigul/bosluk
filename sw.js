/* Boşluk: internetsiz çalışma. Uygulama dosyaları kurulurken, sesler dinlendikçe ya da elle indirilince saklanır. */
const SURUM = '2e684359ee45';
const DOSYA = ["index.html", "manifest.webmanifest", "css/style.css", "data/course.js", "data/gloss.js", "data/grammar.js", "data/olcme.js", "data/phr.js", "data/ses.js", "data/speak.js", "data/texts.js", "data/topics.js", "data/words.js", "fonts/lexend-latin-ext.woff2", "fonts/lexend-latin.woff2", "fonts/schola-bold.woff2", "fonts/schola-italic.woff2", "fonts/schola-regular.woff2", "js/cloud.js", "js/core.js", "js/esit.js", "js/gaps.js", "js/kur.js", "js/learn.js", "js/olc.js", "js/seri.js", "js/speak.js", "js/start.js", "js/ui.js", "simge/180.png", "simge/192.png", "simge/32.png", "simge/512.png"];
const ANA = 'bosluk-' + SURUM, SES = 'bosluk-ses';
self.addEventListener('install', e => e.waitUntil(caches.open(ANA).then(c => c.addAll(DOSYA.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bosluk-') && k !== ANA && k !== SES).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') return e.respondWith(caches.open(ANA).then(c => c.match('index.html')).then(x => x || fetch(r)));
  if (/\/ses\/[^/]+\.mp3$/.test(u.pathname)) { if (r.headers.has('range')) return; return e.respondWith((async () => { const c = await caches.open(SES), x = await c.match(r.url); if (x) return x; const n = await fetch(r); if (n.status === 200) e.waitUntil(c.put(r.url, n.clone()).catch(() => { })); return n; })()); }
  e.respondWith(caches.open(ANA).then(c => c.match(r, { ignoreSearch: true })).then(x => x || fetch(r)));
});

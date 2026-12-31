// Hors-ligne : réseau d'abord (pour avoir les mises à jour), sinon la copie gardée. Ajouter ici les fichiers d'un nouveau jeu.
const C = 'pointage-3', F = ['./', 'index.html', 'manifest.webmanifest', 'css/base.css', 'css/flip7.css', 'css/skyjo.css', 'css/paquets.css', 'css/libre.css', 'js/app.js', 'js/commun.js', 'js/donnees.js', 'js/regles.js', 'js/jeux/flip7.js', 'js/jeux/skyjo.js', 'js/jeux/paquets.js', 'js/jeux/libre.js', 'polices/lilita.woff2', 'polices/patrick.woff2', 'polices/nunito-700.woff2', 'polices/nunito-800.woff2', 'icones/180.png', 'icones/192.png', 'icones/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pointage-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), garde = await c.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!garde) return reseau;
    return Promise.race([reseau.catch(() => garde), new Promise(f => setTimeout(f, 2500, garde))]);
  })());
});

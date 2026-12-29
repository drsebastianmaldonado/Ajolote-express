'use strict';
/* Ajolote Exprés sin conexión: guarda el juego entero en el celular.
   Al publicar cambios en el juego, subir VERSION para que los celulares bajen la versión nueva. */
const VERSION = 'ajolote-v61';
const LOCAL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/version.js',
  'js/engine.js',
  'js/movil.js',
  'js/models.js',
  'js/characters.js',
  'js/maps.js',
  'js/boats.js',
  'js/post.js',
  'js/boss.js',
  'js/boards.js',
  'js/audio.js',
  'js/worlds.js',
  'js/extras.js',
  'js/mechs.js',
  'js/mechfx.js',
  'js/tracks.js',
  'js/bossfx.js',
  'js/bossplus.js',
  'js/caida.js',
  'js/carpa.js',
  'js/carpafx.js',
  'js/town.js',
  'js/townfx.js',
  'js/navidad.js',
  'js/reto.js',
  'js/feria.js',
  'js/premium.js',
  'js/luz.js',
  'js/marcador.js',
  'js/caminos.js',
  'js/desierto.js',
  'js/futuro.js',
  'js/terrazas.js',
  'js/hoyos.js',
  'js/mina.js',
  'js/espacio.js',
  'js/decorado.js',
  'js/poderes.js',
  'js/carrera.js',
  'js/objetos.js',
  'js/nombre.js',
  'js/online.js',
  'js/amigos.js',
  'js/pistas.js',
  'js/disfraces.js',
  'js/tablas.js',
  'js/armario.js',
  'js/real.js',
  'js/prisma.js',
  'js/galaxia.js',
  'js/cuatro.js',
  'js/cinco.js',
  'js/otros.js',
  'js/pixel.js',
  'js/pase.js',
  'js/cajas.js',
  'js/pausa.js',
  'js/eclipse.js',
  'js/ruleta.js',
  'js/menu.js',
  'js/lobby.js',
  'js/logros.js',
  'js/admin.js',
  'js/regalos.js',
  'img/logo.webp',
  'img/tienda.webp',
  'img/figuras.webp',
  'img/mundos.jpg',
  'js/fluidez.js',
  'js/game.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png'
];
const REMOTE = [
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Chango&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(LOCAL.map(u => new Request(u, { cache: 'reload' }))); // siempre del servidor, no de una copia vieja del navegador
    // motor 3D y letras: si fallan, se guardan la primera vez que se usen
    await Promise.all(REMOTE.map(async u => {
      try {
        const r = await fetch(u, { mode: 'cors' });
        if (!r.ok) return;
        await c.put(u, r.clone());
        if (u.includes('fonts.googleapis')) {
          const css = await r.text();
          const fonts = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]);
          await Promise.all(fonts.map(f => fetch(f, { mode: 'cors' }).then(fr => fr.ok && c.put(f, fr)).catch(() => {})));
        }
      } catch (err) { /* sin conexión al instalar */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin;
  if (mine && url.pathname.endsWith('/privacidad.html')) return; // es una página aparte
  if (mine && url.pathname.endsWith('/sw.js')) return; // la pregunta por la última versión va siempre al servidor
  const extra = /^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (!mine && !extra) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const key = req.mode === 'navigate' ? './' : req;
    const hit = await c.match(key, { ignoreSearch: mine, ignoreVary: true });
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(key, r.clone());
      return r;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; } // juega al instante y se actualiza por detrás
    return (await net) || (await c.match('index.html', { ignoreVary: true })) || Response.error();
  })());
});

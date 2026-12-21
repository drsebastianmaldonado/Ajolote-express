'use strict';
/* Versión del juego. Al abrirlo, y cada tanto en el menú, pregunta cuál es la última; si esta quedó vieja, se recarga sola.
   Para publicar un cambio: subir el número aquí, en sw.js y en los ?v= de index.html (tienen que ser iguales). */
const VER = 38;
const Update = {
  next: 0, busy: false,
  async latest() { if (!/^https?:$/.test(location.protocol)) return VER; const c = new AbortController(), t = setTimeout(() => c.abort(), 5000); try { const r = await fetch('sw.js?t=' + Date.now(), { cache: 'no-store', signal: c.signal }), m = r.ok && /ajolote-v(\d+)/.exec(await r.text()); return m ? +m[1] : VER; } catch (e) { return VER; } finally { clearTimeout(t); } },
  /* borra las copias guardadas y vuelve a cargar; una marca evita recargar sin parar si algo sale mal */
  async reload(v) { try { if (sessionStorage.getItem('ajolote-act') === String(v)) return false; sessionStorage.setItem('ajolote-act', v); } catch (e) { return false; } try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* sin permiso */ } location.reload(); return true; },
  idle() { return typeof G !== 'undefined' && G.state === 'menu' && document.body.dataset.view === 'menu'; },
  async check(now) { if (this.busy || !now && Date.now() < this.next) return; this.busy = true; this.next = Date.now() + 240000; const v = await this.latest(); this.busy = false; if (v > VER && (now || this.idle())) return this.reload(v); }
};
addEventListener('load', () => { setTimeout(() => Update.check(), 1200); setInterval(() => { if (!document.hidden) Update.check(); }, 20000); });

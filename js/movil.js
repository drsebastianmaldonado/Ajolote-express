'use strict';
/* Celulares y tabletas: vibración, pantalla completa y detalles de iPhone y Android. */
const TOUCH = matchMedia('(pointer: coarse)').matches;
document.documentElement.classList.toggle('tactil', TOUCH);

/* Vibración: solo Android (Safari en iPhone no la permite) */
const Buzz = {
  can: TOUCH && 'vibrate' in navigator,
  do(p) { if (!this.can || save.buzz === false) return; try { navigator.vibrate(p); } catch (e) { /* bloqueada */ } }
};
const BUZZ = { crash: [40, 40, 90], bump: 45, power: 18, letter: 18, mission: [15, 50, 15], land: 8, roof: 8, pop: 10 };
/* Pantalla completa: Android y tabletas. En iPhone no existe para páginas web */
const Full = {
  can: TOUCH && !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false,
  on: () => !!document.fullscreenElement,
  flip() { try { const p = this.on() ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.then) p.then(() => { if (this.on() && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); }, () => { $('b-full').hidden = true; }); } catch (e) { $('b-full').hidden = true; } }
};

/* En celulares y tabletas se juega parado: acostado se pausa y pide girarlo */
const Upright = {
  sideways() { const o = screen.orientation; return TOUCH && (o && o.type ? o.type.startsWith('landscape') : innerWidth > innerHeight); },
  check() { if (!document.body.classList.contains('ready')) return; const bad = this.sideways(); $('girar').hidden = !bad; if (bad) pause(); }
};
for (const n of ['resize', 'orientationchange']) addEventListener(n, () => Upright.check());
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', () => Upright.check());

/* iPhone: sin zoom con dos dedos ni doble toque, y sin que la página se estire al deslizar */
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('ul,ol,.card')) e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // evita también el gesto de volver atrás desde el borde
document.addEventListener('contextmenu', e => { if (TOUCH) e.preventDefault(); });
function touchHelp() { // en celulares, la ayuda habla de gestos y no de teclas
  if (!TOUCH) return; const g = ['Desliza a los lados', 'Desliza hacia arriba', 'Desliza hacia abajo', 'Doble toque', 'Toca el botón de abajo a la izquierda', 'Desliza arriba o abajo en el aire', 'Botón de arriba a la derecha'];
  document.querySelectorAll('#ayuda li span:last-child').forEach((e, i) => { if (g[i]) e.textContent = g[i]; });
}

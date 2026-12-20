'use strict';
/* Ruleta diaria: un giro gratis por día. Los premios grandes salen menos (w = peso). */
const WHEEL = [
  { n: '50', i: 'flor', c: '#35cfc0', w: 22, f: { coins: 50 }, t: '50 flores' }, { n: '1', i: 'carta', c: '#ff5d8f', w: 14, f: { letters: 1 }, t: '1 carta' },
  { n: '150', i: 'flor', c: '#ffc42e', w: 18, f: { coins: 150 }, t: '150 flores' }, { n: '1', i: 'caja', c: '#8a5cf0', w: 12, f: { box: 0 }, t: 'una caja sorpresa' },
  { n: '100', i: 'flor', c: '#4dabff', w: 18, f: { coins: 100 }, t: '100 flores' }, { n: '2', i: 'tabla', c: '#ff8a3a', w: 10, f: { bubbles: 2 }, t: '2 tablas' },
  { n: '400', i: 'flor', c: '#6dcc5a', w: 5, f: { coins: 400 }, t: '¡400 flores!' }, { n: '3', i: 'carta', c: '#e0334f', w: 1.5, f: { letters: 3, box: 2 }, t: '¡3 cartas y una caja dorada!' }
];
const Wheel = {
  busy: false, turn: 0, won: null,
  ready: () => save.wheel !== today(),
  build() {
    if ($('w-disco').childElementCount) return; const N = WHEEL.length, A = 360 / N, p = (a, r) => { const q = (a - 90) * Math.PI / 180; return `${(100 + Math.cos(q) * r).toFixed(2)} ${(100 + Math.sin(q) * r).toFixed(2)}`; };
    $('w-disco').innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${WHEEL.map((s, i) => `<path d="M100 100L${p(i * A - A / 2, 92)}A92 92 0 0 1 ${p(i * A + A / 2, 92)}Z" fill="${s.c}" stroke="#23173f" stroke-width="2.500"/><path d="M100 100L${p(i * A - A / 2, 92)}A92 92 0 0 1 ${p(i * A, 92)}Z" fill="#ffffff26"/><g transform="rotate(${i * A} 100 100)"><svg x="86" y="20" width="28" height="28"><use href="#i-${s.i}"/></svg><text x="100" y="64" text-anchor="middle">${s.n}</text></g>`).join('')}<circle cx="100" cy="100" r="93" fill="none" stroke="#23173f" stroke-width="12"/><circle cx="100" cy="100" r="93" fill="none" stroke="#ffc42e" stroke-width="7"/>${Array.from({ length: 16 }, (_, i) => { const [x, y] = p(i * 22.5, 93).split(' '); return `<circle cx="${x}" cy="${y}" r="3.200" class="luz${i % 2}"/>`; }).join('')}<circle cx="100" cy="100" r="17" fill="#fff6e4" stroke="#23173f" stroke-width="4"/><svg x="87" y="87" width="26" height="26"><use href="#i-lotl"/></svg></svg>`;
  },
  draw() { this.build(); const r = this.ready(); if (!this.busy) { $('w-girar').hidden = !r; $('w-msg').textContent = this.won ? `¡Ganaste ${this.won}!` : r ? 'Tienes un giro gratis' : 'Ya giraste hoy. ¡Vuelve mañana!'; } },
  spin() {
    if (this.busy || !this.ready()) return; this.busy = true; this.won = null; save.wheel = today(); let r = Math.random() * WHEEL.reduce((a, s) => a + s.w, 0), i = 0; while ((r -= WHEEL[i].w) > 0 && i < WHEEL.length - 1) i++; const s = WHEEL[i], f = s.f; // el premio se guarda ya, por si se cierra el juego
    save.coins += f.coins || 0; save.letters += f.letters || 0; save.bubbles += f.bubbles || 0; if (f.box !== undefined) save.boxes.push(f.box); save.tot.ruleta = (save.tot.ruleta || 0) + 1; store();
    const A = 360 / WHEEL.length, from = this.turn, to = from - from % 360 + 360 * 6 + (360 - i * A) + rnd(-.36, .36) * A, T0 = performance.now(), D = calm ? 1200 : 4600, d = $('w-disco'); $('w-girar').hidden = true; $('w-msg').textContent = '¡Girando!'; let tick = 0;
    const go = now => { const k = clamp((now - T0) / D, 0, 1), a = lerp(from, to, 1 - (1 - k) ** 3.4); d.style.transform = `rotate(${a}deg)`; const n = Math.floor((a + A / 2) / A); if (n !== tick) { tick = n; Sound.play('lane'); replay($('w-aguja'), 'toc'); } if (k < 1) { requestAnimationFrame(go); return; } this.turn = to % 360; this.busy = false; this.won = s.t.replace(/¡|!/g, ''); this.draw(); replay($('w-msg'), 'pop'); Sound.play('mission'); Sound.play('power'); parts.burst(0, 1.2, 0, C_PARTY, 60, 6); $('w-luces').classList.add('va'); setTimeout(() => $('w-luces').classList.remove('va'), 2600); }; requestAnimationFrame(go);
  }
};

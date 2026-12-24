'use strict';
/* Ruleta diaria: un giro gratis por día. Los premios grandes salen menos (w = peso). */
const WHEEL = [
  { n: '50', i: 'flor', c: '#35cfc0', w: 22, f: { coins: 50 }, t: '50 flores' }, { n: '1', i: 'carta', c: '#ff5d8f', w: 14, f: { letters: 1 }, t: '1 carta' },
  { n: '150', i: 'flor', c: '#ffc42e', w: 18, f: { coins: 150 }, t: '150 flores' }, { n: '1', i: 'caja', c: '#8a5cf0', w: 12, f: { box: 0 }, t: 'una caja sorpresa' },
  { n: '100', i: 'flor', c: '#4dabff', w: 18, f: { coins: 100 }, t: '100 flores' }, { n: '2', i: 'tabla', c: '#ff8a3a', w: 10, f: { bubbles: 2 }, t: '2 tablas' },
  { n: '400', i: 'flor', c: '#6dcc5a', w: 5, f: { coins: 400 }, t: '¡400 flores!' }, { n: '3', i: 'carta', c: '#e0334f', w: 1.5, f: { letters: 3, box: 2 }, t: '¡3 cartas y una caja dorada!' }
];
/* Ruleta estelar: cada giro cuesta flores del juego (nunca dinero). Los pesos suman 100, así que w es el porcentaje que ve quien juega.
   dup = flores que se devuelven si ese ajolote ya es tuyo. Un giro siempre devuelve en promedio menos flores de las que cuesta. */
const STAR_COST = 600, STAR = [
  { s: 'galaxia', c: '#3a1f9c', w: 2, dup: 3000 }, { n: '150', i: 'flor', c: '#35cfc0', w: 24, f: { coins: 150 }, t: '150 flores' },
  { s: 'jade', c: '#8fe0a8', w: 9, dup: 300 }, { n: '2', i: 'carta', c: '#ff5d8f', w: 16, f: { letters: 2 }, t: '2 cartas' },
  { s: 'champi', c: '#ffc9a0', w: 6, dup: 300 }, { n: '400', i: 'flor', c: '#4dabff', w: 17, f: { coins: 400 }, t: '400 flores' },
  { s: 'piloto', c: '#a8dcff', w: 7, dup: 300 }, { n: '5', i: 'carta', c: '#e0334f', w: 8, f: { letters: 5 }, t: '5 cartas' },
  { s: 'helado', c: '#ffd0e6', w: 5, dup: 300 }, { n: '1000', i: 'flor', c: '#ffc42e', w: 6, f: { coins: 1000 }, t: '1.000 flores' }
];
const Wheel = {
  busy: false, turn: 0, won: null, star: false, built: null,
  ready: () => save.wheel !== today(),
  list() { return this.star ? STAR : WHEEL; },
  has: s => !!s.s && save.skins.includes(s.s),
  /* foto de un ajolote recortada de img/figuras.webp, para poder ponerla dentro del dibujo de la ruleta */
  pic(id, x, y, z) { const i = FIG.indexOf('s:' + id); return `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="${i % 8 * 256} ${(i / 8 | 0) * 256} 256 256"><image href="img/figuras.webp?v=${VER}" width="2048" height="2816"/></svg>`; },
  build() {
    if (this.built === this.star) return; this.built = this.star; this.turn = 0; $('w-disco').style.transform = ''; const L = this.list(), N = L.length, A = 360 / N, p = (a, r) => { const q = (a - 90) * Math.PI / 180; return `${(100 + Math.cos(q) * r).toFixed(2)} ${(100 + Math.sin(q) * r).toFixed(2)}`; };
    const best = `<g fill="#fff">${[[-10, 84], [11, 80], [-8, 55], [9, 46], [0, 30], [-3, 90]].map(([a, r], i) => { const [x, y] = p(a, r).split(' '); return `<circle cx="${x}" cy="${y}" r="${1.6 - i % 3 * .4}" class="brillo${i % 2}"/>`; }).join('')}</g>`;
    $('w-disco').innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${L.map((s, i) => `<path d="M100 100L${p(i * A - A / 2, 92)}A92 92 0 0 1 ${p(i * A + A / 2, 92)}Z" fill="${s.c}" stroke="#23173f" stroke-width="2.500"/><path d="M100 100L${p(i * A - A / 2, 92)}A92 92 0 0 1 ${p(i * A, 92)}Z" fill="#ffffff26"/>${s.s === 'galaxia' ? best : ''}<g transform="rotate(${i * A} 100 100)">${s.s ? this.pic(s.s, 76, 12, 48) : `<svg x="${N > 8 ? 88 : 86}" y="${N > 8 ? 32 : 20}" width="${N > 8 ? 24 : 28}" height="${N > 8 ? 24 : 28}"><use href="#i-${s.i}"/></svg><text x="100" y="${N > 8 ? 29 : 64}" text-anchor="middle"${N > 8 ? ' class="fino"' : ''}>${s.n}</text>`}</g>`).join('')}<circle cx="100" cy="100" r="93" fill="none" stroke="#23173f" stroke-width="12"/><circle cx="100" cy="100" r="93" fill="none" stroke="${this.star ? '#b98cff' : '#ffc42e'}" stroke-width="7"/>${Array.from({ length: 16 }, (_, i) => { const [x, y] = p(i * 22.5, 93).split(' '); return `<circle cx="${x}" cy="${y}" r="3.200" class="luz${i % 2}"/>`; }).join('')}<circle cx="100" cy="100" r="17" fill="#fff6e4" stroke="#23173f" stroke-width="4"/><svg x="87" y="87" width="26" height="26"><use href="#i-${this.star ? 'chispa' : 'lotl'}"/></svg></svg>`;
  },
  odds() {
    return [...STAR].sort((a, b) => a.w - b.w).map(s => `<li${s.s === 'galaxia' ? ' class="gordo"' : ''}>${s.s ? fig('s:' + s.s) : icon(s.i)}<span>${s.s ? skinOf(s.s).name : s.t}${this.has(s) ? `<small>Ya es tuyo: ${fmt(s.dup)} flores</small>` : ''}</span><b>${s.w}%</b></li>`).join('');
  },
  draw() {
    this.build(); const st = this.star, r = this.ready(), b = $('w-girar'); $('ruleta').classList.toggle('estelar', st); $('w-titulo').textContent = st ? 'Ruleta estelar' : 'Ruleta diaria';
    for (const t of document.querySelectorAll('#w-tipos button')) { t.setAttribute('aria-pressed', (t.dataset.do === 'estelar') === st); t.disabled = this.busy; }
    $('w-saldo').hidden = $('w-odds').hidden = !st; if (st) { $('w-saldo').innerHTML = `${icon('flor')}<b>${fmt(save.coins)}</b>${icon('carta')}<b>${fmt(save.letters)}</b>`; $('w-lista').innerHTML = this.odds(); }
    if (this.busy) return; b.hidden = !st && !r; b.classList.toggle('poor', st && save.coins < STAR_COST); b.innerHTML = st ? `Girar ${icon('flor')}${fmt(STAR_COST)}` : '¡Girar!';
    $('w-msg').textContent = this.won ? `¡Ganaste ${this.won}!` : st ? this.has(STAR[0]) ? 'Galaxia ya es tuyo' : 'Galaxia: 2% en cada giro' : r ? 'Tienes un giro gratis' : 'Ya giraste hoy. ¡Vuelve mañana!';
  },
  open(star) { if (this.busy) { show('ruleta'); return; } this.star = star; this.won = null; $('w-premio').hidden = true; show('ruleta'); },
  /* el premio se guarda ya, por si se cierra el juego */
  give(s) {
    const f = s.f || {}, mine = this.has(s); save.coins += (f.coins || 0) + (mine ? s.dup : 0); save.letters += f.letters || 0; save.bubbles += f.bubbles || 0; if (f.box !== undefined) save.boxes.push(f.box); if (s.s && !mine) save.skins.push(s.s);
    return s.s ? mine ? `${fmt(s.dup)} flores, porque ${skinOf(s.s).name} ya es tuyo` : `a ${skinOf(s.s).name}` : s.t.replace(/¡|!/g, '');
  },
  spin() {
    const st = this.star, L = this.list(); if (this.busy || !st && !this.ready()) return; if (st && save.coins < STAR_COST) { this.won = null; const f = STAR_COST - save.coins; $('w-msg').textContent = f === 1 ? 'Te falta 1 flor' : `Te faltan ${fmt(f)} flores`; replay($('w-msg'), 'pop'); Sound.play('no'); return; }
    this.busy = true; this.won = null; if (st) save.coins -= STAR_COST; else save.wheel = today(); const saldo = [save.coins, save.letters]; let r = Math.random() * L.reduce((a, s) => a + s.w, 0), i = 0; while ((r -= L[i].w) > 0 && i < L.length - 1) i++; const s = L[i], fresh = !!s.s && !this.has(s), text = this.give(s); save.tot.ruleta = (save.tot.ruleta || 0) + 1; store();
    this.draw(); if (st) $('w-saldo').innerHTML = `${icon('flor')}<b>${fmt(saldo[0])}</b>${icon('carta')}<b>${fmt(saldo[1])}</b>`; if (st) Sound.play('buy');
    const A = 360 / L.length, from = this.turn, to = from - from % 360 + 360 * 6 + (360 - i * A) + rnd(-.36, .36) * A, T0 = performance.now(), D = calm ? 1200 : st ? 5400 : 4600, d = $('w-disco'); $('w-girar').hidden = true; $('w-msg').textContent = '¡Girando!'; let tick = 0;
    const go = now => { const k = clamp((now - T0) / D, 0, 1), a = lerp(from, to, 1 - (1 - k) ** 3.4); d.style.transform = `rotate(${a}deg)`; const n = Math.floor((a + A / 2) / A); if (n !== tick) { tick = n; Sound.play('lane'); replay($('w-aguja'), 'toc'); } if (k < 1) { requestAnimationFrame(go); return; } this.turn = to % 360; this.busy = false; this.won = text; this.draw(); replay($('w-msg'), 'pop'); Sound.play('mission'); Sound.play('power'); parts.burst(0, 1.2, 0, C_PARTY, 60, 6); $('w-luces').classList.add('va'); setTimeout(() => $('w-luces').classList.remove('va'), 2600); if (fresh) this.prize(s); }; requestAnimationFrame(go);
  },
  /* salió un ajolote nuevo: se muestra en grande, con destellos si es Galaxia */
  prize(s) {
    if (document.body.dataset.view !== 'ruleta') return; const big = s.s === 'galaxia', e = $('w-premio'); this.last = s.s; e.classList.toggle('gordo', big); $('w-quien').innerHTML = fig('s:' + s.s) + Array.from({ length: big ? 22 : 9 }, (_, i) => `<i class="destello" style="left:${(i * 37 % 97).toFixed(0)}%;top:${(i * 61 % 91).toFixed(0)}%;--z:${9 + i * 7 % 16}px;animation-delay:${(i * .17 % 1.7).toFixed(2)}s"></i>`).join('');
    $('w-nombre').textContent = `¡${skinOf(s.s).name}!`; $('w-lema').textContent = big ? 'Ganaste el premio mayor' : 'Ajolote nuevo'; e.hidden = false; replay(e, 'entra'); $('w-usar').focus({ preventScroll: true }); if (big) { Sound.yay(); parts.burst(0, 1.4, 0, C_PARTY, 160, 9); }
  },
  wearIt() { if (!this.last || !save.skins.includes(this.last)) return; save.skin = this.last; wear(save.skin); store(); $('w-premio').hidden = true; DO.back(); Menu.dance(2.4); }
};

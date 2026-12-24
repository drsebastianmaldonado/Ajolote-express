'use strict';
/* Mecánicas especiales: un tramo propio en cada mundo. La pista normal deja libre ese tramo
   (ver spawnTrack) y aquí se construye, se juega y se premia. También vive aquí la fiesta de récord. */

/* ---------- Piezas ---------- */
const PARCEL = [['#e0334f', '#ffd24a'], ['#1277b8', '#ffffff'], ['#3aa655', '#ffe08a']];
const PROPS = { // el resto de las piezas está en mechfx.js
  nieveTabla: { make: b => { plate(b, surfShape(.33, 1.15, 4), .08, '#23173f', 0); plate(b, surfShape(.3, 1.1, 4), .05, '#ff5d8f', .03); for (let i = 0; i < 5; i++) b.add(box(.5, .02, .1, .01), ['#ffc42e', '#ffffff', '#14b1a8', '#ffffff', '#ffc42e'][i], [0, .062, -.34 + i * .17], { r: [0, .5, 0] }); for (const k of [-1, 1]) b.add(box(.36, .09, .16, .03), '#23173f', [0, .09, k * .42]); } },
  podio: { make: b => { b.add(cyl(1.5, 1.7, .42, 28), '#3f9e4f', [0, .12, 0]); b.add(cyl(1.36, 1.36, .05, 28), '#7ed05f', [0, .34, 0]); b.add(box(1.7, .62, 1.5, .08), '#e0334f', [0, .66, 0]); b.add(box(.22, .65, 1.53, .02), '#ffd24a', [0, .66, 0]); b.add(box(1.73, .65, .22, .02), '#ffd24a', [0, .66, 0]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; flower(b, [Math.cos(a) * 1.42, .42, Math.sin(a) * 1.42], .2, ['#ff9a12', '#ff5d8f', '#ffffff'][i % 3], '#ffe08a', [-.9, Math.PI / 2 - a, 0], .25); } } },
  trofeo: { make: b => { for (let i = 0; i < 34; i++) { const t = i / 33, a = t * TAU * 2.1, r = .42 * (1 - t * .86); b.add(ball(1, 9), i % 4 ? '#ffc42e' : '#fff0a8', [Math.cos(a) * r, Math.sin(a) * r + .1, t * .24], { s: .19 * (1 - t * .5), glow: .55 }); } b.add(cyl(.1, .24, .3, 14), '#ffb01c', [0, -.45, 0], { glow: .3 }); b.add(box(.6, .16, .44, .05), '#8a3fa8', [0, -.65, 0]); } }
};

/* mira del meteoro: arcos, cruz y punto central */
function markGeo() {
  const P = [], I = [], tri = g => { const b = P.length / 3, a = g.attributes.position; for (let i = 0; i < a.count; i++) P.push(a.getX(i), a.getY(i), a.getZ(i)); for (const i of g.index.array) I.push(b + i); };
  for (let i = 0; i < 4; i++) { tri(new T.RingGeometry(.9, 1.1, 10, 1, i * Math.PI / 2 + .25, 1.07)); tri(new T.PlaneGeometry(.12, .36).translate(0, .78, 0).rotateZ(i * Math.PI / 2)); } tri(new T.RingGeometry(.5, .57, 26)); tri(new T.CircleGeometry(.15, 12));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.rotateX(-Math.PI / 2); return g;
}

/* ---------- Tramos ---------- */
const CEIL = 8; // altura del techo en la cueva
const Mech = {
  cur: null, things: [], flip: 0, done: 0, total: 0, swing: null, carry: -1, carryM: null, mesh: null, board: null, trick: null, tricks: 0, shown: false, rocks: 0,
  INFO: [
    ['Nenúfares saltarines', 'Pisa los nenúfares para volar', v => v * 6.6], ['Reparto exprés', 'Toma un paquete y llévalo al buzón de su color', v => v * 9.6], ['Cadena de faroles', 'Enciende todos los faroles', v => v * 7.2], ['Vuelo en lianas', 'Pasa por los aros dorados para columpiarte', v => v * 9.2],
    ['¡Gravedad al revés!', 'Ahora corres por el techo', v => v * 8], ['¡Erupción!', 'Cuidado con las marcas rojas', v => v * 8.5], ['¡Pista de snowboard!', 'En el aire, salta o agáchate para hacer trucos', v => v > MAX_V + 2 ? v * 16 : clamp(v * 17, 380, 640)]
  ],
  len(z, v) { return Math.round(this.INFO[z][2](v)); },
  /* ¿hay un tramo especial cerca? Evita que coincida con eventos y potenciadores de vuelo */
  near() { return this.cur && G.dist > this.cur.a - 170 && G.dist < this.cur.b + 10; },
  active() { return this.cur && G.dist >= this.cur.a && G.dist < this.cur.b; },
  snow() { return this.cur && this.cur.z === 6 && G.dist > this.cur.a - 2 && G.dist < this.cur.b + 2; },
  clear() {
    this.things.forEach(t => Pool.put(t.m)); this.things = []; this.cur = null; this.swing = null; this.carry = -1; this.trick = null; this.shown = false; this.flip = 0; this.undecorate();
    if (this.carryM) { Pool.put(this.carryM); this.carryM = null; } if (this.mesh) { world.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } if (this.board) this.board.visible = false;
  },
  put(id, lane, d, y = 0, o = {}) { const m = Pool.get('o:' + id); m.position.set(lane * LANE, y, -d); const t = { m, id, lane, d, y, hit: false, ...o }; this.things.push(t); return t; },
  build(z, a, L, v) {
    this.clear(); this.cur = { z, a, b: a + L, L, v }; this.done = 0; this.total = 0; this.tricks = 0; this.rocks = 0;
    [this.lirios, this.reparto, this.faroles, this.lianas, this.techo, this.volcan, this.pista][z].call(this, a, L, v); this.decorate(z, a, L, v);
  },

  /* 0 · Nenúfares: cada uno te lanza justo hasta el siguiente */
  lirios(a, L, v) {
    const VY = 16.4, hop = v * (2 * VY / GRAV + .16); let l = 0;
    for (let i = 0; i < 6; i++) { const d = a + 8 + i * hop; this.put('lirio', l, d); this.total++; const n = l === 0 ? pick([-1, 1]) : pick([0, 0, l]); const T0 = i < 5 ? hop / v : 2 * VY / GRAV, V0 = GRAV * T0 / 2; for (let k = 1; k < 8; k++) { const t = k / 8 * T0; coins.push({ x: lerp(l, n, smooth(clamp((k - 1) / 2.5, 0, 1))) * LANE, y: .75 + V0 * t - GRAV * t * t / 2, d: d + v * t, f: 0, arc0: d }); } if (i < 5) for (const q of [-1, 0, 1]) if (q !== l && q !== n && Math.random() < .7) addObs('low2', q, d + hop * .62); l = n; }
  },
  /* 1 · Reparto: tres paquetes, tres buzones mezclados */
  reparto(a, L, v) {
    for (let r = 0; r < 3; r++) { const d = a + 6 + r * v * 3.15, A = L3(), B = L3(); A.forEach((l, i) => this.put('paquete' + i, l, d, 1.05, { kind: i, round: r, spin: 1 })); B.forEach((l, i) => this.put('buzon' + i, l, d + v * 1.95, 0, { kind: i, round: r })); coinLine(pick([-1, 0, 1]), d + v * .7, 4); this.total++; }
  },
  /* 2 · Faroles en zigzag, algunos a la altura de un salto */
  faroles(a, L, v) {
    let l = pick([-1, 0, 1]); for (let i = 0; i < 10; i++) { const hi = i % 3 === 2; this.put('farolApagado', l, a + 6 + i * v * .66, hi ? 2.95 : 1.25, { hi }); this.total++; if (!hi) coinLine(l, a + 6 + i * v * .66 + v * .18, 2); l = l === 0 ? pick([-1, 1]) : pick([0, 0, l]); }
  },
  /* 3 · Lianas: el aro te engancha, el columpio te eleva y te suelta hacia el siguiente */
  lianas(a, L, v) {
    const S = 1.05, step = v * (S + .74); let l = 0;
    for (let i = 0; i < 5; i++) { const d = a + 6 + i * step, n = l === 0 ? pick([-1, 1]) : pick([0, 0, l]); this.put('liana', l, d, 0, { pivot: d + v * S / 2, rope: true }); this.put('agarre', l, d, 2.1, { grab: true, rope0: this.things[this.things.length - 1] }); this.total++; for (let k = 1; k < 7; k++) { const t = k / 6; coins.push({ x: lerp(l, n, smooth(t * 1.2)) * LANE, y: this.swingY(t) + .75, d: d + v * S * t, f: 0 }); } for (const q of [-1, 0, 1]) addObs('idolo', q, d + v * S * .52); l = n; }
  },
  swingY(t) { return 1.5 - Math.sin(t * Math.PI) * .25 + t * t * 2.9; },
  /* 4 · Techo: misma física de siempre, dibujada cabeza abajo */
  techo(a, L, v) {
    this.put('portalGrav', 0, a + 2, 0); this.put('portalGrav', 0, a + L - 4, 0); for (let d = a + 6; d < a + L - 8; d += 20) this.put('techo', 0, d, CEIL);
    let d = a + v * 1.5; while (d < a + L - v * 1.35) { const free = pick([-1, 0, 1]), all = Math.random() < .35; for (const l of [-1, 0, 1]) if (l !== free || all) { const id = pick(['lowCueva', 'lowCueva', 'highCueva']); addObs(id, l, d); const o = obs[obs.length - 1]; o.flip = true; o.m.position.y = CEIL; o.m.rotation.z = Math.PI; if (all && l === free && OBST[id].kind === 'low') coinArc(l, d, v); } if (!all) coinLine(free, d - 5, 6); d += v * 1.05; }
    for (const c of coins) if (c.d >= a && c.d <= a + L) c.up = true;
  },
  /* 5 · Erupción: las rocas se crean sobre la marcha en step */
  volcan(a, L, v) { for (let d = a + 10; d < a + L - 10; d += 26) coinLine(pick([-1, 0, 1]), d, 5); },
  /* 6 · Pista de nieve: sube, y baja con ondas y tres rampas gigantes */
  pista(a, L, v) {
    const c = this.cur; c.kick = [.26, .5, .74].map(k => a + L * k); const g = this.snowGeo(a, L); this.mesh = new T.Mesh(g, SNOW); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.position.z = -a; world.add(this.mesh);
    this.put('meta', 0, a + 44, this.H(a + 44)); this.put('meta', 0, a + L - 26, this.H(a + L - 26));
    let l = 0; for (let d = a + 56; d < a + L - 40; d += v * .72) {
      const k = c.kick.find(q => d > q - 22 && d < q + v * 1.5); if (k) { if (d < k - 8) continue; if (!c['arc' + k]) { c['arc' + k] = 1; for (let i = 1; i < 9; i++) { const t = i / 9 * 1.12; coin(0, k + v * 1.12 * t, this.H(k - .1) + 17.5 * t - GRAV * t * t / 2 + .9); } } continue; }
      l = l === 0 ? pick([-1, 1]) : pick([0, -l]); this.put('puerta', l, d, this.H(d), { gate: true }); this.total++; coin(l, d, this.H(d) + .8);
      const q = pick([-1, 0, 1].filter(i => i !== l)), e = d + v * .16; if (Math.random() < .75) { addObs('bolaPista', q, e); const o = obs[obs.length - 1]; o.base = this.H(e); o.m.position.y = o.base; }
    }
  },
  H(d) {
    const c = this.cur, u = d - c.a, L = c.L; if (u <= 0 || u >= L) return 0;
    const up = smooth(u / 40), s = clamp((u - 40) / (L - 40), 0, 1), end = clamp((L - u) / 22, 0, 1); let h = up * lerp(9.5, 1.2, s) + Math.sin((u - 40) * .085) * .55 * up * end; h *= smooth(end);
    for (const k of c.kick) { const r = d - (k - 15); if (r > 0 && d < k) h += 2.5 * (r / 15) ** 2; } return h;
  },
  snowGeo(a, L) {
    const P = [], C = [], Gl = [], I = [], xs = [-12, -9, -7.2, -6.2, -5.5, -4.9, -4.3, -3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75, 4.3, 4.9, 5.5, 6.2, 7.2, 9, 12], ds = []; for (let d = 0; d <= L; d += 1.5) ds.push(d); for (const k of this.cur.kick) ds.push(k - a - .02, k - a + .02); ds.push(L); ds.sort((p, q) => p - q);
    const A = C3('#ffffff'), B = C3('#b4d9f4'), E = C3('#6fb0e0');
    ds.forEach((d, i) => { const h = this.H(a + d); xs.forEach((x, j) => { const ax = Math.abs(x), lip = ax > 3.8 && ax < 7.3 ? Math.min(1, h * .5) * (ax > 5 ? 1.7 : .7) * (ax > 7 ? .4 : 1) : 0; P.push(x, ax > 11 ? -.5 : ax > 8 ? h * .62 + lip : h + lip + .03 + (ax > 7 ? Math.sin(d * .4 + x) * .2 : 0), -d); const st = ax === 1.25 ? mix3(A, B, .6) : ax > 5 ? mix3(A, B, .5 + .5 * Math.sin(d * .7)) : A; C.push(...(ax > 10 ? E : st)); Gl.push(0); if (i && j) { const n = xs.length, q = i * n + j; I.push(q - n - 1, q - n, q, q - n - 1, q, q - 1); } }); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(Gl, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  ground() { return this.snow() ? this.H(G.dist) : 0; },

  prize(n, text) { stats.coins += n; G.score += 600 * baseMult(); Sound.play('mission'); toast(text); hint(`+${n} flores`); parts.burst(P.x, P.y + 1, -1, C_PARTY, 30, 7, .14, .9); },
  after(t) { return this.things.filter(o => o.id === t.id && !o.hit && o.d > t.d + 2).sort((p, q) => p.d - q.d)[0]; },
  /* las flores de este salto se acomodan a tu vuelo real, que depende de la velocidad que lleves */
  fitCoins(d0) { const a = coins.filter(c => c.arc0 === d0), T = 2 * P.vy / GRAV; a.forEach((c, k) => { const t = (k + 1) / (a.length + 1) * T; c.d = G.dist + G.speed * t; c.y = .75 + P.vy * t - GRAV * t * t / 2; }); },
  jumpLaunch(vy) { Object.assign(P, { vy, ground: false, slide: 0, queued: 0, flip: false }); lotl.flip = 0; },
  /* Trucos de snowboard: devuelve true si la tecla se usó para un truco */
  doTrick(a) {
    if (!this.snow() || P.ground || (a !== 'up' && a !== 'down')) return false;
    if (!this.trick) { this.trick = { k: a, t: 0 }; Sound.play('jump'); } return true;
  },
  step(dt) {
    const c = this.cur; if (!c) return;
    if (G.dist > c.b + 14) { this.clear(); return; } if (G.dist < c.a) return;
    if (!this.shown) {
      this.shown = true; const [t, h] = c.info || this.INFO[c.z]; toast(t); hint(h, c.z === 5); Sound.play('power'); $('t-evento').firstElementChild.textContent = ['Nenúfares', 'Reparto', 'Faroles', 'Lianas', 'Techo', 'Erupción', 'Pista'][c.z] || (c.info || this.INFO[c.z])[3];
      if (Events.id) Events.end(); if (P.flying) { timers.papalote = 0; P.flying = false; P.vy = 0; P.ground = false; } P.grace = Math.max(P.grace, .6);
    }
    this.flip = c.z === 4 ? damp(this.flip, G.dist > c.a + 2 && G.dist < c.b - 4 ? 1 : 0, 7, dt) : 0;
    const py = P.y + .75;
    for (const t of this.things) {
      if (t.hit) continue; const r = t.d - G.dist, on = Math.abs(P.x - t.lane * LANE) < 1.2;
      if (t.id === 'lirio') { if (Math.abs(r) < .9 && on && P.y < .9 && P.vy <= 0) { t.hit = true; t.pop = 1; this.done++; const nx = this.after(t); this.jumpLaunch(nx ? clamp(GRAV * (nx.d - G.dist) / G.speed / 2, 9, 24) : 16.4); this.fitCoins(t.d); Sound.play('jump'); Sound.play('coin'); splash(14); for (const q of [3, 5, 7.5]) FX.wave(t.lane * LANE, .12, t.d, q === 5 ? PNK : YEL, q, .35 + q * .08); parts.burst(t.lane * LANE, .4, -r, [U.uFoam.value, C_PARTY[0]], 26, 8, .12, .8); if (this.done === this.total) this.prize(30, '¡Salto perfecto!'); } }
      else if (t.id.startsWith('paquete')) { if (Math.abs(r) < .9 && on && P.y < 1.6) { for (const o of this.things) if (o.round === t.round && o.id.startsWith('paquete')) o.hit = true; t.m.visible = false; this.carry = t.kind; if (this.carryM) Pool.put(this.carryM); this.carryM = Pool.get('o:paquete' + t.kind); Sound.play('letter'); FX.wave(t.lane * LANE, 1.1, t.d, PC[t.kind], 4.5, .5, HALO); parts.burst(t.lane * LANE, 1.2, -r, C_PARTY, 16, 5, .11, .6); } }
      else if (t.id.startsWith('buzon')) { if (r < .2) { t.hit = true; if (on && Math.abs(P.x - t.lane * LANE) < 1.25 && this.carry >= 0) { const ok = this.carry === t.kind; this.carry = -1; if (this.carryM) { Pool.put(this.carryM); this.carryM = null; } if (ok) { this.done++; stats.coins += 15; G.score += 300 * mult(); toast('¡Entregado! +15'); Sound.play('mission'); parts.burst(t.lane * LANE, 3, 0, C_PARTY, 40, 8, .16, 1); for (const q of [5, 8]) FX.wave(t.lane * LANE, 2.4, t.d + 1, PC[t.kind], q, .7, HALO); if (this.done === this.total) this.prize(40, '¡Cartero estrella!'); } else { Sound.play('no'); hint('Ese no era su buzón'); } } } }
      else if (t.id === 'farolApagado') { if (Math.abs(r) < 1 && on && Math.abs(py - t.y) < 1.35) { t.hit = true; this.done++; Pool.put(t.m); t.m = Pool.get('o:farolVivo'); t.m.position.set(t.lane * LANE, t.y, -t.d); t.rise = true; Sound.play('coin'); Sound.play('letter'); stats.coins += 1; G.score += 60 * mult(); parts.burst(t.lane * LANE, t.y, -r, C_GOLD, 18, 5, .1, .7); FX.wave(t.lane * LANE, t.y, t.d, ORA, 4.5, .55, HALO); FX.wave(t.lane * LANE, .1, t.d, YEL, 7, .8); if (this.done === this.total) this.release(); if (this.done === this.total) this.prize(50, '¡Todo encendido!'); } }
      else if (t.grab) { if (Math.abs(r) < .9 && on && !this.swing && P.y < 5.5) { t.hit = true; t.m.visible = false; this.done++; this.swing = { t: 0, rope: t.rope0, y0: P.y, dur: clamp(2 * (t.rope0.pivot - t.d) / G.speed, .6, 1.8), next: this.after(t) }; P.ground = false; P.slide = 0; Sound.play('jump'); Sound.play('slide'); FX.wave(t.lane * LANE, 2.1, t.d, YEL, 4.5, .5, HALO); parts.burst(t.lane * LANE, 2.2, -r, [lin('#7ac850'), C_GOLD[0]], 20, 5, .13, .8); if (this.done === this.total) this.last = true; } }
      else if (t.gate) { if (r < .1) { t.hit = true; if (on && P.y < t.y + 2.2) { this.done++; stats.coins += 2; G.score += 80 * mult(); Sound.play('coin'); parts.burst(t.lane * LANE, t.y + 1.2, 0, C_PARTY, 14, 5, .11, .6); } } }
    }
    if (c.z === 5) this.erupt(dt, c);
    if (c.z === 6) this.ride(dt, c);
  },
  /* Columpio: controla la altura mientras dura; devuelve true si tomó el control */
  swinging(dt) {
    const s = this.swing; if (!s) return false; s.t += dt / s.dur; if (s.t >= 1) { const T = s.next ? (s.next.d - G.dist) / G.speed : 0; this.swing = null; this.jumpLaunch(T > .1 ? clamp(GRAV * T / 2 - 3 / T, 1, 15) : 8.5); if (this.last) { this.last = false; this.prize(40, '¡Rey de las lianas!'); } return true; }
    P.y = lerp(s.y0, this.swingY(s.t), smooth(s.t * 5)); P.vy = 0; P.ground = false; return true;
  },
  erupt(dt, c) {
    if ((this.rocks -= dt) <= 0 && G.dist < c.b - G.speed * 2) {
      this.rocks = lerp(.82, .6, Math.min(1, (G.speed - START_V) / (MAX_V - START_V))); const free = pick([-1, 0, 1]), n = Math.random() < .5 ? 1 : 2, d = G.dist + G.speed * 1.75;
      for (const l of shuffle([-1, 0, 1].filter(q => q !== free)).slice(0, n)) { const m = Pool.get('o:meteoro'); m.visible = false; obs.push({ type: 'small', kind: 'low', id: 'meteoro', y0: 0, y1: .85, lane: l, d, m, sky: 1 }); }
      if (Math.random() < .5) Sound.play('land');
    }
    for (const o of obs) if (o.sky > 0) { o.sky = Math.max(0, (o.d - G.dist - G.speed * .62) / (G.speed * 1.13)); if (o.sky === 0) { Pool.put(o.m); o.m = Pool.get('o:roca'); o.m.position.set(o.lane * LANE, 0, -o.d); o.sky = -1; if (!calm) G.shake = Math.max(G.shake, .16); Sound.play('land'); parts.burst(o.lane * LANE, .3, -(o.d - G.dist), [C_GOLD[1], C_WOOD[1], U.uFoam.value], 26, 9, .18, .8); for (const q of [5, 9]) FX.wave(o.lane * LANE, .14, o.d, q > 5 ? RED : YEL, q, .4 + q * .05); for (let i = 0; i < 8; i++) parts.emit(o.lane * LANE + rnd(-.6, .6), .4, -(o.d - G.dist), rnd(-1, 1), rnd(3, 6), 0, C_PARTY[3], rnd(.2, .42), .9, 2); } }
    if (G.dist > c.b - 4 && !c.won) { c.won = true; this.prize(35, '¡Sobreviviste!'); }
  },
  ride(dt, c) {
    const before = G.dist - G.speed * 1.12 * dt * 1.6;
    for (const k of c.kick) if (before < k && G.dist >= k && !c['k' + k] && P.y < this.H(k - .1) + .6) { c['k' + k] = 1; this.jumpLaunch(17.5); Sound.play('jump'); for (const q of [6, 10]) FX.wave(P.x, this.H(k - .1) + .2, k, CYA, q, .6); parts.burst(P.x, P.y + .3, 0, C_PARTY, 34, 8, .15, .9); toast(pick(['¡A volar!', '¡Gran salto!', '¡Más alto!'])); }
    if (this.trick) { const q = this.trick; q.t += dt / q.dur; if (q.t >= 1) { this.trick = null; this.tricks++; const n = this.tricks; G.score += 150 * mult(); stats.coins += 3; hint(`${q.name} · ${n} ${n > 1 ? 'trucos' : 'truco'}`); Sound.play('letter'); } else if (P.ground) this.trick = null; }
    if (P.ground) for (let i = 0; i < 2; i++) parts.emit(P.x + rnd(-.4, .4), P.y + .1, rnd(.2, .9), rnd(-2.2, 2.2), rnd(1, 3.2), rnd(1, 5), C_PARTY[3], rnd(.07, .15), .5);
    if (G.dist > c.b - 24 && !c.won) { c.won = true; this.prize(20 + this.tricks * 5 + this.done * 2, '¡Bajada completa!'); }
  },
  bar() { return this.active() ? clamp((this.cur.b - G.dist) / this.cur.L, .01, 1) : 0; },
  draw(dt) {
    const c = this.cur; if (!this.board) { this.board = new T.Mesh(Pool.def('o:nieveTabla'), SOFT); this.board.castShadow = true; this.board.frustumCulled = false; scene.add(this.board); }
    const sn = !!this.snow() && G.state !== 'menu' && !G.podium; this.board.visible = sn;
    if (sn) { const root = lotl.root; this.board.position.set(P.x, P.y + .07, 0); const sl = P.ground ? Math.atan2(this.H(G.dist + .6) - this.H(G.dist - .6), 1.2) : clamp(P.vy * .03, -.4, .4); this.board.rotation.set(sl, 0, clamp(P.x - P.lane * LANE, -1, 1) * .4); this.board.scale.setScalar(1.15); if (this.trick) { const a = smooth(this.trick.t) * TAU; if (this.trick.k === 'up') { root.rotation.y += a; this.board.rotation.y = a; } else { root.rotation.x = -a; this.board.rotation.x = -a; const uy = .95 - .95 * Math.cos(a), uz = .95 * Math.sin(a); for (const m of [root, this.board]) { m.position.y += uy; m.position.z += uz; } } } }
    if (this.carryM) { this.carryM.position.set(P.x, P.y + 2.55 + Math.sin(G.t * 9) * .06, -G.dist); this.carryM.rotation.y = G.t * 2; this.carryM.scale.setScalar(.8); }
    for (const t of this.things) {
      if (t.spin && !t.hit) { t.m.rotation.y = G.t * 2.2; t.m.position.y = t.y + Math.sin(G.t * 3 + t.lane) * .12; } if (t.id.startsWith('paquete') && t.hit) t.m.visible = false;
      if (t.id === 'lirio') { t.pop = Math.max(0, (t.pop || 0) - dt * 2); t.m.scale.set(1 + t.pop * .25 * Math.sin(t.pop * 14), 1 - t.pop * .5 * Math.cos(t.pop * 14), 1 + t.pop * .25 * Math.sin(t.pop * 14)); t.m.position.y = Math.sin(G.t * 2 + t.d) * .04; }
      if (t.id === 'farolApagado') { if (t.rise) { t.y += dt * 3.2; t.m.position.x += Math.sin(G.t * 2 + t.d) * dt * .6; t.d += G.speed * dt * .8; t.m.position.z = -t.d; } t.m.position.y = t.y + Math.sin(G.t * 2.4 + t.d) * .1; }
      if (t.rope) this.rope(t); if (t.id === 'portalGrav') t.m.rotation.z = 0;
    }
    for (const o of obs) if (o.sky > 0) { const r = o.d - G.dist, k = o.sky; o.m.visible = k < .8; o.m.position.set(o.lane * LANE + k * 9, .6 + k * 34, -(o.d + k * 10)); o.m.rotation.z = -.25; const a = G.t * 12; if (Math.random() < .5) parts.emit(o.lane * LANE + Math.cos(a) * 1, .12, -r + Math.sin(a) * 1, 0, rnd(.3, 1), 0, C_WOOD[1], .13, .35, 0); }
    this.marks(); this.effects(dt);
  },
  /* aros rojos donde caerá cada roca */
  pool: null,
  marks() {
    if (!this.pool) this.pool = Array.from({ length: 6 }, () => { const m = new T.Mesh(markGeo(), bendy(new T.MeshBasicMaterial({ color: lin('#ff2f4b'), transparent: true, depthWrite: false }), 'mark')); m.frustumCulled = false; scene.add(m); return m; });
    let i = 0; for (const o of obs) if (o.sky > 0 && i < 6) { const m = this.pool[i++]; m.visible = true; m.position.set(o.lane * LANE, .1, -(o.d - G.dist)); m.scale.setScalar(1 + o.sky * 1.1); m.rotation.y = G.t * 3; m.material.opacity = .55 + .4 * Math.sin(G.t * 18); } for (; i < 6; i++) this.pool[i].visible = false;
  },
  rope(t) {
    const top = [t.lane * LANE, 10.8, -(t.pivot - G.dist)], S = this.swing && this.swing.rope === t, v = this.cur.v; let h; if (S) { t.used = true; h = [P.x, P.y + 2.1, 0]; t.last = null; } else if (t.used) { const e = G.dist - t.pivot; h = [t.lane * LANE, 5, -(t.pivot - G.dist) - 3 * Math.cos(e * .08)]; } else h = [t.lane * LANE, 2.4, -(t.d - G.dist)];
    const d = new V3(h[0] - top[0], h[1] - top[1], h[2] - top[2]), L = d.length(); t.m.position.set(top[0], top[1], top[2] - G.dist); t.m.quaternion.setFromUnitVectors(new V3(0, -1, 0), d.normalize()); t.m.scale.set(2.4, L, 2.4);
  }
};

/* ---------- Fiesta de récord ---------- */
const Party = {
  t: 0, old: 0, now: 0, podio: null, cup: null, fire: 0, hit: false,
  start(old, now) {
    Object.assign(this, { t: 0, old, now, fire: .2, hit: false }); const leg = Route.at(G.dist); Route.legs = [{ z: leg.z, time: leg.time, a: 0, b: 900, m: true }]; resetWorld(false);
    Object.assign(P, { x: 0, y: .98, lane: 0, vy: 0, ground: true, slide: 0, shield: 0, grace: 0, flying: false, air: false, chase: 0, turbo: 0, stumble: 0 });
    G.state = 'record'; G.podium = true; G.cam = 0; G.speed = START_V; heronShow = 0; heron.z = 13; lotl.root.rotation.set(0, 0, 0);
    if (!this.podio) { this.podio = new T.Mesh(Pool.def('o:podio'), SOFT); this.cup = new T.Mesh(Pool.def('o:trofeo'), SOFT); for (const m of [this.podio, this.cup]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); } }
    $('x-old').textContent = old ? `Antes: ${fmt(old)}` : '¡Tu primer récord!'; $('x-num').textContent = fmt(old); $('x-sello').classList.remove('cae', 'matasello'); show('record'); Sound.setMusic(.34); Sound.play('power');
  },
  step(dt) {
    this.t += dt; const k = clamp((this.t - .75) / 1.6, 0, 1); if (this.t > .35) $('x-sello').classList.add('cae');
    if (this.t > .62 && !this.hit) { this.hit = true; G.shake = .35; Sound.play('bump'); Sound.play('mission'); for (let i = 0; i < 3; i++) parts.burst(rnd(-1.5, 1.5), 2.5, rnd(-1, 1), C_PARTY, 26, 7, .13, 1.2, 8); }
    $('x-num').textContent = fmt(lerp(this.old, this.now, 1 - (1 - k) ** 3)); if (k > 0 && k < 1 && Math.random() < .35) Sound.play('coin'); if (k === 1) $('x-sello').classList.add('matasello');
    if ((this.fire -= dt) <= 0 && this.t > .8) { this.fire = rnd(.28, .6); const c = pick(C_PARTY), x = rnd(-12, 12), y = rnd(6, 12), z = rnd(13, 24); for (let i = 0; i < 30; i++) { const a = rnd(0, TAU), u = rnd(-1, 1), r = Math.sqrt(1 - u * u), q = rnd(6, 8); parts.emit(x, y, z, Math.cos(a) * r * q, u * q + 1, Math.sin(a) * r * q, i % 5 ? c : C_PARTY[3], rnd(.2, .34), rnd(.8, 1.3), 6); } if (Math.random() < .5) Sound.play('pop'); }
    if (Math.random() < .4) parts.emit(rnd(-4, 4), 5, rnd(-1, 4), rnd(-.6, .6), -1, 0, pick(C_PARTY), .09, 2.2, .6);
  },
  draw() {
    const on = !!G.podium; if (!this.podio) return; this.podio.visible = this.cup.visible = on; if (!on) return;
    this.podio.position.y = Math.sin(G.t * 1.6) * .03; const h = lotl.body.position.y; this.cup.position.set(Math.sin(G.t * 3.4) * .1, P.y + 1.95 + h * 1.1, 0); this.cup.rotation.y = Math.PI + G.t * 2.2; this.cup.scale.setScalar(.95);
  }
};

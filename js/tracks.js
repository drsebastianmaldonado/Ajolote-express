'use strict';
/* Pistas de snowboard del canal nevado. Salen al azar, sin repetir la anterior.
   kick = rampas gigantes, como fracción del largo de la pista. */
const TRACKS = [
  { id: 'pinos', name: 'Bajada de los Pinos', hint: 'En el aire, ↑ y ↓ hacen trucos', kick: [.26, .5, .74] },
  { id: 'tubo', name: 'Medio Tubo de la Luna', hint: 'Sube por las paredes para juntar flores', kick: [.38, .72] },
  { id: 'rieles', name: 'Rieles del Glaciar', hint: 'Súbete a las barandas y deslízate', kick: [.34, .8] },
  { id: 'canon', name: 'Cañón de Hielo', hint: 'Vuela sobre las grietas', kick: [.2, .4, .6, .8] }
];
const RAIL_H = 1.15, WALL_H = 1.75; // altura de las barandas y de las paredes del medio tubo en los carriles laterales

Object.assign(PROPS, {
  /* Tramo de baranda de 3 m; el origen va en la nieve */
  riel: { make: b => { b.add(cyl(.1, .1, 3.1, 10), '#ffc42e', [0, RAIL_H - .1, -1.5], { r: [Math.PI / 2, 0, 0], glow: .45, shade: 1 }); b.add(cyl(.045, .045, 3.1, 8), '#fff6e4', [0, RAIL_H + .005, -1.5], { r: [Math.PI / 2, 0, 0], glow: .6, shade: 1 }); for (const z of [-.5, -2.3]) { b.add(box(.12, RAIL_H, .12, .03), '#1277b8', [0, RAIL_H / 2 - .08, z]); b.add(box(.7, .12, .3, .04), '#23173f', [0, .04, z]); for (const k of [-1, 1]) b.add(box(.07, .55, .07, .02), '#1277b8', [k * .16, .3, z], { r: [0, 0, k * .5] }); } } },
  rielRampa: { make: b => { b.add(box(1.5, .12, 3.2, .04), '#8fd4f5', [0, RAIL_H / 2 - .06, -1.5], { r: [Math.atan2(RAIL_H, 3), 0, 0], glow: .15 }); for (let i = 0; i < 3; i++) for (const k of [-1, 1]) b.add(box(.5, .05, .16, .02), '#ff8a1c', [k * .17, .2 + i * .36, -.55 - i * .92], { r: [Math.atan2(RAIL_H, 3), k * .7, 0], glow: .9, shade: 1 }); for (const k of [-1, 1]) { b.add(cyl(.05, .06, 1.5, 8), '#e0334f', [k * .85, .7, -.1]); b.add(ball(1, 8), '#ffd24a', [k * .85, 1.5, -.1], { s: .12, glow: 1 }); } } },
  /* Puerta de luna creciente con estrellas */
  luna: { make: b => {
    surface(b, (u, v) => { const a = -.5 + u * (Math.PI + 1), w = Math.sin(u * Math.PI) ** .7 * 1.15 + .05, q = v * TAU, r = 6.1 + Math.cos(q) * w * .62; return [[Math.cos(a) * r, 1.2 + Math.sin(a) * r, Math.sin(q) * w * .5], [...mix3(C3('#ffd98a'), C3('#fffbe0'), .5 + .5 * Math.cos(q)), .75]]; }, 40, 12);
    for (let i = 0; i < 7; i++) { const a = .35 + i * .41, y = 8.6 - (i % 2) * .7 + Math.sin(a) * .5, x = (i - 3) * 1.35; b.add(slab(.015, 1 + (i % 3) * .4, .015), '#fff6e4', [x, y - .55, 0]); b.add(prism([[0, .3], [.08, .08], [.3, 0], [.08, -.08], [0, -.3], [-.08, -.08], [-.3, 0], [-.08, .08]], .12), i % 2 ? '#8fe8ff' : '#ffe08a', [x, y - 1.3 - (i % 3) * .3, 0], { glow: 1.2, shade: 1 }); }
  } },
  farolNieve: { make: b => { b.add(cyl(.06, .1, 1.9, 8), '#4a3a7a', [0, .95, 0]); b.add(ball(1, 12), '#8fe8ff', [0, 2.05, 0], { s: [.24, .3, .24], glow: 1.3 }); b.add(ring(.27, .03, 14), '#ffffff', [0, 2.05, 0], { glow: .8 }); b.add(ball(1, 9), '#ffffff', [0, 2.36, 0], { s: [.2, .08, .2] }); b.add(ball(1, 9), '#ffffff', [0, .05, 0], { s: [.42, .18, .42] }); } },
  /* Pared del cañón: bloques de hielo, nieve encima y carámbanos */
  paredHielo: { make: b => { for (const k of [-1, 1]) { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) boulder(b, false, k * (7.3 + j * 1.5 + Math.sin(i * 3 + j) * .4), 1.1 + j * 3 + Math.cos(i * 2) * .5, -1.2 - i * 2.4, [1.9, 2.6, 1.9], ['#4fa6dc', '#7cc6ee', '#3b8fcb', '#a5ddf7'][(i + j * 2) % 4]); for (let i = 0; i < 3; i++) b.add(ball(1, 10), '#ffffff', [k * 8.7, 6.4 + Math.sin(i * 2) * .3, -1.6 - i * 3], { s: [2.2, .7, 2], shade: .85 }); for (let i = 0; i < 3; i++) crystal(b, k * 6.2, .6, -1.5 - i * 3, .18, 1.1 + (i % 2) * .5, '#a9e8ff', .15, k * .35, .9); } } },
  glaciar: { make: b => { cluster(b, false, 0, 0, 0, 1.5, 0); b.add(ball(1, 10), '#ffffff', [0, 0, 0], { s: [1.5, .35, 1.4], shade: .9 }); boulder(b, false, .9, .3, .7, [.7, .6, .7], '#7cc6ee'); } }
});

const trackBase = { decorate: Mech.decorate, ride: Mech.ride, draw: Mech.draw, effects: Mech.effects };
Object.assign(Mech, {
  lastTrack: -1, roll: 0, onRail: null,
  /* Altura de la nieve en el metro d y a x del centro */
  H(d, x = 0) {
    const c = this.cur, u = d - c.a, L = c.L, id = c.track && c.track.id; if (u <= 0 || u >= L) return 0;
    const up = smooth(u / 40), s = clamp((u - 40) / (L - 40), 0, 1), end = clamp((L - u) / 22, 0, 1), amp = id === 'pinos' ? .55 : .32;
    let h = up * lerp(id === 'canon' ? 11 : 9.5, 1.2, s) + Math.sin((u - 40) * .085) * amp * up * end, flat = 1;
    for (const k of c.kick) { const r = d - (k - 15); if (r > 0 && d < k) h += 2.5 * (r / 15) ** 2; if (id === 'tubo') flat = Math.min(flat, smooth((Math.abs(d - k + 4) - 14) / 12)); if (id === 'canon' && d >= k && d < k + c.gap) h -= Math.max(0, h - .5) * .82 * Math.min(1, (d - k) / 1.2, (k + c.gap - d) / 1.2); }
    if (id === 'tubo') h += WALL_H * (Math.min(Math.abs(x), 3.9) / LANE) ** 2 * flat * smooth((u - 34) / 16) * smooth((L - u - 20) / 16);
    return h * smooth(end);
  },
  railAt(d, x) { const c = this.cur; if (!c || !c.rails) return null; return c.rails.find(r => d >= r.a && d <= r.b && Math.abs(x - r.lane * LANE) < .8) || null; },
  ground() { if (!this.snow()) return 0; const h = this.H(G.dist, P.x), r = this.railAt(G.dist, P.x); return r ? h + RAIL_H * Math.min(1, (G.dist - r.a) / 3) : h; },

  pista(a, L, v) {
    const c = this.cur; let n; do n = Math.random() * TRACKS.length | 0; while (n === this.lastTrack); if (this.force !== undefined) n = this.force; this.lastTrack = n;
    const tr = c.track = TRACKS[n], id = tr.id; c.kick = tr.kick.map(k => a + L * k); c.gap = v * .5; c.rails = null; this.INFO[6][0] = tr.name; this.INFO[6][1] = tr.hint;
    const g = this.snowGeo(a, L); this.mesh = new T.Mesh(g, SNOW); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.position.z = -a; world.add(this.mesh);
    this.put('meta', 0, a + 44, this.H(a + 44)); this.put('meta', 0, a + L - 26, this.H(a + L - 26));
    const flower = (l, d, y = .8) => coin(l, d, this.H(d, l * LANE) + y), gate = (l, d) => { this.put('puerta', l, d, this.H(d, l * LANE), { gate: true }); this.total++; flower(l, d); };
    const ice = (l, d) => { addObs('bolaPista', l, d); const o = obs[obs.length - 1]; o.base = this.H(d, l * LANE); o.m.position.y = o.base; };
    const near = d => c.kick.find(k => d > k - 24 && d < k + v * 1.5), side = l => l === 0 ? pick([-1, 1]) : pick([0, -l]);
    for (const k of c.kick) { const top = this.H(k - .05), l = pick([-1, 0, 1]); for (let i = 1; i < 10; i++) { const t = i / 10 * 1.1; coins.push({ x: lerp(0, l, smooth(t)) * LANE, y: top + 17.5 * t - GRAV * t * t / 2 + .9, d: k + v * 1.12 * t, f: 0 }); } }
    let l = 0;
    if (id === 'pinos') for (let d = a + 58; d < a + L - 40; d += v * .74) { if (near(d)) continue; l = side(l); gate(l, d); if (Math.random() < .75) ice(pick([-1, 0, 1].filter(i => i !== l)), d + v * .16); }
    else if (id === 'tubo') { // flores que suben y bajan por las paredes
      let w = pick([-1, 1]); for (let d = a + 60; d < a + L - 44; d += v * 1.05) { if (near(d) || near(d + v * .7)) continue; for (let i = 0; i < 9; i++) { const e = d + i * v * .085, x = w * LANE * Math.sin((i + .5) / 9 * Math.PI) ** .6; coins.push({ x, y: this.H(e, x) + .8, d: e, f: 0 }); } gate(w, d + v * .36); if (Math.random() < .7) ice(0, d + v * .42); w = -w; }
    } else if (id === 'rieles') {
      c.rails = []; l = pick([-1, 0, 1]); for (let d = a + 58; d < a + L - 60;) { const len = Math.round(v * rnd(.75, 1.15) / 3) * 3, e = d + len; if (near(d) || near(e + v * .3) || c.kick.some(k => k > d && k < e)) { d += 6; continue; } c.rails.push({ lane: l, a: d, b: e }); this.total++; for (let q = d + 4; q < e; q += 2.2) coin(l, q, this.H(q) + RAIL_H + .75); for (const o of shuffle([-1, 0, 1].filter(i => i !== l)).slice(0, 1 + (Math.random() < .5))) ice(o, d + len * rnd(.35, .7)); d = e + v * .62; l = side(l); }
    } else for (let d = a + 60; d < a + L - 42; d += v * .62) { if (near(d)) continue; l = side(l); if (Math.random() < .55) gate(l, d); else { flower(l, d); flower(l, d + 1.7); } ice(pick([-1, 0, 1].filter(i => i !== l)), d + v * .1); }
  },
  snowGeo(a, L) {
    const c = this.cur, P = [], C = [], Gl = [], I = [], half = [0, .65, 1.25, 1.9, 2.5, 3.1, 3.75, 4.3, 4.9, 5.5, 6.2, 7.2, 9, 12], xs = [...half.slice(1).reverse().map(x => -x), ...half], ds = []; for (let d = 0; d <= L; d += 1.5) ds.push(d);
    for (const k of c.kick) { ds.push(k - a - .02, k - a + .02); if (c.track.id === 'canon') ds.push(k - a + 1.2, k - a + c.gap - 1.2, k - a + c.gap); } ds.push(L); ds.sort((p, q) => p - q);
    const A = C3('#ffffff'), B = C3('#b4d9f4'), E = C3('#6fb0e0'), D = C3('#1c6fb8'), M = C3('#8fc0f0'), canon = c.track.id === 'canon', tubo = c.track.id === 'tubo';
    ds.forEach((d, i) => {
      const h0 = this.H(a + d), edge = this.H(a + d, 3.9), hole = canon && c.kick.some(k => a + d > k + .3 && a + d < k + c.gap - .3);
      xs.forEach((x, j) => {
        const ax = Math.abs(x), lip = ax > 3.8 && ax < 7.3 ? Math.min(1, h0 * .5) * (ax > 5 ? 1.7 : .7) * (ax > 7 ? .4 : 1) : 0, h = ax <= 3.9 ? this.H(a + d, x) : edge;
        P.push(x, ax > 11 ? -.5 : ax > 8 ? h * .62 + lip : h + lip + .03 + (ax > 7 ? Math.sin(d * .4 + x) * .2 : 0), -d);
        let st = ax > 5 ? mix3(A, B, .5 + .5 * Math.sin(d * .7)) : ax === 1.25 ? mix3(A, B, .6) : A; if (tubo && ax > 1.5 && ax < 5) st = mix3(A, M, .25 + .35 * (Math.floor(d / 6) % 2)); if (canon) st = mix3(st, E, .22); if (hole) st = D; C.push(...(ax > 10 ? E : st)); Gl.push(0);
        if (i && j) { const n = xs.length, q = i * n + j; I.push(q - n - 1, q - n, q, q - n - 1, q, q - 1); }
      });
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('glow', new T.Float32BufferAttribute(Gl, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  decorate(z, a, L, v) {
    if (z !== 6) { trackBase.decorate.call(this, z, a, L, v); return; } this.ready();
    const c = this.cur, id = c.track.id, tilt = (d, w) => Math.atan2(this.H(d + w) - this.H(d), w), busy = d => c.kick.some(k => d > k - 12 && d < k + Math.max(4, id === 'canon' ? c.gap + 2 : 0)), edge = d => this.H(d, 3.9);
    for (const k of c.kick) { for (let i = 0; i < 4; i++) { const d = k - 12.4 + i * 3.4; this.deco('flecha', 0, d, this.H(d) + .06, { rx: tilt(d - .8, 1.6), shadow: false }); } if (id !== 'canon') for (const q of [-1, 1]) this.deco('publico', q * 7.6, k + (q > 0 ? -3 : 7), this.H(k + 6) + .5, { ry: -q * 1.05 }); }
    if (id !== 'canon') for (let d = a + 30; d < a + L - 34; d += 9) this.deco('valla', 0, d, edge(d) + (id === 'tubo' ? .25 : 0), { rx: Math.atan2(edge(d + 9) - edge(d), 9) });
    if (id === 'pinos') { for (let d = a + 34, i = 0; d < a + L - 30; d += 9, i++) this.deco('pinoPista', (i % 2 ? 1 : -1) * (6.6 + (i % 3) * .5), d, this.H(d) - .5, { s: .85 + (i % 4) * .14, ry: i }); for (const f of [.39, .63]) if (!busy(a + L * f)) this.deco('arcoPista', 0, a + L * f, this.H(a + L * f)); }
    else if (id === 'tubo') { for (let d = a + 40, i = 0; d < a + L - 32; d += 11, i++) for (const q of [-1, 1]) this.deco('farolNieve', q * 5.6, d, edge(d) + .9, { lamp: 1 }); for (const f of [.16, .27, .53, .62, .88]) { const d = a + L * f; if (!busy(d)) this.deco('luna', 0, d, this.H(d), { moon: 1 }); } }
    else if (id === 'rieles') { for (const r of c.rails) { const x = r.lane * LANE; this.deco('rielRampa', x, r.a, this.H(r.a), { rx: tilt(r.a, 3) }); for (let d = r.a + 3; d < r.b - .5; d += 3) this.deco('riel', x, d, this.H(d), { rx: tilt(d, 3) }); } for (let d = a + 36, i = 0; d < a + L - 30; d += 12, i++) this.deco('glaciar', (i % 2 ? 1 : -1) * (6.9 + (i % 3) * .4), d, this.H(d) - .3, { s: .85 + (i % 3) * .2, ry: i * 1.7 }); }
    else { for (let d = a + 46; d < a + L - 34; d += 9.4) this.deco('paredHielo', 0, d, this.H(d) - 1.3, { shadow: false, rx: tilt(d, 9) }); for (const f of [.11, .3, .5, .7, .9]) { const d = a + L * f; if (!busy(d)) this.deco('arcoPista', 0, d, this.H(d)); } }
  },
  ride(dt, c) {
    // barandas: chispas, puntos y un saltito al final
    const r = P.ground ? this.railAt(G.dist, P.x) : null;
    if (r) { if (this.onRail !== r) { this.onRail = r; Sound.play('roof'); if (!r.hit) { r.hit = true; this.done++; hint('¡Riel!'); } } G.score += 60 * dt * mult(); if (G.dist - r.a > 2) { for (let i = 0; i < 3; i++) parts.emit(P.x + rnd(-.1, .1), P.y + .05, .3, rnd(-2.6, 2.6), rnd(1, 4), rnd(4, 10), pick(C_GOLD), rnd(.05, .11), .4, 12); if (Math.random() < dt * 9) Sound.hiss && Sound.ctx && Sound.on && Sound.hiss(Sound.ctx.currentTime, .07, { f: 5200, vol: .07, q: 3 }); } if (r.b - G.dist < G.speed * 1.12 * dt * 2.5) { this.onRail = null; this.jumpLaunch(11); Sound.play('jump'); } }
    else { if (this.onRail && P.ground) this.onRail = null; }
    // en las rampas se despega aunque vengas de un salto corto
    const before = G.dist - G.speed * 1.12 * dt * 1.6; for (const k of c.kick) if (before < k && G.dist >= k && !c['k' + k] && P.y >= this.H(k - .1) + .6 && P.y < this.H(k - .1) + 3.4) { c['k' + k] = 1; this.jumpLaunch(17.5); Sound.play('jump'); toast('¡A volar!'); }
    trackBase.ride.call(this, dt, c);
  },
  draw(dt) {
    trackBase.draw.call(this, dt); const sn = this.snow() && G.state !== 'menu' && !G.podium, root = lotl.root, keep = this.roll * Math.exp(-14 * dt);
    // en el medio tubo el cuerpo se inclina con la pared
    this.roll = sn && P.ground && !this.railAt(G.dist, P.x) ? Math.atan2(this.H(G.dist, P.x + .3) - this.H(G.dist, P.x - .3), .6) * .85 : damp(this.roll, 0, 9, dt); if (Math.abs(this.roll) > .001 || Math.abs(keep) > .001) { root.rotation.z += this.roll - keep; if (sn) this.board.rotation.z += this.roll; }
    if (sn && this.railAt(G.dist, P.x) && P.ground) this.board.rotation.y = damp(this.board.rotation.y, 1.2, 14, dt);
  },
  effects(dt) {
    const c = this.cur; if (c && c.z === 6 && this.ribbon && G.state !== 'menu' && !G.podium) {
      for (const o of this.things) { const r = o.d - G.dist; if (r < -4 || r > 72) continue; if (o.lamp) { FX.glow(o.m.position.x, o.y + 2.05, -r, 2.6, CYA, .6); FX.add(o.m.position.x * .78, o.y - .2, -r, 4, 4, FLAT, CYA, .22); } if (o.moon) FX.glow(0, o.y + 7, -r, 11, YEL, .3); }
      if (c.track.id === 'canon') for (const k of c.kick) { const r = k + c.gap / 2 - G.dist; if (r > -8 && r < 80) { for (let i = -1; i < 2; i++) FX.add(i * 2.6, this.H(k + c.gap / 2), -r, 3.4, 9, BEAM, CYA, .34); FX.add(0, this.H(k + c.gap / 2) + .4, -r, 9, c.gap, FLAT, CYA, .6); } }
      const rail = P.ground && this.railAt(G.dist, P.x); if (rail) { FX.glow(P.x, P.y + .1, .2, 2, YEL, .9); FX.glow(P.x, P.y + .05, .9, 1.2, ORA, .8); }
      if (c.rails) for (const r of c.rails) { const s = r.a - G.dist; if (s > 0 && s < 70) { FX.add(r.lane * LANE, this.H(r.a) + .15, -s, 2.6, 3.4, FLAT, YEL, .5 + .3 * Math.sin(G.t * 7)); } }
    }
    trackBase.effects.call(this, dt);
  }
});

/* ---------- Mortales y trucos ----------
   Cada truco describe su giro: axis = eje, turns = vueltas. 'pose' son trucos de postura, sin vuelta completa.
   Todo gira alrededor del centro del cuerpo, no de los pies. */
const STUNTS = {
  adelante: { name: 'Mortal adelante', axis: [-1, 0, 0], turns: 1 }, atras: { name: 'Mortal atrás', axis: [1, 0, 0], turns: 1 }, rueda: { name: 'Rueda', axis: [0, 0, 1], turns: 1 }, giro: { name: 'Giro 360', axis: [0, 1, 0], turns: 1 },
  tornillo: { name: 'Tornillo', axis: [-.75, .66, 0], turns: 1 }, giro720: { name: 'Giro 720', axis: [0, 1, 0], turns: 2, long: 1.3 }, doble: { name: 'Doble mortal', axis: [1, 0, 0], turns: 2, long: 1.45 }, remolino: { name: 'Remolino', axis: [.5, .7, .5], turns: 1, long: 1.15 },
  agarre: { name: 'Agarre de tabla', pose: 'agarre', long: 1.1 }, volador: { name: 'Ajolote volador', pose: 'volador', long: 1.2 }
};
const JUMP_FLIPS = ['adelante', 'atras', 'rueda', 'giro', 'tornillo'], SNOW_UP = ['giro', 'giro720', 'rueda', 'remolino', 'tornillo'], SNOW_DOWN = ['atras', 'doble', 'agarre', 'volador', 'adelante'];
const Stunts = {
  last: '', saved: null, q: new T.Quaternion(),
  choose(list) { const id = pick(list.filter(i => i !== this.last)); this.last = id; return id; },
  /* A veces, al saltar, un mortal que dura casi todo el salto */
  onJump(vy) { if (Mech.snow() || Math.random() > .5) return null; return { id: this.choose(JUMP_FLIPS), t: 0, dur: clamp(2 * vy / GRAV * .86, .45, 1.1) }; },
  /* Truco de nieve: los largos solo si queda aire suficiente */
  onSnow(list) { const air = (P.vy + Math.sqrt(Math.max(0, P.vy ** 2 + 2 * GRAV * Math.max(0, P.y - Mech.H(G.dist, P.x))))) / GRAV, fit = list.filter(i => .5 * (STUNTS[i].long || 1) < air - .06); if (!fit.length) return null; const id = this.choose(fit.length > 1 ? fit : [...fit, ...fit]) || fit[0]; return { id, k: id, name: STUNTS[id].name, t: 0, dur: .5 * (STUNTS[id].long || 1) }; },
  restore() { if (!this.saved) return; lotl.root.rotation.copy(this.saved); this.saved = null; },
  apply(dt) {
    let s = null; if (Mech.trick) s = Mech.trick; else if (mode === 'jump' && P.flip && !P.ground) { s = P.flip; if (G.state === 'play') s.t = Math.min(1, s.t + dt / s.dur); } if (!s || s.t <= 0 || s.t >= 1) return;
    const root = lotl.root, d = STUNTS[s.id], k = smooth(s.t), bell = Math.sin(s.t * Math.PI), up = 1 - 2 * Mech.flip; this.saved = root.rotation.clone();
    if (d.pose === 'agarre') this.q.setFromEuler(new T.Euler(.35 * bell, .9 * bell, .55 * bell)); else if (d.pose === 'volador') this.q.setFromEuler(new T.Euler(-1.15 * bell, 0, Math.sin(s.t * TAU) * .25)); else this.q.setFromAxisAngle(new V3(...d.axis).normalize(), k * TAU * d.turns);
    const pivot = new V3(root.position.x, root.position.y + .95 * up, root.position.z); for (const m of [root, Mech.board, Board.mesh]) { if (!m || !m.visible) continue; m.position.sub(pivot).applyQuaternion(this.q).add(pivot); m.quaternion.premultiply(this.q); }
    // brazos y piernas acompañan: recogidos al girar, a la tabla en el agarre, estirados al volar
    const L = lotl, set = (o, v) => { o.rotation.x = lerp(o.rotation.x, v, bell * .85); }; if (d.pose === 'agarre') { set(L.arms[0], -.5); set(L.arms[1], 2.6); L.legs.forEach(l => { set(l, 1.35); set(l.userData.bend, -1.7); }); } else if (d.pose === 'volador') { L.arms.forEach(a => set(a, 2.95)); L.legs.forEach(l => { set(l, -.35); set(l.userData.bend, -.15); }); } else if (d.axis[1] < .9) { L.arms.forEach(a => set(a, 1.1)); L.legs.forEach(l => { set(l, 1.5); set(l.userData.bend, -1.9); }); } else L.arms.forEach((a, i) => { a.rotation.z = lerp(a.rotation.z, (i ? 1 : -1) * 1.35, bell); });
    if (s.t > .1 && s.t < .9 && Math.random() < .5) { const a = rnd(0, TAU); parts.emit(root.position.x + Math.cos(a) * .7, pivot.y + Math.sin(a) * .7, .2, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 3, pick(C_GOLD), .07, .4, 1); }
  }
};
{
  const draw = Mech.draw, launch = Mech.jumpLaunch, ride = Mech.ride;
  Mech.draw = function (dt) { const t = this.trick; this.trick = null; draw.call(this, dt); this.trick = t; if (G.state !== 'menu' && !G.podium) Stunts.apply(dt); };
  Mech.jumpLaunch = function (vy) { launch.call(this, vy); P.flip = Stunts.onJump(vy); if (this.snow() && vy > 10 && !this.trick && Math.random() < .5) this.trick = Stunts.onSnow([...SNOW_UP, ...SNOW_DOWN]); };
  Mech.doTrick = function (a) { if (!this.snow() || P.ground || (a !== 'up' && a !== 'down')) return false; if (!this.trick) { this.trick = Stunts.onSnow(a === 'up' ? SNOW_UP : SNOW_DOWN); if (this.trick) Sound.play('jump'); } return true; };
  // en la nieve, un salto normal también puede traer truco
  Mech.hop = function () { if (this.snow() && Math.random() < .5) this.trick = Stunts.onSnow([...SNOW_UP, ...SNOW_DOWN]); };
}

'use strict';
/* Carrito de mina: segundo tramo especial de la cueva. Tres vías que suben y bajan como una montaña rusa.
   Cambias de vía, saltas los rieles rotos y te agachas bajo las vigas. */
const CAVE = 4, MINE = 104; // MINE es un número propio para que no se mezcle con las reglas del techo
Object.assign(PROPS, {
  carrito: { make: b => { // el frente mira a -Z
    b.add(box(1.56, .12, 2.1, .05), '#4a3a5c', [0, .34, 0]); for (const k of [-1, 1]) { b.add(box(.1, .78, 2.16, .04), '#7d86b8', [k * .76, .74, 0], { r: [0, 0, k * -.1] }); for (let i = 0; i < 4; i++) b.add(box(.06, .8, .1, .02), '#ffc42e', [k * .83, .74, -.84 + i * .56], { r: [0, 0, k * -.1], glow: .15 }); for (const z of [-.66, .66]) { b.add(cyl(.3, .3, .12, 20), '#2a2440', [k * .72, .3, z], { r: [0, 0, Math.PI / 2] }); b.add(cyl(.19, .19, .14, 16), '#ffc42e', [k * .72, .3, z], { r: [0, 0, Math.PI / 2], glow: .25 }); b.add(cyl(.06, .06, .17, 10), '#2a2440', [k * .72, .3, z], { r: [0, 0, Math.PI / 2] }); } b.add(box(.2, .1, 2.3, .04), '#c8a0ff', [k * .82, 1.13, 0], { glow: .4 }); }
    for (const z of [-1, 1]) { b.add(box(1.6, .78, .1, .04), '#6a72a8', [0, .74, z * 1.04], { r: [z * .08, 0, 0] }); b.add(box(1.82, .1, .2, .04), '#c8a0ff', [0, 1.13, z * 1.08], { glow: .4 }); } b.add(prism(star5(.24, .1), .06), '#ffd24a', [0, .74, 1.12], { glow: .7 });
    b.add(cyl(.24, .2, .22, 18), '#ffc42e', [0, .95, -1.18], { r: [Math.PI / 2, 0, 0] }); b.add(ball(1, 14), '#fff6c8', [0, .95, -1.3], { s: [.19, .19, .08], glow: 1.8 }); for (let i = 0; i < 5; i++) crystal(b, -.52 + i * .26, .55, .82, .1, .42 + (i % 3) * .16, GEMS[i % 4], .25, (i - 2) * -.12, 1.1); } },
  gemaMina: { make: b => { b.add(cyl(.01, .34, .42, 6), '#ff9ff0', [0, .21, 0], { glow: 1 }); b.add(cyl(.34, .01, .5, 6), '#c86bff', [0, -.25, 0], { glow: .9 }); b.add(ring(.46, .03, 24), '#ffffff', [0, 0, 0], { r: [Math.PI / 2, 0, 0], glow: 1.4 }); } },
  entradaMina: { make: b => { for (const k of [-1, 1]) { b.add(box(.6, 6.2, .7, .1), '#7a5238', [k * 4.5, 3, 0]); b.add(box(.7, .24, .8, .05), '#ffc42e', [k * 4.5, 4.4, 0], { glow: .3 }); paperLamp(b, k * 3.7, 4.7, .2, '#ffc95a', 1.3); } b.add(box(10.4, .7, .8, .1), '#8f6244', [0, 6.2, 0]); b.add(box(4.4, 1.2, .24, .1), '#4a3a5c', [0, 6.3, .5]); for (const k of [-1, 1]) { b.tube([[k * .7, 5.95, .68], [-k * .55, 6.75, .68]], .07, .07, '#8a5430', '#c98f55', { seg: 1, rad: 7 }); b.tube([[-k * .95, 6.55, .68], [-k * .55, 6.8, .68], [-k * .2, 6.82, .68]], .06, .04, '#dfe6ff', '#dfe6ff', { seg: 5, rad: 6, glow0: .4, glow1: .4 }); } for (const k of [-1, 1]) crystal(b, k * 1.7, 6, .66, .13, .5, GEMS[k > 0 ? 1 : 0], 0, 0, 1.2); } }
});
Object.assign(OBST, {
  rielRoto: { kind: 'minaBajo', z: MINE, y0: 0, y1: .85, make: b => { for (const k of [-1, 1]) { b.tube([[k * .5, .12, .9], [k * .52, .2, .3], [k * .66, .62, -.1]], .07, .05, '#c9cfe8', '#8f96c0', { seg: 6, rad: 6 }); b.add(box(.12, .7, .12, .03), '#7a5238', [k * .92, .35, 0]); b.add(ball(1, 9), '#ff3f5f', [k * .92, .8, 0], { s: .12, glow: 1.7 }); } for (let i = 0; i < 6; i++) b.add(box(.3, .2, .1, .02), i % 2 ? '#ffffff' : '#ff5d3a', [-.75 + i * .3, .56, 0], { glow: .5 }); boulder(b, 0, 0, .1, .3, [.4, .22, .35], PURPLE_ROCK[0]); } },
  vigaMina: { kind: 'minaAlto', z: MINE, y0: 1.35, y1: 4, make: b => { for (const k of [-1, 1]) b.add(box(.2, 3.4, .26, .05), '#7a5238', [k * 1.12, 1.7, 0]); b.add(box(2.5, .5, .4, .08), '#8f6244', [0, 2.15, 0]); for (let i = 0; i < 7; i++) b.add(prism([[-.14, -.2], [.04, -.2], [.14, .2], [-.04, .2]], .44), i % 2 ? '#23173f' : '#ffc42e', [-.95 + i * .32, 2.15, 0], { glow: i % 2 ? 0 : .7 }); b.add(box(2.5, .3, .34, .06), '#7a5238', [0, 3.2, 0]); for (let i = 0; i < 4; i++) crystal(b, -.75 + i * .5, 1.95, 0, .08, .34, GEMS[i], Math.PI, 0, 1.2); } },
  derrumbe: { kind: 'muro', z: MINE, y0: 0, y1: 4, make: b => { for (const [x, y, z, s] of [[0, .6, 0, 1], [-.6, .4, .3, .6], [.62, .45, .1, .65], [.1, 1.55, -.1, .8], [-.35, 2.3, 0, .55], [.4, 2.35, .05, .5]]) boulder(b, 0, x, y, z, [s, s * .85, s * .9], PURPLE_ROCK[(x * 5 + 9 | 0) % 3]); cluster(b, false, .1, 2.4, .1, .65, 2); cluster(b, true, -.55, .9, .6, .45, 0); b.add(prism([[-.4, -.32], [.4, -.32], [0, .38]], .08), '#ffc42e', [0, 1.5, .92], { glow: .9 }); b.add(box(.09, .3, .1, .02), '#23173f', [0, 1.53, .97]); b.add(ball(1, 7), '#23173f', [0, 1.28, .97], { s: .06 }); } }
});
const Mina = {
  cart: null, tilt: 0, hop: 0, lane: 0, scream: 0,
  len(v) { return Math.round(v * 12.5 + 100); }, on() { const c = Mech.cur; return c && c.cart && G.dist >= c.a && G.dist < c.b ? c : null; },
  H(d) { const c = Mech.cur; if (!c || !c.cart) return 0; const u = d - c.a; if (u <= 0 || u >= c.L) return 0; return smooth(u / 46) * smooth((c.L - u) / 42) * (4.1 + 2.1 * Math.sin(u * .066 - 1) + .9 * Math.sin(u * .023 + 1)); },
  build(a, L, v) {
    const c = this.cur; c.cart = true; c.info = ['¡Carrito de mina!', 'Cambia de vía, salta y agáchate', null, 'Carrito']; const H = u => Mina.H(a + u), b = new Geo();
    for (let i = 0; i < L / 1.7; i++) { const u = i * 1.7, h = H(u), r = Math.atan2(H(u + .5) - H(u - .5), 1); for (const l of [-1, 0, 1]) b.add(slab(1.7, .12, .42), (i + l) % 3 ? '#8a5e40' : '#74492f', [l * LANE, h - .06, -u], { r: [r, 0, 0] }); if (i % 7 === 3 && h > 1) { for (const k of [-1, 1]) { b.add(cyl(.12, .16, h + 1, 6), '#6b4433', [k * 2.9, (h - 1) / 2 - .2, -u]); b.add(cyl(.06, .06, Math.hypot(5.8, h * .6), 5), '#6b4433', [0, h * .5, -u], { r: [0, 0, k * (Math.PI / 2 - Math.atan2(h * .6, 5.8))] }); } b.add(slab(7, .22, .26), '#7a5238', [0, h - .26, -u]); } if (i % 12 === 6) for (const k of [-1, 1]) { b.add(cyl(.05, .07, 1.5, 6), '#7a5238', [k * 3.85, h + .6, -u]); b.add(ball(1, 9), '#ffd98a', [k * 3.85, h + 1.45, -u], { s: [.17, .22, .17], glow: 1.6 }); } }
    const A = C3('#dfe6ff'), B = C3('#7f88b8'), n = Math.ceil(L / 1.8); for (const l of [-1, 0, 1]) for (const k of [-1, 1]) surface(b, (p, q) => { const u = p * L, s = (q - .5) * 2, e = Math.abs(s) > .9; return [[l * LANE + k * .55 + s * .055, H(u) + (e ? .02 : .14), -u], [...(e ? B : A), e ? .05 : .45]]; }, n, 3);
    this.mesh = b.mesh(false, MAT); this.mesh.position.z = -a; world.add(this.mesh); this.put('entradaMina', 0, a + 12, H(12)); this.put('entradaMina', 0, a + L - 14, H(L - 14));
    const V = v * 1.15, ob = (id, l, d) => { addObs(id, l, d); const o = obs[obs.length - 1]; o.base = Mina.H(d); o.m.position.y = o.base; o.m.rotation.x = Math.atan2(Mina.H(d + .6) - Mina.H(d - .6), 1.2); }, line = (l, d, m, y = .75) => { for (let i = 0; i < m; i++) coin(l, d + i * 1.8, Mina.H(d + i * 1.8) + y); };
    let l = 0, d = a + 52, last = 0; line(0, a + 8, 10); while (d < a + L - 52) {
      let k; do k = Math.random() * 4 | 0; while (k === last && k > 1); last = k; if (k < 2) { const f = l === 0 ? pick([-1, 1]) : pick([0, 0, -l]); for (const q of [-1, 0, 1]) if (q !== f) ob(Math.random() < .7 ? 'derrumbe' : 'rielRoto', q, d); line(f, d - 5, 5); this.put('gemaMina', f, d + V * .34, Mina.H(d + V * .34) + 1.15, { gem: 1 }); this.total++; l = f; }
      else if (k === 2) { for (const q of [-1, 0, 1]) ob(q === l || Math.random() < .65 ? 'rielRoto' : 'derrumbe', q, d); for (let i = -2; i < 3; i++) { const t = JUMP_V / GRAV + i * .11, e = d + i * .11 * V; coin(l, e, Mina.H(d - JUMP_V / GRAV * V) + .75 + JUMP_V * t - GRAV * t * t / 2); } }
      else { for (const q of [-1, 0, 1]) ob(q === l || Math.random() < .75 ? 'vigaMina' : 'derrumbe', q, d); line(l, d - 3, 4, .5); } d += V * 1.04;
    }
    for (let i = scn.length - 1; i >= 0; i--) if (SCN[scn[i].id].over && scn[i].at > a - 8 && scn[i].at < c.b + 8) { Pool.put(scn[i].m); scn.splice(i, 1); }
  },
  step(dt, c) {
    for (const t of this.things) if (t.gem && !t.hit && Math.abs(t.d - G.dist) < 1 && Math.abs(P.x - t.lane * LANE) < 1.2 && Math.abs(P.y + .9 - t.y) < 1.7) { t.hit = true; t.m.visible = false; this.done++; stats.coins += 3; G.score += 60 * mult(); Sound.play('letter'); FX.wave(P.x, t.y, t.d, VIO, 4.5, .5, HALO); parts.burst(P.x, t.y, 0, [lin('#ff9ff0'), lin('#c86bff'), C_PARTY[3]], 16, 5, .1, .6); }
    if (!c.won && G.dist > c.b - 5) { c.won = true; stats.mina = (stats.mina || 0) + 1; this.prize(this.done === this.total ? 50 : 30, this.done === this.total ? '¡Minero estrella!' : '¡Fin del viaje!'); }
  },
  slope() { return Math.atan2(Mina.H(G.dist + 1) - Mina.H(G.dist - 1), 2); },
  mode() { return !P.ground ? 'jump' : this.slope() < -.09 ? 'fiesta' : 'glide'; },
  fx(dt, c, t) {
    const M = Mina, on = !!M.on(); if (!M.cart) { M.cart = new T.Mesh(Pool.def('o:carrito'), MAT); M.cart.castShadow = true; M.cart.frustumCulled = false; scene.add(M.cart); } const C = M.cart; C.visible = on && G.state !== 'revive';
    for (const o of this.things) if (o.gem && !o.hit) { const r = o.d - G.dist; if (r < 80 && r > -5) { o.m.rotation.y = t * 2.5; o.m.position.y = o.y + Math.sin(t * 3 + o.d) * .1; FX.glow(o.lane * LANE, o.y, -r, 2.4, VIO, .6); } } for (const o of obs) if (o.id === 'rielRoto') { const r = o.d - G.dist; if (r > 0 && r < 70) for (const k of [-1, 1]) FX.glow(o.lane * LANE + k * .92, o.base + .8, -r, 1.3, RED, .6 + .4 * Math.sin(t * 12)); }
    if (!on) return; if (P.lane !== M.lane) { M.lane = P.lane; M.hop = .28; } M.hop = Math.max(0, M.hop - dt); const s = M.slope(), lean = clamp(P.lane * LANE - P.x, -1, 1), up = Math.sin(M.hop / .28 * Math.PI) * .3, shake = P.ground ? Math.sin(t * 47) * .018 : 0; M.tilt = damp(M.tilt, P.ground ? s : clamp(P.vy * .03, -.35, .35), 12, dt);
    C.position.set(P.x, P.y + up + shake, 0); C.rotation.set(M.tilt, -lean * .28, -lean * .2); const R = lotl.root; R.position.y = P.y + up + shake + (P.slide > 0 ? -.05 : .4); R.rotation.x = M.tilt; R.rotation.y = -lean * .3; blob.visible = false;
    FX.glow(P.x, P.y + 1, -1.5, 1.8, YEL, .9); for (let i = 1; i < 6; i++) FX.glow(P.x, M0(G.dist + i * 2.6) + .5, -i * 2.6, 1.6 + i * .7, YEL, .2); if (P.ground && G.state === 'play') for (const k of [-1, 1]) if (Math.random() < (M.hop > 0 ? .9 : .4)) parts.emit(P.x + k * .6, P.y + .12, .5, k * rnd(.5, 2.5), rnd(.8, 3), rnd(3, 8), pick(C_GOLD), rnd(.03, .07), .35, 9);
    if (s < -.12 && M.scream <= 0 && G.state === 'play') { M.scream = 5; Sound.yay(); } M.scream -= dt; if (P.ground && (M.clac = (M.clac || 0) - dt) <= 0) { M.clac = .13; Sound.clac(); }
  }
};
const M0 = d => Mina.H(d);
NEWMECH[MINE] = Mina; Mech.INFO[MINE] = ['¡Carrito de mina!', '', v => Mina.len(v), 'Carrito'];
Sound.clac = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.hiss(t, .03, { f: 2400, q: 3, vol: .1 }); this.hiss(t + .045, .025, { f: 1700, q: 3, vol: .07 }); };
{ const base = { build: Mech.build, ground: Mech.ground, len: Mech.len, clear: Mech.clear };
  const next = leg => { if (leg.first === undefined) leg.first = Math.random() < .5 ? 1 : 0; return ((leg.k || 0) + leg.first) % 2 === 1; };
  Object.assign(Mech, {
    twice: z => z === NEON || z === CAVE, // mundos con dos tramos especiales por visita
    high() { const c = this.cur; return !!c && !!(c.roof || c.cart); },
    len(z, v, leg) { if (z !== CAVE) return base.len.call(this, z, v, leg); const a = base.len.call(this, z, v), b = Mina.len(v); return !leg ? a + b + 230 : next(leg) ? b : a; },
    build(z, a, L, v) { if (z !== CAVE) { base.build.call(this, z, a, L, v); return; } const leg = Route.at(a), go = next(leg); leg.k = (leg.k || 0) + 1; if (!go) { base.build.call(this, z, a, L, v); return; } this.clear(); this.ready(); this.cur = { z: MINE, a, b: a + L, L, v }; this.done = this.total = this.tricks = this.rocks = 0; Mina.build.call(this, a, L, v); },
    clear() { base.clear.call(this); if (Mina.cart) Mina.cart.visible = false; },
    ground() { return this.cur && this.cur.cart ? Mina.H(G.dist) : base.ground.call(this); }
  }); }

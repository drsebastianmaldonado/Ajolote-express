'use strict';
/* Terrazas: segundo tramo especial de la ciudad del futuro. Una rampa de luz sube a los techos,
   se salta de edificio en edificio, se cruzan pasarelas angostas y taxis voladores, y se baja por un tobogán.
   Si caes en un hueco, un dron te levanta: cuenta como tropiezo, no como choque. */
const MOD = 10, ROOF_W = 11; // cada techo se arma con módulos de 10 metros

/* ---------- Piezas (el piso de cada una está en y = 0) ---------- */
const roofBase = (b, c, floor, trim) => {
  b.add(slab(ROOF_W, 13, MOD), c, [0, -6.62, 0], { glow: 2, shade: .7 }); b.add(slab(ROOF_W + .3, .26, MOD), '#2a2f6a', [0, -.13, 0]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) b.tile(-3.75 + j * 2.5, .012, -4 + i * 2, 2.4, 1.9, (i + j) % 2 ? floor[0] : floor[1], 1);
  for (const k of [-1, 1]) { b.add(slab(.22, .5, MOD), '#444a98', [k * 5.5, .22, 0]); b.add(slab(.1, .09, MOD), trim, [k * 5.5, .5, 0], { glow: 1.6 }); b.add(slab(.07, .02, MOD), trim, [k * 1.25, .02, 0], { glow: 1.1 }); b.add(slab(.12, .12, MOD), trim, [k * 5.64, -.3, 0], { glow: 1.4 }); }
};
const acUnit = (b, x, z) => { b.add(box(1.1, .9, 1.3, .06), '#c8cdf0', [x, .47, z]); b.add(cyl(.42, .42, .06, 18), '#23264f', [x, .94, z]); for (let i = 0; i < 3; i++) b.add(box(.74, .03, .1, .01), '#8f96e8', [x, .98, z], { r: [0, i * 1.05, 0] }); for (let i = 0; i < 4; i++) b.add(box(.02, .07, 1, .01), '#8f96e8', [x - Math.sign(x) * .56, .24 + i * .16, z]); };
const lounger = (b, x, z, c) => { b.add(box(.7, .1, 1.5, .04), c, [x, .34, z]); b.add(box(.7, .1, .75, .04), c, [x, .56, z - .95], { r: [.75, 0, 0] }); for (const k of [-1, 1]) for (const q of [-.5, .6]) b.add(cyl(.03, .03, .32, 5), '#e8ecff', [x + k * .28, .16, z + q]); };
Object.assign(PROPS, {
  terraza0: { make: b => { // jardín con guirnalda de luces
    roofBase(b, '#4a52b4', ['#3a4090', '#444a9c'], NEO[0]); for (const k of [-1, 1]) { b.add(box(.9, .5, 4.2, .08), '#2a2f6a', [k * 4.75, .26, k * 1.6]); b.leaves([k * 4.75, .75, k * 1.6], [.45, .35, 2], 90, .34, ['#2eff9a', '#1fae7a', '#ff9fe0'], { glow: .45, min: -.1 }); b.add(cyl(.05, .07, 3.4, 7), '#8f96e8', [k * 5.2, 1.7, -k * 3.6]); } neoTree(b, false, -4.8, -3.4, 1.7, ['#ff7ad0', '#b03fa8', '#ffb8ec']); } },
  terraza1: { make: b => { // piscina de azotea y reposeras
    roofBase(b, '#5a48b8', ['#4a3f98', '#5448a8'], NEO[1]); b.add(box(1.4, .34, 5, .1), '#e8ecff', [4.6, .16, -.8]); b.add(box(1.1, .06, 4.6, .03), '#2fd8ff', [4.6, .33, -.8], { glow: .9 }); lounger(b, -4.6, 1.6, '#ff5d9a'); lounger(b, -4.6, -1.6, '#ffc42e'); b.add(cyl(.04, .04, 2.1, 6), '#e8ecff', [-4.9, 1.05, .1]); b.add(cyl(.05, 1.05, .45, 10), NEO[3], [-4.9, 2.2, .1], { glow: .3 }); b.add(ball(1, 12), '#ff5d9a', [4.6, .52, .6], { s: [.3, .22, .3], glow: .2 }); } },
  terraza2: { make: b => { // máquinas, tanque de agua y antena
    roofBase(b, '#3f5ab0', ['#34407e', '#3c4a90'], NEO[3]); acUnit(b, 4.7, 2.8); acUnit(b, 4.7, .9); for (let i = 0; i < 3; i++) b.add(cyl(.05, .05, 1, 6), '#8f96e8', [-4.7 + (i - 1) * .45, .5, -2.6 + (i % 2) * .7]); b.add(cyl(.72, .72, 1.5, 16), '#b86a4a', [-4.7, 1.75, -2.4]); b.add(cyl(.05, .8, .5, 16), '#8a4a3a', [-4.7, 2.75, -2.4]); for (const y of [1.2, 1.75, 2.3]) b.add(ring(.73, .035, 18), '#ffc42e', [-4.7, y, -2.4], { r: [Math.PI / 2, 0, 0], glow: .3 }); b.add(cyl(.03, .07, 4.4, 6), '#8f96e8', [4.9, 2.2, -3.4]); b.add(ball(1, 8), '#ff3f5f', [4.9, 4.4, -3.4], { s: .12, glow: 1.7 }); for (let i = 0; i < 3; i++) b.add(box(1 - i * .25, .04, .04, .01), '#8f96e8', [4.9, 2.6 + i * .5, -3.4]); b.tube([[-5, .12, 4.6], [-5, .12, 1], [-4.4, .12, .4], [-4.4, .12, -1.6]], .11, .11, '#c8cdf0', '#c8cdf0', { seg: 12, rad: 7 }); } },
  terraza3: { make: b => { // helipuerto con robot y cartel
    roofBase(b, '#4a3a9c', ['#322c74', '#3a3486'], NEO[4]); b.add(ring(3, .07, 46), '#ffd24a', [0, .03, 0], { r: [Math.PI / 2, 0, 0], s: [1, 1, .3], glow: 1 }); for (const k of [-1, 1]) b.tile(k * .72, .03, 0, .34, 2.6, '#fff0a8', 1.2); b.tile(0, .03, 0, 1.2, .34, '#fff0a8', 1.2); robot(b, 4.6, -1.5, .85, NEO[1]); b.add(box(.14, 1.9, 3.2, .05), '#14123a', [-5.2, 1.7, .4]); for (const k of [-1, 1]) { b.add(cyl(.05, .05, 1, 6), '#8f96e8', [-5.2, .5, .4 + k * 1.2]); b.add(box(.08, 1.9, .07, .02), NEO[1], [-5.1, 1.7, .4 + k * 1.6], { glow: 1.5 }); } for (let i = 0; i < 7; i++) b.add(box(.06, .35 + (i * 3 % 4) * .3, .26, .02), NEO[i % 5], [-5.1, .95 + (.35 + (i * 3 % 4) * .3) / 2, -.75 + i * .38], { glow: 1.3 }); } },
  bordeTecho: { make: b => { b.add(slab(ROOF_W + .4, .16, .34), '#ffd24a', [0, -.02, 0], { glow: 1.3 }); for (let i = 0; i < 11; i++) b.add(slab(.5, .18, .36), '#23173f', [-5 + i * 1, -.02, 0], { r: [0, .4, 0] }); for (const k of [-1, 1]) { b.add(cyl(.08, .1, 1.3, 8), '#8f96e8', [k * 5.4, .6, 0]); b.add(ball(1, 10), '#ffd24a', [k * 5.4, 1.35, 0], { s: .17, glow: 1.7 }); } } },
  pasarela: { make: b => { b.add(slab(2.1, .12, MOD), '#7fe8ff', [0, -.07, 0], { glow: .55 }); for (let i = 0; i < 5; i++) b.add(slab(2.2, .16, .16), '#e8ecff', [0, -.08, -4 + i * 2]); for (const k of [-1, 1]) { b.add(slab(.14, .24, MOD), '#444a98', [k * 1.1, -.04, 0]); b.add(slab(.07, .07, MOD), NEO[4], [k * 1.1, .12, 0], { glow: 1.7 }); } } },
  taxi: { make: b => { // taxi volador: el techo plano sirve de plataforma
    b.add(box(2.3, .9, MOD - 1, .3), '#ffc42e', [0, -.46, 0]); b.add(box(2.12, .05, MOD - 1.6, .02), '#23173f', [0, 0, 0]); for (let i = 0; i < 8; i++) b.add(box(.5, .06, .5, .01), i % 2 ? '#ffffff' : '#ffc42e', [(i % 2 ? .28 : -.28), .01, -3.4 + i * .95], { glow: .25 }); b.add(box(2.34, .34, 6.4, .1), '#8fe8ff', [0, -.3, 0], { glow: .7 }); for (const k of [-1, 1]) { for (const z of [-3, 3]) { b.add(cyl(.5, .5, .2, 16), '#23264f', [k * 1.3, -.95, z]); b.add(cyl(.4, .4, .08, 16), '#4de3ff', [k * 1.3, -1.08, z], { glow: 1.6 }); } b.add(box(.4, .16, .08, .02), '#ffffff', [k * .7, -.5, -4.52], { glow: 1.6 }); b.add(box(.4, .14, .08, .02), '#ff2f5a', [k * .7, -.5, 4.52], { glow: 1.6 }); } } },
  rampaCielo: { make: b => { b.add(slab(8, .2, 1), '#343a80', [0, -.1, 0]); for (let i = 0; i < 3; i++) b.add(slab(2.2, .05, .34), NEO[[4, 0, 4][i]], [-2.5 + i * 2.5, .02, 0], { glow: 1 }); for (const k of [-1, 1]) { b.add(slab(.2, .5, 1.04), '#444a98', [k * 4, .14, 0]); b.add(slab(.1, .1, 1.04), NEO[k > 0 ? 1 : 0], [k * 4, .42, 0], { glow: 1.6 }); } } },
  pilarCielo: { make: b => { for (const k of [-1, 1]) { b.add(slab(.4, 12, .4), '#343a80', [k * 3.4, -6.2, 0]); b.add(slab(.1, 12, .44), NEO[0], [k * 3.4, -6.2, 0], { glow: 1.2 }); } } }
});
Object.assign(OBST, {
  ductoBajo: { kind: 'techoBajo', z: NEON, y0: 0, y1: .85, make: b => { b.add(cyl(.34, .34, 2.1, 16), '#c8cdf0', [0, .42, 0], { r: [0, 0, Math.PI / 2] }); for (const k of [-.7, 0, .7]) b.add(ring(.36, .05, 18), '#ffa02e', [k, .42, 0], { r: [0, Math.PI / 2, 0], glow: .9 }); for (const k of [-1, 1]) b.add(box(.2, .3, .7, .04), '#343a80', [k * .85, .12, 0]); } },
  macetaBaja: { kind: 'techoBajo', z: NEON, y0: 0, y1: .85, make: b => { b.add(box(2.1, .5, .8, .1), '#2a2f6a', [0, .25, 0]); b.add(box(2.14, .07, .84, .03), NEO[1], [0, .48, 0], { glow: 1.5 }); b.leaves([0, .66, 0], [.95, .2, .34], 60, .26, ['#2eff9a', '#1fae7a', '#ff9fe0'], { glow: .5, min: 0 }); } },
  ropaTendida: { kind: 'techoAlto', z: NEON, y0: 1.05, y1: 3.2, make: b => { for (const k of [-1, 1]) { b.add(cyl(.07, .1, 3.2, 8), '#8f96e8', [k * 1.1, 1.6, 0]); b.add(ball(1, 8), NEO[0], [k * 1.1, 3.25, 0], { s: .12, glow: 1.6 }); } b.add(cyl(.02, .02, 2.2, 4), '#ffffff', [0, 2.95, 0], { r: [0, 0, Math.PI / 2] }); [['#ff5d9a', 1.5], ['#ffc42e', 1.1], ['#4de3ff', 1.6], ['#8dff6a', 1.25]].forEach(([c, h], i) => b.add(box(.46, h, .07, .03), c, [-.78 + i * .52, 2.92 - h / 2, 0], { glow: .3, shade: .85 })); b.add(box(2.1, .07, .07, .02), '#ffd24a', [0, 1.25, 0], { glow: 1.3 }); } },
  tanque: { kind: 'muro', z: NEON, y0: 0, y1: 4, make: b => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; b.add(cyl(.06, .08, 1, 6), '#8f96e8', [Math.cos(a) * .7, .5, Math.sin(a) * .7]); } b.add(cyl(.95, .95, 1.9, 22), '#c8704a', [0, 1.9, 0], { glow: .1 }); b.add(cyl(.06, 1.06, .6, 22), '#8a4a3a', [0, 3.15, 0]); for (const y of [1.15, 1.9, 2.65]) b.add(ring(.97, .05, 26), '#ffd24a', [0, y, 0], { r: [Math.PI / 2, 0, 0], glow: 1 }); b.add(box(.9, .6, .06, .03), '#14123a', [0, 1.95, .95]); b.add(prism([[-.3, -.2], [.3, -.2], [0, .26]], .06), '#ff3f5f', [0, 1.95, .99], { glow: 1.5 }); } },
  cajaEscalera: { kind: 'muro', z: NEON, y0: 0, y1: 4, make: b => { b.add(box(2, 2.7, 1.7, .08), '#5448b4', [0, 1.35, 0]); b.add(box(2.2, .18, 1.9, .05), '#2a2f6a', [0, 2.75, 0]); b.add(box(1, 1.9, .08, .04), '#14123a', [0, 1, .86]); b.add(box(1.2, .08, .1, .02), '#ff3f5f', [0, 2.12, .88], { glow: 1.7 }); for (const k of [-1, 1]) b.add(box(.07, 2.5, .07, .02), '#ff3f5f', [k * .98, 1.35, .86], { glow: 1.5 }); } }
});

/* ---------- Recorrido ---------- */
const Roof = {
  info: ['¡Por las terrazas!', 'Salta de techo en techo y sigue las flechas verdes', null, 'Terrazas'],
  len(v) { return Math.round(v * 14 + 96); },
  on() { const c = Mech.cur; return c && c.roof ? c : null; },
  /* piso en un punto: cada pedazo dice de dónde a dónde va, su altura y los carriles que ocupa */
  at(d, x) { const c = this.on(); if (!c) return 0; for (const s of c.segs) if (d >= s.a && d <= s.b && (!s.lanes || s.lanes.some(l => Math.abs(x - l * LANE) < 1.45))) return lerp(s.h, s.h1 === undefined ? s.h : s.h1, (d - s.a) / (s.b - s.a)); return 0; },
  build(a, L, v) {
    const c = this.cur, segs = c.segs = [], end = a + L - 46, U = 34; let d = a + U, h = 7.6, n = 0, l = 0, last = ''; c.arrows = []; c.roof = true; c.info = Roof.info; c.falls = 0;
    const slope = (p, q, h0, h1) => { segs.push({ a: p, b: q, h: h0, h1 }); const k = Math.round(q - p), r = Math.atan2(h1 - h0, q - p), st = Math.hypot(h1 - h0, q - p) / k; for (let i = 0; i < k; i++) { const t = (i + .5) / k, m = this.put('rampaCielo', 0, lerp(p, q, t), lerp(h0, h1, t)).m; m.rotation.x = r; m.scale.z = st * 1.03; } for (let i = 1; i < k / 8; i++) { const t = i * 8 / k; this.put('pilarCielo', 0, lerp(p, q, t), lerp(h0, h1, t) - .1); } };
    const ob = (id, lane, q) => { addObs(id, lane, q); const o = obs[obs.length - 1]; o.base = h; o.m.position.y = h; };
    const row = q => { // una fila de azotea: siempre queda un carril libre, o se salta o se pasa agachado
      const r = Math.random(), low = () => pick(['ductoBajo', 'macetaBaja']), wall = () => pick(['tanque', 'cajaEscalera']); if (r < .5) { const f = l === 0 ? pick([-1, 1]) : pick([0, 0, l]); for (const k of [-1, 0, 1]) if (k !== f) ob(Math.random() < .72 ? wall() : low(), k, q); coinLine(f, q - 4, 5, h + .75); l = f; } else if (r < .78) { for (const k of [-1, 0, 1]) ob(k === l || Math.random() < .6 ? low() : wall(), k, q); coinArc(l, q, v, h); } else { for (const k of [-1, 0, 1]) ob('ropaTendida', k, q); coinLine(l, q - 3, 5, h + .5); } };
    const roof = (len, rows) => { const k = Math.ceil(len / MOD), b = d + k * MOD; segs.push({ a: d, b, h }); for (let i = 0; i < k; i++) this.put('terraza' + (n + i) % 4, 0, d + (i + .5) * MOD, h); this.put('bordeTecho', 0, b - .2, h); if (n) this.put('bordeTecho', 0, d + .2, h); const free = k * MOD - v * 1.02; for (let i = 0; i < rows; i++) row(d + v * .58 + (rows > 1 ? free * i / (rows - 1) : free / 2)); n++; this.total++; d = b; };
    slope(a, d, 0, h); for (const k of [-1, 1]) for (let i = 0; i < 6; i++) coin(k, a + 5 + i * 4.6, lerp(0, h, (5 + i * 4.6) / U) + .75); roof(v * 1.25, 1);
    while (d < end - v * 3.4) {
      let kind; do kind = pick(['salto', 'salto', 'pasarela', 'taxis']); while (kind === last && kind !== 'salto'); last = kind; const h0 = h;
      if (kind === 'salto') { h = clamp(h + pick([-1.2, -.6, 0, .6, .9]), 6, 9.4); const g = v * .34; for (let i = 0; i < 5; i++) { const t = JUMP_V / GRAV + (i - 2) * .115; coin(l, d + g / 2 + (i - 2) * .115 * v, h0 + .75 + JUMP_V * t - GRAV * t * t / 2); } d += g; }
      else if (kind === 'pasarela') { const to = l === 0 ? pick([-1, 1]) : 0, two = Math.random() < .35 ? [to, to === 0 ? l : 0] : [to], k = Math.max(2, Math.round(v * .95 / MOD)), b = d + k * MOD; segs.push({ a: d - .1, b: b + .1, h, lanes: two }); for (const q of two) { for (let i = 0; i < k; i++) this.put('pasarela', q, d + (i + .5) * MOD, h); c.arrows.push({ lane: q, d, h }); } coinLine(to, d + 2, Math.floor((b - d - 3) / 1.9), h + .75, 1.9); l = to; d = b; }
      else { const g = v * .24, w = Math.max(1, Math.ceil(v * .6 / MOD)) * MOD, to = l === 0 ? pick([-1, 1]) : 0, two = [l, to]; for (const q of two) { for (let i = 0; i < w / MOD; i++) this.put('taxi', q, d + g + (i + .5) * MOD, h).taxi = 1; c.arrows.push({ lane: q, d, h }); } segs.push({ a: d + g, b: d + g + w, h, lanes: two }); coinLine(to, d + g + 1.5, Math.floor(w / 1.9) - 1, h + .75); l = to; d += g * 2 + w; }
      roof(Math.random() < .45 && d < end - v * 4.6 ? v * 2.15 : v * 1.35, 0); const s = segs[segs.length - 1], two = s.b - s.a > v * 2; const keep = d; d = s.a; { const free = s.b - s.a - v * 1.02; if (two) { row(d + v * .58); row(d + v * .58 + free); } else row(d + v * .58 + free / 2); } d = keep;
    }
    const down = Math.max(d + 30, a + L - 6); slope(d, down, h, 0); c.b = down; c.L = down - a; for (let i = 0; i < 9; i++) { const t = (i + .5) / 9; coin(Math.round(Math.sin(i * .8)), lerp(d, down, t), lerp(h, 0, t) + .75); }
    for (let i = scn.length - 1; i >= 0; i--) if (SCN[scn[i].id].over && scn[i].at > a - 8 && scn[i].at < c.b + 8) { Pool.put(scn[i].m); scn.splice(i, 1); } // los arcos estorbarían arriba
  },
  step(dt, c) {
    const d = G.dist; if (d < c.a || d > c.b) return;
    if (P.y < .2 && d > c.a + 6 && d < c.b - 6 && P.grace <= 0) P.y = Math.max(P.y, Roof.at(d, P.x)); // por si se entra desde el agua
    if (!P.ground && Roof.at(d, P.x) === 0) { // está sobre un hueco
      const nx = c.segs.find(s => s.b > d + .5 && (d < s.a || s.lanes)); if (nx && P.vy < 0 && P.y < nx.h - 1.15) { c.falls++; const to = nx.lanes ? nx.lanes.slice().sort((p, q) => Math.abs(p - P.lane) - Math.abs(q - P.lane))[0] : P.lane; stumble(); if (G.state !== 'play') return; P.lane = to; this.jumpLaunch(Math.sqrt(2 * GRAV * (nx.h + 1.7 - P.y))); P.grace = Math.max(P.grace, .5); c.drone = 1.1; hint('¡Un dron te levantó!'); Sound.play('power'); for (const q of [4, 7]) FX.wave(P.x, P.y, G.dist, CYA, q, .5, HALO); parts.burst(P.x, P.y, 0, [lin(NEO[0]), C_PARTY[3]], 22, 5, .1, .7); }
    }
    if (!c.won && d > c.b - 4) { c.won = true; if (!c.falls) stats.terrazas = (stats.terrazas || 0) + 1; this.prize(c.falls ? 25 : 50, c.falls ? '¡Llegaste abajo!' : '¡Amo de las terrazas!'); }
  },
  fx(dt, c, t) {
    for (const o of this.things) { const r = o.d - G.dist; if (o.taxi) { o.m.position.y = o.y + Math.sin(t * 2 + o.d) * .05; if (r > -6 && r < 70) for (const k of [-1, 1]) for (const z of [-3, 3]) FX.glow(o.lane * LANE + k * 1.3, o.y - 1.3, -r + z, 1.7, CYA, .8); } else if (o.id === 'bordeTecho' && r > 0 && r < 60) { const k = .55 + .45 * Math.sin(t * 8); for (const q of [-1, 1]) FX.glow(q * 5.4, o.y + 1.35, -r, 1.6, YEL, k); } }
    for (const q of c.arrows) { const r = q.d - G.dist; if (r < 0 || r > 60) continue; for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i / 4) % 1, z = r - 15 + u * 15; if (z > 1) FX.add(q.lane * LANE, q.h + .1, -z, 1.8, 1.5, FLAT, GRN, Math.sin(u * Math.PI) * 1.1); } FX.add(q.lane * LANE, q.h, -r - 1, 1.6, 5, BEAM, GRN, .3); }
    if (c.drone > 0) { c.drone -= dt; const k = Math.min(1, c.drone * 2); FX.add(P.x, P.y - 1.4, 0, 2.2, 5, BEAM, CYA, .8 * k); FX.glow(P.x, P.y + 2.9, 0, 2.6, CYA, k); for (const q of [-1, 1]) FX.glow(P.x + q * .8, P.y + 2.8, 0, 1, PNK, k); }
  }
};

/* ---------- Se enganchan al resto ---------- */
{ const base = { build: Mech.build, step: Mech.step, effects: Mech.effects, ground: Mech.ground, len: Mech.len };
  // en cada visita a la ciudad salen los dos tramos, en orden al azar; sin etapa, devuelve lo que ocupan juntos
  const roofNext = leg => { if (leg.first === undefined) leg.first = Math.random() < .5 ? 1 : 0; return ((leg.k || 0) + leg.first) % 2 === 1; };
  Object.assign(Mech, {
    len(z, v, leg) { if (z !== NEON) return base.len.call(this, z, v); const a = base.len.call(this, z, v), b = Roof.len(v); return !leg ? a + b + 230 : roofNext(leg) ? b : a; },
    build(z, a, L, v) {
      if (z !== NEON) { base.build.call(this, z, a, L, v); return; } const leg = Route.at(a), up = roofNext(leg); leg.k = (leg.k || 0) + 1; if (!up) { base.build.call(this, z, a, L, v); return; }
      this.clear(); this.ready(); this.cur = { z, a, b: a + L, L, v }; this.done = this.total = this.tricks = this.rocks = 0; Roof.build.call(this, a, L, v);
    },
    step(dt) { const c = this.cur; if (!c || !c.roof) { base.step.call(this, dt); return; } NEWMECH[NEON] = Roof; try { base.step.call(this, dt); } finally { NEWMECH[NEON] = Lights; } },
    effects(dt) { const c = this.cur; if (!c || !c.roof) { base.effects.call(this, dt); return; } NEWMECH[NEON] = Roof; try { base.effects.call(this, dt); } finally { NEWMECH[NEON] = Lights; } },
    ground() { return this.cur && this.cur.roof ? Roof.at(G.dist, P.x) : base.ground.call(this); }
  }); }
const Lights = NEWMECH[NEON];

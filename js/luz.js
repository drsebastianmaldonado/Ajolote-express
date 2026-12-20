'use strict';
/* Luz propia de la cueva de cristales (4) y del volcán (5). Los colores que los cristales y la lava
   echan sobre rocas, barcos y personajes se calculan en engine.js (envLight); aquí van el escenario,
   los rayos, los brillos y cuánto pesa cada mundo. Las posiciones de las luces coinciden con las de engine.js. */

/* glow mayor a 2.5 = material encendido que fluye (lava, agua brillante) */
const FLOW = 3;
const GEM_L = [hue('#1fc4ff'), hue('#9a5cff'), hue('#ff4fb8'), hue('#3dffb0')];
const CAVE_STEP = 11, SHAFT_STEP = 27;
const gemAt = (c, side) => GEM_L[(((c * 3 + (side > 0 ? 1 : 0)) % 4) + 4) % 4];

Object.assign(SCN, {
  /* Cueva */
  estanque: { len: 4.6, x: 8.2, make: (b, lo) => { // charco que brilla, con setas y cristales alrededor
    b.add(cyl(1.75, 1.85, .16, lo ? 12 : 28), '#1fd0e8', [0, .1, 0], { glow: FLOW }); for (let i = 0; i < (lo ? 7 : 14); i++) { const a = i / (lo ? 7 : 14) * TAU; boulder(b, lo, Math.cos(a) * 1.95, .12, Math.sin(a) * 1.95, [.42, .34 + (i % 3) * .1, .42], PURPLE_ROCK[i % 3]); } cluster(b, lo, 1.6, .2, -1.3, 1.1, 0); if (!lo) { cluster(b, true, 1.2, .2, 1.7, .7, 3); shroom(b, lo, -1.5, -1.7, .9, .46, '#4de3ff'); shroom(b, lo, 1.9, .4, 1.7, .7, '#6dffc9'); lotus(b, -.5, .2, .4, .34, '#d8fff6', '#4de3ff'); lotus(b, .5, .2, -.6, .26, '#ffe0f6', '#ff7ad9'); } } },
  cascadaBrillo: { len: 5.2, x: 9.6, make: (b, lo) => { // agua luminosa que cae de la pared
    for (let i = 0; i < 9; i++) boulder(b, lo, 1 + Math.sin(i * 2.1) * .5, .8 + i * .95, Math.cos(i * 2.4) * 1.6, [1.7, 1.35, 1.6], PURPLE_ROCK[i % 3]);
    surface(b, (u, v) => { const y = 8.4 * (1 - u), z = (v - .5) * (1.5 + u * .7); return [[-.75 - Math.sin(u * 2.6) * .55 - (1 - Math.abs(v - .5) * 2) * .18, y, -z], [...C3('#38c8f4'), FLOW]]; }, lo ? 6 : 16, lo ? 4 : 8);
    b.add(cyl(1.7, 1.8, .14, lo ? 12 : 24), '#1fd0e8', [-1.3, .1, 0], { glow: FLOW }); if (!lo) { for (let i = 0; i < 10; i++) { const a = Math.PI * .5 + i / 9 * Math.PI; boulder(b, 1, -1.3 + Math.cos(a) * 1.85, .12, Math.sin(a) * 1.85, [.36, .3, .36], PURPLE_ROCK[i % 3]); } cluster(b, lo, -.6, .2, 2.1, .9, 2); cluster(b, lo, -.5, 4.6, -1.7, .7, 0); } } },
  candelabro: { len: 3, over: 1, make: (b, lo) => { // racimos que cuelgan del techo, alto para no tapar la pista
    for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; boulder(b, 1, Math.cos(a) * 8.8, 2.6 + Math.sin(a) * 10.8, Math.sin(i * 2.3) * .6, [1.9, 1.8, 2.1], PURPLE_ROCK[(i + 1) % 3]); }
    for (const [x, y, s, c] of [[-3.6, 11.4, 1, 0], [0, 12.6, 1.35, 1], [3.7, 11.3, 1.05, 2]]) for (let i = 0; i < (lo ? 3 : 8); i++) { const a = i * 2.4, t = i ? .22 + (i % 3) * .16 : 0; crystal(b, x + Math.cos(a) * t * s, y + .5, Math.sin(a) * t * s, (.2 - i * .012) * s, (1.7 - i * .15) * s, i % 3 === 2 ? GEMS[(c + 1) % 4] : GEMS[c], Math.PI + Math.sin(a) * t, Math.cos(a) * t, 1.3); }
    if (!lo) for (let i = 0; i < 12; i++) { const x = -5 + i * .9, top = 2.5 + Math.sqrt(Math.max(0, 1 - (x / 8.8) ** 2)) * 10.2, l = 1 + (i * 7 % 5) * .28; if (top - l < 8.8) continue; b.tube([[x, top, .5], [x + .06, top - l * .5, .5], [x, top - l, .5]], .014, .014, '#4df0d8', '#4df0d8', { seg: 3, rad: 4, glow0: 1, glow1: 1 }); for (let j = 1; j < 4; j++) b.add(ball(1, 6), '#8ffff0', [x, top - l * j / 3, .5], { s: .06, glow: 1.6 }); } } },
  /* Volcán */
  cascadaLava: { len: 6, x: 9.8, make: (b, lo) => { // pared de roca con lava que cae a una poza
    for (let i = 0; i < 12; i++) boulder(b, lo, 1.1 + Math.sin(i * 2.1) * .6, .5 + i * .5, Math.cos(i * 2.4) * (2.3 - i * .1), [1.5 - i * .04, .95, 1.35], LAVA_ROCK[i % 3]);
    surface(b, (u, v) => { const w = .8 + u * .8, y = 6.1 * (1 - u); return [[-.85 - Math.sin(u * 2.8) * .6 - (1 - Math.abs(v - .5) * 2) * .25, y, -(v - .5) * w * 1.7], [...C3('#ff7a1c'), FLOW]]; }, lo ? 6 : 18, lo ? 4 : 8);
    b.add(cyl(1.95, 2.05, .18, lo ? 12 : 26), '#ff6a14', [-1.35, .1, 0], { glow: FLOW }); for (let i = 0; i < (lo ? 6 : 12); i++) { const a = Math.PI * .45 + i / (lo ? 5 : 11) * Math.PI * 1.1; boulder(b, 1, -1.35 + Math.cos(a) * 2.1, .14, Math.sin(a) * 2.1, [.42, .36, .42], LAVA_ROCK[i % 3]); } } },
  poza: { len: 4, x: 8, make: (b, lo) => { // poza con costra flotando y burbujas
    b.add(cyl(1.6, 1.7, .16, lo ? 12 : 26), '#ff6a14', [0, .1, 0], { glow: FLOW }); for (let i = 0; i < (lo ? 7 : 15); i++) { const a = i / (lo ? 7 : 15) * TAU; boulder(b, lo, Math.cos(a) * 1.8, .16, Math.sin(a) * 1.8, [.42, .4 + (i % 3) * .14, .42], LAVA_ROCK[i % 3]); } if (!lo) { for (let i = 0; i < 5; i++) boulder(b, 1, Math.cos(i * 2.4) * .85, .19, Math.sin(i * 2.4) * .85, [.3, .07, .24], '#1d1518'); for (const [x, z, r] of [[.3, .2, .24], [-.6, -.5, .16], [-.2, .8, .13]]) b.add(ball(1, 12), '#ffb03a', [x, .2, z], { s: [r, r * .7, r], glow: 1.4 }); for (const [x, z, h] of [[1.5, -1.5, 1.9], [1.8, 1.1, 1.3]]) b.tube([[x, 0, z], [x + .1, h * .6, z], [x - .05, h, z + .1]], .34, .06, '#2e2428', '#5a3430', { seg: 6, rad: 7 }); } } },
  puas: { len: 3.4, x: 7.4, make: (b, lo) => { // agujas de obsidiana con vetas encendidas
    for (let i = 0; i < (lo ? 4 : 8); i++) { const a = i * 2.4, r = i ? .4 + (i % 3) * .34 : 0, h = 3.8 - i * .36, x = Math.cos(a) * r, z = Math.sin(a) * r; b.add(cyl(.02, .44 - i * .025, h, 5), i % 2 ? '#1a1418' : '#2a1e24', [x, h / 2, z], { r: [Math.sin(a) * .16, a, -Math.cos(a) * .16], shade: .7 }); if (!lo && i < 4) b.tube([[x * 1.1 - .3, .2, z], [x * 1.1 - .24, h * .35, z + .04], [x * 1.05 - .12, h * .66, z]], .045, .015, '#ffd24a', '#ff5a1c', { seg: 5, rad: 4, glow0: 1.5, glow1: 1.3 }); } if (!lo) magmaRock(b, lo, -.7, .25, .9, [.5, .42, .5]); } }
});
ZONES[4].near = ['cristales', 'estanque', 'estalagmitas', 'cristalon', 'setas', 'cascadaBrillo', 'geoda', 'cristales', 'pilar', 'setas', 'estanque', 'cristalon']; ZONES[4].over = ['estalactitas', 'candelabro'];
ZONES[5].near = ['volcancito', 'magma', 'cascadaLava', 'brasero', 'puas', 'arbolAscua', 'poza', 'geiser', 'magma', 'brasero', 'puas', 'arbolAscua', 'cascadaLava', 'magma'];

/* Arroyo de lava a lo largo de las dos orillas del volcán; venas de luz en la cueva */
{ const old = bankGeo; bankGeo = function (z, lo) {
  const b = old(z, lo);
  if (z === 5) for (const k of [-1, 1]) { surface(b, (u, v) => { const q = -20 + u * 40, x = 6.95 + Math.sin(q * Math.PI / 10) * .16 + (v - .5) * .95; return [[k * x, .345, k * q * -1], [...C3('#ff6a14'), FLOW]]; }, lo ? 16 : 50, 2); if (!lo) for (let i = 0; i < 46; i++) { const q = -19.6 + i * .87, s = i % 2 ? 1 : -1; boulder(b, 1, k * (6.95 + Math.sin(q * Math.PI / 10) * .16 + s * .56), .34, k * q * -1, [.17 + (i % 3) * .04, .15, .3], LAVA_ROCK[i % 3]); } }
  if (z === 4 && !lo) for (const k of [-1, 1]) for (let i = 0; i < 24; i++) { const q = -19 + i * 1.65; crystal(b, k * (5.15 + (i % 3) * .3), .25, q, .05 + (i % 3) * .018, .26 + (i % 4) * .1, GEMS[(i * 3 + (k > 0)) % 4], Math.sin(i) * .3, -k * .25, 1.2); }
  return b;
}; }

const Glow = {
  cave: 0, lava: 0, erupt: 0, drops: [], dropT: 0,
  /* cuánto dura la lluvia de meteoritos: mientras tanto, el volcán entra en erupción */
  raging() { const c = Mech.cur; return !!c && c.z === 5 && G.state !== 'menu' && G.dist > c.a - 45 && G.dist < c.b + 8; },
  /* peso de cada mundo en este punto del camino, con la misma transición que la paleta */
  set(leg, nx, t) { const w = z => Boss.under ? 0 : (leg.z === z ? 1 - t : 0) + (nx.z === z ? t : 0); this.cave = w(4); this.lava = w(5); this.worlds(w); U.uCave.value = this.cave; U.uLava.value = this.lava; },
  draw(dt) {
    const go = this.raging() && this.lava > .3, was = this.erupt; this.erupt = damp(this.erupt, go ? 1 : 0, go ? 1.6 : .9, dt); U.uErupt.value = this.erupt; if (go && was < .04 && this.erupt >= .04) { if (!calm) G.shake = Math.max(G.shake, .6); Sound.erupt(); } this.lavaRain(dt, go);
    const t = G.t, D = G.dist, menu = G.state === 'menu' ? .6 : 1;
    if (this.cave > .02) {
      const k = this.cave * menu;
      for (let c = Math.floor((-D - 62) / CAVE_STEP); c * CAVE_STEP < -D + 6; c++) for (const s of [-1, 1]) { const z = (c + .5) * CAVE_STEP + D, col = gemAt(c, s), p = .85 + .15 * Math.sin(t * 1.3 + c * 2 + s); FX.glow(s * 6.6, 1.5, z, 7.5, col, .34 * k * p); FX.add(s * 4.3, .07, z, 4.6, 7, FLAT, col, .34 * k * p); }
      for (let c = Math.floor((-D - 75) / SHAFT_STEP); c * SHAFT_STEP < -D + 4; c++) { const z = (c + .5) * SHAFT_STEP + D, x = Math.sin(c * 2.4) * 3; for (let i = 0; i < 3; i++) FX.add(x + (i - 1) * .75 + Math.sin(t * .4 + i + c) * .15, -.2, z + (i - 1) * .5, 1.5 + i * .4, 17, BEAM, ICE, (.3 + .06 * Math.sin(t * .7 + i * 2)) * k); FX.add(x, .08, z, 4.4, 4.4, FLAT, ICE, .2 * k); for (let i = 0; i < 7; i++) { const q = (t * .05 + i * .143) % 1; FX.glow(x + Math.sin(i * 2.4 + t * .3) * 1.1, 10 - q * 10, z + Math.cos(i * 3.1) * .9, .17, WHT, Math.sin(q * Math.PI) * .9 * k); } }
      for (let i = 0; i < 20; i++) { const z = (i * 4.3 + D) % 46 - 43, s = i % 2 ? 1 : -1; FX.glow(s * (3.6 + (i * 3.7 % 5)) + Math.sin(t * .7 + i) * .6, 1.4 + (i * 1.9 % 6) + Math.sin(t * 1.1 + i * 2) * .5, z, .38, GEM_L[i % 4], (.5 + .5 * Math.sin(t * 2.2 + i * 1.7)) * k); }
    }
    if (this.lava > .02) {
      const k = this.lava * menu;
      for (let i = 0; i < 12; i++) { const z = ((i * 6 + D) % 72) - 66, n = i + Math.floor((D + i * 6) / 72) * 12; for (const s of [-1, 1]) { const f = .8 + .2 * Math.sin(t * 3.1 + n * 1.9 + s * 2); FX.glow(s * 6.95, .9, z, 6.5, ORA, .3 * f * k); if (i % 2) FX.add(s * 4.2, .07, z, 3.8, 6, FLAT, ORA, .3 * f * k); } }
      if (Math.random() < .5 * k) { const s = Math.random() < .5 ? -1 : 1; parts.emit(s * rnd(6.6, 7.3), .5, rnd(-34, 2), rnd(-.4, .4), rnd(1.6, 4.2), rnd(-.3, .3), pick(C_GOLD), rnd(.04, .085), rnd(1, 2), .6); }
      for (let i = 0; i < 18; i++) { const q = (t * .12 + i * .0556) % 1, z = (i * 3.7 + D) % 40 - 37; FX.glow(Math.sin(i * 7.7) * 9 + Math.sin(t + i) * .7, q * 9, z, .24 + (i % 3) * .08, i % 3 ? ORA : YEL, Math.sin(q * Math.PI) * 1.1 * k); }
    }
  },
  /* Gotas de lava que caen a las orillas y al borde del agua. Son solo para ver: no golpean a nadie */
  lavaRain(dt, go) {
    if (go && G.state === 'play' && (this.dropT -= dt) <= 0) { this.dropT = rnd(.05, .13); const s = Math.random() < .5 ? -1 : 1, z = rnd(-50, -9), x = s * rnd(4, 12); this.drops.push({ x, z, y: rnd(14, 21), vx: rnd(-1.4, 1.4), vy: -rnd(4, 8), s: rnd(1.1, 2.4) }); }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const o = this.drops[i]; o.vy -= 13 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += G.state === 'play' ? G.speed * dt : 0; for (let j = 0; j < 6; j++) FX.glow(o.x - o.vx * j * .035, o.y - o.vy * j * .035, o.z, o.s * (1.5 - j * .2), j < 2 ? YEL : ORA, 1.15 - j * .17);
      if (o.y > .4) continue; this.drops.splice(i, 1); if (o.z > 4) continue; const wet = Math.abs(o.x) < 4.7; FX.waves.push({ x: o.x, y: .42, z: o.z, c: ORA, size: 3.2 * o.s, life: .5, t: 0, mode: RING }); parts.burst(o.x, .5, o.z, C_GOLD, 8, 4.5, .11, .7); if (wet) for (let j = 0; j < 4; j++) parts.emit(o.x + rnd(-.4, .4), .5, o.z, rnd(-.6, .6), rnd(1.4, 3), rnd(-.4, .4), SMOKE, rnd(.2, .36), 1.1, -.6); if (Math.abs(o.z) < 22 && Math.random() < .3) Sound.play('pop');
    }
  }
};
Sound.erupt = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.hiss(t, 2.6, { f: 260, to: 70, vol: .5, q: .5 }); this.tone(52, t, 2.2, { to: 26, vol: .5 }); this.hiss(t + .25, 1.3, { f: 900, to: 160, vol: .22, q: .6 }); };

'use strict';
/* Caminos que se dividen (izquierda fácil, derecha difícil con más flores) y vecinos que
   saludan desde la orilla y tiran flores a quien lleva buena racha. */

/* ---------- Islas: ocupan el carril del medio, con el aire de cada mundo ---------- */
const ISLE = 8; // metros de cada pedazo
const ISLE_LOOK = [
  b => { for (let i = 0; i < 4; i++) { b.grass((i % 2 ? .3 : -.3), .4, -3 + i * 2, .5, 15, .6, ['#4f9e3c', '#7cc850', '#a2dc62']); flower(b, [(i % 2 ? -.35 : .35), .85, -3 + i * 2], .24, ['#ff5d8f', '#ffc42e', '#ffffff', '#ff7a2e'][i], '#ffe08a', [-.5, 0, 0], .15); } b.leaves([0, .9, 0], [.6, .45, .9], 34, .34, ['#4f9e3c', '#7cc850', '#ff9fc4'], { min: 0, sway: .03 }); },
  b => { for (let i = 0; i < 3; i++) pot(b, i % 2 ? .25 : -.25, -2.7 + i * 2.7, ['#4f9e3c', '#7cc850', ['#ff5d8f', '#ffc42e', '#b98cff'][i]], .8); for (let i = 0; i < 9; i++) b.add(ball(1, 9), ['#ff8a2a', '#e0334f', '#8fd14f'][i % 3], [-.3 + (i % 3) * .3, .58, .9 + (i / 3 | 0) * .3], { s: .17 }); },
  b => { for (const z of [-2.6, 1.4]) { b.add(cyl(.05, .08, 1.5, 7), '#4a4590', [0, 1.1, z]); paperLamp(b, 0, 1.95, z, z < 0 ? '#ffc95a' : '#ff7ab0', .95); } b.leaves([0, .6, -.6], [.6, .25, 1.2], 34, .28, ['#3a7f78', '#58a88a', '#b77cf0'], { min: 0, sway: .03 }); },
  b => { b.add(cyl(.3, .36, 1.2, 10), '#c9b3a2', [0, 1, -2.2]); b.add(box(.9, .2, .9, .05), '#dcbda4', [0, 1.7, -2.2]); b.add(ball(1, 10), '#4df0d8', [0, 1.98, -2.2], { s: .2, glow: 1.2 }); b.leaves([0, .7, 1.2], [.7, .5, 1.3], 46, .42, JUNGLE, { min: 0, sway: .03 }); },
  b => { cluster(b, false, 0, .35, -2, .85, 0); cluster(b, true, .1, .35, 1.9, .65, 2); shroom(b, false, -.3, .2, .8, .34, '#4de3ff'); },
  b => { magmaRock(b, 0, 0, .6, -2, [.55, .5, .7]); magmaRock(b, 0, .1, .55, 1.6, [.5, .42, .6]); b.tube([[-.4, .48, -3.6], [.2, .48, -1], [-.2, .48, 1], [.3, .48, 3.6]], .1, .1, '#ffd24a', '#ff5a1c', { seg: 12, rad: 5, flat: 1, glow0: 1.3, glow1: 1.3 }); },
  b => { pine(b, 0, 0, -1.9, .42); pine(b, 0, .1, 1.9, .34); b.add(ball(1, 12), '#ffffff', [0, .42, 0], { s: [.6, .22, 1.2], shade: .9 }); },
  b => { cane(b, -.2, .35, -2.3, .75, 0); present(b, 0, .42, .1, .65, '#e8243c', '#ffd24a', .3); xtree(b, true, 0, 2.3, .3); },
  b => { for (const z of [-2.4, 2]) b.add(prism(star5(.42, .18), .12), '#fff0a8', [0, 1.5, z], { glow: 1.4 }); for (const z of [-2.4, 2]) b.add(cyl(.04, .06, .9, 6), '#7a5ae0', [0, .8, z]); for (let i = 0; i < 6; i++) b.add(ball(1, 8), NC[i % 5], [(i % 2 ? .3 : -.3), .62, -1.2 + i * .45], { s: .16, glow: 1 }); }
];
const ISLE_EDGE = [['#7b4f35', '#74bd52'], ['#e0a57a', '#f0cf9e'], ['#5d589c', '#8b86c4'], ['#a5908a', '#84ba74'], ['#3a3170', '#4f4390'], ['#2e2428', '#4a3436'], ['#a9cfe8', '#ffffff'], ['#b9cbe8', '#ffffff'], ['#4c3f96', '#7a68c8']];
const isleProps = (look, z) => {
  const [edge, top] = ISLE_EDGE[z];
  const base = b => { b.add(box(1.75, .5, ISLE + .05, .08), edge, [0, .1, 0], { shade: .55 }); b.add(box(1.5, .14, ISLE + .05, .05), top, [0, .37, 0], { shade: .9 }); for (const k of [-1, 1]) for (let i = 0; i < 6; i++) boulder(b, 1, k * .88, .14, -3.4 + i * 1.36, [.24, .24 + (i % 2) * .08, .5], i % 2 ? edge : top); };
  PROPS['isla' + z] = { make: b => { base(b); look(b); } };
  // punta redondeada, mirando a quien llega (+Z)
  PROPS['punta' + z] = { make: b => { b.add(cyl(.86, .95, .5, 20), edge, [0, .1, 0], { s: [1, 1, 1.7], shade: .55 }); b.add(cyl(.76, .8, .14, 20), top, [0, .37, 0], { s: [1, 1, 1.7], shade: .9 }); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; boulder(b, 1, Math.cos(a) * .95, .12, Math.sin(a) * 1.6, [.26, .26, .3], i % 2 ? edge : top); } } };
};
ISLE_LOOK.forEach(isleProps);

const Fork = {
  cur: null, nextD: 1e9, parts: [], sign: null, told: false,
  build() {
    if (this.sign) return; const board = (text, n, bg, dark, dir) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), tip = dir < 0 ? 10 : 502, back = dir < 0 ? 496 : 16, neck = dir < 0 ? 110 : 402;
      x.beginPath(); x.moveTo(tip, 128); x.lineTo(neck, 14); x.lineTo(back, 14); x.lineTo(back, 242); x.lineTo(neck, 242); x.closePath(); x.lineJoin = 'round'; x.fillStyle = bg; x.strokeStyle = '#23173f'; x.lineWidth = 20; x.stroke(); x.fill();
      x.font = '74px Chango, sans-serif'; x.textAlign = 'center'; const m = dir < 0 ? 296 : 216; x.lineWidth = 14; x.strokeText(text, m, 116); x.fillStyle = '#fff6e4'; x.fillText(text, m, 116);
      for (let i = 0; i < n; i++) { const X = m + (i - (n - 1) / 2) * 78; x.lineWidth = 6; for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; x.beginPath(); x.arc(X + Math.cos(a) * 18, 188 + Math.sin(a) * 18, 13, 0, 7); x.fillStyle = '#ff9a12'; x.stroke(); x.fill(); } x.beginPath(); x.arc(X, 188, 15, 0, 7); x.fillStyle = '#ffd84a'; x.fill(); }
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const mesh = new T.Mesh(new T.PlaneGeometry(3, 1.5, 4, 1), bendy(new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .2, side: T.DoubleSide }), 'cartel')); mesh.frustumCulled = false; mesh.position.set(dir * 1.72, 3.75, .12); mesh.rotation.z = dir * -.05; return mesh;
    };
    this.sign = new T.Group(); const b = new Geo(); b.add(cyl(.11, .16, 4.6, 10), '#a8703f', [0, 2.3, 0]); b.add(ball(1, 12), '#ffc42e', [0, 4.72, 0], { s: .24, glow: .6 }); b.add(box(.3, .16, .3, .04), '#6f4527', [0, .5, 0]); this.sign.add(b.mesh(true, MAT), board('FÁCIL', 1, '#1fa05a', '#0f6a3a', -1), board('DIFÍCIL', 3, '#e0334f', '#8f0f38', 1)); this.sign.visible = false; world.add(this.sign);
  },
  clear() { this.parts.forEach(m => Pool.put(m)); this.parts = []; this.cur = null; if (this.sign) this.sign.visible = false; },
  reset() { this.clear(); this.nextD = Daily.active ? 1e9 : rnd(380, 720); },
  /* se llama al generar la pista, igual que el portal: reserva su propio tramo */
  place() {
    if (this.cur || Daily.active || G.spawnD < this.nextD || Xmas.gate || Rocket.gate || inSpace(zoneAt(G.spawnD)) || inSpace(zoneAt(G.spawnD + 240)) || Mech.cur && G.spawnD < Mech.cur.b + 20 || Boss.nextD - G.spawnD < 60) return;
    this.build(); const v = speedAt(G.spawnD), a = G.spawnD + 26, n = Math.round(clamp(v * 6.6, 104, Math.max(208, v * 5.2)) / ISLE), b = a + n * ISLE, z = zoneAt(a + 20), gap = v * 1.12, put = (key, d) => { const m = Pool.get('o:' + key); m.position.set(0, 0, -d); this.parts.push(m); };
    put('punta' + z, a); for (let i = 0; i < n; i++) put('isla' + z, a + ISLE * (i + .5)); const end = Pool.get('o:punta' + z); end.position.set(0, 0, -b); end.rotation.y = Math.PI; this.parts.push(end); this.sign.position.set(0, 0, -(a + 1)); this.sign.visible = true;
    // izquierda: pocas flores y un solo obstáculo
    coinLine(-1, a + 10, 4); addObs(ofKind('low'), -1, a + (b - a) * .45); coinLine(-1, a + (b - a) * .7, 4);
    // derecha: un obstáculo tras otro, siempre con tiempo para el siguiente, y muchas flores
    let last = ''; for (let d = a + 15; d < b - 8; d += gap) { const k = last === 'low' ? pick(['high', 'mid', 'low']) : pick(['low', 'low', 'high', 'mid']); last = k; addObs(ofKind(k), 1, d); if (k === 'low') coinArc(1, d, v); else coinLine(1, d - 2.4, 4, .5, 1.5); coinLine(1, d + gap * .42, 3, undefined, 1.5); } coinLine(1, b + 3, 9, undefined, 1.5);
    this.cur = { a, b, side: 0, clean: true, won: false }; this.told = false; if (Boss.nextD < b + 90) Boss.nextD = b + rnd(100, 380); this.nextD = b + lejos(rnd(620, 1050)); G.spawnD = b + 24; G.powerD = Math.max(G.powerD, G.spawnD);
  },
  near() { const c = this.cur; return !!c && G.dist > c.a - 170 && G.dist < c.b + 8; },
  /* el carril del medio está cerrado mientras dura la isla */
  wall() { const c = this.cur; return !!c && !P.flying && G.dist > c.a - 10 && G.dist < c.b + 1.5; },
  step() {
    const c = this.cur; if (!c) return; const r = c.a - G.dist;
    if (!this.told && r < 75) { this.told = true; toast('¡El camino se divide!'); hint('Izquierda, fácil. Derecha, difícil y con más flores'); Sound.play('letter'); }
    for (const o of coins) if (!o.f && o.x === 0 && o.d > c.a - 3 && o.d < c.b + 2) o.x = (Math.random() < .5 ? -1 : 1) * LANE; // las lluvias de flores no caen en la isla
    if (this.wall() && P.lane === 0) { P.lane = P.x > .6 ? 1 : -1; P.grace = Math.max(P.grace, .35); Sound.play('lane'); } // sin elegir, te lleva por el fácil
    if (!c.side && r < -4) { c.side = P.flying ? 9 : P.lane; if (c.side === 1) hint('¡Camino difícil! Termínalo sin chocar'); }
    if (!c.won && G.dist > c.b) { c.won = true; if (c.side === 1) { stats.dificil = (stats.dificil || 0) + 1; if (c.clean) { stats.coins += 25; G.score += 400 * baseMult(); toast('¡Camino difícil! +25 flores'); Sound.play('mission'); parts.burst(P.x, P.y + 1.4, -1, C_PARTY, 44, 8, .15, 1.1); } } }
    if (G.dist > c.b + 18) this.clear();
  },
  draw() {
    const c = this.cur; if (!c || G.state === 'menu') return; const z = G.dist - c.a, t = G.t; if (z < -95) return;
    if (z < 6) for (let i = 0; i < 4; i++) { const q = (t * .9 + i / 4) % 1, Z = z + 16 - q * 16, k = Math.sin(q * Math.PI); if (Z < 5) { FX.add(-LANE, .09, Z, 2.1, 2.1, FLAT, GRN, k); FX.add(LANE, .09, Z, 2.1, 2.1, FLAT, RED, k); } }
    FX.glow(-1.72, 3.75, z - .9, 4.4, GRN, .3); FX.glow(1.72, 3.75, z - .9, 4.4, RED, .3);
  }
};

/* ---------- Vecinos en la orilla: animales del canal, de pie y mirando a quien llega (+Z) ---------- */
const eyes = (b, x, y, z, s = .055, white = false) => { for (const k of [-1, 1]) { if (white) b.add(ball(1, 10), '#ffffff', [k * x, y, z - s * .3], { s: [s * 1.7, s * 1.8, s] }); b.add(ball(1, 8), '#1d1430', [k * x, y, z + (white ? s * .5 : 0)], { s: [s, s * 1.15, s * .7] }); b.add(ball(1, 6), '#ffffff', [k * x + s * .35, y + s * .4, z + s * (white ? 1.1 : .6)], { s: s * .32, glow: .4 }); } };
const limbs = (b, c, y, r = .085, up = [1, 1]) => { [-1, 1].forEach((k, i) => { const h = up[i] ? .42 : -.22; b.tube([[k * .26, y, .02], [k * .42, y + h * .45, .08], [k * .46, y + h, .12]], r, r * .8, c, c, { seg: 6, rad: 8 }); b.add(ball(1, 8), c, [k * .46, y + h + .03, .12], { s: r * 1.15 }); b.add(ball(1, 9), c, [k * .16, .07, .1], { s: [.13, .08, .2] }); }); };
const scarf = (b, y, c, r = .24) => { b.add(ring(r, .062, 18), c, [0, y, .02], { r: [Math.PI / 2, 0, 0], glow: .06 }); b.add(box(.12, .26, .05, .02), c, [.14, y - .14, .22], { r: [0, 0, .2] }); };
const ANIMALS = [
  b => { // rana
    b.add(ball(1, 16), '#4fb548', [0, .42, 0], { s: [.33, .38, .29] }); b.add(ball(1, 14), '#e2f5b0', [0, .38, .08], { s: [.26, .31, .24] }); b.add(ball(1, 18), '#58c250', [0, .92, .02], { s: [.42, .27, .33] }); b.add(ball(1, 14), '#dff3a8', [0, .84, .1], { s: [.36, .16, .27] });
    for (const k of [-1, 1]) { b.add(ball(1, 12), '#58c250', [k * .23, 1.14, .04], { s: .16 }); b.add(ball(1, 12), '#fff6c8', [k * .23, 1.16, .13], { s: [.11, .12, .08] }); b.add(ball(1, 9), '#1d1430', [k * .23, 1.16, .2], { s: [.065, .05, .03] }); b.add(ball(1, 8), '#ff9aa8', [k * .31, .88, .26], { s: [.06, .04, .03] }); for (const x of [-.06, .06]) b.add(ball(1, 6), '#4fb548', [k * .17 + x, .05, .24], { s: [.04, .04, .1] }); }
    b.tube([[-.24, .9, .29], [0, .83, .37], [.24, .9, .29]], .018, .018, '#2a5a2a', '#2a5a2a', { seg: 8, rad: 5 }); limbs(b, '#4fb548', .56); scarf(b, .68, '#e0334f'); },
  b => { // tortuga con sombrero
    b.add(ball(1, 16), '#8a5a30', [0, .52, -.12], { s: [.42, .46, .28], shade: .7 }); for (let i = 0; i < 7; i++) { const a = i * 1.05, r = i ? .24 : 0; b.add(ball(1, 7), i % 2 ? '#b57b3c' : '#a06a34', [Math.cos(a) * r, .54 + Math.sin(a) * r, -.34 + r * .28], { s: [.12, .12, .08] }); } b.add(ball(1, 14), '#f0dc9a', [0, .48, .04], { s: [.32, .37, .2] }); b.add(ring(.37, .05, 22), '#6f4420', [0, .5, -.04], { s: [1, 1.1, 1] });
    b.add(ball(1, 16), '#7cc06a', [0, 1.02, .08], { s: [.25, .25, .27] }); b.add(ball(1, 12), '#9ad486', [0, .94, .22], { s: [.18, .12, .14] }); eyes(b, .12, 1.08, .3, .05, true); b.tube([[-.1, .94, .34], [0, .9, .37], [.1, .94, .34]], .014, .014, '#33582c', '#33582c', { seg: 6, rad: 5 });
    b.add(cyl(.4, .42, .05, 22), '#f0c860', [0, 1.22, .04]); b.add(cyl(.16, .24, .22, 16), '#f5d680', [0, 1.34, .04]); b.add(ring(.23, .035, 18), '#1277b8', [0, 1.27, .04], { r: [Math.PI / 2, 0, 0] }); limbs(b, '#7cc06a', .62, .08, [0, 1]); },
  b => { // conejo con chaleco
    b.add(ball(1, 16), '#f2ece4', [0, .42, 0], { s: [.28, .38, .25] }); b.add(ball(1, 14), '#3f7fe0', [0, .46, -.015], { s: [.3, .3, .255] }); b.add(ball(1, 12), '#ffffff', [0, .46, .12], { s: [.17, .28, .16] }); b.add(ball(1, 10), '#ffffff', [0, .3, -.28], { s: .12 }); b.add(ball(1, 16), '#f2ece4', [0, .96, .03], { s: [.28, .26, .26] });
    for (const k of [-1, 1]) { b.add(ball(1, 12), '#f2ece4', [k * .13, 1.42, -.03], { s: [.085, .32, .06], r: [0, 0, k * -.14] }); b.add(ball(1, 10), '#ffb3c4', [k * .13, 1.42, .015], { s: [.045, .24, .035], r: [0, 0, k * -.14] }); b.add(ball(1, 9), '#ffffff', [k * .075, .88, .26], { s: [.1, .08, .08] }); b.add(ball(1, 7), '#ffb3c4', [k * .2, .9, .2], { s: [.05, .035, .03] }); for (const y of [-.02, .02]) b.add(cyl(.006, .006, .2, 4), '#c9bfb4', [k * .22, .88 + y, .26], { r: [0, 0, Math.PI / 2 + k * y * 6] }); }
    b.add(ball(1, 8), '#ff7a98', [0, .94, .31], { s: [.04, .03, .03] }); b.add(box(.075, .08, .03, .01), '#ffffff', [0, .795, .29]); eyes(b, .12, 1.02, .24, .05); limbs(b, '#f2ece4', .58, .075); },
  b => { // mapache
    b.add(ball(1, 16), '#8f8a9c', [0, .42, 0], { s: [.31, .38, .27] }); b.add(ball(1, 12), '#d9d4e0', [0, .4, .1], { s: [.21, .3, .19] }); for (let i = 0; i < 6; i++) b.add(ball(1, 10), i % 2 ? '#3a3448' : '#9a95a8', [.24 + i * .045, .22 + i * .13, -.26 - Math.sin(i * .5) * .06], { s: [.13 - i * .008, .1, .13 - i * .008] }); b.add(ball(1, 16), '#9a95a8', [0, .97, .02], { s: [.33, .26, .27] }); b.add(ball(1, 12), '#f2eef6', [0, .88, .19], { s: [.16, .12, .15] }); b.add(ball(1, 12), '#f2eef6', [0, 1.1, .14], { s: [.22, .08, .14] });
    for (const k of [-1, 1]) { b.add(ball(1, 12), '#3a3448', [k * .15, .99, .18], { s: [.14, .085, .11], r: [0, 0, k * -.35] }); b.add(ball(1, 10), '#6a6478', [k * .25, 1.2, -.02], { s: [.1, .12, .06] }); b.add(ball(1, 8), '#ffc9d4', [k * .25, 1.2, .025], { s: [.055, .07, .035] }); }
    b.add(ball(1, 9), '#1d1430', [0, .93, .34], { s: [.055, .04, .04] }); eyes(b, .13, 1, .28, .045, true); limbs(b, '#6a6478', .58, .08); scarf(b, .7, '#ffc42e'); },
  b => { // pato con gorra
    b.add(ball(1, 16), '#ffffff', [0, .42, 0], { s: [.34, .36, .34], shade: .85 }); b.add(ball(1, 10), '#ffffff', [0, .5, -.36], { s: [.12, .12, .2], r: [.6, 0, 0] }); b.add(ball(1, 16), '#ffffff', [0, 1.02, .04], { s: [.26, .26, .25] }); b.add(ball(1, 12), '#ff9a2e', [0, .96, .32], { s: [.17, .055, .17] }); b.add(ball(1, 10), '#f07a1e', [0, .92, .29], { s: [.14, .04, .13] }); eyes(b, .12, 1.09, .25, .048);
    b.add(ball(1, 14), '#1fa05a', [0, 1.2, .02], { s: [.25, .14, .24] }); b.add(box(.3, .035, .2, .03), '#17824a', [0, 1.16, .27]); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) b.add(ball(1, 10), i ? '#eef2f8' : '#ffffff', [k * (.38 + i * .05), .62 + i * .12, 0], { s: [.1, .24 - i * .04, .16], r: [0, 0, k * -.7] }); b.add(ball(1, 8), '#ff9a2e', [k * .14, .04, .12], { s: [.11, .04, .17] }); } scarf(b, .74, '#1277b8', .2); },
  b => { // carpincho con una flor
    b.add(ball(1, 16), '#a8713f', [0, .44, 0], { s: [.36, .42, .31] }); b.add(ball(1, 12), '#c99a66', [0, .4, .1], { s: [.25, .33, .23] }); b.add(ball(1, 16), '#b07a46', [0, 1, .03], { s: [.28, .27, .28] }); b.add(box(.36, .28, .3, .1), '#b8834f', [0, .95, .24], { shade: .85 }); b.add(box(.26, .13, .08, .04), '#5a3a22', [0, 1.01, .39]); for (const k of [-1, 1]) { b.add(ball(1, 7), '#2a1a12', [k * .07, 1.02, .435], { s: [.025, .035, .015] }); b.add(ball(1, 10), '#8a5a30', [k * .22, 1.24, -.05], { s: [.075, .085, .05] }); b.add(ball(1, 8), '#1d1430', [k * .2, 1.1, .2], { s: [.03, .04, .04] }); }
    b.tube([[-.1, .87, .4], [0, .85, .42], [.1, .87, .4]], .012, .012, '#4a2e1a', '#4a2e1a', { seg: 5, rad: 4 }); flower(b, [0, 1.32, .06], .2, '#ff5d8f', '#ffe08a', [-1.1, 0, 0], .15); limbs(b, '#9a6636', .6, .09, [1, 0]); }
];
const Folks = {
  groups: [], free: [], nextD: 0, side: 1, geos: null, made: 0, told: false, RACHA: 5,
  mesh() { if (this.free.length) { const m = this.free.splice(Math.random() * this.free.length | 0, 1)[0]; m.visible = true; return m; } if (!this.geos) this.geos = ANIMALS.map(f => { const b = new Geo(); f(b); return b.build(); }); const m = new T.Mesh(this.geos[this.made++ % this.geos.length], SOFT); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; },
  clear() { for (const g of this.groups) for (const p of g.who) { p.m.visible = false; this.free.push(p.m); } this.groups = []; },
  reset() { this.clear(); this.nextD = 40; this.told = false; },
  spawn() {
    while (this.nextD < G.dist + 105) { const d = this.nextD, c = Mech.cur; this.nextD += rnd(36, 62); if (c && d > c.a - 12 && d < c.b + 12 || inSpace(zoneAt(d))) continue; this.side *= -1; const n = 2 + (Math.random() < .5); this.groups.push({ d, k: this.side, done: false, joy: 0, who: Array.from({ length: n }, (_, i) => ({ m: this.mesh(), off: (i - (n - 1) / 2) * 1.35, x: 5.7 + (i % 2) * .4, ph: rnd(0, 9), s: rnd(1.55, 1.8) })) }); }
  },
  step(dt) {
    for (const c of coins) if (c.arc > 0) c.arc = Math.max(0, c.arc - dt * 1.45);
    if (Boss.on || Combo.n < this.RACHA || P.flying || Mech.near() && Mech.cur) return;
    for (const g of this.groups) { const r = g.d - G.dist; if (g.done || r > 27 || r < 11) continue; g.done = true; g.joy = 1; const lane = P.lane; let n = 0;
      g.who.forEach((p, i) => { for (let j = 0; j < 2; j++) { const d = G.dist + G.speed * 1.1 + (i * 2 + j) * 1.7, o = obs.find(q => q.type === 'barge' && q.lane === lane && d > q.d - 6 && d < q.d + q.L + 2); if (o && o.moving) continue; const x = lane * LANE; coins.push({ x, y: (o ? BARGE_H : 0) + .75, d, f: 0, arc: 1 + (i * 2 + j) * .07, ox: g.k * p.x - x, oz: g.d + p.off - d }); n++; } });
      if (n) { stats.vecinos = (stats.vecinos || 0) + 1; Sound.yay(); if (!this.told) { this.told = true; hint('¡Los vecinos te tiran flores por tu racha!'); } } }
  },
  draw(dt) {
    const show = G.state !== 'menu' && !Boss.under && !Town.open && !G.podium, t = G.t; if (show && !Boss.on) this.spawn();
    for (let i = this.groups.length - 1; i >= 0; i--) {
      const g = this.groups[i], r = g.d - G.dist; if (r < -9) { for (const p of g.who) { p.m.visible = false; this.free.push(p.m); } this.groups.splice(i, 1); continue; }
      const hot = Combo.n >= this.RACHA || g.joy > 0; g.joy = Math.max(0, g.joy - dt * .5);
      for (const p of g.who) { const m = p.m; m.visible = show; if (!show) continue; const w = Math.abs(Math.sin(t * (hot ? 7.5 : 3.6) + p.ph)); m.position.set(g.k * p.x, .33 + w * (hot ? .42 : .07), -(r + p.off)); m.rotation.set(0, -g.k * clamp(1.25 - r / 45, .25, 1.35), Math.sin(t * (hot ? 9 : 4) + p.ph) * (hot ? .16 : .1)); m.scale.set(p.s, p.s * (hot ? .94 + w * .12 : 1), p.s); }
      if (g.joy > .4 && r > 0 && Math.random() < .5) parts.emit(g.k * 6 + rnd(-.8, .8), 1.6, -r + rnd(-1, 1), rnd(-1.5, 1.5), rnd(2, 5), rnd(-1, 1), pick(C_PARTY), .09, .9, 6);
    }
  }
};
Sound.yay = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) this.tone(rnd(520, 720), t + i * .05, .22, { to: rnd(880, 1150), vol: .07, type: 'triangle' }); };

/* ---------- Se enganchan al resto ---------- */
{ const near = Mech.near; Mech.near = function () { return near.call(this) || Fork.near(); }; } // los eventos esperan a que termine el camino
{ const enter = Xmas.enter; Xmas.enter = function () { Fork.clear(); Folks.clear(); Folks.nextD = G.dist + 14; enter.call(this); Fork.nextD = Math.max(Fork.nextD, G.dist + rnd(260, 420)); }; }

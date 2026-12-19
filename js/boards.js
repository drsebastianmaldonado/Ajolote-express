'use strict';
/* Tablas: se activan en plena carrera, salvan de un choque y cada diseño tiene su habilidad.
   La punta mira hacia -Z, igual que los personajes. */
const outline = (n, f) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, p = f(a); return [+p[0].toFixed(3), +p[1].toFixed(3)]; });
const plate = (b, pts, th, color, y, o = {}) => b.add(prism(pts, th), color, [0, y, 0], { r: [-Math.PI / 2, 0, 0], shade: 1, ...o });
const surfShape = (w, l, nose = 1.5) => outline(36, a => { const s = Math.sin(a), c = Math.cos(a); return [c * w * (s > 0 ? (1 - s ** nose * .35) : 1), s * l]; });
const fins = (b, c, z = .62) => { for (const k of [-1, 0, 1]) b.add(prism([[0, 0], [.2, 0], [.24, -.2]], .03), c, [k * .16, -.03, z + (k ? -.1 : .04)], { r: [0, -Math.PI / 2, 0] }); };

const BOARDS = [
  { id: 'ola', name: 'Ola', note: 'La de siempre, firme y ligera', cost: 0, dur: 20, c1: '#fff6e4', c2: '#0fa3a8', make: b => {
    plate(b, surfShape(.36, 1.12), .09, '#0fa3a8', 0); plate(b, surfShape(.325, 1.07), .05, '#fff6e4', .035);
    b.add(box(.05, .03, 2.05, .01), '#d81b55', [0, .066, 0]); for (let i = 0; i < 3; i++) b.add(box(.6 - i * .05, .02, .09, .01), ['#ffc42e', '#ff7a4d', '#d81b55'][i], [0, .064, .35 + i * .15]); fins(b, '#0c7f86'); } },
  { id: 'nenufar', name: 'Nenúfar', note: 'Atrae las flores que pasan cerca', cost: 400, dur: 20, perk: 'iman', c1: '#58b85c', c2: '#ff9fc4', make: b => {
    const pad = k => outline(40, a => { const n = Math.abs(a - Math.PI * 1.5) < .2 ? .25 : 1; return [Math.cos(a) * .62 * k * n, Math.sin(a) * .9 * k * n]; });
    plate(b, pad(1), .08, '#2f8d55', 0); plate(b, pad(.92), .05, '#6cc65f', .035);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; b.add(box(.025, .02, .55, .01), '#3fa35a', [Math.sin(a) * .28, .064, Math.cos(a) * .38], { r: [0, a, 0] }); }
    flower(b, [0, .13, -.72], .2, '#ff9fc4', '#ffe08a', [-1.2, 0, 0], .2); } },
  { id: 'totopo', name: 'Totopo', note: 'Crujiente: dura 10 segundos más', cost: 900, dur: 30, c1: '#ffc445', c2: '#b5672a', make: b => {
    const tri = k => outline(42, a => { const r = (.86 + .16 * Math.cos(3 * (a - Math.PI / 2))) * k; return [Math.cos(a) * r * .62, Math.sin(a) * r * 1.02]; });
    plate(b, tri(1), .1, '#d98a2c', 0); plate(b, tri(.93), .06, '#ffc445', .035);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .12 + i * .034; b.add(ball(1, 6), i % 3 ? '#fff0b0' : '#b5672a', [Math.cos(a) * r * .62, .066, Math.sin(a) * r], { s: [.045, .02, .045], shade: 1 }); } } },
  { id: 'pluma', name: 'Quetzal', note: 'Ligera como pluma: saltas más alto', cost: 2200, dur: 20, perk: 'salto', c1: '#12a878', c2: '#3b5bdb', make: b => {
    plate(b, surfShape(.34, 1.3, 2.4), .07, '#0c7f5f', 0); for (let i = 0; i < 15; i++) for (const k of [-1, 1]) { const z = -1 + i * .145, w = .3 * Math.sin((i + 1.5) / 17 * Math.PI) + .05; b.add(ball(1, 7), i > 11 ? '#d81b55' : i % 2 ? '#12c48b' : '#3b5bdb', [k * w * .55, .05, z], { s: [w * .75, .03, .1], r: [0, -k * .6, 0], shade: 1 }); }
    b.add(box(.045, .05, 2.5, .01), '#fff6e4', [0, .075, .04]); fins(b, '#3b5bdb', .7); } },
  { id: 'cocuyo', name: 'Cocuyo', note: 'Brilla de noche y duplica tus puntos', cost: 4500, dur: 22, perk: 'doble', c1: '#2d2a55', c2: '#d8ff5a', make: b => {
    plate(b, surfShape(.4, 1.14, 2), .09, '#d8ff5a', 0, { glow: .9 }); plate(b, surfShape(.35, 1.07, 2), .06, '#2d2a55', .035);
    for (const k of [-1, 1]) { for (let i = 0; i < 4; i++) b.add(box(.05, .03, .3, .01), '#d8ff5a', [k * (.09 + i * .035), .07, -.5 + i * .32], { r: [0, k * .45, 0], glow: 1.2 }); b.add(ball(1, 8), '#8ff0e4', [k * .13, .08, -.82], { s: [.07, .05, .07], glow: 1.2 }); }
    fins(b, '#d8ff5a'); } }
];
const boardOf = id => BOARDS.find(b => b.id === id) || BOARDS[0];

const Board = {
  cache: {}, mesh: null, def: BOARDS[0], roll: 0, pitch: 0,
  pick(id) {
    if (this.mesh) this.mesh.visible = false;
    this.def = boardOf(id);
    if (!this.cache[id]) { const b = new Geo(); this.def.make(b); const g = new T.Group(); g.add(b.mesh()); scene.add(g); this.cache[id] = g; }
    this.mesh = this.cache[id]; this.mesh.visible = false;
  },
  /* on = se ve; la tabla sigue los pies, se inclina al girar y levanta la punta al saltar */
  draw(on, x, y, lean, vy, dt, left) {
    const m = this.mesh; if (!m) return;
    m.visible = on && (left > 3 || Math.sin(G.t * 18) > -.4);
    if (!on) return;
    this.roll = damp(this.roll, -lean * .5, 12, dt); this.pitch = damp(this.pitch, clamp(vy * .035, -.35, .45), 10, dt);
    m.position.set(x, y + .1 + Math.sin(G.t * 6) * .015, 0); m.rotation.set(this.pitch, -lean * .45, this.roll); m.scale.setScalar(1.15);
  }
};

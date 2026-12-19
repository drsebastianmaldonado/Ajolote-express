'use strict';
/* Modelos: todo se construye por código. El frente de los personajes mira hacia -Z. */

function flower(b, pos, size, petal, core, r = [0, 0, 0], glow = 0) {
  const q = new T.Quaternion().setFromEuler(new T.Euler(...r));
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, v = new V3(Math.cos(a) * size * .62, Math.sin(a) * size * .62, 0).applyQuaternion(q);
    b.add(ball(1, 6), petal, [pos[0] + v.x, pos[1] + v.y, pos[2] + v.z], { r, s: [size * .42, size * .42, size * .2], glow, shade: .9 });
  }
  b.add(ball(1, 6), core, pos, { r, s: [size * .36, size * .36, size * .34], glow });
}

/* ---------- Obstáculos ---------- */
const BARGE_H = 2.6;
const BC = [['#d8325a', '#ffc42e', '#12a39b'], ['#1277b8', '#ff7d4d', '#ffe08a'], ['#7c3fa0', '#31c3b0', '#ffb52e'], ['#e8692a', '#1d8f86', '#fff0c8']];
const RAMP = 5;
function rampGeo(v) {
  const [A, B, C] = BC[v], b = new Geo(), len = Math.hypot(RAMP, BARGE_H), a = Math.atan2(BARGE_H, RAMP);
  b.add(box(2, .16, len, .05), '#c78a4e', [0, BARGE_H / 2 - .06, RAMP / 2], { r: [a, 0, 0] });
  for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; b.add(box(2.06, .08, .22, .03), i % 2 ? C : '#fff3d6', [0, BARGE_H * (1 - t) + .04, RAMP * t], { r: [a, 0, 0], glow: .25, shade: 1 }); }
  for (const k of [-1, 1]) { b.add(box(.12, .26, len, .04), A, [k * 1.02, BARGE_H / 2, RAMP / 2], { r: [a, 0, 0] }); b.add(ball(1, 8), '#c78a4e', [k * .7, .05, RAMP * .7], { s: [.3, .3, .5] }); }
  // pasarela plana que une la rampa con la cubierta sobre la proa
  b.add(box(1.9, .1, 2.5, .04), '#c78a4e', [0, BARGE_H + .015, -1.1]); for (let i = 0; i < 4; i++) b.add(slab(1.94, .03, .16), i % 2 ? C : '#fff3d6', [0, BARGE_H + .075, -.2 - i * .6], { shade: 1 });
  return b;
}
const OBST = {
  // y0,y1: franja sólida. 'low' se salta, 'high' se pasa deslizándose, 'mid' admite ambas.
  low0: { kind: 'low', y0: 0, y1: .85, make: b => {
    b.add(box(2, .34, 1, .1), '#8a5430', [0, .1, 0]); for (const k of [-.62, 0, .62]) { b.add(ball(1, 12), '#ff8a2a', [k, .56, 0], { s: [.33, .29, .33] }); for (let i = 0; i < 4; i++) b.add(ball(1, 6), '#f26d1c', [k + Math.cos(i * 1.57) * .2, .56, Math.sin(i * 1.57) * .2], { s: [.17, .28, .17] }); b.add(cyl(.035, .05, .17, 5), '#4f8a3a', [k, .88, 0], { r: [0, 0, .3] }); } } },
  low1: { kind: 'low', y0: 0, y1: .85, make: b => {
    b.add(box(2, .3, .95, .1), '#8a5430', [0, .08, 0]);
    [-.64, 0, .64].forEach((x, i) => { const c = ['#e0334f', '#1277b8', '#e0334f'][i]; b.add(ball(1, 12), c, [x, .5, 0], { s: [.3, .28, .3] }); b.add(cyl(.2, .15, .16, 12), c, [x, .8, 0]); b.add(ring(.3, .035, 16), '#ffe08a', [x, .5, 0], { r: [Math.PI / 2, 0, 0] }); b.add(ring(.19, .035, 12), '#fff3d6', [x, .88, 0], { r: [Math.PI / 2, 0, 0] }); }); } },
  low2: { kind: 'low', y0: 0, y1: .8, make: b => {
    b.add(cyl(.36, .36, 2.1, 12), '#9c6238', [0, .34, 0], { r: [0, 0, Math.PI / 2] }); for (const k of [-1, 1]) { b.add(cyl(.3, .3, .04, 12), '#f0c98c', [k * 1.05, .34, 0], { r: [0, 0, Math.PI / 2] }); b.add(ring(.365, .05, 14), '#ffc42e', [k * .5, .34, 0], { r: [0, Math.PI / 2, 0] }); }
    b.add(ball(1, 10), '#7ed04b', [.1, .78, 0], { s: [.24, .18, .24] }); for (const k of [-1, 1]) { b.add(ball(1, 8), '#7ed04b', [.1 + k * .12, .95, .08], { s: .085 }); b.add(ball(1, 6), '#2b1a2e', [.1 + k * .12, .97, .15], { s: .04 }); } } },
  high0: { kind: 'high', y0: 1.02, y1: 3, make: b => {
    for (const k of [-1, 1]) { b.add(cyl(.08, .1, 3.5, 8), '#c9a35b', [k * 1.08, 1.6, 0]); for (let i = 0; i < 3; i++) b.add(ring(.1, .03, 10), '#8d6a30', [k * 1.08, .7 + i * .9, 0], { r: [Math.PI / 2, 0, 0] }); }
    b.add(box(2.1, 1.5, .1, .05), '#7c3fa0', [0, 2.25, 0]); b.add(box(2.14, .2, .16, .06), '#ffc42e', [0, 2.98, 0]); b.add(box(2.12, .16, .14, .05), '#ffc42e', [0, 1.52, 0]);
    flower(b, [0, 2.26, .07], .46, '#ff5d8f', '#ffe08a'); flower(b, [-.72, 2.26, .07], .22, '#31c3b0', '#fff3d6'); flower(b, [.72, 2.26, .07], .22, '#31c3b0', '#fff3d6');
    for (let i = 0; i < 9; i++) b.add(cyl(.085, .01, .4, 5), i % 2 ? '#ff5d8f' : '#ffc42e', [-.88 + i * .22, 1.27, 0]); } },
  high1: { kind: 'high', y0: 1.02, y1: 3, make: b => {
    for (const k of [-1, 1]) b.add(box(.22, 3.3, .3, .06), '#1d8f86', [k * 1.05, 1.5, 0]);
    b.add(box(2.4, .3, .5, .1), '#e0334f', [0, 3.05, 0]);
    for (let i = 0; i < 4; i++) { const x = -.69 + i * .46; b.add(cyl(.015, .015, .4, 4), '#5a2a2a', [x, 2.75, 0]); b.add(ball(1, 12), ['#ff7a2e', '#ffd24a'][i % 2], [x, 2.02, 0], { s: [.25, .62, .25], glow: .9 }); b.add(cyl(.12, .12, .1, 8), '#5a2a2a', [x, 2.62, 0]); b.add(cyl(.12, .08, .12, 8), '#5a2a2a', [x, 1.4, 0]); b.add(cyl(.04, .01, .3, 5), '#e0334f', [x, 1.2, 0]); } } },
  mid0: { kind: 'mid', y0: 1.08, y1: 1.42, make: b => { // el palo va alto: se ve claro el hueco para pasar por abajo
    for (const k of [-1, 1]) { b.add(cyl(.1, .13, 1.85, 10), '#fff3d6', [k * 1.05, .8, 0]); for (const y of [.35, .85]) b.add(cyl(.115, .125, .22, 10), '#1277b8', [k * 1.05, y, 0]); b.add(ball(1, 10), '#ffc42e', [k * 1.05, 1.8, 0], { s: .17, glow: .7 }); b.add(box(.5, .12, .5, .04), '#8a5430', [k * 1.05, .02, 0]); }
    for (let i = 0; i < 7; i++) b.add(box(.29, .2, .14, .04), i % 2 ? '#fff3d6' : '#e0334f', [-.84 + i * .28, 1.28, 0], { shade: .95, glow: .12 }); } }
};

/* ---------- Objetos ---------- */
function marigoldGeo() {
  const b = new Geo();
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = (i + k * .5) / 9 * TAU, r = .27 - k * .1; b.add(ball(1, 5), k ? '#ffd02e' : '#ff9a12', [Math.cos(a) * r, Math.sin(a) * r, 0], { s: [.12, .12, .07 + k * .035], glow: .55, shade: 1 }); }
  b.add(ball(1, 6), '#ffe884', [0, 0, 0], { s: [.12, .12, .13], glow: .6, shade: 1 });
  return b.build();
}
const POWERS = {
  iman: { name: 'Caracol imán', color: '#ff5d8f', desc: 'Atrae todas las flores cercanas', make: b => {
    for (let i = 0; i < 26; i++) { const t = i / 25, a = t * TAU * 1.9, r = .42 * (1 - t * .85); b.add(ball(1, 7), i % 3 ? '#ff7da6' : '#fff0e0', [Math.cos(a) * r, Math.sin(a) * r, t * .22], { s: .19 * (1 - t * .5), glow: .3 }); } } },
  doble: { name: 'Estrella doble', color: '#ffc42e', desc: 'Duplica tus puntos', make: b => {
    const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .24 : .55; p.push([+(Math.cos(a) * r).toFixed(3), +(Math.sin(a) * r).toFixed(3)]); }
    b.add(prism(p, .22), '#ffc42e', [0, 0, 0], { glow: .7, shade: .9 }); b.add(ball(1, 8), '#fff3c0', [0, 0, 0], { s: [.17, .17, .17], glow: .8 }); } },
  papalote: { name: 'Papalote', color: '#14b1a8', desc: 'Vuela sobre el canal', make: b => {
    b.add(prism([[0, .6], [.5, .08], [0, -.6], [-.5, .08]], .1), '#14b1a8', [0, 0, 0], { glow: .3 }); b.add(prism([[0, .6], [.5, .08], [0, .08]], .13), '#ffc42e', [0, 0, 0], { glow: .3 }); for (let i = 0; i < 3; i++) b.add(ball(1, 6), '#ff5d8f', [.06 * (i % 2 ? 1 : -1), -.7 - i * .14, 0], { s: [.1, .05, .05], glow: .3 }); } },
  ranas: { name: 'Botas de rana', color: '#7ed04b', desc: 'Salta hasta los techos', make: b => {
    for (const k of [-1, 1]) { b.add(cyl(.14, .13, .4, 10), '#7ed04b', [k * .2, .12, .06], { glow: .25 }); b.add(ball(1, 10), '#7ed04b', [k * .2, -.14, -.07], { s: [.16, .14, .26], glow: .25 }); b.add(ring(.145, .04, 12), '#ffe08a', [k * .2, .32, .06], { r: [Math.PI / 2, 0, 0] }); b.add(ball(1, 6), '#ffffff', [k * .2 - .07, 0, -.24], { s: .06 }); b.add(ball(1, 6), '#ffffff', [k * .2 + .07, 0, -.24], { s: .06 }); } } },
  carta: { name: 'Carta perdida', color: '#fff3d6', desc: 'Sirve para volver a levantarte', make: b => {
    b.add(box(.85, .56, .08, .03), '#fff6e4', [0, 0, 0], { glow: .45 }); b.add(prism([[-.4, .26], [.4, .26], [0, -.06]], .12), '#ffd9b0', [0, 0, 0], { glow: .3, shade: 1 }); b.add(ball(1, 10), '#e0334f', [0, -.02, 0], { s: [.1, .1, .09], glow: .5 }); } }
};

/* ---------- Reserva de mallas reutilizables ---------- */
const Pool = {
  geos: {}, free: {},
  def(key) {
    if (this.geos[key]) return this.geos[key];
    const [k, a, v, m] = key.split(':'); let b, cast = true;
    if (k === 'barge') b = boatGeo(+a, +v, m === 'm');
    else if (k === 'ramp') b = rampGeo(+a);
    else if (k === 'bank' || k === 'bankl') { b = bankGeo(+a, k === 'bankl'); cast = false; }
    else if (k === 's' || k === 'l') { b = new Geo(); SCN[a].make(b, k === 'l'); cast = k === 's'; }
    else { b = new Geo(); (OBST[a] || POWERS[a] || PROPS[a]).make(b); }
    const g = b.build(); g.userData.cast = cast;
    return this.geos[key] = g;
  },
  get(key) {
    const f = this.free[key] || (this.free[key] = []);
    let m = f.pop();
    if (!m) { const g = this.def(key); m = new T.Mesh(g, MAT); m.castShadow = g.userData.cast; m.receiveShadow = true; m.frustumCulled = false; m.userData.key = key; world.add(m); }
    m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.position.set(0, 0, 0);
    return m;
  },
  put(m) { m.visible = false; this.free[m.userData.key].push(m); }
};

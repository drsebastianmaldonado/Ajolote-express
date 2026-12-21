'use strict';
/* Desierto y oasis (mundo 9): dunas, pirámides, palmeras y un canal que cruza la arena.
   Mecánica propia: la tormenta de arena. No se ve casi nada y hay que seguir las huellas brillantes.
   Aquí también se prepara el enganche que usa la ciudad del futuro (futuro.js). */
const OASIS = 9;
const addPal = (name, p, tint) => { for (const n in p) if (typeof p[n] === 'string') p[n] = lin(p[n]); p.disc = new V3(...p.disc).normalize(); PALS[name] = p; TINT[name] = tint; };
addPal('desierto', { top: '#2f8fd0', mid: '#8fd6e6', hor: '#ffe2a8', sun: '#fff6d0', key: '#ffe8bc', hemi: '#ffe9cc', gnd: '#c08a4c', deep: '#0a8a9a', shal: '#3fd6c0', foam: '#fffbe6', mount: '#e0a050', keyI: 1.06, hemiI: .6, glow: .2, night: 0, disc: [.12, .34, -1] }, { dia: 0, tarde: .5, noche: .78, alba: .42 });
const SAND_ROCK = ['#d9a25c', '#c98d4a', '#e8b972', '#b97a3e'], TILE_C = ['#12a3a8', '#1277b8', '#ffc42e', '#e0533f'];
const PALM = ['#3f8f3a', '#6fb84a', '#a5d860', '#2f7a44'];

/* ---------- Decorado ---------- */
/* Palmera: tronco con anillos y hojas arqueadas hechas de muchas tiras */
function palm(b, lo, x, z, h, lean = .5, fruit = true) {
  const top = [x - lean, h, z + lean * .4], mid = [x - lean * .25, h * .55, z + lean * .1];
  b.tube([[x, 0, z], mid, top], .24, .14, '#8a5f36', '#b98a52', { seg: lo ? 3 : 12, rad: lo ? 5 : 8 });
  if (!lo) for (let i = 1; i < 12; i++) { const t = i / 12, u = 1 - t, p = [u * u * x + 2 * u * t * mid[0] + t * t * top[0], t * h, u * u * z + 2 * u * t * mid[2] + t * t * top[2]]; b.add(ring(.215 - t * .07, .035, 9), '#6f4a28', p, { r: [Math.PI / 2, 0, 0], s: [1, 1, .8] }); }
  const n = lo ? 7 : 11; for (let i = 0; i < n; i++) {
    const a = i / n * TAU + x, L = 2.1 + (i % 3) * .25, up = .5 + (i % 2) * .28, c = Math.cos(a), s = Math.sin(a), at = t => [top[0] + c * L * t, top[1] + up * Math.sin(t * Math.PI * .8) * 1.1 - t * t * 1.25, top[2] + s * L * t];
    b.tube([at(0), at(.5), at(1)], .05, .015, '#6b8f3a', '#9ccc58', { seg: lo ? 2 : 5, rad: 4 });
    for (let j = 1; j <= (lo ? 3 : 8); j++) { const t = j / (lo ? 3.2 : 8.2), p = at(t), w = (lo ? .8 : .62) * Math.sin(Math.min(1, t * 1.15) * Math.PI * .86 + .25); for (const k of [-1, 1]) b.add(cached('hoja' + lo, () => new T.ConeGeometry(1, 1, 3).translate(0, .5, 0)), PALM[(i + j) % 4], p, { s: [lo ? .2 : .07, w, .025], r: [0, -a + Math.PI / 2, k * 1.05 * (1 + t * .3)], glow: -.04 * t, shade: .7 }); }
  }
  if (fruit && !lo) for (let i = 0; i < 9; i++) b.add(ball(1, 7), i % 3 ? '#c8641b' : '#ffb03a', [top[0] + Math.cos(i * 2.4) * .22, top[1] - .2 - (i % 3) * .12, top[2] + Math.sin(i * 2.4) * .22], { s: .1 });
}
function cactus(b, lo, x, z, h, arms = 2, flor = true) {
  const r = .2 + h * .05, rib = (p, q, R) => b.sculpt ? b.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], R, R * .92, '#3f8f4f', '#5db065', { seg: lo ? 1 : 4, rad: lo ? 6 : 12 }) : 0;
  rib([x, 0, z], [x, h, z], r); b.add(ball(1, lo ? 6 : 12), '#5db065', [x, h, z], { s: [r * .93, r * .9, r * .93] });
  for (let i = 0; i < arms; i++) { const k = i % 2 ? -1 : 1, y = h * (.38 + i * .14), L = .42 + r, H = h * (.3 - i * .04); b.tube([[x, y, z], [x, y - .02, z + k * L], [x, y + .2, z + k * L], [x, y + H, z + k * L]], r * .62, r * .58, '#3f8f4f', '#5db065', { seg: lo ? 3 : 9, rad: lo ? 5 : 10 }); b.add(ball(1, lo ? 6 : 10), '#5db065', [x, y + H, z + k * L], { s: r * .58 }); if (flor && !lo) flower(b, [x, y + H + r * .6, z + k * L], .15, '#ff5d8f', '#ffe08a', [-1.4, 0, 0], .1); }
  if (!lo) { for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; b.add(cyl(.012, .012, h * .96, 3), '#2d6b3c', [x + Math.cos(a) * r * 1.005, h * .5, z + Math.sin(a) * r * 1.005]); for (let i = 0; i < h * 3; i++) b.add(cyl(.002, .012, .11, 3), '#fff4c8', [x + Math.cos(a) * r * 1.08, .2 + i * .33, z + Math.sin(a) * r * 1.08], { r: [0, -a, -Math.PI / 2] }); } if (flor) { flower(b, [x, h + r * .85, z], .2, '#ff8a2a', '#fff0a8', [-1.5, 0, 0], .12); } }
}
const sandPile = (b, lo, x, z, s, c = '#f0c880') => b.add(ball(1, lo ? 8 : 18), c, [x, -.05, z], { s, shade: .82 });
/* Vasija de barro con banda pintada */
const jar = (b, x, y, z, s, c, c2) => { b.add(ball(1, 12), c, [x, y + .36 * s, z], { s: [.32 * s, .36 * s, .32 * s] }); b.add(cyl(.16 * s, .2 * s, .2 * s, 12), c, [x, y + .74 * s, z]); b.add(ring(.18 * s, .035 * s, 12), c2, [x, y + .84 * s, z], { r: [Math.PI / 2, 0, 0] }); b.add(ring(.315 * s, .035 * s, 16), c2, [x, y + .4 * s, z], { r: [Math.PI / 2, 0, 0] }); };
/* Camello: dos jorobas, montura y mirada tranquila; mira hacia -X */
function camel(b, lo, x, z, s, ry, c = '#d9a25c') {
  const C = Math.cos(ry), S = Math.sin(ry), at = (p) => [x + (p[0] * C + p[2] * S) * s, p[1] * s, z + (-p[0] * S + p[2] * C) * s], el = (p, r, col, o = {}) => b.add(ball(1, lo ? 8 : 14), col, at(p), { s: r.map(v => v * s), r: [0, ry, 0], ...o });
  el([0, 1.45, 0], [.95, .5, .46], c); for (const k of [-.42, .45]) el([k, 1.95, 0], [.36, .46, .33], '#c98d4a'); for (const X of [-.62, .62]) for (const k of [-.24, .24]) b.tube([at([X, 1.2, k]), at([X + .05, .65, k]), at([X, .05, k])], .14 * s, .085 * s, c, '#b97a3e', { seg: 4, rad: 7 });
  b.tube([at([-.75, 1.5, 0]), at([-1.2, 1.3, 0]), at([-1.45, 1.9, 0]), at([-1.5, 2.35, 0])], .23 * s, .15 * s, c, c, { seg: lo ? 4 : 10, rad: 9 }); el([-1.62, 2.45, 0], [.3, .2, .19], c); el([-1.86, 2.36, 0], [.2, .14, .16], '#e8b972'); if (lo) return;
  for (const k of [-1, 1]) { el([-1.72, 2.54, k * .16], [.045, .06, .04], '#241a20'); el([-1.45, 2.66, k * .15], [.05, .1, .04], '#c98d4a'); el([-2.02, 2.4, k * .07], [.02, .03, .03], '#5a3a22'); }
  el([.02, 1.98, 0], [.26, .2, .5], '#e0334f'); el([.02, 1.7, 0], [.3, .34, .52], '#1277b8'); b.add(ring(.5, .04, 20), '#ffd24a', at([.02, 1.65, 0]), { r: [0, ry + Math.PI / 2, 0], s: [1.02 * s, 1 * s, s], glow: .2 }); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) el([-.2 + i * .11, 1.36, k * .5], [.035, .07, .035], TILE_C[i % 4]); b.tube([at([.9, 1.5, 0]), at([1.08, 1.2, 0]), at([1.04, .9, 0])], .05 * s, .03 * s, c, '#8a5f36', { seg: 4, rad: 5 }); el([1.04, .86, 0], [.06, .12, .06], '#8a5f36');
}
/* Tienda de tela rayada */
function tent(b, lo, c, w = 4.4, h = 2.9) {
  const n = lo ? 8 : 16; surface(b, (u, v) => { const a = v * TAU, k = u, sq = Math.pow(Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), -.75), r = (.1 + k * k * .35 + k * .6) * w / 2 * sq, q = Math.floor(v * 12 + .001) % 2; return [[-Math.sin(a) * r, h - k * (h - .9) + Math.sin(k * Math.PI) * -.35 - (u > .98 ? .12 : 0), Math.cos(a) * r], [...(q ? C3(c) : C3('#fff3d6')), -.01]]; }, lo ? 5 : 10, lo ? 24 : 48);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78, r = w * .62; b.add(cyl(.05, .07, 1.2, 6), '#8a5430', [Math.cos(a) * r * .95, .5, Math.sin(a) * r * .95]); if (!lo) b.tube([[Math.cos(a) * r * .95, 1.05, Math.sin(a) * r * .95], [Math.cos(a) * r * 1.35, .1, Math.sin(a) * r * 1.35]], .02, .02, '#fff0c8', '#fff0c8', { seg: 1, rad: 4 }); }
  b.add(cyl(.05, .05, h + .9, 6), '#8a5430', [0, h / 2 + .4, 0]); b.add(ball(1, 10), '#ffd24a', [0, h + .85, 0], { s: .14, glow: .5 }); b.add(prism([[0, .16], [.8, 0], [0, -.16]], .03), c, [0, h + .55, 0], { r: [0, .5, 0], glow: -.08 });
  b.add(cyl(w * .5, w * .52, .08, n), '#b23a48', [0, .05, 0]); if (!lo) { b.add(cyl(w * .4, w * .4, .1, n), '#ffc42e', [0, .06, 0]); for (let i = 0; i < 6; i++) { const a = Math.PI + (i - 2.5) * .5; b.add(box(.5, .2, .6, .09), TILE_C[i % 4], [Math.cos(a) * 1.35, .22, Math.sin(a) * 1.35], { r: [0, -a, 0] }); } b.add(cyl(.45, .4, .25, 16), '#8a5430', [-.2, .25, 0]); jar(b, -.2, .36, 0, .55, '#e0a53a', '#fff0a8'); }
}
Object.assign(SCN, {
  palmera: { len: 3, x: 7, make: (b, lo) => { sandPile(b, lo, 0, 0, [1.5, .35, 1.4]); palm(b, lo, 0, 0, 4.6, .8); if (!lo) { b.grass(0, .2, 0, 1.1, 34, .5, PALM); boulder(b, false, .9, .15, .7, [.35, .25, .4], SAND_ROCK[0]); } } },
  oasis: { len: 6, x: 8.4, make: (b, lo) => { // laguna con palmeras, juncos y una garcita
    b.add(cyl(2.35, 2.5, .22, lo ? 12 : 30), '#d9b06a', [0, .08, 0]); b.add(cyl(2.05, 2.05, .04, lo ? 12 : 30), '#2fc4c0', [0, .2, 0], { glow: .4 }); b.add(cyl(1.5, 1.5, .03, lo ? 10 : 24), '#7be8dc', [.2, .22, .1], { glow: .35 });
    palm(b, lo, 1.2, -1.9, 4.9, .9); palm(b, lo, .9, 2, 3.9, .7); if (lo) return; palm(b, lo, 2.2, .3, 5.6, 1.1, false); for (let i = 0; i < 14; i++) { const a = i * .45, r = 2.2 + (i % 3) * .14; b.grass(Math.cos(a) * r, .12, Math.sin(a) * r, .34, 13, .85, PALM); if (i % 3 === 0) boulder(b, true, Math.cos(a) * 2.35, .16, Math.sin(a) * 2.35, [.34, .25, .36], SAND_ROCK[i % 4]); } for (const [x, z] of [[-.9, .5], [-.3, -1], [.5, .9]]) { b.add(cyl(.34, .32, .04, 12), '#5fb356', [x, .25, z]); b.leaves([x, .36, z], [.16, .13, .16], 18, .2, ['#ffb3cf', '#ffffff', '#ff8fb5'], { min: -.1, sway: .005, drop: -.6 }); } } },
  piramide: { len: 7.4, x: 11, make: (b, lo) => { // escalonada, con cara pulida y puerta
    const n = lo ? 5 : 9; for (let i = 0; i < n; i++) { const t = i / n, s = 6.6 * (1 - t), h = 6 / n; b.add(box(s, h, s, .05), i % 2 ? '#e8bd78' : '#dcab62', [0, (i + .5) * h, 0], { shade: .8 }); if (!lo && i < n - 1) for (let k = 0; k < Math.round(s * 1.3); k++) b.add(box(.06, h * .82, .03, .008), '#b98440', [-s / 2 - .005, (i + .5) * h, -s / 2 + (k + .5) * s / Math.round(s * 1.3)]); }
    b.add(cyl(.01, .72, .95, 4), '#ffd24a', [0, 6.35, 0], { r: [0, Math.PI / 4, 0], glow: .7 }); b.add(box(.6, 1.9, 1.6, .05), '#c98d4a', [-3.3, .95, 0]); b.add(box(.64, 1.3, .9, .04), '#3a2430', [-3.32, .65, 0]); b.add(prism([[-.95, 0], [.95, 0], [0, .6]], .7), '#e8bd78', [-3.3, 1.9, 0], { r: [0, Math.PI / 2, 0] });
    if (!lo) { b.add(ball(1, 12), '#12c4c0', [-3.7, 2.15, 0], { s: [.06, .17, .2], glow: 1 }); for (const k of [-1, 1]) { b.add(cyl(.1, .14, 1.2, 8), '#8a5430', [-3.9, .6, k * 1.3]); b.add(cyl(.22, .12, .2, 10), '#c98d4a', [-3.9, 1.25, k * 1.3]); b.add(ball(1, 9), '#ffb03a', [-3.9, 1.5, k * 1.3], { s: [.14, .24, .14], glow: 1.3 }); } } } },
  tiendaArena: { len: 5.4, x: 8.4, make: (b, lo) => tent(b, lo, '#e0334f') },
  tiendaAzul: { len: 5, x: 8.2, make: (b, lo) => { tent(b, lo, '#1f8fb8', 4, 2.6); jar(b, -2.1, 0, 1.9, .9, '#c65a2e', '#ffe08a'); jar(b, -1.7, 0, 2.5, .65, '#e0a53a', '#1277b8'); } },
  cactuses: { len: 3.6, x: 7, make: (b, lo) => { sandPile(b, lo, 0, 0, [1.7, .4, 1.7]); cactus(b, lo, 0, 0, 2.9, 3); cactus(b, lo, -.7, 1.1, 1.3, 1); if (!lo) { b.add(ball(1, 14), '#4f9f58', [-.6, .5, -1.1], { s: [.46, .42, .46] }); flower(b, [-.6, .95, -1.1], .24, '#ffc42e', '#ff8a2a', [-1.5, 0, 0], .15); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = (i % 7) * .1; b.add(cyl(.002, .012, .14, 3), '#fff4c8', [-.6 + Math.cos(a) * .46, .34 + y, -1.1 + Math.sin(a) * .46], { r: [0, -a, -Math.PI / 2] }); } } } },
  camellos: { len: 6, x: 8.6, make: (b, lo) => { sandPile(b, lo, 0, 0, [2.2, .3, 3]); camel(b, lo, .2, -1.4, 1, .35); camel(b, lo, .5, 1.6, .88, -.45, '#c9935a'); } },
  ruinas: { len: 5, x: 8, make: (b, lo) => { for (let i = 0; i < 4; i++) { const z = -1.8 + i * 1.2, h = [3.4, 2, 3.4, 1.3][i]; b.add(box(.9, .3, .9, .05), '#c98d4a', [0, .15, z]); b.add(cyl(.3, .36, h, lo ? 8 : 16), '#e8c48a', [0, .3 + h / 2, z]); if (!lo) for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; b.add(cyl(.035, .035, h * .96, 4), '#c99a58', [Math.cos(a) * .33, .3 + h / 2, z + Math.sin(a) * .33]); } if (h > 3) { b.add(cyl(.55, .32, .4, 12), '#dcab62', [0, h + .45, z]); b.add(ring(.36, .06, 14), '#12a3a8', [0, h + .1, z], { r: [Math.PI / 2, 0, 0] }); } } b.add(box(1, .4, 3.2, .05), '#dcab62', [0, 4, -.6], { r: [.02, 0, 0] }); boulder(b, lo, -1, .2, 1.6, [.5, .35, .6], SAND_ROCK[1]); sandPile(b, lo, .2, 0, [1.4, .45, 2.4]); if (!lo) { b.add(cyl(.32, .32, 1.4, 14), '#e8c48a', [-1.2, .3, -.8], { r: [Math.PI / 2, 0, .5] }); for (let i = 0; i < 5; i++) b.add(box(.05, .26, .3, .02), TILE_C[i % 4], [-.52, 4, -1.8 + i * .6], { glow: .1 }); } } },
  esfinge: { len: 6, x: 8.8, make: (b, lo) => { // ajolote de piedra echado en la arena
    sandPile(b, lo, 0, 0, [2.6, .4, 3]); b.add(box(2, .5, 4.6, .12), '#c98d4a', [.2, .3, .2]); b.add(ball(1, lo ? 10 : 18), '#e0b068', [.3, 1.2, .7], { s: [.85, .8, 1.7] }); b.add(ball(1, lo ? 10 : 20), '#e8bd78', [-.2, 2.3, -1], { s: [.95, .82, .95] }); for (const k of [-1, 1]) { b.add(ball(1, 10), '#dcab62', [-1.1, .75, -1 + k * .62], { s: [.95, .28, .28] }); for (let i = 0; i < 3; i++) { const a = .5 + i * .5; b.tube([[0, 2.35, -1 + k * .8], [.1, 2.4 + Math.sin(a) * .6, -1 + k * (.8 + Math.cos(a) * .6)], [.15, 2.45 + Math.sin(a) * 1.05, -1 + k * (.8 + Math.cos(a) * 1)]], .16, .06, '#12a3a8', '#5fe0d0', { seg: lo ? 2 : 6, rad: 7 }); } if (!lo) { b.add(ball(1, 12), '#3a2430', [-.98, 2.42, -1 + k * .42], { s: [.12, .17, .13] }); b.add(ball(1, 7), '#5ff0e0', [-1.08, 2.45, -1 + k * .42], { s: .07, glow: 1.2 }); } } if (!lo) { b.tube([[-1.05, 2.06, -1.25], [-1.12, 1.98, -1], [-1.05, 2.06, -.75]], .03, .03, '#8a5a30', '#8a5a30', { seg: 6, rad: 5 }); b.add(box(1.5, .2, 1.5, .06), '#ffc42e', [0, 3.08, -1], { glow: .12 }); b.add(prism(star5(.3, .13), .1), '#fff0a8', [-.85, 3.05, -1], { r: [0, Math.PI / 2, 0], glow: 1 }); } } },
  arcoArena: { len: 3, over: 1, make: (b, lo) => { // arco de roca gastado por el viento, con banderitas
    for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; boulder(b, lo, Math.cos(a) * 6.6, .8 + Math.sin(a) * 9, Math.sin(i * 2) * .25, [1.15 + (i % 3) * .14, 1.05, 1.3], SAND_ROCK[i % 4]); } for (let r = 0; r < 2; r++) { const p = t => [lerp(-5.3, 5.3, t), 8.6 - Math.sin(t * Math.PI) * (.8 + r * .5), (r - .5) * 1.1]; b.tube([0, .25, .5, .75, 1].map(p), .022, .022, '#fff0c8', '#fff0c8', { seg: 12, rad: 4 }); for (let i = 0; i < (lo ? 6 : 13); i++) { const q = p((i + .5) / (lo ? 6 : 13)); b.add(prism([[-.24, 0], [.24, 0], [0, -.46]], .03), [...TILE_C, '#ff5d8f'][(i + r) % 5], [q[0], q[1], q[2]], { glow: -.04, shade: .9 }); } } } },
  portalSol: { len: 3, over: 1, make: (b, lo) => { for (const k of [-1, 1]) { for (let i = 0; i < 6; i++) b.add(box(1.5 - i * .06, 1.35, 1.6, .06), i % 2 ? '#e8bd78' : '#dcab62', [k * 5.7, .7 + i * 1.35, 0]); for (let i = 0; i < (lo ? 2 : 5); i++) b.add(box(.06, .7, .7, .04), TILE_C[i % 4], [k * 4.96, 1.6 + i * 1.35, 0], { glow: .12 }); b.add(box(1.8, .3, 1.9, .05), '#12a3a8', [k * 5.7, 8.5, 0]); } b.add(box(13.4, .9, 1.5, .08), '#e8bd78', [0, 9.1, 0]); b.add(box(13.8, .22, 1.8, .05), '#ffc42e', [0, 9.6, 0], { glow: .15 }); b.add(cyl(.95, .95, .3, 24), '#ffd24a', [0, 9.3, .75], { r: [Math.PI / 2, 0, 0], glow: 1 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(prism([[-.14, 0], [.14, 0], [0, .62]], .12), '#ff9a2e', [Math.cos(a) * 1.05, 9.3 + Math.sin(a) * 1.05, .75], { r: [0, 0, a - Math.PI / 2], glow: .7 }); } } }
});
SCN.cerro9 = { len: 24, x: 44, make: b => {
  for (const [x, w, h, d, k] of [[0, 17, 7, 15, 0], [9, 17, 12, 14, -9], [6, 14, 9, 12, 10]]) surface(b, (u, v) => { const a = v * TAU, r = Math.sin(u * Math.PI / 2), X = Math.cos(a) * r, Z = Math.sin(a) * r, crest = Math.sin(Z * 5 + x) * .16, y = Math.cos(u * Math.PI / 2); return [[x + X * w, -1.5 + y * h * (1 + (X > crest ? -.16 : .05)), k - Z * d], mix3(C3('#f6cf86'), C3('#d08f48'), clamp((X - crest) * 2.5 + .35, 0, 1))]; }, 9, 26);
  for (const [x, s, z] of [[-5, 9, -6], [-8, 5.4, 4]]) { const n = 8; for (let i = 0; i < n; i++) { const q = s * (1 - i / n); b.add(slab(q, s * .62 / n, q), i % 2 ? '#e8bd78' : '#d9a860', [x, 1 + (i + .5) * s * .62 / n + 2.2, z], { shade: .82 }); } b.add(cyl(.01, s * .1, s * .1, 4), '#ffd24a', [x, 3.2 + s * .65, z], { r: [0, Math.PI / 4, 0], glow: .9 }); }
} };
ZONES[OASIS] = { name: 'Desierto y oasis', pal: 'desierto', bank: ['#d9a860', '#f2cd88'], near: ['palmera', 'tiendaArena', 'cactuses', 'oasis', 'camellos', 'ruinas', 'palmera', 'tiendaAzul', 'esfinge', 'cactuses', 'oasis', 'piramide', 'palmera'], far: ['piramide', 'palmera', 'tiendaAzul', 'cactuses', 'palmera', 'ruinas'], hill: 'cerro9', over: ['arcoArena', 'portalSol', 'arcoArena'], gap: [48, 66], music: 10 };

/* Orilla de arena: piedras, plantas del oasis y un camino de mosaicos */
const buoys = (b, c1, c2, g) => { for (const k of [-1, 1]) for (let i = 0; i < 10; i++) { b.add(ball(1, 8), i % 2 ? c1 : c2, [k * 1.25, .05, -18 + i * 4], { s: .15, glow: g }); } };
{ const old = bankGeo; bankGeo = function (z, lo) {
  if (z !== OASIS) return old(z, lo); const b = new Geo(), [edge, top] = ZONES[z].bank; buoys(b, '#e0334f', '#fff3d6', .35);
  for (const k of [-1, 1]) {
    b.add(slab(.5, .72, 40, 8), '#c98d4a', [k * 4.85, .02, 0], { shade: .5 }); b.add(slab(34, .6, 40, 8), top, [k * 22, .02, 0], { shade: .92 });
    for (let i = 0; i < 40; i++) boulder(b, 1, k * (4.76 + (i % 3) * .07), .2 + (i % 2) * .07, -19.6 + i, [.36 + (i % 3) * .07, .32, .58], SAND_ROCK[i % 4]);
    if (lo) continue;
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { const q = -19.2 + i * 1.54, c = (i + j) % 2; b.tile(k * (5.95 + j * .62), .335, q, .56, 1.4, c ? '#e8b972' : '#fff0cc', .96); b.tile(k * (5.95 + j * .62), .342, q, .26, .62, TILE_C[(i + j * 2) % 4], .95); }
    for (let i = 0; i < 12; i++) { const q = -18.5 + i * 3.35, x = k * (4.95 + (i % 2) * .12); b.grass(x, .3, q, .42, 18, .62, PALM); if (i % 3 === 0) b.leaves([x, .62, q + .6], [.2, .12, .2], 12, .16, [['#ff5d8f', '#ffb3cf'], ['#ffffff', '#ffe08a'], ['#ff8a2a', '#ffd24a']][i / 3 % 3 | 0], { min: .1, sway: .05 }); }
    for (let i = 0; i < 4; i++) { const q = -15 + i * 10; b.add(cyl(.08, .12, 1.5, 8), '#8a5430', [k * 4.9, 1, q]); b.add(cyl(.26, .14, .24, 10), '#c65a2e', [k * 4.9, 1.82, q]); b.add(ball(1, 9), '#ffb03a', [k * 4.9, 2.08, q], { s: [.16, .28, .16], glow: 1.3 }); jar(b, k * 5.35, .32, q + 1.1, .6, ['#c65a2e', '#1f8fb8', '#e0a53a', '#b23a48'][i], '#ffe08a'); }
    for (let i = 0; i < 6; i++) { const q = -17 + i * 6.6 + k * 1.6; [[4.1, 0, .44], [3.82, .62, .28]].forEach(([x, dz, r], j) => { b.add(cyl(r, r * .94, .04, 11), j ? '#6cc65f' : '#4fae57', [k * x, .05, q + dz], { shade: .8 }); }); if (i % 2) b.leaves([k * 4.1, .17, q], [.15, .13, .15], 16, .2, ['#ffd0a0', '#ffffff', '#ffb3cf'], { min: -.1, sway: .005, drop: -.6 }); else b.grass(k * 4.3, -.1, q, .3, 16, 1.3, PALM); }
  } return b;
}; }

/* ---------- Obstáculos ---------- */
Object.assign(OBST, {
  lowArena: { kind: 'low', z: OASIS, y0: 0, y1: .85, make: b => { b.add(box(2, .3, 1, .1), '#8a5430', [0, .08, 0]); jar(b, -.64, .2, 0, .72, '#c65a2e', '#ffe08a'); jar(b, .02, .2, .05, .76, '#1f8fb8', '#ffe08a'); jar(b, .66, .2, 0, .7, '#e0a53a', '#b23a48'); } },
  lowEspina: { kind: 'low', z: OASIS, y0: 0, y1: .85, make: b => { b.add(box(2, .26, 1, .1), '#d9a860', [0, .06, 0]); for (const [x, s] of [[-.6, .4], [.1, .44], [.72, .34]]) { b.add(ball(1, 14), '#4f9f58', [x, .22 + s * .7, 0], { s: [s, s * .92, s] }); for (let j = 0; j < 20; j++) { const a = j * 2.4, y = 1 - j / 13, r = Math.sqrt(Math.max(0, 1 - y * y)); b.add(cyl(.003, .016, .16, 3), '#fff4c8', [x + Math.cos(a) * r * s, .22 + s * .7 + y * s * .92, Math.sin(a) * r * s], { r: [0, -a, -Math.acos(clamp(y, -1, 1))] }); } flower(b, [x, .26 + s * 1.6, 0], .15, '#ff5d8f', '#ffe08a', [-1.4, 0, 0], .2); } } },
  highArena: { kind: 'high', z: OASIS, y0: 1.02, y1: 3, make: b => { for (const k of [-1, 1]) { b.add(cyl(.09, .13, 3.3, 8), '#8a5430', [k * 1.08, 1.6, 0]); b.add(ball(1, 9), '#ffd24a', [k * 1.08, 3.35, 0], { s: .16, glow: .6 }); } b.add(box(2.1, 1.4, .1, .04), '#b23a48', [0, 2.35, 0]); b.add(box(1.8, 1.1, .13, .03), '#e0533f', [0, 2.35, 0]); for (let i = 0; i < 5; i++) b.add(prism([[-.16, 0], [0, .2], [.16, 0], [0, -.2]], .16), ['#ffc42e', '#12a3a8'][i % 2], [-.64 + i * .32, 2.35, 0], { glow: .25 }); for (const y of [1.7, 3]) b.add(box(2.12, .1, .14, .03), '#ffc42e', [0, y, 0], { glow: .2 }); for (let i = 0; i < 11; i++) b.add(cyl(.03, .05, .42, 5), i % 2 ? '#ffc42e' : '#fff3d6', [-.95 + i * .19, 1.4, 0]); } },
  remolino: { kind: 'muro', z: OASIS, y0: 0, y1: 4.4, make: b => { // trompo de arena
    surface(b, (u, v) => { const a = v * TAU, tw = a + u * 5, r = (.22 + u * u * .5 + u * .55) * (1 + .13 * Math.sin(tw * 3) + .05 * Math.sin(tw * 7 + u * 9)), q = .5 + .5 * Math.sin(tw * 3 + .6); return [[-Math.sin(a) * r + Math.sin(u * 4) * .12, .08 + u * 4 + u ** 4 * Math.sin(a * 5 + 1) * .22, Math.cos(a) * r + Math.cos(u * 4) * .12], mix3(C3('#a86a34'), C3('#ffe2a4'), q)]; }, 30, 44); for (let i = 0; i < 4; i++) { const y = .5 + i * 1.05; b.add(ring(.62 + i * .2, .07, 26), '#ffe6b0', [Math.sin(y) * .12, y, Math.cos(y) * .12], { r: [Math.PI / 2 + .12 * (i % 2 ? 1 : -1), 0, 0] }); } for (let i = 0; i < 14; i++) { const a = i * 2.4, t = i / 14; boulder(b, 1, Math.cos(a) * (.5 + t), .4 + t * 3.4, Math.sin(a) * (.5 + t), [.14, .12, .15], SAND_ROCK[i % 4]); } b.add(cyl(1, 1.15, .2, 18), '#e8b972', [0, .04, 0], { shade: .7 }); } }
});
ISLE_LOOK[OASIS] = b => { cactus(b, false, -.1, -2.3, 1.15, 1); palm(b, true, .1, 1.9, 2.1, .25, false); b.grass(0, .4, 1.8, .5, 18, .5, PALM); jar(b, .2, .42, -.2, .62, '#c65a2e', '#ffe08a'); };
ISLE_EDGE[OASIS] = ['#c98d4a', '#f2cd88']; isleProps(ISLE_LOOK[OASIS], OASIS);
PROPS.huellas = { make: b => { for (const k of [-1, 1]) { const z = k * .42; b.add(ball(1, 12), '#fff2b0', [k * .2, .03, z], { s: [.15, .03, .22], glow: 1.3 }); for (let i = -1; i < 2; i++) b.add(ball(1, 8), '#fff2b0', [k * .2 + i * .12, .03, z - .3 + Math.abs(i) * .05], { s: [.055, .03, .09], glow: 1.3 }); } } };
PROPS.oasisFin = { make: b => { for (const k of [-1, 1]) palm(b, false, k * 5.2, 0, 5.2, k * .8); } };

/* ---------- Mecánicas de los mundos nuevos: cada una con su build, step y fx ---------- */
const NEWMECH = {};
{ const base = { build: Mech.build, step: Mech.step, effects: Mech.effects, clear: Mech.clear };
  Object.assign(Mech, {
    build(z, a, L, v) { const m = NEWMECH[z]; if (!m) { base.build.call(this, z, a, L, v); return; } this.clear(); this.ready(); this.cur = { z, a, b: a + L, L, v }; this.done = this.total = this.tricks = this.rocks = 0; m.build.call(this, a, L, v); },
    step(dt) { base.step.call(this, dt); const c = this.cur; if (c && NEWMECH[c.z] && G.dist >= c.a) NEWMECH[c.z].step.call(this, dt, c); },
    effects(dt) { base.effects.call(this, dt); const c = this.cur; if (c && NEWMECH[c.z] && G.state !== 'menu' && !G.podium) NEWMECH[c.z].fx.call(this, dt, c, G.t); }
  }); }

/* 9 · Tormenta de arena: dos carriles cerrados por fila y un rastro de huellas hasta el que queda libre */
Mech.INFO[OASIS] = ['¡Tormenta de arena!', 'Sigue las huellas brillantes', v => v * 10.4, 'Tormenta'];
NEWMECH[OASIS] = {
  build(a, L, v) {
    const c = this.cur, gap = v * 1.08; let l = 0, d = a + v * 1.5, prev = [a + 4, 0]; c.trail = []; c.mirage = [];
    while (d < a + L - v * 1.3) {
      const n = l === 0 ? pick([-1, 1]) : Math.random() < .28 ? l : pick([0, 0, -l].filter(q => Math.abs(q - l) < 2)); for (const q of [-1, 0, 1]) if (q !== n) addObs('remolino', q, d);
      const low = Math.random() < .3; if (low) { addObs(ofKind('low'), n, d); coinArc(n, d, v); }
      // el cambio de carril se marca justo después de la fila anterior, con tiempo de sobra
      const from = prev[0] + 1, to = d + 1.5, turn = from + (to - from) * .42; for (let q = from; q < to; q += 2.1) c.trail.push({ d: q, x: lerp(prev[1], n, smooth((q - from) / (turn - from))) * LANE });
      const bad = pick([-1, 0, 1].filter(q => q !== n)); if (Math.random() < .7) for (let i = 0; i < 5; i++) c.mirage.push({ x: bad * LANE, d: d - 13 + i * 1.8, k: 1 }); // flores de mentira que se borran al acercarse
      if (!low) coinLine(n, d - 3, 4); prev = [d, n]; l = n; this.total++; d += gap;
    }
    c.trail.forEach((t, i) => { if (i % 2) return; const m = this.put('huellas', 0, t.d); m.m.position.x = t.x; const nx = c.trail[i + 1]; if (nx) m.m.rotation.y = -Math.atan2(nx.x - t.x, nx.d - t.d); }); this.put('oasisFin', 0, a + L - 6);
  },
  step(dt, c) {
    if (P.chase > 0 || P.stumble > 0) c.bump = true;
    if (!c.won && G.dist > c.b - 8) { c.won = true; if (!c.bump) stats.tormenta = (stats.tormenta || 0) + 1; this.prize(c.bump ? 25 : 45, '¡Saliste de la tormenta!'); parts.burst(P.x, P.y + 2, -3, [U.uFoam.value, C_PARTY[2]], 40, 8, .13, 1); }
  },
  fx(dt, c, t) {
    for (const o of c.trail) { const r = o.d - G.dist; if (r < -2 || r > 58) continue; const run = .5 + .5 * Math.sin(r * .34 + t * 7); FX.add(o.x, .13, -r, 1.5, 1.9, FLAT, YEL, .38 + run * .5); if (run > .9) FX.glow(o.x, .4, -r, 1, WHT, .5); }
    for (const m of c.mirage) { const r = m.d - G.dist; if (r < 0 || r > 60) continue; const k = clamp((r - 13) / 9, 0, 1) * (.55 + .45 * Math.sin(t * 9 + m.d * 2)); if (k > .02) { const y = .8 + Math.sin(t * 4 + m.d) * .12; FX.glow(m.x, y, -r, 1.15, ORA, k * 1.1); FX.glow(m.x, y, -r, .55, YEL, k * 1.3); FX.add(m.x, y, -r, 1.1 + (1 - k) * 1.4, 1.1, HALO, YEL, k * .8); } }
    for (const o of obs) if (o.id === 'remolino') { const r = o.d - G.dist; if (r < -6 || r > 80) continue; o.m.rotation.y = t * 7 + o.d; o.m.position.x = o.lane * LANE + Math.sin(t * 3 + o.d) * .1; FX.add(o.lane * LANE, .2, -r, 3, 3, RING, ORA, .3 + .2 * Math.sin(t * 10)); if (r < 40 && Math.random() < .35) { const a = rnd(0, TAU); parts.emit(o.lane * LANE + Math.cos(a) * .9, rnd(.2, 3.4), -r + Math.sin(a) * .9, -Math.sin(a) * 5, rnd(0, 2), Math.cos(a) * 5, pick(PETALS[OASIS]), rnd(.07, .15), .5, 0); } }
  }
};
/* La tormenta se nota en la niebla, en la luz y en la arena que cruza la pantalla */
const Storm = {
  k: 0, near0: 38, far0: 138, dark: lin('#dba868'),
  on() { const c = Mech.cur; return !!c && c.z === OASIS && G.state !== 'menu' && !Boss.on && G.dist > c.a - 30 && G.dist < c.b - 10; },
  draw(dt) {
    const was = this.k; this.k = damp(this.k, this.on() ? 1 : 0, this.on() ? 1.5 : 2.4, dt); if (this.k < .01) { if (was >= .01 || this.touched) { scene.fog.near = this.near0; scene.fog.far = this.far0; this.touched = false; $('arena').style.opacity = 0; } this.k = this.on() ? this.k : 0; return; }
    const k = this.k, m = k * .93; U.uSand.value *= 1 - k * .92; this.touched = true; scene.fog.near = lerp(this.near0, 3, k); scene.fog.far = lerp(this.far0, 40, k);
    for (const c of [skyU.uTop.value, skyU.uMid.value, U.uHor.value, skyU.uMount.value]) c.lerp(this.dark, m); U.uFoam.value.lerp(this.dark, m * .4); U.uShal.value.lerp(this.dark, m * .45); key.color.lerp(this.dark, m * .5); scene.fog.color.copy(U.uHor.value).lerp(tmpC.copy(U.uHor.value).convertLinearToSRGB(), k); U.uRim.value.copy(U.uHor.value); key.intensity *= 1 - k * .35; U.uDeep.value.lerp(this.dark, m * .5);
    $('arena').style.opacity = (k * .9).toFixed(2);
    if (G.state === 'play') for (let i = 0; i < 3; i++) if (Math.random() < k) parts.emit(rnd(-13, -5), rnd(.3, 6) + P.y * .6, rnd(-22, 1), rnd(16, 26), rnd(-1, 1), rnd(0, 6), pick(PETALS[OASIS]), rnd(.03, .09), .9, 0);
    if (G.state === 'play' && (this.hT = (this.hT || 0) - dt) <= 0) { this.hT = .8; Sound.gust(k); }
  }
};
Sound.gust = function (k = 1) { if (!this.ctx || !this.on) return; this.hiss(this.ctx.currentTime, 1.3, { f: 420, to: 900, vol: .2 * k, q: .6 }); };

/* ---------- Orquesta 10: rabel, pandero, flauta de caña y palmas del desierto ---------- */
Sound.MIX[10] = .95;
Sound.ORQ[10] = function ({ i, bar, t, second, root, hz, raw, note, dur }, out) {
  const partida = this.song === 'partida', mode = partida ? [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19, 20, 22, 24] : [0, 1, 4, 7, 8, 12, 13, 16, 19, 20]; if (partida) hz = raw; // la misma melodía, con el color de las caravanas
  if (note >= 0) { const f = hz(mode[note] + 12); this.guitar(f, t, .24, out, .34); if (i % 4 === 0) this.guitar(f * 2 ** (1 / 12), t + .05, .07, out, .12); if (second) this.flute(f, t, dur * 1.05, .17, out); }
  const r = (partida ? { 0: 0, 3: 0, 5: 5, 7: 10, 8: 8, 10: 10 } : { 0: 0, 5: 5, 7: 1, 9: 8 })[root]; if (i === 0 || i === 8) this.tone(hz(r - 24), t, .55, { type: 'triangle', vol: .42, out }); if (i === 0 && bar % 2 === 0) for (const s of [0, 7]) this.strings(hz(r + s - 12), t, 2.4, .02, out);
  if ([0, 6].includes(i)) this.drum(66, t, .62, out, .34); if ([3, 10, 12].includes(i)) { this.drum(210, t, .3, out, .09); this.hiss(t, .05, { f: 3200, vol: .2, out }); } if ([2, 5, 7, 11, 13, 14, 15].includes(i)) this.hiss(t, .035, { f: 5200 + (i % 3) * 900, q: 4, vol: .1, out });
  if (second && i % 8 === 4) for (const d of [0, .014]) this.hiss(t + d, .06, { f: 1600, q: 1.3, vol: .16, out }); if (bar % 4 === 3 && i === 12) this.bell(hz(r + 24), t, .05, out);
};

/* ---------- Ajolote de regalo, tabla y construcción del pueblo ---------- */
SKINS.push({ id: 'duna', name: 'Duna', note: 'Guía de caravanas que nunca se pierde', cost: 11000, skin: '#f2c98a', back: '#d39a52', belly: '#fff6e0', gill: '#12a3a8', tip: '#7ff0e0', iris: '#1f7fb0', scarf: '#e0334f', bag: '#8a4b2a', fit: 'bordado', hat: 'turbante', c1: '#fff3d6', c2: '#1277b8' });
{ const old = dressHead; dressHead = function (b, s) {
  if (s.hat !== 'turbante') { old(b, s); return; }
  for (let i = 0; i < 4; i++) b.add(ring(.35 - i * .045, .085, 28), i % 2 ? '#1a8fc8' : s.c2, [0, .49 + i * .085, .02], { r: [Math.PI / 2 + (i % 2 ? .12 : -.1), i * .5, 0], s: [1, .92, 1] }); b.add(ball(1, 16), '#1a8fc8', [0, .72, .02], { s: [.25, .16, .23] });
  b.add(ball(1, 12), '#e0334f', [0, .64, -.3], { s: [.075, .095, .05], glow: .7 }); b.add(ring(.09, .022, 16), '#ffd24a', [0, .64, -.31], { s: [1, 1.2, 1], glow: .5 }); b.tube([[0, .72, -.28], [.02, .95, -.22], [.1, 1.08, -.1]], .05, .015, '#fff3d6', '#7ff0e0', { seg: 8, rad: 6, flat: .5 }); b.tube([[.2, .55, .3], [.36, .3, .42], [.3, .02, .5]], .1, .05, s.c2, '#1a8fc8', { seg: 8, rad: 7, flat: .45 });
}; }
TOWN[OASIS] = { name: 'Palacio del oasis', ground: ['#f2cd88', '#d9a860'], parts: [
  ['Patio y murallas', b => { b.add(box(4.4, .4, 5.6, .1), '#dcab62', [.5, .2, 0]); b.add(box(3, 2.6, 4.2, .08), '#f6dcae', [.9, 1.7, 0], { shade: .78 }); for (const k of [-1, 1]) { b.add(cyl(.62, .7, 3.4, 16), '#f0cf98', [-.5, 1.9, k * 2.3], { shade: .75 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.add(box(.2, .3, .2, .03), '#fff0cc', [-.5 + Math.cos(a) * .56, 3.72, k * 2.3 + Math.sin(a) * .56], { r: [0, -a, 0] }); } } for (let i = 0; i < 3; i++) { const z = -1.2 + i * 1.2; b.add(box(.2, 1.5, .78, .28), '#12808a', [-.62, 1.4, z]); b.add(box(.24, 1.2, .5, .2), i === 1 ? '#8a4b2a' : '#ffe39a', [-.66, 1.35, z], { glow: i === 1 ? 0 : 1 }); } }],
  ['Gran cúpula', b => { const C = cached('domo', () => new T.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI * .62)); b.add(cyl(1.35, 1.45, .7, 20), '#fff0cc', [.9, 3.3, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(box(.08, .4, .26, .1), '#ffe39a', [.9 + Math.cos(a) * 1.41, 3.3, Math.sin(a) * 1.41], { r: [0, -a, 0], glow: .9 }); } b.add(C, '#12a3a8', [.9, 4.4, 0], { s: [1.6, 1.75, 1.6], shade: .6 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.tube([0, .25, .5, .75, 1].map(t => { const q = t * 1.75; return [.9 + Math.cos(a) * Math.cos(q - .2) * 1.62 * (q > 1.57 ? .05 : 1), 4.4 + Math.sin(q - .2) * 1.77, Math.sin(a) * Math.cos(q - .2) * 1.62 * (q > 1.57 ? .05 : 1)]; }), .035, .03, '#ffd24a', '#ffd24a', { seg: 9, rad: 5, glow0: .25, glow1: .25 }); } b.add(cyl(.04, .07, .9, 8), '#ffd24a', [.9, 6.5, 0], { glow: .4 }); b.add(ball(1, 12), '#ffd24a', [.9, 6.5, 0], { s: .16, glow: .6 }); b.add(ring(.22, .05, 20, 4.6), '#ffd24a', [.9, 7.12, 0], { r: [0, Math.PI / 2, .9], glow: .9 }); }],
  ['Fuente y palmeras', b => { b.add(cyl(1.15, 1.25, .5, 8), '#12a3a8', [-3, .25, 0]); b.add(cyl(1, 1, .04, 24), '#5fe8e0', [-3, .49, 0], { glow: .5 }); b.add(cyl(.12, .18, .9, 10), '#fff0cc', [-3, .8, 0]); b.add(cyl(.45, .1, .2, 16), '#ffc42e', [-3, 1.25, 0], { glow: .2 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.tube([[-3, 1.4, 0], [-3 + Math.cos(a) * .4, 1.75, Math.sin(a) * .4], [-3 + Math.cos(a) * .8, .5, Math.sin(a) * .8]], .03, .05, '#d8fffa', '#8ff5ee', { seg: 7, rad: 5, glow0: .6, glow1: .4 }); } palm(b, false, -1.8, 3.4, 4.2, .7); palm(b, false, -2, -3.5, 3.7, .6); palm(b, false, 2.8, 2.9, 5.1, .9); for (const z of [-1.9, 1.9]) jar(b, -2.2, 0, z, 1, '#c65a2e', '#ffe08a'); }],
  ['Torres con faroles', b => { for (const [z, h] of [[-3.1, 5.4], [3.1, 6.2]]) { b.add(cyl(.5, .66, h, 14), '#f6dcae', [1.5, h / 2, z], { shade: .72 }); for (let i = 0; i < 4; i++) b.add(ring(.62 - i * .03, .05, 18), i % 2 ? '#12a3a8' : '#e0533f', [1.5, 1 + i * h / 4.5, z], { r: [Math.PI / 2, 0, 0] }); b.add(cyl(.85, .6, .25, 14), '#fff0cc', [1.5, h, z]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.add(cyl(.06, .06, .9, 6), '#fff0cc', [1.5 + Math.cos(a) * .55, h + .55, z + Math.sin(a) * .55]); } b.add(ball(1, 14), '#ffb03a', [1.5, h + .55, z], { s: [.3, .4, .3], glow: 1.3 }); b.add(cyl(.04, .8, .95, 14), '#e0533f', [1.5, h + 1.45, z]); b.add(ball(1, 8), '#ffd24a', [1.5, h + 2, z], { s: .13, glow: .8 }); } }],
  ['Mercado de caravanas', b => { const g = new Geo(); tent(g, false, '#e0334f', 2.6, 2); merge(b, g, [-2.4, 0, 2.2], .85); camel(b, false, -2.6, -2.2, .62, -.5); b.add(box(1.5, .05, 1, .02), '#b23a48', [-3.6, .05, 1.1]); for (let i = 0; i < 5; i++) jar(b, -4 + (i % 3) * .4, .06, .85 + (i / 3 | 0) * .5, .5, TILE_C[i % 4], '#fff0a8'); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(-.2, 1.4, t), y = 4 + t * 1.4 - Math.sin(t * Math.PI) * .7; b.add(prism([[-.16, 0], [.16, 0], [0, -.32]], .03), [...TILE_C, '#ff5d8f'][i % 5], [x - .7, y, k * lerp(1.1, 3, t)], { r: [0, Math.PI / 2, 0], glow: -.04 }); } }]
] };
EXTRA[OASIS] = { '-1': b => { steps(b, ['#e8b972', '#fff0cc', '#d9a860']); for (const z of [-3.9, 3.9]) postLamp(b, -1.6, z, '#ffb03a', '#8a5430'); cactus(b, false, 3.6, -2.3, 1.5, 2); boulder(b, false, 3.9, .1, 1.6, [.5, .35, .55], SAND_ROCK[0]); },
  0: b => { for (let i = 0; i < 15; i++) b.add(box(.06, .2, .2, .02), TILE_C[i % 4], [-.64, 2.6, -1.7 + i * .243], { r: [Math.PI / 4, 0, 0], glow: .1 }); b.add(box(.1, .06, 3.6, .02), '#ffd24a', [-.64, 2.4, 0], { glow: .3 }); b.add(box(.1, .06, 3.6, .02), '#ffd24a', [-.64, 2.8, 0], { glow: .3 }); } };
MOVING[OASIS] = [{ part: 1, at: [.9, 7.12, 0], make: b => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.add(prism(star5(.12, .05), .05), '#fff0a8', [Math.cos(a) * .8, 0, Math.sin(a) * .8], { r: [0, -a, 0], glow: 1.4 }); } }, go: (m, t) => { m.rotation.y = t * .9; } }];

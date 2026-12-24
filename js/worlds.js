'use strict';
/* Mundos nuevos: cueva de cristales (4), volcán dormido (5) y canal nevado (6).
   Cada uno trae paleta, decorado, colinas, obstáculos y orquesta propios. */

Object.assign(PALS, {
  cueva: { top: '#05041a', mid: '#141048', hor: '#28409a', sun: '#9ff3ff', key: '#b4dcff', hemi: '#6f78ea', gnd: '#34206a', deep: '#0b2a58', shal: '#1fa6b8', foam: '#9ffcff', mount: '#151038', keyI: .72, hemiI: .5, glow: 1.12, night: .45, disc: [.3, -.7, -1] },
  volcan: { top: '#1c0a18', mid: '#7d2026', hor: '#f27a3c', sun: '#ffd890', key: '#ffb27c', hemi: '#c47c80', gnd: '#7a3220', deep: '#142638', shal: '#3d6a80', foam: '#ffc48a', mount: '#3a1520', keyI: .88, hemiI: .52, glow: 1, night: .12, disc: [-.12, .17, -1] },
  nieve: { top: '#4f97d8', mid: '#a5d6f5', hor: '#eef8ff', sun: '#ffffff', key: '#fff2e2', hemi: '#cfe6ff', gnd: '#8fa9c6', deep: '#2b78a8', shal: '#84cbe6', foam: '#ffffff', mount: '#7fa6cc', keyI: .72, hemiI: .62, glow: .35, night: 0, disc: [.22, .24, -1] }
});
for (const k of ['cueva', 'volcan', 'nieve']) { const p = PALS[k]; for (const n in p) if (typeof p[n] === 'string') p[n] = lin(p[n]); p.disc = new V3(...p.disc).normalize(); }

/* Cristal: prisma de seis caras con punta, inclinado */
function crystal(b, x, y, z, r, h, color, rx = 0, rz = 0, glow = .8) {
  const q = new T.Euler(rx, 0, rz), up = new V3(0, 1, 0).applyEuler(q);
  b.add(cyl(r, r * .72, h, 6), color, [x + up.x * h / 2, y + up.y * h / 2, z + up.z * h / 2], { r: [rx, 0, rz], glow: glow * .55, shade: .45 });
  b.add(cyl(.004, r, r * 1.7, 6), '#ffffff', [x + up.x * (h + r * .85), y + up.y * (h + r * .85), z + up.z * (h + r * .85)], { r: [rx, 0, rz], glow: glow * .5, shade: .6 });
}
const GEMS = ['#4de3ff', '#b98cff', '#ff7ad9', '#6dffc9'];
const cluster = (b, lo, x, y, z, s, c) => { for (let i = 0; i < (lo ? 3 : 7); i++) { const a = i * 2.4, t = i ? .28 + (i % 3) * .14 : 0; crystal(b, x + Math.cos(a) * t * s, y, z + Math.sin(a) * t * s, (.2 - i * .013) * s, (1.7 - i * .17) * s, i % 3 === 2 ? GEMS[(c + 1) % 4] : GEMS[c % 4], Math.sin(a) * t * 1.2, -Math.cos(a) * t * 1.2); } };
function shroom(b, lo, x, z, h, r, c) {
  b.tube([[x, 0, z], [x + .08, h * .5, z], [x, h, z]], r * .24, r * .16, '#cfc6ff', '#f4f0ff', { seg: lo ? 2 : 6, rad: lo ? 5 : 8 }); b.add(cached('cap' + lo, () => new T.SphereGeometry(1, lo ? 8 : 16, lo ? 4 : 7, 0, TAU, 0, Math.PI * .52)), c, [x, h - .06, z], { s: [r, r * .72, r], glow: .65, shade: .6 });
  if (!lo) { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .3 + (i % 4) * .17; b.add(ball(1, 6), '#ffffff', [x + Math.cos(a) * r * q, h - .06 + r * .72 * Math.sqrt(1 - q * q), z + Math.sin(a) * r * q], { s: [.09 * r * 1.4, .04, .09 * r * 1.4], glow: .7, shade: 1 }); } b.add(cyl(r * .95, r * .3, .1, 14), '#8fe8ff', [x, h - .1, z], { glow: .5 }); }
}
const PURPLE_ROCK = ['#4a3f86', '#3a3170', '#5a4d9c'], LAVA_ROCK = ['#2e2428', '#3d2a2c', '#241c20'];
/* Roca volcánica con grietas encendidas */
function magmaRock(b, lo, x, y, z, s) { boulder(b, lo, x, y, z, s, LAVA_ROCK[Math.abs(x * 7 + z * 3 | 0) % 3]); if (!lo) for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; b.tube([[x + Math.cos(a) * s[0] * .95, y - s[1] * .5, z + Math.sin(a) * s[2] * .95], [x + Math.cos(a + .25) * s[0] * .92, y, z + Math.sin(a + .25) * s[2] * .92], [x + Math.cos(a) * s[0] * .62, y + s[1] * .72, z + Math.sin(a) * s[2] * .62]], .05, .02, '#ff5a1c', '#ffc04a', { seg: 5, rad: 4, glow0: 1.2, glow1: 1.2 }); } }
function pine(b, lo, x, z, s) { trunk(b, lo, [[x, 0, z], [x, .7 * s, z], [x, 1.2 * s, z]], .2 * s, .15 * s); for (let i = 0; i < 4; i++) { const r = (1.35 - i * .29) * s, y = (1.35 + i * .95) * s; b.add(cyl(.05, r, 1.35 * s, lo ? 7 : 12), ['#1f6a56', '#26785c', '#2f8a66', '#3a9a70'][i], [x, y, z], { shade: .5 }); b.add(cyl(.04, r * .72, .85 * s, lo ? 7 : 12), '#ffffff', [x, y + .3 * s, z], { shade: .85 }); if (!lo) { b.leaves([x, y - .42 * s, z], [r, .12, r], 30, .4 * s, ['#1f6a56', '#2f8a66', '#4aa884'], { drop: 1.2, sway: .03, min: -.5 }); b.leaves([x, y - .3 * s, z], [r * .92, .12, r * .92], 22, .3 * s, ['#ffffff', '#dcefff'], { drop: .8, sway: .03, min: -.2 }); } } }

Object.assign(SCN, {
  /* Cueva de cristales */
  cristales: { len: 3, x: 6.9, make: (b, lo) => { boulder(b, lo, 0, .15, 0, [1.2, .5, 1.2], PURPLE_ROCK[0]); cluster(b, lo, 0, .3, 0, 1.15, 0); cluster(b, lo, .7, .2, .8, .6, 2); } },
  cristalon: { len: 4.6, x: 8.6, make: (b, lo) => { boulder(b, lo, 0, .3, 0, [2, .8, 1.9], PURPLE_ROCK[1]); cluster(b, lo, 0, .5, 0, 2.3, 1); cluster(b, lo, -1.1, .4, 1, 1, 0); cluster(b, lo, .9, .4, -1.2, 1.1, 3); } },
  setas: { len: 3.6, x: 7.2, make: (b, lo) => { shroom(b, lo, 0, 0, 2.5, 1.1, '#b96bff'); shroom(b, lo, -.8, 1, 1.3, .62, '#4de3ff'); shroom(b, lo, .6, -1.1, 1.6, .75, '#ff7ad9'); if (!lo) { shroom(b, lo, -.9, -.7, .7, .36, '#6dffc9'); b.grass(0, 0, 0, 1.6, 40, .5, ['#3fd0c9', '#6a4fd0', '#2f8fb8']); } } },
  estalagmitas: { len: 3.4, x: 7.6, make: (b, lo) => { for (let i = 0; i < 6; i++) { const a = i * 2.4, r = i ? .6 + (i % 3) * .35 : 0, h = 4.4 - i * .55; b.tube([[Math.cos(a) * r, -.1, Math.sin(a) * r], [Math.cos(a) * r + .06, h * .45, Math.sin(a) * r], [Math.cos(a) * r, h, Math.sin(a) * r]], .62 - i * .06, .03, '#2f2862', '#8a78d8', { seg: lo ? 3 : 9, rad: lo ? 5 : 9, bulge: -.1 }); } } },
  pilar: { len: 4.4, x: 9.4, make: (b, lo) => { for (let i = 0; i < 7; i++) boulder(b, lo, Math.sin(i * 2) * .25, .6 + i * 2, Math.cos(i * 2) * .25, [1.9 - Math.sin(i / 6 * Math.PI) * .85, 1.4, 1.8 - Math.sin(i / 6 * Math.PI) * .8], PURPLE_ROCK[i % 3]); if (!lo) { cluster(b, lo, -1.2, 1.5, .5, .7, 0); cluster(b, lo, -1, 5, -.4, .6, 2); } } },
  geoda: { len: 3.6, x: 7.8, make: (b, lo) => { b.add(cached('geo' + lo, () => new T.SphereGeometry(1, lo ? 9 : 18, lo ? 6 : 12, Math.PI * .42, Math.PI * 1.16)), PURPLE_ROCK[0], [0, 1.2, 0], { s: [1.5, 1.45, 1.6], r: [0, Math.PI, 0], shade: .6 }); boulder(b, lo, .5, .9, 0, [1.2, 1.25, 1.4], PURPLE_ROCK[1]); for (let i = 0; i < (lo ? 5 : 16); i++) { const a = i * 2.4, r = Math.sqrt(i / 16) * .95; crystal(b, -.3, 1.2 + Math.sin(a) * r, Math.cos(a) * r, .11, .5 + (i % 3) * .14, GEMS[i % 3], Math.cos(a) * r * .5, 1.5 - Math.sin(a) * r * .5); } } },
  estalactitas: { len: 3, over: 1, make: (b, lo) => { for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; boulder(b, 1, Math.cos(a) * 8.6, 2.5 + Math.sin(a) * 10.4, Math.sin(i * 3) * .5, [1.8, 1.7, 2], PURPLE_ROCK[i % 3]); } for (let i = 0; i < (lo ? 7 : 15); i++) { const x = -5.4 + i * (lo ? 1.8 : .78), top = 2.5 + Math.sqrt(Math.max(0, 1 - (x / 8.6) ** 2)) * 10, l = 1 + (i * 5 % 4) * .42; if (top - l < 8.7) continue; b.tube([[x, top, .3], [x, top - l * .5, .3], [x, top - l, .3]], .36, .02, '#4a3f86', '#a594f0', { seg: 4, rad: 6 }); if (i % 3 === 1) crystal(b, x + .3, top - .4, -.2, .12, .7, GEMS[i % 4], Math.PI, .2); } } },
  /* Volcán dormido */
  volcancito: { len: 6.4, x: 10, make: (b, lo) => { b.add(cyl(.8, 3.1, 3.6, lo ? 9 : 20), '#4a3030', [0, 1.7, 0], { shade: .55 }); b.add(cyl(.72, .72, .1, 14), '#ffb03a', [0, 3.52, 0], { glow: 1.4 }); b.add(ring(.8, .16, 14), '#2e2428', [0, 3.5, 0], { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < (lo ? 3 : 6); i++) { const a = Math.PI + (i - 2.5) * .62; b.tube([[Math.cos(a) * .72, 3.55, Math.sin(a) * .72], [Math.cos(a) * 1.5, 2.45, Math.sin(a + .12) * 1.5], [Math.cos(a) * 2.2, 1.35, Math.sin(a - .06) * 2.2], [Math.cos(a) * 3, .1, Math.sin(a) * 3]], .2, .32, '#ffd24a', '#ff4a1c', { seg: lo ? 3 : 9, rad: 5, glow0: 1.3, glow1: 1.1, flat: 1 }); } for (let i = 0; i < 6; i++) magmaRock(b, lo, Math.cos(i * 1.05) * 3, .2, Math.sin(i * 1.05) * 3, [.6, .5, .6]); if (!lo) for (let i = 0; i < 7; i++) b.add(ball(1, 8), i % 2 ? '#6b5a62' : '#8a7880', [Math.sin(i * 1.3) * .35, 4.2 + i * .62, Math.cos(i * 1.7) * .3], { s: .42 + i * .11, glow: -.03 - i * .012, shade: .7 }); } },
  magma: { len: 2.6, x: 6.7, make: (b, lo) => { magmaRock(b, lo, 0, .45, 0, [1, .95, .9]); magmaRock(b, lo, .6, .3, .9, [.6, .5, .55]); magmaRock(b, lo, -.4, .2, -.85, [.45, .4, .5]); } },
  brasero: { len: 1.8, x: 5.9, make: (b, lo) => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; b.tube([[Math.cos(a) * .5, 0, Math.sin(a) * .5], [Math.cos(a) * .2, 1.1, Math.sin(a) * .2], [Math.cos(a) * .34, 1.9, Math.sin(a) * .34]], .06, .06, '#241c20', '#4a3a3a', { seg: 4, rad: 5 }); } b.add(cyl(.55, .3, .45, 10), '#3d2a2c', [0, 2, 0]); b.add(cyl(.5, .5, .08, 10), '#ff6a1c', [0, 2.2, 0], { glow: 1.3 }); for (const [s, c, g] of [[1, '#ff5a1c', 1.1], [.68, '#ffb03a', 1.3], [.36, '#fff2a8', 1.4]]) b.add(ball(1, 9), c, [0, 2.2 + .5 * s, 0], { s: [.4 * s, .75 * s, .4 * s], glow: g, shade: 1 }); } },
  arbolAscua: { len: 4, x: 8, make: (b, lo) => { trunk(b, lo, [[0, 0, 0], [.2, 1.1, 0], [-.15, 2.2, .1], [.1, 3.4, 0]], .34, .1, '#1d1518', '#3d2a2c'); for (const [x, y, z] of [[-1.3, 3.4, .6], [1.2, 3.6, -.5], [.2, 4.3, 1], [-.3, 4, -1.1]]) { trunk(b, lo, [[0, 1.9, 0], [x * .5, y * .78, z * .5], [x, y, z]], .13, .04, '#1d1518', '#4a3030'); b.leaves([x, y + .2, z], [.85, .5, .85], lo ? 12 : 62, .32, ['#ff5a1c', '#ffb03a', '#d8301c', '#ff8a2a'], { sway: .06, min: -.6 }); } } },
  geiser: { len: 3.2, x: 7.6, make: (b, lo) => { b.add(cyl(1, 1.5, .5, lo ? 8 : 16), '#8a6a5a', [0, .2, 0], { shade: .6 }); b.add(cyl(.85, .85, .06, 14), '#4fd6cf', [0, .46, 0], { glow: .5 }); for (let i = 0; i < (lo ? 4 : 9); i++) b.add(ball(1, 7), '#ffffff', [Math.sin(i * 2.3) * .16 * i * .4, .7 + i * (lo ? .9 : .42), Math.cos(i * 1.9) * .13 * i * .4], { s: .26 + i * (lo ? .12 : .055), glow: i > 2 ? -.02 * i : .25, shade: .9 }); } },
  arcoLava: { len: 3, over: 1, make: (b, lo) => { for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI; boulder(b, lo, Math.cos(a) * 6.8, 1 + Math.sin(a) * 9.6, 0, [1.15, 1.1, 1.3], LAVA_ROCK[i % 3]); } b.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * 6.6, 1 + Math.sin(a) * 9.4, 1.22 + (i % 2) * .08]; }), .14, .14, '#ff5a1c', '#ffc04a', { seg: lo ? 12 : 40, rad: 5, glow0: 1.3, glow1: 1.3 }); } },
  /* Canal nevado */
  pino: { len: 3.4, x: 7.6, make: (b, lo) => pine(b, lo, 0, 0, 1.1) },
  pinos: { len: 5, x: 8.4, make: (b, lo) => { pine(b, lo, 0, -1.1, 1.3); pine(b, lo, -1, 1, .85); } },
  cabana: { len: 5.6, x: 8.8, make: (b, lo) => { b.add(box(4, 2.5, 4.6, .06), '#a9693c', [0, 1.35, 0], { shade: .65 }); if (!lo) { for (let i = 0; i < 7; i++) { for (const k of [-1, 1]) b.add(cyl(.2, .2, 4.3, 7), i % 2 ? '#b97a48' : '#9a5c33', [0, .35 + i * .36, k * 2.28], { r: [0, 0, Math.PI / 2] }); b.add(cyl(.2, .2, 4.9, 7), i % 2 ? '#b97a48' : '#9a5c33', [-1.98, .35 + i * .36, 0], { r: [Math.PI / 2, 0, 0] }); } } doorOn(b, lo, [-2.14, .1, -1], 0, .95, 1.4, '#c22f45', CREAM); windowOn(b, lo, [-2.16, 1.5, 1], 0, 1.05, .95, '#1277b8', { box: false }); for (const k of [-1, 1]) windowOn(b, lo, [-.6, 1.5, k * 2.42], k * Math.PI / 2, .9, .85, '#1277b8', { box: false }); b.add(prism([[-2.85, 0], [2.85, 0], [0, 1.95]], 4.7), '#7a3f2a', [0, 2.5, 0], { r: [0, Math.PI / 2, 0] }); b.add(prism([[-3, .02], [3, .02], [2.7, .45], [0, 2.35], [-2.7, .45]], 4.9), '#ffffff', [0, 2.62, 0], { r: [0, Math.PI / 2, 0], shade: .85 }); b.add(box(.75, 1.8, .75, .05), '#8f4a3a', [.9, 4.3, .9]); b.add(box(.9, .22, .9, .08), '#ffffff', [.9, 5.25, .9]); if (!lo) { for (let i = 0; i < 12; i++) for (const k of [-1, 1]) b.add(cyl(.05, .004, .28 + (i % 3) * .14, 5), '#cfefff', [-2.1 + i * .38, 2.5, k * 2.95], { glow: .2 }); for (let i = 0; i < 9; i++) b.add(ball(1, 6), ['#ff5d5d', '#ffd24a', '#6dffc9', '#4de3ff'][i % 4], [-2.4, 2.62 - Math.abs(Math.sin(i * .8)) * .22, -2.2 + i * .55], { s: .1, glow: 1.2, shade: 1 }); for (let i = 0; i < 5; i++) b.add(ball(1, 8), '#b9a9b4', [.9 + Math.sin(i) * .15, 5.7 + i * .5, .9], { s: .24 + i * .08, glow: -.03 * (i + 1), shade: .8 }); } } },
  muneco: { len: 2.4, x: 6.4, make: (b, lo) => { const n = lo ? 9 : 18; b.add(ball(1, n), '#ffffff', [0, .62, 0], { s: [.78, .72, .78], shade: .8 }); b.add(ball(1, n), '#ffffff', [0, 1.6, 0], { s: .55, shade: .85 }); b.add(ball(1, n), '#ffffff', [0, 2.32, 0], { s: .4, shade: .88 }); b.add(cyl(.01, .07, .42, 7), '#ff8a2a', [-.55, 2.3, 0], { r: [0, 0, Math.PI / 2] }); for (const k of [-1, 1]) { b.add(ball(1, 6), '#24142b', [-.35, 2.44, k * .15], { s: .05 }); b.tube([[0, 1.75, k * .45], [-.1, 2, k * .85], [-.1, 2.3, k * 1.15]], .04, .02, WOOD, WOOD, { seg: 4, rad: 5 }); } for (let i = 0; i < 3; i++) b.add(ball(1, 6), '#12a39b', [-.53, 1.35 + i * .2, 0], { s: .055 }); b.add(ring(.38, .1, 14), '#e0334f', [0, 1.98, 0], { r: [Math.PI / 2, 0, 0] }); b.add(box(.1, .6, .2, .03), '#e0334f', [-.45, 1.7, .25], { r: [0, 0, .15] }); b.add(cyl(.7, .74, .06, 16), '#f0c765', [0, 2.6, 0]); b.add(cyl(.2, .36, .32, 12), '#f7d67c', [0, 2.75, 0]); b.add(cyl(.37, .38, .08, 12), '#12807f', [0, 2.64, 0]); } },
  iglu: { len: 4.4, x: 8, make: (b, lo) => { b.add(cached('ig' + lo, () => new T.SphereGeometry(1, lo ? 10 : 22, lo ? 5 : 9, 0, TAU, 0, Math.PI / 2)), '#e4f4ff', [0, 0, 0], { s: [2, 2, 2], shade: .7 }); b.add(cyl(.85, .85, 1.1, 12), '#d2eafb', [-1.8, .35, 0], { r: [0, 0, Math.PI / 2] }); b.add(cyl(.55, .55, 1.14, 12), '#ffcf7a', [-1.82, .35, 0], { r: [0, 0, Math.PI / 2], glow: .9 }); if (!lo) for (let i = 1; i < 6; i++) { const y = i * .32; b.add(ring(Math.sqrt(4 - y * y) + .005, .018, 30), '#a9d3ee', [0, y, 0], { r: [Math.PI / 2, 0, 0], shade: 1 }); for (let j = 0; j < 10; j++) { const a = (j + (i % 2) * .5) / 10 * TAU, r = Math.sqrt(4 - (y - .16) ** 2) + .01; b.add(slab(.03, .3, .03), '#a9d3ee', [Math.cos(a) * r, y - .16, Math.sin(a) * r]); } } } },
  picosHielo: { len: 2.8, x: 6.8, make: (b, lo) => { for (let i = 0; i < (lo ? 4 : 9); i++) { const a = i * 2.4, r = Math.sqrt(i) * .36; crystal(b, Math.cos(a) * r, 0, Math.sin(a) * r, .24 - i * .014, 1.9 - i * .16, i % 2 ? '#a9e4ff' : '#d8f6ff', Math.sin(a) * .22 * r, -Math.cos(a) * .22 * r, .35); } b.add(ball(1, 10), '#ffffff', [0, 0, 0], { s: [1.3, .3, 1.3], shade: .9 }); } },
  arcoHielo: { len: 3, over: 1, make: (b, lo) => { for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; b.add(box(1.5, 1.05, 1.5, .12), i % 2 ? '#bfe9ff' : '#e2f7ff', [Math.cos(a) * 6.5, 1.2 + Math.sin(a) * 8.6, 0], { r: [0, 0, a + Math.PI / 2], glow: .15, shade: .75 }); } for (let i = 0; i < (lo ? 5 : 11); i++) { const x = -3.6 + i * (lo ? 1.8 : .72), y = 1.2 + Math.sqrt(1 - (x / 6.5) ** 2) * 8.1; b.add(cyl(.12, .005, .5 + (i % 3) * .2, 6), '#e8faff', [x, y - .2, 0], { glow: .25 }); } for (const k of [-1, 1]) { b.add(ball(1, 10), '#ffffff', [k * 6.4, .4, 0], { s: [1.5, .7, 1.6], shade: .85 }); paperLamp(b, k * 5, 4.4, .6, '#8fe8ff', 1.1); } } }
});

/* Colinas de cada mundo */
SCN.cerro4 = { len: 17, x: 30, make: b => { for (let i = 0; i < 8; i++) boulder(b, 0, 1 + (i % 3) * 3, 1 + (i / 2 | 0) * 6.5, -7 + (i % 4) * 4.6, [6.5, 6, 6], PURPLE_ROCK[i % 3]); for (let i = 0; i < 5; i++) cluster(b, true, -5 + (i % 2), 1 + i * 3.4, -6 + i * 3.1, 2.4, i); } };
SCN.cerro5 = { len: 26, x: 46, make: b => { for (const [x, h, r, z] of [[0, 13, 13, 0], [8, 18, 14, -11], [4, 8, 9, 11]]) { b.add(cyl(r * .2, r, h, 14), '#4a2c30', [x, h / 2 - 1, z], { shade: .6 }); b.add(cyl(r * .18, r * .18, .4, 12), '#ff9a3a', [x, h - .95, z], { glow: 1.5 }); for (let i = 0; i < 4; i++) { const a = Math.PI + (i - 1.5) * .6; b.tube([[x + Math.cos(a) * r * .2, h - 1, z + Math.sin(a) * r * .2], [x + Math.cos(a) * r * .5, h * .6 - 1, z + Math.sin(a + .1) * r * .5], [x + Math.cos(a) * r * .86, h * .17 - 1, z + Math.sin(a) * r * .86]], .4, .65, '#ffc04a', '#ff4a1c', { seg: 5, rad: 4, glow0: 1.2, glow1: 1 }); } } } };
SCN.cerro6 = { len: 24, x: 44, make: b => { for (const [x, w, h, d, k] of [[0, 15, 8, 15, 0], [8, 15, 16, 14, -8], [5, 12, 9, 11, 9]]) b.add(ball(1, 16), '#f2f9ff', [x, -1.5, k], { s: [w, h, d], shade: .8 }); for (let i = 0; i < 18; i++) { const a = (i * .618 % 1 - .5) * 2.4, r = .4 + (i * .377 % 1) * .52, y = -1.5 + 8 * Math.sqrt(1 - r * r); for (let j = 0; j < 2; j++) b.add(cyl(.03, 1.15 - j * .35, 1.9, 6), j ? '#eaf6ff' : '#2f7a66', [-Math.cos(a) * 15 * r, y + 1 + j * 1, Math.sin(a) * 15 * r], { shade: .6 }); } } };

ZONES.push(
  { name: 'Cueva de cristales', pal: 'cueva', bank: ['#4f4390', '#352d66'], near: ['cristales', 'setas', 'estalagmitas', 'cristalon', 'geoda', 'cristales', 'pilar', 'setas', 'estalagmitas', 'cristales'], far: ['pilar', 'cristalon', 'estalagmitas', 'setas', 'pilar'], hill: 'cerro4', over: ['estalactitas'], gap: [17, 24] },
  { name: 'Volcán dormido', pal: 'volcan', bank: ['#4a3436', '#5a3631'], near: ['volcancito', 'magma', 'brasero', 'arbolAscua', 'geiser', 'magma', 'brasero', 'arbolAscua', 'magma'], far: ['volcancito', 'arbolAscua', 'magma', 'arbolAscua'], hill: 'cerro5', over: ['arcoLava'], gap: [52, 76] },
  { name: 'Canal nevado', pal: 'nieve', bank: ['#dcedf9', '#eef6fd'], near: ['pino', 'cabana', 'muneco', 'pinos', 'iglu', 'picosHielo', 'farol', 'pinos', 'cabana', 'pino', 'picosHielo'], far: ['pinos', 'cabana', 'pinos', 'pino', 'iglu'], hill: 'cerro6', over: ['arcoHielo', 'banderines', 'guirnalda'] }
);


/* ---------- Recorrido al azar: cada etapa sortea mundo, hora del día y largo ---------- */
const TIMES = ['dia', 'tarde', 'noche', 'alba'], TIME_NAME = { dia: 'de día', tarde: 'al atardecer', noche: 'de noche', alba: 'al amanecer' };
// cuánto tiñe cada hora a los mundos con luz propia (la cueva casi no ve el cielo)
const TINT = { cueva: { dia: .24, tarde: .2, noche: 0, alba: .2 }, volcan: { dia: .4, tarde: .12, noche: .62, alba: .34 }, nieve: { dia: 0, tarde: .5, noche: .74, alba: .42 } };
const palCache = {};
function palFor(z, time) {
  const own = ZONES[z].pal, k = TINT[own] && TINT[own][time]; if (!TINT[own]) return PALS[time]; if (!k) return PALS[own];
  const id = own + time; if (palCache[id]) return palCache[id];
  const a = PALS[own], b = PALS[time], o = {}; for (const n in a) o[n] = n === 'disc' ? (own === 'cueva' ? a.disc : b.disc) : typeof a[n] === 'number' ? lerp(a[n], b[n], k) : a[n].clone().lerp(b[n], k);
  if (own === 'cueva') o.glow = 1; return palCache[id] = o;
}
const Route = {
  legs: [], bag: [],
  reset() { this.legs = []; this.bag = []; },
  add() {
    const prev = this.legs[this.legs.length - 1]; let z, time;
    if (!this.bag.length) this.bag = shuffle(Town.worlds()); // una bolsa con los mundos abiertos: salen todos antes de repetir
    const first = this.once !== undefined ? this.once : save.world; if (!prev && first >= 0) { this.once = undefined; z = first; this.bag = this.bag.filter(i => i !== z); } else { if (prev && this.bag[0] === prev.z) this.bag.push(this.bag.shift()); z = this.bag.shift(); }
    do time = pick(TIMES); while (prev && prev.time === time);
    const a = prev ? prev.b : 0, need = lejos(330, speedAt(a + 300)) + Mech.len(z, speedAt(a + 300)); // siempre cabe el tramo especial del mundo
    this.legs.push({ z, time, a, b: a + Math.ceil(Math.max(lejos(rnd(440, 760), speedAt(a)), need) / 40) * 40 });
  },
  index(d) { while (!this.legs.length || this.legs[this.legs.length - 1].b <= d) this.add(); let i = this.legs.length - 1; while (i > 0 && this.legs[i].a > d) i--; return i; },
  at(d) { return this.legs[this.index(d)]; },
  next(d) { const i = this.index(d); if (i === this.legs.length - 1) this.add(); return this.legs[i + 1]; }
};
ZONES.forEach((z, i) => { z.music = i < 4 ? i : i + 1; }); // la orquesta 4 es la de la pelea

/* Obstáculos propios de cada mundo (z = índice de zona) */
const bars = (b, c) => { for (const k of [-1, 1]) b.add(cyl(.1, .14, 3.4, 8), c, [k * 1.08, 1.5, 0]); };
Object.assign(OBST, {
  lowCueva: { kind: 'low', z: 4, y0: 0, y1: .85, make: b => { b.add(box(2, .3, 1, .1), '#3a3170', [0, .08, 0]); for (let i = 0; i < 7; i++) crystal(b, -.84 + i * .28, .15, Math.sin(i * 2) * .2, .13, .42 + (i % 2) * .12, GEMS[i % 4], 0, (i - 3) * -.08, 1); } },
  highCueva: { kind: 'high', z: 4, y0: 1.02, y1: 3, make: b => { bars(b, '#5a4d9c'); b.add(box(2.4, .4, .5, .12), '#4a3f86', [0, 3.05, 0]); for (let i = 0; i < 7; i++) crystal(b, -.84 + i * .28, 2.95, 0, .14, 1.15 + (i % 2) * .3, GEMS[i % 4], Math.PI, 0, 1); } },
  lowVolcan: { kind: 'low', z: 5, y0: 0, y1: .85, make: b => { for (let i = 0; i < 3; i++) magmaRock(b, 0, -.66 + i * .66, .34, 0, [.46, .46, .5]); b.add(box(2, .12, 1, .04), '#ff6a1c', [0, .04, 0], { glow: 1 }); } },
  highVolcan: { kind: 'high', z: 5, y0: 1.02, y1: 3, make: b => { bars(b, '#3d2a2c'); b.add(box(2.1, .18, .18, .05), '#241c20', [0, 1.5, 0]); b.add(box(2.4, .25, .4, .08), '#3d2a2c', [0, 3.05, 0]); for (let i = 0; i < 6; i++) { const x = -.85 + i * .34; b.add(ball(1, 8), '#ff5a1c', [x, 2, 0], { s: [.21, .72 + (i % 2) * .14, .16], glow: 1.1, shade: 1 }); b.add(ball(1, 7), '#ffd24a', [x, 1.85, .05], { s: [.12, .44, .14], glow: 1.3, shade: 1 }); b.add(ball(1, 6), '#ff8a2a', [x, 1.3, 0], { s: [.1, .18, .1], glow: 1.1, shade: 1 }); } } },
  lowNieve: { kind: 'low', z: 6, y0: 0, y1: .85, make: b => { for (const [x, s] of [[-.6, .48], [.1, .42], [.7, .46]]) b.add(ball(1, 14), '#ffffff', [x, s * .85, 0], { s, shade: .75 }); b.add(box(2, .22, 1, .08), '#a9dcf5', [0, .05, 0], { glow: .1 }); b.add(cyl(.02, .03, .5, 5), WOOD, [.1, .95, 0], { r: [0, 0, .3] }); b.add(prism([[0, .1], [.34, 0], [0, -.1]], .03), '#e0334f', [.03, 1.14, 0], { glow: -.05 }); } },
  highNieve: { kind: 'high', z: 6, y0: 1.02, y1: 3, make: b => { bars(b, '#bfe9ff'); b.add(box(2.5, .45, .6, .16), '#ffffff', [0, 3.08, 0], { shade: .85 }); for (let i = 0; i < 9; i++) b.add(cyl(.15, .006, 1.4 + (i % 3) * .28, 7), i % 2 ? '#8fd8f8' : '#d4f3ff', [-.9 + i * .225, 2.2 - (i % 3) * .14, 0], { glow: .3 }); } }
});

/* Orquestas: 5 cueva (copas de cristal, gotas y eco), 6 volcán (marimba de piedra, tambores graves y metales), 7 nieve (cajita musical, cascabeles y cuerdas pulsadas) */
Sound.MIX.push(.95, .72, 1.05);
Sound.ORQ.push(
  function ({ i, bar, t, second, root, hz, note, dur }, out) {
    if (note >= 0 && (second || i % 4 === 0)) { const f = hz(this.scale[note] + 12); this.wind(f, t, Math.max(.5, dur * 1.6), { type: 'sine', vol: .15, cut: 5000, attack: .07, vib: 6, depth: .004, out }); this.bell(f * 2, t, .05, out); }
    if (i === 0) { this.wind(hz(root - 24), t, 2.2, { type: 'triangle', vol: .24, cut: 500, attack: .5, vib: 2, depth: .003, out }); for (const s of [7, 12]) this.wind(hz(root + s - 12), t, 2.2, { type: 'sine', vol: .055, cut: 2000, attack: .7, out }); }
    if ([3, 6, 11, 14].includes(i)) this.drop(hz(root + [24, 19, 28, 31][bar % 4]), t, .1, out); if (i === 0 || i === 10) this.drum(58, t, .5, out, .45); if (i % 4 === 2) this.hiss(t, .05, { f: 9000, q: 3, vol: .06, out });
  },
  function ({ i, bar, t, second, root, hz, note, dur }, out) {
    if (note >= 0) { const f = hz(this.scale[note]); this.tone(f * 2, t, .2, { vol: .3, type: 'triangle', out }); this.tone(f * 5.4, t, .05, { vol: .13, out }); this.hiss(t, .02, { f: 3000, vol: .2, out }); if (second) this.wind(f, t, dur * .9, { vol: .1, cut: 1300, attack: .04, out }); }
    if ([0, 3, 6, 8, 11].includes(i)) this.drum(i % 8 ? 78 : 50, t, i % 8 ? .5 : .9, out, .4); if ([5, 10, 13, 15].includes(i)) this.drum(140, t, .3, out, .16); if (i === 0 && bar % 2 === 0) for (const s of [0, 7]) this.wind(hz(root + s - 24), t, 1.5, { vol: .13, cut: 700, attack: .12, out });
    if ((i * 7 + bar * 3) % 5 === 0) this.hiss(t, .03, { f: 2200 + i * 260, q: 4, vol: .13, out }); if (i % 8 === 0) this.tone(hz(root - 24), t, .35, { type: 'triangle', vol: .4, out });
  },
  function ({ i, bar, t, second, root, hz, note }, out) {
    if (note >= 0) { const f = hz(this.scale[note] + 24); this.tone(f, t, .7, { vol: .16, out, attack: .002 }); this.tone(f * 3, t, .16, { vol: .05, out, attack: .002 }); if (second) this.bell(hz(this.scale[Math.max(0, note - 2)] + 24), t, .05, out); }
    if (i % 2 === 0) for (const f of [6800, 8300]) this.hiss(t, i % 4 ? .05 : .09, { f, q: 9, vol: i % 4 ? .1 : .17, out }); if (i % 4 === 0) this.guitar(hz(root + [0, 7, 12, 7][i / 4] - 12), t, .26, out, .24); if (i % 4 === 2) for (const s of [4, 7]) this.guitar(hz(root + s), t, .07, out, .16);
    if (i === 0) for (const s of [0, 4, 7]) this.strings(hz(root + s), t, 2.2, .018, out); if (i % 8 === 0) { this.tone(110, t, .15, { to: 48, vol: .42, out }); this.tone(hz(root - 24), t, .4, { type: 'triangle', vol: .3, out }); } if (i % 8 === 4) this.hiss(t, .06, { f: 3400, vol: .12, out });
  }
);

/* Dos ajolotes y dos tablas más */
SKINS.push(
  { id: 'copito', name: 'Copito', note: 'Reparte cartas en plena nevada', cost: 4500, skin: '#eef4fb', back: '#a9c8e6', belly: '#ffffff', gill: '#3f7fd0', tip: '#a9e4ff', iris: '#2f7fd8', scarf: '#e0334f', bag: '#4a6a9a', fit: 'piloto', hat: 'gorro', c1: '#2f6f9f', c2: '#ffffff' },
  { id: 'brasa', name: 'Brasa', note: 'Nació junto al volcán', cost: 9000, skin: '#7a2b2e', back: '#3a1a20', belly: '#ffb070', gill: '#ff5a1c', tip: '#ffe07a', iris: '#ffb02e', scarf: '#ffc42e', bag: '#4a3030', fit: 'estrellas', hat: 'magma', c1: '#241820', c2: '#ff8a2a', gillGlow: 1 }
);
BOARDS.push(
  { id: 'glaciar', name: 'Glaciar', note: 'Cada flor vale por dos', cost: 3200, dur: 20, perk: 'flores', c1: '#d8f6ff', c2: '#5ab8e8', make: b => { plate(b, surfShape(.38, 1.15, 1.8), .1, '#5ab8e8', 0, { glow: .25 }); plate(b, surfShape(.34, 1.08, 1.8), .05, '#e8faff', .04); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.add(box(.36 - i * .04, .02, .035, .01), '#5ab8e8', [0, .068, -.5 + i * .5], { r: [0, j * Math.PI / 3, 0] }); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) crystal(b, k * .26, .05, .35 + i * .17, .04, .1 + i * .035, '#a9e4ff', .5, -k * .5, .4); fins(b, '#2f7fd8'); } },
  { id: 'magma', name: 'Magma', note: 'Tan dura que aguanta dos choques', cost: 7000, dur: 24, perk: 'doblevida', c1: '#2e2428', c2: '#ff6a1c', make: b => { plate(b, surfShape(.42, 1.12, 2.2), .12, '#2e2428', 0); plate(b, surfShape(.37, 1.05, 2.2), .05, '#3d2a2c', .05); b.tube([[0, .08, -.95], [.12, .08, -.5], [-.1, .08, 0], [.12, .08, .45], [0, .08, .95]], .04, .04, '#ffd24a', '#ff5a1c', { seg: 18, rad: 5, glow0: 1.3, glow1: 1.3 }); for (const [x, z, k] of [[.1, -.5, 1], [-.1, 0, -1], [.1, .45, 1]]) b.tube([[x, .08, z], [x + k * .12, .08, z + .06], [x + k * .24, .08, z - .03]], .03, .01, '#ffb03a', '#ff5a1c', { seg: 5, rad: 4, glow0: 1.2, glow1: 1.2 }); fins(b, '#ff6a1c'); } }
);

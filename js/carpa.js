'use strict';
/* Don Bigotes, la carpa gigante. Salta del canal, atrapa al ajolote y lo lleva a su mundo en el fondo.
   La pelea usa las reglas de la fase aérea (tres carriles por dos alturas), pero nadando. */
const BED = 6.3; // altura del fondo de arena
const AQU = hue('#5ff0e0'), SEA = hue('#3fb8ff');
const UNDER = { hor: lin('#1fa3c4'), key: lin('#c8fff2'), hemi: lin('#7fe4f0'), gnd: lin('#1d5f86'), foam: lin('#dffff8') };

/* ---------- Proyectiles propios ---------- */
OBST.globo = { kind: 'ataque', y0: 0, y1: 1, make: b => { // pez globo enojado
  b.add(ball(1, 18), '#ffc42e', [0, .62, 0], { s: [.6, .56, .6], glow: .2 }); b.add(ball(1, 14), '#fff3d6', [0, .5, .06], { s: [.56, .46, .57], glow: .15 });
  for (let i = 0; i < 40; i++) { const y = 1 - (i + .5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; b.tube([[d[0] * .56, .62 + d[1] * .52, d[2] * .56], [d[0] * .92, .62 + d[1] * .88, d[2] * .92]], .04, .003, '#e87a1c', '#fff0b0', { seg: 1, rad: 4, glow0: .3, glow1: 1 }); }
  for (const k of [-1, 1]) { b.add(ball(1, 12), '#ffffff', [k * .24, .78, .5], { s: [.15, .16, .09], glow: .3 }); b.add(ball(1, 9), '#23173f', [k * .22, .77, .58], { s: [.07, .09, .04] }); b.add(box(.26, .06, .06, .02), '#8a3a12', [k * .24, .95, .54], { r: [0, 0, k * .45] }); b.add(prism([[0, 0], [k * .34, .18], [k * .3, -.16]], .04), '#ff7a2e', [k * .56, .6, 0], { glow: .4 }); }
  b.add(ring(.1, .04, 12), '#e0334f', [0, .52, .62], { glow: .3 }); } };
OBST.algas = { kind: 'ataque', y0: 0, y1: 1, make: b => { // red de algas: tapa toda una altura
  for (let i = 0; i < 3; i++) { const y = 1.86 + i * .5; b.tube([0, .25, .5, .75, 1].map(t => [lerp(-1.26, 1.26, t), y + Math.sin(t * 9 + i * 2) * .12, 0]), .06, .06, '#1f8a5a', '#58d06a', { seg: 14, rad: 6, glow0: .3, glow1: .3 }); for (let j = 0; j < 9; j++) { const x = -1.15 + j * .288, k = j % 2 ? 1 : -1; b.tube([[x, y, 0], [x + .1, y + k * .16, .06], [x + .04, y + k * .34, 0]], .05, .01, '#2aa868', '#b8f07a', { seg: 4, rad: 5, bulge: .035, flat: .4, glow0: .2, glow1: .8 }); } }
  for (let i = 0; i < 6; i++) b.add(ball(1, 8), i % 2 ? '#ff7ad9' : '#ffd24a', [-1.05 + i * .42, 1.86 + (i % 3) * .5, .1], { s: .09, glow: 1 }); } };

/* ---------- La carpa ---------- */
function makeCarp() {
  const root = new T.Group(), W = C3('#fff4e6'), O = C3('#ff6a1f'), R = C3('#d8262f'), Y = C3('#ffc42e'), K = C3('#2a1630'), S = 3.5;
  const scales = (x, y, z) => { const a = Math.atan2(x, y) * 5.2, q = z * 8.5, row = Math.floor(q), fx = ((a + (row & 1) * .5) % 1 + 1) % 1 - .5, fz = q - row; return Math.min(1, Math.max(0, 1.1 - Math.hypot(fx, (fz - .1) * .72) * 1.5)); };
  const paint = (x, y, z, w) => { // manchas de koi, escamas con borde y panza clara
    const n = Math.sin(x * 4.3 + w * 3.1) + Math.sin(y * 3.7 - w * 4.4 + 1) + Math.sin(w * 6.1 + x * 2), e = scales(x, y, w); let c = mix3(W, O, sstep(.1, .45, n)); c = mix3(c, R, sstep(1.2, 1.7, n)); c = mix3(c, W, sstep(-.16, -.44, y) * .85); c = mix3(mix3(c, K, .42), c, sstep(.05, .5, e)); return [...mix3(c, Y, sstep(.75, 1, e) * .22), .03]; };
  const body = new T.Group(); body.position.y = 4.3 / S; root.add(body); root.scale.setScalar(S);
  const fin = (b, f, nu, nv) => { surface(b, f, nu, nv); surface(b, (u, v) => f(u, 1 - v), nu, nv); };
  const web = (u, v, n, c0, c1) => { const ray = Math.abs(((v * n) % 1) - .5) * 2; return [...mix3(mix3(c0, c1, u), W, sstep(.72, 1, ray) * .55 + sstep(.9, 1, u) * .3), -(.02 + u * u * .1)]; };
  joint(body, [0, 0, 0], b => {
    b.sculpt((x, y, z) => { let d = ell(x, y, z, 0, .04, -.05, .52, .63, .98); d = fuse(d, ell(x, y, z, 0, -.06, -.78, .43, .42, .46), .2); d = fuse(d, ell(Math.abs(x), y, z, .27, .2, -.86, .16, .13, .2), .1); return fuse(d, ell(x, y, z, 0, -.15, -1.18, .23, .17, .15), .1); }, (x, y, z) => { if (z < -.62) { let c = mix3(O, R, sstep(.1, .45, y)); c = mix3(c, W, sstep(.02, -.22, y)); c = mix3(c, K, sstep(.05, 0, Math.abs(z + .64 + y * y * .5)) * .5); return [...c, .03]; } return paint(x, y, z, z); }, [-.66, -.74, -1.42], [.66, .78, 1.02], .032);
    for (const k of [-1, 1]) {
      b.orb([k * .36, .16, -1], [.15, .155, .12], [0, k * -.55, 0], (x, y, z) => { const d = Math.hypot(x, y); return z > -.15 || d > .92 ? K : d < .4 ? [.005, .005, .01] : [...mix3(C3('#ffe14a'), C3('#ff8a1e'), sstep(.4, .9, d)), .35]; }, 30); b.orb([k * .42, .23, -1.1], [.03, .032, .015], [0, k * -.55, 0], () => [1, 1, 1, 1], 10);
      b.tube([[k * .12, .24, -1.14], [k * .3, .31, -1.13], [k * .52, .44, -.95]], .065, .035, '#2a1630', '#2a1630', { seg: 9, rad: 8 }); b.tube([[k * .46, .36, -.58], [k * .53, .02, -.5], [k * .42, -.34, -.56]], .035, .025, '#d8262f', '#ffc42e', { seg: 9, rad: 6, flat: .6 });
    }
    fin(b, (u, v) => { const z = lerp(-.45, .95, v), h = Math.sin(Math.min(1, v * 1.3 + .12) * Math.PI) ** .6 * .62 * (1 + .12 * Math.cos(v * TAU * 7)); return [[0, lerp(.5 - v * v * .2, .52 - v * v * .2 + (h || 0), u), z + u * .3], web(u, v, 9, R, O)]; }, 8, 46);
    // corona de coral y perlas
    b.add(ring(.27, .05, 26), '#ffc42e', [0, .5, -.62], { r: [Math.PI / 2 - .25, 0, 0], glow: .35 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, X = Math.sin(a) * .27, Z = -.62 + Math.cos(a) * .27, h = i % 2 ? .26 : .4; b.tube([[X, .5 + Math.cos(a) * -.07, Z], [X * 1.15, .5 + h * .6, Z], [X * 1.35, .5 + h, Z + X * .1]], .045, .012, '#ffb01c', '#fff0a8', { seg: 4, rad: 6, glow0: .3, glow1: .7 }); b.add(ball(1, 9), i % 2 ? '#ff7a9c' : '#ffffff', [X * 1.35, .52 + h, Z + X * .1], { s: .055, glow: .8 }); b.add(ball(1, 8), i % 2 ? '#4df0d8' : '#e0334f', [X * 1.12, .5, Z - .02], { s: .04, glow: 1 }); }
    // collar de oro con medallón
    for (let i = 0; i < 17; i++) { const a = -1.9 + i * .2375; b.add(ball(1, 9), i % 2 ? '#ffc42e' : '#fff0a8', [Math.sin(a) * .5, -.04 - Math.cos(a) * .52, -.52], { s: .06, glow: .4 }); }
    b.add(cyl(.15, .15, .05, 18), '#ffc42e', [0, -.6, -.6], { r: [Math.PI / 2 - .3, 0, 0], glow: .4 }); b.add(ball(1, 10), '#4df0d8', [0, -.6, -.65], { s: [.08, .08, .04], glow: 1.2 });
  }, BOSS_SKIN);
  const mouth = joint(body, [0, -.15, -1.3], b => { b.add(ball(1, 14), '#3a0a22', [0, 0, .02], { s: [.13, .1, .05] }); b.add(ring(.14, .055, 26), '#ff9a8a', [0, 0, 0], { s: [1, .8, 1], glow: .08 }); }, BOSS_SKIN);
  const barbs = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([k, j]) => joint(body, [k * (.17 - j * .05), -.2 - j * .1, -1.2], b => { const L = j ? .6 : 1.15; b.tube([[0, 0, 0], [k * L * .35, -.12, -.16], [k * L * .75, -.02 - j * .25, -.12], [k * L, .22 - j * .55, .05], [k * L * .92, .38 - j * .7, .1]], .042, .01, '#d8262f', '#ffd24a', { seg: 16, rad: 7, glow1: .7 }); }, BOSS_SKIN));
  const wings = [-1, 1].map(k => joint(body, [k * .44, -.2, -.36], b => fin(b, (u, v) => { const a = lerp(-.5, .95, v), L = 1.18 * (1 + .07 * Math.cos(v * TAU * 8)) * (1 - Math.abs(v - .45) * .4); return [[k * Math.cos(a) * u * L, -Math.sin(a) * u * L * .55 + Math.sin(u * 3) * .06, u * L * .32 + v * .1], web(u, v, 8, O, Y)]; }, 9, 42), BOSS_SKIN));
  const mid = joint(body, [0, .03, .62], b => { b.sculpt((x, y, z) => fuse(ell(x, y, z, 0, 0, .2, .4, .47, .72), ell(x, y, z, 0, 0, .75, .2, .27, .5), .2), (x, y, z) => paint(x, y, z, z + .62), [-.5, -.58, -.6], [.5, .58, 1.3], .034); for (const k of [-1, 1]) fin(b, (u, v) => [[k * (.2 + u * .45), -.3 - u * .38, lerp(0, .5, v) + u * .3], web(u, v, 4, O, Y)], 5, 18); }, BOSS_SKIN);
  const tail = joint(mid, [0, 0, 1], b => { b.sculpt((x, y, z) => ell(x, y, z, 0, 0, .1, .15, .22, .36), (x, y, z) => paint(x, y, z, z + 1.6), [-.22, -.3, -.34], [.22, .3, .52], .03); for (const k of [-1, 1]) fin(b, (u, v) => { const a = lerp(.12, 1.05, v), L = 1.45 * (1 + .05 * Math.cos(v * TAU * 7)) * (.72 + v * .36); return [[Math.sin(u * 3 + v * 2) * .07 * u, k * Math.sin(a) * u * L, .25 + Math.cos(a) * u * L], web(u, v, 7, R, O)]; }, 10, 34); }, BOSS_SKIN);
  const head = new T.Group(); head.position.set(0, -.02, -.22); head.scale.setScalar(2.5); body.add(head); // guía para el brillo de los ojos
  const empty = () => { const g = new T.Group(); body.add(g); return g; }; root.visible = false;
  return { root, body, head, wings, legs: [empty(), empty()], crest: empty(), cape: empty(), mid, tail, mouth, barbs };
}

/* ---------- El mundo del fondo ---------- */
const SEA_NOISE = 'float h(vec2 p){ return fract(sin(dot(mod(p, 289.0), vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';
const seaShader = { // agua que rodea todo: luz de la superficie y rayos
  v: 'uniform mat4 uInv, uCam; varying vec3 d; void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); vec4 v = uInv * vec4(position.xy, 1.0, 1.0); d = mat3(uCam) * (v.xyz / v.w); }',
  f: `uniform float uTime; uniform vec3 uHor; varying vec3 d; ${SEA_NOISE}
    void main(){ vec3 r = normalize(d); float y = r.y; vec3 c = mix(uHor, vec3(0.006, 0.07, 0.17), smoothstep(0.02, -0.5, y)); c = mix(c, vec3(0.03, 0.42, 0.56), smoothstep(0.0, 0.3, y)); c = mix(c, vec3(0.32, 0.92, 0.86), smoothstep(0.25, 0.75, y));
      vec2 s = r.xz / max(0.12, y + 0.05); float w = n(s * 1.6 + uTime * 0.25) * n(s * 2.3 - uTime * 0.2); c += vec3(0.5, 0.9, 0.8) * smoothstep(0.28, 0.6, w) * smoothstep(0.2, 0.55, y) * 0.8;
      float a = atan(r.x - 0.08, 0.62 - y); float ray = n(vec2(a * 9.0 + uTime * 0.12, 1.0)) * n(vec2(a * 21.0 - uTime * 0.2, 4.0)); c += vec3(0.35, 0.8, 0.75) * smoothstep(0.2, 0.75, ray) * smoothstep(-0.25, 0.4, y) * 0.75;
      float m = n(vec2(r.x * 7.0, 3.0)) * 0.11 + n(vec2(r.x * 19.0, 8.0)) * 0.035 - 0.035; c = mix(c, uHor * 0.5, smoothstep(0.006, -0.006, y - m) * 0.55); gl_FragColor = vec4(c, 1.0); }` };
const bedShader = { // arena ondulada con la red de luz que baja de la superficie
  v: 'uniform vec2 uBend; uniform float uDist; varying vec2 p; varying float z; void main(){ vec3 q = position; p = vec2(q.x, q.z - uDist); q.y += sin(p.x * 0.35) * 0.18 + sin(p.y * 0.22 + p.x * 0.2) * 0.22 + smoothstep(5.0, 26.0, abs(q.x)) * 3.2; vec4 m = modelViewMatrix * vec4(q, 1.0); float b = max(0.0, -m.z - 6.0); m.xy += uBend * b * b; z = -m.z; gl_Position = projectionMatrix * m; }',
  f: `uniform float uTime; uniform vec3 uHor; varying vec2 p; varying float z; ${SEA_NOISE}
    float web(vec2 q){ q += vec2(n(q * 0.7 + uTime * 0.3), n(q * 0.7 - uTime * 0.25)) * 1.6; vec2 g = abs(fract(q * 0.45) - 0.5); float a = min(g.x, g.y); q = mat2(0.8, -0.6, 0.6, 0.8) * q; g = abs(fract(q * 0.37 + 0.3) - 0.5); return pow(1.0 - min(a, min(g.x, g.y)) * 2.0, 9.0); }
    void main(){ float rip = sin(p.y * 5.0 + n(p * 0.8) * 5.0) * 0.5 + 0.5; vec3 c = mix(vec3(0.30, 0.52, 0.50), vec3(0.86, 0.80, 0.55), n(p * 0.35) * 0.6 + rip * 0.35); c *= 0.8 + 0.2 * n(p * 9.0); c = mix(c, vec3(0.42, 0.80, 0.70), smoothstep(4.6, 3.2, abs(p.x)) * 0.22); c += vec3(0.45, 0.85, 0.72) * web(p) * 0.2; gl_FragColor = vec4(mix(c, uHor, smoothstep(22.0, 92.0, z)), 1.0); }` };
const SEA_PROPS = [
  [1.1, b => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .35 + (i % 3) * .24 : 0, h = 2.6 - i * .2, x = Math.cos(a) * r, z = Math.sin(a) * r, c = ['#ff5d7a', '#ff9a5c', '#ff7ad9'][i % 3]; b.tube([[x, 0, z], [x * 1.5, h * .5, z * 1.5], [x * 2.1, h, z * 2.1]], .2, .09, c, '#ffe0c8', { seg: 7, rad: 8, glow1: .5 }); for (const q of [.45, .7]) b.tube([[x * (1 + q), h * q, z * (1 + q)], [x * (1.4 + q) + .22, h * (q + .2), z * (1.4 + q)], [x * (1.4 + q) + .3, h * (q + .36), z * (1.4 + q) + .1]], .1, .05, c, '#ffe0c8', { seg: 4, rad: 6, glow1: .5 }); } }], // coral
  [1.5, b => { for (let k = 0; k < 2; k++) for (const s of [1, -1]) surface(b, (u, v) => { const a = lerp(.35, Math.PI - .35, v), L = (2.7 - k * .8) * u * (1 + .05 * Math.cos(v * 60)), x = s > 0 ? a : Math.PI - a; return [[Math.cos(x) * L + k * .9, Math.sin(x) * L, k * .7 + Math.sin(a * 3 + u * 2) * .18], [...mix3(C3(k ? '#b03aff' : '#7a2fd0'), C3('#ff8af0'), Math.max(u * u, Math.abs(Math.sin(v * 40 + u * 7)) ** 8)), -(u * u * .09)]]; }, 9, 44); boulder(b, 0, 0, .1, 0, [.8, .4, .7], '#4f7f90'); }], // abanico de mar
  [1, b => { for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * .7, z = Math.sin(i * 2.4) * .7, h = 5.2 + (i % 3) * 1.3; b.tube([0, .2, .4, .6, .8, 1].map(t => [x + Math.sin(t * 5 + i) * .35 * t, h * t, z + Math.cos(t * 4 + i) * .3 * t]), .12, .03, '#1f7a52', '#9be05a', { seg: 14, rad: 5, flat: .5, bulge: .07, glow1: .2 }); b.leaves([x, h * .55, z], [.4, h * .45, .4], 34, .55, ['#1f8a5a', '#4fb860', '#a8e060'], { min: -1, sway: .12 }); } }], // bosque de algas
  [1.4, b => { boulder(b, 0, 0, .5, 0, [1.5, .9, 1.3], '#4a7688'); boulder(b, 0, 1, .35, .8, [.8, .6, .7], '#5d8c98'); for (let i = 0; i < 3; i++) { const x = -.7 + i * .7, y = 1.25 - Math.abs(i - 1) * .12; for (let j = 0; j < 16; j++) { const a = j * 2.4, r = .1 + (j % 4) * .08; b.tube([[x + Math.cos(a) * r, y, Math.sin(a) * r], [x + Math.cos(a) * r * 1.7, y + .35, Math.sin(a) * r * 1.7], [x + Math.cos(a) * r * 2.3, y + .62, Math.sin(a) * r * 2.3]], .045, .035, ['#ff7ad9', '#ffd24a', '#6dffc9'][i], '#ffffff', { seg: 4, rad: 5, glow1: 1 }); } } }], // anémonas
  [1.2, b => { b.add(cyl(.62, .7, .5, 14), '#b9c4a8', [0, .2, 0]); for (let i = 0; i < 4; i++) b.add(cyl(.46, .5, .95, 12), i % 2 ? '#9fb09c' : '#b9c4a8', [Math.sin(i) * .06, .9 + i * .95, 0]); b.add(box(1.5, .4, 1.5, .08), '#c8d0b0', [.05, 4.8, 0], { r: [0, .2, .08] }); for (let i = 0; i < 3; i++) b.add(ring(.26, .06, 14), '#4df0d8', [-.46, 1.4 + i * .95, 0], { r: [0, Math.PI / 2, 0], glow: 1.1 }); b.leaves([0, 2.6, 0], [.62, 2.2, .62], 60, .3, ['#1f8a5a', '#4fb860'], { min: -1, sway: .03 }); cluster(b, 1, .9, 0, .6, .6, 0); }], // columna hundida
  [1.1, b => { for (const k of [1, -1]) for (const s of [1, -1]) surface(b, (u, v) => { const a = lerp(-1.25, 1.25, s > 0 ? v : 1 - v), L = u * 1.35 * (1 + .05 * Math.cos(v * 50)), t = k > 0 ? .95 : .08; return [[Math.sin(a) * L, .25 + Math.cos(a) * L * Math.sin(t) + (1 - u) * .1, .6 - Math.cos(a) * L * Math.cos(t) * (k > 0 ? .4 : -1) + s * .012], [...mix3(C3('#ff9ab8'), C3('#fff0e6'), .5 + .5 * Math.cos(v * 50)), .12]]; }, 8, 40); b.add(ball(1, 18), '#ffffff', [0, .55, .75], { s: .36, glow: .75 }); }], // concha con perla
  [1.6, b => { b.add(ball(1, 16), '#7a4a34', [0, .55, 0], { s: [1.1, .7, 2.6] }); b.add(ball(1, 14), '#3a2430', [0, .85, 0], { s: [.85, .5, 2.2] }); for (let i = 0; i < 5; i++) b.add(box(1.9, .1, .22, .03), '#a8704a', [0, .95, -1.6 + i * .8]); for (const z of [-1.2, 1.2]) for (const k of [-1, 1]) b.add(cyl(.06, .06, 1.8, 7), '#a8704a', [k * .7, 1.7, z], { r: [.08, 0, k * .1] }); surface(b, (u, v) => { const a = v * Math.PI; return [[-Math.cos(a) * .95, 2.4 + Math.sin(a) * .5 - u * .1, lerp(-1.5, 1.1, u)], Math.floor(v * 8) % 2 ? C3('#e0334f') : C3('#fff0d2')]; }, 5, 24); for (let i = 0; i < 9; i++) b.add(ball(1, 8), ['#ffd24a', '#4df0d8', '#ff7ad9'][i % 3], [Math.cos(i * 2.4) * .5, 1.05, Math.sin(i * 2.4) * 1.1], { s: .13, glow: .8 }); }] // barca hundida con tesoro
];
const littleFish = (b, n, c) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * .52, x = Math.cos(a) * r * 1.6, y = Math.sin(a) * r * .8, z = Math.sin(i * 5.1) * 1.4; b.add(ball(1, 10), c[i % c.length], [x, y, z], { s: [.3, .15, .08], glow: .35 }); b.add(prism([[0, 0], [.2, .15], [.2, -.15]], .03), c[(i + 1) % c.length], [x + .26, y, z], { glow: .35 }); b.add(ball(1, 6), '#1a1030', [x - .2, y + .04, z + .07], { s: .03 }); } };
const jelly = (b, c) => { b.add(new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI * .55), c, [0, 0, 0], { s: [.8, .7, .8], glow: .8, shade: .7 }); b.add(cyl(.74, .5, .12, 18), '#ffffff', [0, -.06, 0], { glow: .6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = Math.cos(a) * .5, z = Math.sin(a) * .5; b.tube([[x, -.1, z], [x * 1.2, -.9, z], [x * .8, -1.7, z * 1.2], [x * 1.1, -2.5, z]], .045, .01, '#ffffff', c, { seg: 8, rad: 5, glow0: .7, glow1: 1.2 }); } };

const Sea = {
  ready: false, on: false,
  init() {
    if (this.ready) return; this.ready = true; const add = m => { m.frustumCulled = false; m.visible = false; scene.add(m); return m; }, made = f => { const b = new Geo(); f(b); return b.build(); };
    this.back = add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uInv: skyU.uInv, uCam: skyU.uCam, uTime: U.uTime, uHor: U.uHor }, vertexShader: seaShader.v, fragmentShader: seaShader.f, depthTest: false, depthWrite: false }))); this.back.renderOrder = -10;
    this.bed = add(new T.Mesh(new T.PlaneGeometry(130, 150, 52, 60).rotateX(-Math.PI / 2).translate(0, 0, -58), new T.ShaderMaterial({ uniforms: { uBend: U.uBend, uDist: U.uDist, uTime: U.uTime, uHor: U.uHor }, vertexShader: bedShader.v, fragmentShader: bedShader.f }))); this.bed.position.y = BED;
    const geos = SEA_PROPS.map(([s, f]) => [s, made(f)]);
    this.props = Array.from({ length: 48 }, (_, i) => { const [s, g] = geos[[0, 2, 1, 3, 4, 0, 5, 2, 6, 1, 3][i % 11]], k = i % 2 ? 1 : -1, m = add(new T.Mesh(g, MAT)); m.castShadow = m.receiveShadow = true; m.scale.setScalar(s * rnd(.75, 1.25)); m.rotation.y = rnd(0, TAU); return { m, k, x: k * (5.6 + (i * 37 % 11) * 1.15), z: 8 - i * 2.76 }; });
    this.schools = [['#ffd24a', '#ff9a3a'], ['#4df0d8', '#3fa0ff'], ['#ff7ad9', '#ffffff'], ['#ffe98a', '#ff5d7a']].map((c, i) => ({ m: add(new T.Mesh(made(b => littleFish(b, 17, c)), SOFT)), i }));
    this.jellies = ['#ff9ae0', '#8fe0ff', '#c8a0ff', '#ff9ae0', '#8fe0ff'].map((c, i) => ({ m: add(new T.Mesh(made(b => jelly(b, c)), SOFT)), i, x: (i % 2 ? 1 : -1) * rnd(6, 13), z: -10 - i * 22 }));
    this.all = [this.back, this.bed, ...[...this.props, ...this.schools, ...this.jellies].map(p => p.m)];
  },
  set(on) {
    if (on) this.init(); if (this.on === on) return; this.on = on; this.all.forEach(m => { m.visible = on; }); water.visible = sky.visible = !on; gulls.forEach(g => { g.g.visible = !on; }); scene.fog.near = on ? 18 : 38; scene.fog.far = on ? 92 : 138;
    if (!on) for (const a of [scn, banks, obs]) for (const o of a) { o.m.visible = true; if (o.ramp) o.ramp.visible = true; }
  },
  draw(dt, moved) {
    const t = G.t; for (const a of [scn, banks]) for (const o of a) o.m.visible = false; for (const o of obs) if (!o.proj) { o.m.visible = false; if (o.ramp) o.ramp.visible = false; }
    for (const p of this.props) { p.z += moved; if (p.z > 13) { p.z -= 48 * 2.76; p.x = p.k * rnd(5.4, 15); } p.m.position.set(p.x, BED - .15 + sstep(5, 26, Math.abs(p.x)) * 3.2, p.z); }
    for (const { m, i } of this.schools) { const q = t * (.13 + i * .03) + i * 1.7, k = i % 2 ? 1 : -1; m.position.set(Math.sin(q) * 17 * k, 11.5 + i * 1.5 + Math.sin(t + i) * .5, -24 - i * 9 + Math.cos(q) * 8); m.rotation.y = Math.cos(q) * k > 0 ? Math.PI : 0; m.rotation.z = Math.sin(t * 2 + i) * .06; }
    for (const p of this.jellies) { p.z += moved * .8; if (p.z > 10) { p.z -= 112; p.x = Math.sign(p.x) * rnd(6, 13); } const q = Math.sin(t * 2 + p.i); p.m.position.set(p.x, 11.5 + p.i % 3 * 1.3 + q * .35, p.z); p.m.scale.set(1.1 + q * .12, 1.1 - q * .14, 1.1 + q * .12); FX.glow(p.x, p.m.position.y, p.z, 4, p.i % 2 ? SEA : PNK, .4); }
    for (let i = 0; i < 6; i++) FX.add(-13 + i * 5.2 + Math.sin(t * .3 + i) * 1.6, BED - 2, -16 - (i % 3) * 12, 3.4, 30, BEAM, AQU, .1 + .05 * Math.sin(t * .8 + i * 2));
    if (P.air && Math.random() < .45) parts.emit(P.x + rnd(-.3, .3), P.y + .7, -.5, rnd(-.4, .4), rnd(1, 2.2), 4, UNDER.foam, rnd(.04, .09), .9, -1);
  }
};

/* ---------- Sonidos, retrato y nombre ---------- */
Sound.gulp = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.tone(120, t, .5, { to: 52, vol: .3, type: 'sawtooth' }); for (let i = 0; i < 5; i++) this.tone(260 + i * 70, t + .1 + i * .07, .08, { to: 520 + i * 90, vol: .08 }); };
Sound.bubbles = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.hiss(t, .9, { f: 700, to: 180, vol: .3, q: .6 }); for (let i = 0; i < 12; i++) this.tone(rnd(220, 620), t + i * .06, .09, { to: rnd(700, 1300), vol: .06 }); };
{ const play = Sound.play; Sound.play = function (n) { if (n === 'heron' && Boss.on && Boss.kind === 'carpa') { this.gulp(); return; } play.call(this, n); }; }
const FACES = { carpa: '<path d="M8 26c0-11 7-17 16-17s16 6 16 17-7 16-16 16S8 37 8 26z" fill="#ff7a2e" stroke="#23173f" stroke-width="2.500"/><path d="M14 12 13 3l6 5 5-7 5 7 6-5-1 9z" fill="#ffc42e" stroke="#23173f" stroke-width="2.500" stroke-linejoin="round"/><circle cx="16" cy="23" r="4" fill="#ffe14a" stroke="#23173f" stroke-width="2"/><circle cx="32" cy="23" r="4" fill="#ffe14a" stroke="#23173f" stroke-width="2"/><circle cx="17" cy="24" r="1.600" fill="#23173f"/><circle cx="31" cy="24" r="1.600" fill="#23173f"/><path d="m10 16 10 4M38 16l-10 4" stroke="#23173f" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="34" rx="6" ry="4" fill="#3a0a22" stroke="#ffb3a0" stroke-width="2.500"/><path d="M17 34c-6 0-9 3-13 0M31 34c6 0 9 3 13 0" fill="none" stroke="#d8262f" stroke-width="2.500" stroke-linecap="round"/>' };
const NAMES = { garza: ['Doña Zancuda', 'La tormenta del canal'], carpa: ['Don Bigotes', 'El rey del fondo'] };

/* ---------- Pelea ---------- */
const garza = {}; for (const k of ['init', 'reset', 'start', 'bar', 'strike', 'strikeLane', 'weather', 'sky', 'height', 'step', 'draw', 'defeat', 'cue', 'z', 'cam']) garza[k] = Boss[k];
Object.assign(Boss, {
  kind: 'garza', under: false, next: '', covered: false,
  fish() { return this.on && this.kind === 'carpa'; },
  init() { garza.init.call(this); this.bird = this.heron; this.pez = makeCarp(); scene.add(this.pez.root); FACES.garza = $('jefe').querySelector('svg').innerHTML; },
  reset() { garza.reset.call(this); this.leaveSea(); this.bird.root.visible = this.pez.root.visible = false; this.heron = this.bird; this.kind = 'garza'; this.next = Math.random() < .5 ? 'carpa' : 'garza'; $('burbujas').classList.remove('va'); },
  face() { const n = NAMES[this.kind], e = $('jefe-entra'); $('jefe').querySelector('svg').innerHTML = FACES[this.kind]; $('jefe').querySelector('b').textContent = n[0]; e.querySelector('b').textContent = n[0]; e.querySelector('span').textContent = n[1]; e.classList.toggle('mar', this.kind === 'carpa'); },
  start() {
    this.kind = this.next || 'garza'; this.next = this.kind === 'carpa' ? 'garza' : 'carpa'; this.heron = this.kind === 'carpa' ? this.pez : this.bird; this.face(); garza.start.call(this);
    if (this.kind === 'carpa') { $('jefe-entra').classList.remove('va'); $('jefe').hidden = true; this.phase = 'acecha'; this.t = 0; this.landed = true; this.geyser = null; }
  },
  bar() { garza.bar.call(this); if (this.kind === 'carpa') { $('jefe-fase').textContent = 'En el fondo'; if (['acecha', 'salta', 'hunde'].includes(this.phase)) $('jefe').hidden = true; $('jefe').classList.toggle('furia', this.hp <= this.max / 2); } },
  strike(x, big) { if (!this.fish()) garza.strike.call(this, x, big); },
  cover() { replay($('burbujas'), 'va'); Sound.bubbles(); },
  enterSea() {
    this.under = true; Sea.set(true); Object.assign(P, { air: true, flying: true, row: 0, ground: false, vy: 0, slide: 0, y: AIR[0] + 4.5 }); Object.assign(this, { air: true, phase: 'llega', t: 0, zz: 5, y: AIR_MID - 3.7, x: 0, tx: 0, bombT: 3.2, coinT: 2, n: 0 });
    camY = AIR_MID + 1; airCam = 1; coins = coins.filter(c => c.d - G.dist > 400); this.bar(); replay($('jefe-entra'), 'va'); this.ringAt(AQU, 16, .8); if (this.count < 2) setTimeout(() => { if (this.under && this.on) hint(matchMedia('(pointer: coarse)').matches ? 'Desliza para nadar y toma las flores bomba' : 'Nada con las flechas y toma las flores bomba'); }, 2300);
  },
  leaveSea() { this.under = false; if (Sea.ready) Sea.set(false); },
  /* Fin: lo expulsa una columna de burbujas y sale saltando del canal */
  surface() {
    this.leaveSea(); this.on = this.air = false; this.phase = ''; this.heron.root.visible = false; this.bar(); Object.assign(P, { air: false, flying: false, ground: false, y: .3, vy: 13.5, row: 0, slide: 0, grace: 2 }); this.quiet = G.t + 1.8; camY = 1; airCam = 0; this.focus = 0;
    splash(34); G.shake = .35; Sound.play('jump'); for (const q of [5, 10, 16]) FX.waves.push({ x: P.x, y: .15, z: 0, c: ICE, size: q, life: .4 + q * .03, t: 0, mode: RING }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; parts.emit(P.x + Math.cos(a) * .5, .2, Math.sin(a) * .5, Math.cos(a) * rnd(1, 4), rnd(6, 13), Math.sin(a) * 3, U.uFoam.value, rnd(.1, .26), 1); }
    for (const l of [-1, 0, 1]) coinLine(l, G.dist + 22 + Math.abs(l) * 3, 13, undefined, 2); this.nextD = G.dist + lejos(rnd(1200, 2900)); G.spawnD = G.dist + lejos(62);
  },
  defeat() {
    if (this.kind !== 'carpa') { garza.defeat.call(this); return; }
    this.calmDown(); Object.assign(this, { slow: .75, flash: 1, boom: 1.5, phase: 'huye', t: 0, covered: false, quiet: G.t + 5 }); this.count++; stats.bosses++; G.score += 1500 * baseMult(); save.letters++; store(); Sound.punch(); Sound.play('mission'); toast('¡Le ganaste!'); hint('Premio: una carta y una lluvia de flores');
    this.clearShots(true); this.hideMarks(); items = items.filter(o => { if (o.id !== 'bomba') return true; Pool.put(o.m); return false; }); P.grace = 5;
  },
  cue(s, good) { if (this.kind === 'carpa') { if (s === CUE.rayo) s = '¡Géiseres! No te quedes quieto'; if (this.phase === 'acecha') s = '¿Qué se mueve bajo el agua?'; } garza.cue.call(this, s, good); },
  strikeLane(a) {
    if (!this.fish()) { garza.strikeLane.call(this, a); return; }
    const x = a.lane * LANE; G.shake = Math.max(G.shake, .2); Sound.bubbles(); this.geyser = { x, t: .5 };
    for (let i = 0; i < 34; i++) parts.emit(x + rnd(-.8, .8), BED + rnd(0, 5), rnd(-1.2, .4), rnd(-1.4, 1.4), rnd(8, 17), rnd(-1, 1), UNDER.foam, rnd(.08, .24), .8, 2);
    if (Math.abs(P.x - x) < 1.05) { if (P.grace <= 0) crash(false); } else if (this.from === a.lane && G.t - this.fromT < .32) this.close();
  },
  height(dt) {
    if (this.kind !== 'carpa') { garza.height.call(this, dt); return; }
    if (this.phase === 'hunde') { const k = this.t / .62; P.y = Math.max(-4.5, .4 + Math.sin(Math.min(1, k) * 2) * 2.2 - k * k * 6.5); return; }
    if (this.phase === 'huye') { P.y += dt * (1 + this.t * 7); return; }
    P.y = damp(P.y, AIR[P.row] + Math.sin(G.t * 2.2) * .14, this.phase === 'llega' ? 2.6 : 10, dt);
  },
  step(dt) {
    if (!this.fish()) { garza.step.call(this, dt); return; }
    this.lane0 = this.phase === 'llega' ? P.lane : this.lane0;
    if (this.phase === 'acecha') {
      this.t += dt; this.cue(''); if (P.down > 0) P.down -= dt; if (this.t < 2.1 || P.flying) return;
      this.phase = 'salta'; this.t = 0; P.grace = Math.max(P.grace, 5); this.quiet = G.t + 5; Sound.play('heron'); Sound.play('crash'); G.shake = .4; const z = -9;
      for (const q of [6, 11, 17]) FX.waves.push({ x: P.x, y: .15, z, c: ICE, size: q, life: .4 + q * .03, t: 0, mode: RING }); for (let i = 0; i < 60; i++) { const a = i * 2.4; parts.emit(P.x + Math.cos(a) * 1.8, .2, z + Math.sin(a) * 1.8, Math.cos(a) * rnd(2, 6), rnd(6, 15), Math.sin(a) * 5, U.uFoam.value, rnd(.14, .34), 1.1); } return;
    }
    if (this.phase === 'salta') {
      this.t += dt; P.slide = 0; if (this.t < .8) return; this.phase = 'hunde'; this.t = 0; this.slow = .12; this.covered = false; Object.assign(P, { air: true, flying: true, ground: false, vy: 0, slide: 0, queued: 0, chase: 0, flip: false, shield: 0 }); Sound.punch(); toast('¡Te atrapó!'); G.shake = .35; this.ringAt(WHT, 8, .35, 4); return;
    }
    if (this.phase === 'hunde') { this.t += dt; if (!this.covered && this.t > .26) { this.covered = true; this.cover(); splash(30); } if (this.t > .72) this.enterSea(); return; }
    if (this.phase === 'huye') { if (!this.covered && this.t > 1.25) { this.covered = true; this.cover(); } if (this.t > 1.7) { this.surface(); return; } }
    garza.step.call(this, dt); if (!this.on || G.state !== 'play') return;
    if (this.phase === 'llega' && this.t > 2.2) this.planAir();
    for (const o of obs) if (o.proj && !o.sea) { o.sea = true; Pool.put(o.m); o.m = Pool.get('o:' + (o.id === 'tuna' ? 'globo' : 'algas')); o.m.position.set(this.x, this.y + 4, -o.d); }
  },
  weather(dt) {
    if (this.kind !== 'carpa') { garza.weather.call(this, dt); return; } this.mood = damp(this.mood, 0, 4, dt); this.flash = Math.max(0, this.flash - dt * 2.6); if (!this.under) return;
    const f = calm ? 0 : this.flash; U.uHor.value.copy(UNDER.hor); U.uRim.value.copy(UNDER.foam).multiplyScalar(.55); scene.fog.color.copy(UNDER.hor); key.color.copy(UNDER.key); hemi.color.copy(UNDER.hemi); hemi.groundColor.copy(UNDER.gnd); U.uFoam.value.copy(UNDER.foam); key.intensity = .86 + f * .4; hemi.intensity = .7 + f * .4; U.uGlow.value = .8;
  },
  z() { return this.kind === 'carpa' ? 11.5 + Math.min(G.speed, 44) * .12 : garza.z.call(this); },
  cam(a, l) { garza.cam.call(this, a, l); if (this.under) { a.y -= 1.1; a.z -= 1.5; l.y += .5; } },
  sky(dt, moved) { if (this.kind !== 'carpa') garza.sky.call(this, dt, moved); else if (this.puff > 0) { this.puff = 0; this.clouds.forEach(c => { c.m.visible = false; }); } },
  draw(dt, moved) {
    if (this.under && (G.state === 'menu' || G.podium || Town.open)) { this.leaveSea(); this.on = false; this.heron.root.visible = false; }
    if (this.kind !== 'carpa') { garza.draw.call(this, dt, moved); return; }
    const add = FX.add; FX.add = function (x, y, z, w, h, mode, c, k = 1) { add.call(this, x, y, z, w, h, mode, c, Math.max(w, h) > 6 ? k * .22 : k); }; garza.draw.call(this, dt, moved); FX.add = add; // bajo el agua, menos resplandor para que se vea ella
    if (this.under) { Sea.draw(dt, moved); if (G.state === 'dead') { P.y = Math.max(P.y, BED + 1.2); lotl.root.position.y = P.y; } }
    if (!this.on) return; const h = this.pez, r = h.root, t = G.t, ph = this.phase, warn = ph === 'avisa', bite = ph === 'picada', flee = ph === 'huye', hunt = ph === 'rayo' || ph === 'rafaga';
    let open = warn ? 1.5 + Math.sin(t * 20) * .15 : bite ? 2.2 : 1 + Math.max(0, Math.sin(t * 3)) * .18 + this.lunge * 1.1, yaw = Math.sin(t * .9) * .5, pitch = 0, beat = bite || flee ? 17 : warn ? 11 : 6;
    if (ph === 'acecha') { // sombra que nada hacia el ajolote: estela y espuma
      r.visible = false; const k = clamp(this.t / 2.1, 0, 1), x = P.x + Math.sin(t * 3) * 1.6 * (1 - k), z = lerp(-40, -9, smooth(k));
      for (let i = 0; i < 4; i++) { const q = (t * 1.2 + i / 4) % 1; FX.add(x, .12, z - i * 1.2, 1.5 + q * 6, 1.5 + q * 6, RING, ICE, (1 - q) * .9); } FX.add(x, .1, z, 6, 6, FLAT, ORA, .55);
      for (let i = 0; i < 3; i++) { const s = i % 2 ? 1 : -1; parts.emit(x + s * rnd(.3, 1.2), .2, z + rnd(-1, 1), s * rnd(1, 4), rnd(2, 4 + k * 4), rnd(-2, 1), U.uFoam.value, rnd(.1, .24), .6); } return;
    }
    if (ph === 'salta' || ph === 'hunde') { // sale del agua en arco con la boca abierta y se hunde con su presa
      let cy, cz; if (ph === 'salta') { const k = Math.min(1, this.t / .8); cy = lerp(-3.4, 1.5, k) + Math.sin(k * Math.PI) * 5.2; cz = lerp(-11, -3.9, k ** 1.2); pitch = lerp(1.15, -.5, smooth(k)); open = 1 + k * 1.7; } else { cy = P.y + 1.75; cz = -3.5; pitch = -.5 - this.t * 1.2; open = 1.5; lotl.root.rotation.z = Math.sin(t * 26) * .25; }
      r.visible = true; r.position.set(P.x, cy - 4.3, cz); r.rotation.set(0, Math.PI, 0); yaw = 0; beat = 16; parts.emit(P.x + rnd(-1.6, 1.6), cy + rnd(-1, 1), cz, rnd(-2, 2), rnd(0, 3), 2, U.uFoam.value, rnd(.1, .24), .8);
    }
    if (this.under && !bite) r.position.y += 1.5; // por encima del ajolote, para que no la tape
    if (bite || warn || this.dizzy > 0 || hunt) yaw *= .25; if (flee) yaw = 0; if (ph === 'llega') r.rotation.y += smooth(clamp(this.t / 1.6, 0, 1)) * TAU;
    const s = Math.sin(t * beat); h.body.rotation.y = damp(h.body.rotation.y, yaw, 6, dt); h.body.rotation.x = damp(h.body.rotation.x, pitch + Math.sin(t * 1.4) * .05, ph === 'salta' ? 30 : 8, dt); h.body.rotation.z = Math.sin(t * 1.1) * .05;
    h.mid.rotation.y = s * .3 - h.body.rotation.y * .7; h.tail.rotation.y = Math.sin(t * beat - .9) * .5 - h.body.rotation.y * .5; h.mouth.scale.set(damp(h.mouth.scale.x, open, 14, dt), damp(h.mouth.scale.y, open * 1.05, 14, dt), 1);
    h.wings.forEach((w, i) => { const k = i ? 1 : -1; w.rotation.set(Math.sin(t * 3 + i) * .18, k * (this.lunge * .8 - .1), k * (warn || hunt ? .55 + Math.sin(t * 17) * .08 : Math.sin(t * 3.2) * .34 - .05)); }); h.barbs.forEach((w, i) => { w.rotation.z = Math.sin(t * 2.6 + i) * .16; w.rotation.x = Math.sin(t * 2.1 + i * 2) * .2; });
    if (!this.under || flee) return; const c = this.y + 3.7, p = r.position;
    if (Math.random() < .5) parts.emit(p.x + rnd(-.4, .4), c - .4, p.z + 3.2, rnd(-.6, .6), rnd(1.5, 3.5), 2, UNDER.foam, rnd(.06, .16), 1.1, -1);
    if (warn || hunt) for (let i = 0; i < 8; i++) { const q = (t * 1.4 + i / 8) % 1, a = i * 2.4; FX.add(p.x + Math.cos(a) * (1 - q) * 4, c - .4 + Math.sin(a) * (1 - q) * 4, p.z + 3.6, .4, .4, HALO, AQU, q); }
    if (this.geyser && (this.geyser.t -= dt) > 0) { const g = this.geyser, k = g.t * 2; FX.add(g.x, BED, -.6, 2.6, 15, BEAM, AQU, k); for (let i = 0; i < 14; i++) { const q = (t * 2.4 + i / 14) % 1; FX.add(g.x + Math.sin(i * 4 + t * 9) * .7, BED + q * 11, -.6, .5 + q * .7, .5 + q * .7, HALO, i % 2 ? WHT : AQU, k); } }
  }
});

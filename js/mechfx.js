'use strict';
/* Acabado visual de las mecánicas especiales: luces, ondas, estelas, piezas y decorado. */

/* ---------- Luces aditivas: se piden en cada cuadro y se dibujan todas juntas ---------- */
const hue = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }; // color de pantalla, sin convertir
const GLOW = 0, FLAT = 1, BEAM = 2, RING = 3, HALO = 4; // destello, mancha en el agua, rayo vertical, onda en el agua, aro de frente
const FX = {
  n: 0, max: 460, waves: [], mesh: null,
  init() {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    this.P = new T.InstancedBufferAttribute(new Float32Array(this.max * 3), 3); this.S = new T.InstancedBufferAttribute(new Float32Array(this.max * 3), 3); this.C = new T.InstancedBufferAttribute(new Float32Array(this.max * 3), 3);
    for (const a of [this.P, this.S, this.C]) a.setUsage(T.DynamicDrawUsage); g.setAttribute('iP', this.P); g.setAttribute('iS', this.S); g.setAttribute('iC', this.C);
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uBend: U.uBend },
      vertexShader: `uniform vec2 uBend; attribute vec3 iP, iS, iC; varying vec2 u; varying vec3 c; varying float m;
        void main(){ u = uv * 2.0 - 1.0; m = iS.z; vec3 w = iP; if (m > 0.5 && m < 1.5 || m > 2.5 && m < 3.5) w += vec3(position.x * iS.x, 0.0, -position.y * iS.y); if (m > 1.5 && m < 2.5) w.y += (position.y + 0.5) * iS.y;
          vec4 v = modelViewMatrix * vec4(w, 1.0); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b; if (m < 0.5 || m > 3.5) v.xy += position.xy * iS.xy; if (m > 1.5 && m < 2.5) v.x += position.x * iS.x;
          c = iC * (1.0 - smoothstep(45.0, 125.0, -v.z)) * smoothstep(0.5, 3.0, -v.z); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec2 u; varying vec3 c; varying float m; void main(){ float r = length(u), a;
          if (m > 1.5 && m < 2.5) a = pow(max(0.0, 1.0 - abs(u.x)), 2.0) * pow(0.5 - 0.5 * u.y, 1.3); else if (m > 2.5) a = smoothstep(0.62, 0.86, r) * (1.0 - smoothstep(0.88, 1.0, r)); else a = max(0.0, exp(-r * r * 4.5) - 0.011);
          gl_FragColor = vec4(c * a, 1.0); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
  },
  add(x, y, z, w, h, mode, c, k = 1) { if (this.n >= this.max) return; const i = this.n++ * 3, P = this.P.array, S = this.S.array, C = this.C.array; P[i] = x; P[i + 1] = y; P[i + 2] = z; S[i] = w; S[i + 1] = h; S[i + 2] = mode; C[i] = c[0] * k; C[i + 1] = c[1] * k; C[i + 2] = c[2] * k; },
  glow(x, y, z, s, c, k) { this.add(x, y, z, s, s, GLOW, c, k); },
  /* onda que se abre; se queda en su lugar del canal */
  wave(x, y, d, c, size = 4, life = .6, mode = RING) { if (this.waves.length < 30) this.waves.push({ x, y, d, c, size, life, t: 0, mode }); },
  flush(dt) {
    for (const w of this.waves) { w.t += dt; const k = Math.min(1, w.t / w.life), s = w.size * (1 - (1 - k) ** 2.4); this.add(w.x, w.y, w.z !== undefined ? w.z : G.dist - w.d, s, s, w.mode, w.c, (1 - k) * 1.15); } this.waves = this.waves.filter(w => w.t < w.life);
    this.mesh.geometry.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of [this.P, this.S, this.C]) a.needsUpdate = true; this.n = 0;
  }
};
/* ---------- Estelas: cinta que recuerda por dónde pasó algo ---------- */
class Ribbon {
  constructor(n, add) {
    this.n = n; this.pts = []; const g = this.g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(new Float32Array(n * 8), 4).setUsage(T.DynamicDrawUsage));
    for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I);
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending, vertexShader: 'attribute vec4 col; varying vec4 c; void main(){ c = col; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 c; void main(){ gl_FragColor = c; }' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh);
  }
  push(x, y, on = 1) { const l = this.pts[0]; if (l && G.dist - l.d < .35) { l.x = x; l.y = y; return; } this.pts.unshift({ x, y, d: G.dist, on }); if (this.pts.length > this.n) this.pts.pop(); }
  draw(w, colorAt) {
    const P = this.g.attributes.position.array, C = this.g.attributes.col.array, m = this.pts.length; this.mesh.visible = m > 2; if (m < 3) return;
    for (let i = 0; i < this.n; i++) { const p = this.pts[Math.min(i, m - 1)], k = i / (this.n - 1), c = colorAt(k), z = G.dist - p.d, a = i < m ? c[3] * p.on : 0; for (const s of [0, 1]) { const j = (i * 2 + s) * 3, q = (i * 2 + s) * 4; P[j] = p.x + (s ? w : -w); P[j + 1] = p.y; P[j + 2] = z; C[q] = c[0] * (this.mesh.material.blending === T.AdditiveBlending ? a : 1); C[q + 1] = c[1] * (this.mesh.material.blending === T.AdditiveBlending ? a : 1); C[q + 2] = c[2] * (this.mesh.material.blending === T.AdditiveBlending ? a : 1); C[q + 3] = a; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.col.needsUpdate = true;
  }
  clear() { this.pts = []; this.mesh.visible = false; }
}

/* Superficie libre: f(u,v) devuelve punto y color [r,g,b,brillo] */
function surface(b, f, nu, nv) {
  const P = [], C = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const r = f(i / nu, j / nv); P.push(...r[0]); C.push(r[1]); if (i && j) { const w = nv + 1, q = i * w + j; I.push(q - w - 1, q - w, q, q - w - 1, q, q - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal.array, base = b.p.length / 3;
  for (let i = 0; i < P.length; i++) { b.p.push(P[i]); b.n.push(N[i]); } for (const c of C) { b.c.push(c[0], c[1], c[2]); b.g.push(c[3] || 0); } for (const i of I) b.i.push(base + i);
}
/* Flor de loto con tres capas de pétalos curvos */
function lotus(b, x, y, z, s, c0 = '#ffffff', c1 = '#ff6fa5') {
  for (let k = 0; k < 3; k++) { const n = 9 - k * 2, up = .35 + k * .38, r = (.78 - k * .17) * s; for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * TAU, X = Math.cos(a), Z = Math.sin(a); b.tube([[x + X * .08 * s, y, z + Z * .08 * s], [x + X * r * .62, y + r * up * .5, z + Z * r * .62], [x + X * r, y + r * up * 1.25, z + Z * r]], .03 * s, .006 * s, c0, c1, { seg: 6, rad: 6, bulge: .115 * s, glow0: .12, glow1: .28 }); } }
  b.add(cyl(.13 * s, .09 * s, .16 * s, 10), '#ffd24a', [x, y + .2 * s, z], { glow: .4 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.add(ball(1, 5), '#ffb01c', [x + Math.cos(a) * .15 * s, y + .31 * s, z + Math.sin(a) * .15 * s], { s: .03 * s, glow: .6 }); }
}
/* Espectador ajolote en miniatura */
function fan(b, x, y, z, i) {
  const c = ['#ff9db3', '#63c98f', '#86cdf6', '#ffca55', '#b3aae8'][i % 5], g = ['#d3164f', '#e2601f', '#274fc0', '#dd3a22', '#18bfae'][i % 5], w = ['#12899a', '#e0334f', '#ffc42e', '#8a3fa8'][i % 4], sw = -.07;
  b.add(ball(1, 7), w, [x, y + .34, z], { s: [.23, .36, .2], glow: sw }); b.add(ball(1, 7), c, [x, y + .86, z], { s: [.3, .24, .25], glow: sw }); b.add(ring(.2, .06, 5), ['#ffd24a', '#ffffff', '#ff5d8f'][i % 3], [x, y + .64, z], { r: [Math.PI / 2, 0, 0], glow: sw });
  for (const k of [-1, 1]) { for (const u of [.25, -.15]) b.add(ball(1, 5), g, [x + k * .36, y + .9 + u * .6, z], { s: [.17, .05, .05], r: [0, 0, k * u * 2.4], glow: sw }); b.add(ball(1, 5), '#24142b', [x + k * .12, y + .89, z + .22], { s: .045, glow: sw }); b.add(cyl(.05, .05, .42, 5), c, [x + k * .27, y + .62 + (i % 2) * .2, z + .04], { r: [0, 0, -k * (i % 2 ? .5 : 1.1)], glow: sw * 1.5 }); }
  if (i % 3 === 0) { b.add(cyl(.02, .02, .8, 4), '#fff6e4', [x + .4, y + 1.2, z], { glow: -.12 }); b.add(prism([[0, 0], [.5, -.15], [0, -.32]], .03), w, [x + .4, y + 1.6, z], { glow: -.2, shade: 1 }); }
}
const noisy = (x, z, s = 1) => Math.sin(x * 1.7 * s + z * .9) * Math.cos(z * 1.3 * s - x * .6) * .6 + Math.sin(x * 4.1 * s) * Math.sin(z * 3.7 * s) * .4;

/* ---------- Piezas ---------- */
const PC = PARCEL.map(p => hue(p[0]));
Object.assign(PROPS, {
  /* Chinampas */
  lirio: { make: b => {
    const A = C3('#2f8d45'), B = C3('#8ddf62'), V = C3('#d3f59a'), R = C3('#ff7fb0');
    surface(b, (u, v) => { const a = v * TAU, notch = Math.max(0, 1 - Math.abs(a - Math.PI * .5) * 7), r = u * 1.28 * (1 - notch * .55 * u), rim = Math.max(0, (u - .8) / .2), wob = Math.sin(a * 9) * .025 * u; const vein = Math.max(0, 1 - Math.abs(((a / TAU * 14) % 1) - .5) * 14 * (u + .05)) * sstep(.08, .3, u); let c = mix3(A, B, .25 + u * .6); c = mix3(c, V, vein * .7); c = mix3(c, R, sstep(.55, 1, rim) * .9); return [[Math.sin(a) * r, .1 + wob + rim * rim * .24 + (1 - u) * -.03, Math.cos(a) * r], [...c, rim > .5 ? .25 : 0]]; }, 14, 56);
    b.add(cyl(1.14, .9, .14, 24), '#1f6a3a', [0, .03, 0]); lotus(b, -.72, .16, -.62, .52); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .35 + (i % 4) * .18; b.orb([Math.cos(a) * r, .135, Math.sin(a) * r], [.035 + (i % 3) * .012, .025, .035 + (i % 3) * .012], [0, 0, 0], (x, y) => [.75, 1, 1, y > .3 ? .6 : .1], 9); }
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) b.add(box(.5, .035, .15, .01), '#fff07a', [k * .16, .17, .42 - i * .34], { r: [0, k * .72, 0], glow: 1.1, shade: 1 });
  } },
  lotoGigante: { make: b => { lotus(b, 0, .1, 0, 1.35, '#fff4f8', '#ff5d9a'); for (let i = 0; i < 5; i++) { const a = i * 1.26, r = .95 + (i % 2) * .3; b.add(cyl(.42, .38, .05, 13), i % 2 ? '#4fae57' : '#6cc65f', [Math.cos(a) * r, .04, Math.sin(a) * r]); } } },
  libelula: { make: b => { b.tube([[0, 0, .1], [0, .03, .5], [0, 0, 1]], .05, .018, '#1fc7c0', '#2b6fe0', { seg: 8, rad: 7, glow0: .4, glow1: .5 }); b.add(ball(1, 9), '#14a39b', [0, .02, 0], { s: [.085, .085, .17], glow: .3 }); for (const k of [-1, 1]) { b.add(ball(1, 8), '#ff5d5d', [k * .06, .05, -.16], { s: .065, glow: .5 }); for (const q of [0, 1]) b.add(ball(1, 10), '#d9fbff', [k * .42, .07, -.02 + q * .2], { s: [.42, .012, .1], r: [0, k * (q ? -.3 : .18), k * .12], glow: .5, shade: 1 }); } } },
  /* Mercado */
  balsa: { make: b => { for (let i = 0; i < 5; i++) b.add(cyl(.17, .17, 1.9, 9), i % 2 ? '#a8703f' : '#c08a50', [-.72 + i * .36, .12, 0], { r: [Math.PI / 2, 0, 0] }); for (const z of [-.62, .62]) b.add(box(1.95, .1, .16, .03), '#7a4a2c', [0, .31, z]); for (const [x, z] of [[-.85, -.85], [.85, -.85], [-.85, .85], [.85, .85]]) { b.add(cyl(.045, .055, .75, 7), '#7a4a2c', [x, .55, z]); b.add(ball(1, 8), '#ffd98a', [x, .98, z], { s: .1, glow: 1.2 }); b.leaves([x, .42, z], [.17, .13, .17], 16, .16, ['#ff5d8f', '#ffc42e', '#6cc65f'], { min: -.3, sway: .01 }); } } },
  ...Object.fromEntries(PARCEL.flatMap(([c, r], i) => [
    ['paquete' + i, { make: b => {
      b.add(box(1, .74, .84, .09), c, [0, 0, 0], { glow: .12, shade: .8 }); for (const k of [-1, 1]) { b.add(box(.15, .78, .88, .03), r, [0, 0, 0], { glow: .2 }); b.add(box(1.04, .15, .88, .03), r, [0, 0, 0], { glow: .2 }); }
      for (const k of [-1, 1]) { b.add(ring(.15, .055, 14), r, [k * .17, .48, 0], { r: [0, .3 * k, k * .75], s: [1.35, .85, 1], glow: .25 }); b.tube([[0, .42, .02], [k * .16, .42, .2], [k * .24, .36, .44]], .05, .03, r, r, { seg: 5, rad: 5, flat: .5, glow0: .2, glow1: .2 }); } b.add(ball(1, 9), r, [0, .46, 0], { s: .09, glow: .3 });
      b.add(box(.36, .26, .03, .01), '#fff6e4', [.27, .17, .435], { glow: .2 }); b.add(box(.08, .08, .035, .01), '#d81b55', [.39, .23, .437], { glow: .3 }); for (let k = 0; k < 2; k++) b.add(box(.18, .02, .035, .005), '#23173f', [.2, .18 - k * .06, .437]);
    } }],
    ['buzon' + i, { make: b => {
      for (const k of [-1, 1]) { b.add(cyl(.12, .16, 3.1, 14), CREAM, [k * 1.12, 1.5, 0]); for (let j = 0; j < 5; j++) b.add(cyl(.145, .15, .24, 14), c, [k * 1.12, .4 + j * .56, 0], { glow: .15 }); b.add(ball(1, 12), '#ffd24a', [k * 1.12, 4.55, 0], { s: .16, glow: .7 }); b.add(box(.4, .3, .5, .08), '#23173f', [k * 1.12, .1, 0]); }
      b.add(box(2.3, .9, .85, .1), c, [0, 3.35, 0], { glow: .15, shade: .78 }); b.add(cached('bz', () => new T.CylinderGeometry(.43, .43, 2.3, 18, 1, false, 0, Math.PI)), c, [0, 3.78, 0], { r: [Math.PI / 2, 0, Math.PI / 2], glow: .2 }); for (const k of [-1, 0, 1]) b.add(box(.1, .95, .9, .02), r, [k * .95, 3.36, 0], { glow: .25 });
      b.add(box(1.5, .2, .1, .04), '#23173f', [0, 3.56, .42]); b.add(box(1.66, .07, .16, .02), '#ffd24a', [0, 3.7, .44], { glow: .4 }); b.add(box(.95, .5, .05, .015), '#fffaf0', [0, 3.72, .5], { r: [-.12, 0, .07], glow: .25 }); b.add(prism([[-.44, .22], [.44, .22], [0, -.08]], .06), '#ffd9b0', [0, 3.74, .52], { r: [-.12, 0, .07], glow: .25, shade: 1 }); b.add(cyl(.28, .28, .06, 20), r, [0, 3.15, .44], { r: [Math.PI / 2, 0, 0], glow: .6, shade: 1 }); b.add(cyl(.19, .19, .08, 20), c, [0, 3.15, .45], { r: [Math.PI / 2, 0, 0], glow: .6, shade: 1 });
      for (let j = 0; j < 9; j++) { const x = -1.16 + j * .29; b.add(slab(.29, .05, 1), j % 2 ? CREAM : c, [x, 4.42, .2], { r: [.32, 0, 0], shade: 1, glow: j % 2 ? .1 : .2 }); b.add(cyl(.145, .145, .05, 10), j % 2 ? CREAM : c, [x, 4.27, .69], { r: [Math.PI / 2, 0, 0], shade: 1, glow: -.02 }); }
      b.add(cyl(.05, .05, .9, 8), '#ffd24a', [1.3, 3.9, .1]); b.add(box(.06, .34, .5, .02), r, [1.3, 4.2, .36], { glow: .4 });
    } }]
  ])),
  /* Faroles */
  farolApagado: { make: b => farolPapel(b, false) }, farolVivo: { make: b => farolPapel(b, true) },
  /* Templos */
  ramaArco: { make: b => {
    for (const k of [-1, 1]) { b.tube([[k * 8.2, -.3, .3], [k * 7.3, 3.5, -.2], [k * 7, 7.4, .2], [k * 4.4, 10.3, 0], [k * 1.4, 11, .1]], .95, .34, '#5f4a38', '#8a7458', { seg: 16, rad: 10 }); for (let i = 0; i < 5; i++) { const a = i * 1.3 + k; b.tube([[k * 8.2 + Math.cos(a) * 1.7, -.2, .3 + Math.sin(a) * 1.7], [k * 8 + Math.cos(a) * .8, .5, .2 + Math.sin(a) * .8], [k * 7.5, 2.2, 0]], .26, .34, '#54412f', '#705b45', { seg: 5, rad: 6 }); } for (const [x, y, r] of [[8, 9.4, 1.9], [5.6, 11.4, 2], [2.8, 11.9, 1.7]]) crown(b, false, k * x, y, (x % 2) - .6, [r, r * .6, r * .95], JUNGLE, 95); for (let i = 0; i < 5; i++) { const h = 1 + (i * 7 % 4) * .55; b.leaves([k * (3.2 + i * .9), 10.2 - h / 2 + i * -.1, .4], [.1, h / 2, .1], 12, .3, JUNGLE, { drop: 2, sway: .16, min: -1 }); } b.add(box(1.5, .5, 1.5, .1), STONE, [k * 7.1, .2, 1.4]); b.add(ring(.35, .07, 14), '#4df0d8', [k * 6.6, 3.2, .75], { r: [0, -k * .5, 0], glow: 1 }); }
    b.add(ring(.28, .09, 14), '#ffd24a', [0, 10.85, 0], { glow: .7 }); b.tube([[-1.5, 11, .1], [0, 11.1, .05], [1.5, 11, .1]], .34, .34, '#8a7458', '#8a7458', { seg: 5, rad: 9 });
  } },
  liana: { make: b => { const L = 8.4, H = [0, -1.7, -3.4, -5.1, -6.8, -8.4]; for (let k = 0; k < 3; k++) b.tube(Array.from({ length: 25 }, (_, i) => { const t = i / 24, a = t * 26 + k * 2.1; return [Math.cos(a) * .018, -t * L, Math.sin(a) * .018]; }), .02, .02, '#4c8f3a', '#9ad45c', { seg: 60, rad: 4, glow1: .15 }); for (const y of H) b.leaves([0, y + .4, 0], [.09, .5, .09], 13, .17, JUNGLE, { drop: .8, sway: .012, min: -1 }); for (let i = 1; i < b.p.length; i += 3) b.p[i] /= L; } },
  agarre: { make: b => { b.add(ring(.46, .085, 28), '#ffc42e', [0, 0, 0], { glow: .55 }); b.add(ring(.36, .025, 28), '#fff0a8', [0, 0, 0], { glow: 1.1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.add(box(.15, .15, .2, .03), i % 2 ? '#4df0d8' : '#e0334f', [Math.cos(a) * .46, Math.sin(a) * .46, 0], { r: [0, 0, a], glow: .9 }); } b.leaves([0, .56, 0], [.28, .2, .2], 34, .26, JUNGLE); for (const k of [-1, 1]) b.add(ball(1, 8), '#ff5d8f', [k * .2, .6, .14], { s: .09, glow: .4 }); } },
  /* Cueva */
  techo: { make: b => {
    const A = C3('#2b2458'), B = C3('#5b4da8'), E = C3('#7fe9ff');
    surface(b, (u, v) => { const x = -8.5 + u * 17, z = -v * 20, ax = Math.abs(x), edge = sstep(3.7, 4.4, ax), n = noisy(x, z * Math.PI / 10 * 1, 1), wrap = Math.sin(v * Math.PI); return [[x, .34 - edge * (.35 + n * .5 * wrap) + sstep(5, 8.5, ax) * -2.6, z], [...mix3(mix3(A, B, .5 + n * .5), E, edge * (1 - sstep(4.4, 4.9, ax)) * .35), edge * (1 - sstep(4.4, 4.9, ax)) * .35]]; }, 34, 18);
    for (let l = -1; l <= 1; l++) for (let i = 0; i < 8; i++) { const z = -1.25 - i * 2.5; b.add(cached('hex', () => new T.CylinderGeometry(1.1, 1.2, .22, 6).rotateY(Math.PI / 6)), (i + l + 9) % 2 ? '#6a5cd0' : '#4c41a6', [l * LANE, .14, z], { glow: .2, shade: .7 }); b.add(cached('hexr', () => new T.TorusGeometry(1.12, .045, 5, 6).rotateX(Math.PI / 2).rotateY(0)), ['#4de3ff', '#b98cff', '#ff7ad9'][l + 1], [l * LANE, .035, z], { glow: 1.2, shade: 1 }); if (i % 2) for (const k of [-1, 1]) b.add(slab(.5, .03, .1), '#e8fbff', [l * LANE + k * .16, .02, z], { r: [0, k * .7, 0], glow: 1.1, shade: 1 }); }
    for (const k of [-1, 1]) for (let i = 0; i < 9; i++) crystal(b, k * (4.25 + (i % 3) * .4), .15, -1.2 - i * 2.15, .11 + (i % 3) * .05, .55 + (i * 5 % 4) * .28, GEMS[(i + (k > 0 ? 2 : 0)) % 4], Math.PI + Math.sin(i) * .35, k * .3, 1.1);
  } },
  portalGrav: { make: b => { for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, s = 1 + (i % 3) * .28; crystal(b, Math.cos(a) * 4.35, 4.1 + Math.sin(a) * 4.05, -.1, .19 * s, .62 * s, GEMS[i % 4], 0, a - Math.PI / 2, 1.2); if (i % 2) crystal(b, Math.cos(a) * 4.3, 4.1 + Math.sin(a) * 4, .25, .1, .55, '#e8fbff', .9, a - Math.PI / 2, 1.3); } for (const [r, c, t] of [[4.28, '#b98cff', .16], [4.02, '#4de3ff', .06], [4.6, '#ff7ad9', .05]]) b.add(ring(r, t, 60), c, [0, 4.1, 0], { glow: 1.4 }); for (const k of [-1, 1]) boulder(b, false, k * 4.6, .2, 0, [1.1, .9, 1], PURPLE_ROCK[0]); } },
  /* Volcán */
  volcanGrande: { make: b => {
    const A = C3('#1f1518'), B = C3('#5a3430'), L = C3('#ff5a1c'), Y = C3('#ffd24a');
    surface(b, (u, v) => { const a = v * TAU, h = u, r = lerp(13.5, 2.5, u ** .62) * (1 + .09 * Math.sin(a * 5 + u * 3) + .05 * Math.sin(a * 11)), flow = Math.max(0, Math.sin(a * 3.5 + Math.sin(u * 7) * .55)) ** 14 * sstep(0, .12, u), c = mix3(A, B, .35 + .4 * noisy(a * 3, u * 9) + u * .25); return [[Math.sin(a) * r, h * 17 + Math.sin(a * 9 + u * 12) * .25, Math.cos(a) * r], flow > .25 ? [...mix3(L, Y, u * .8 * flow), 1.1 + u * .4] : c]; }, 26, 90);
    b.add(cyl(2.5, 2.5, .3, 26), '#ffb03a', [0, 16.6, 0], { glow: 1.6, shade: 1 }); b.add(ring(2.6, .42, 22), '#2a1c1e', [0, 17, 0], { r: [Math.PI / 2, 0, 0], shade: .6 }); for (let i = 0; i < 12; i++) b.add(ball(1, 9), i % 2 ? '#4a3a40' : '#6d5860', [Math.sin(i * 1.9) * (.8 + i * .28), 20.5 + i * 1.5, Math.cos(i * 2.3) * (.8 + i * .22)], { s: 1.6 + i * .36, glow: -.05 - i * .012, shade: .5 });
  } },
  meteoro: { make: b => { magmaRock(b, 0, 0, 0, 0, [.8, .74, .8]); magmaRock(b, 0, .3, .25, .2, [.45, .4, .45]); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = i % 2 ? .42 : .55; b.tube([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a + .5) * r * .9, 1.1, Math.sin(a + .5) * r * .9], [Math.cos(a + 1) * .12, 2.3 + (i % 3) * .35, Math.sin(a + 1) * .12]], .2, .015, '#ff4a1c', '#ffd24a', { seg: 7, rad: 6, bulge: .13, glow0: 1.2, glow1: 1.3 }); } b.add(ball(1, 10), '#fff2a8', [0, .75, 0], { s: [.34, .95, .34], glow: 1.5, shade: 1 }); } },
  roca: { make: b => { surface(b, (u, v) => { const a = v * TAU, r = u * (1.25 + .13 * Math.sin(a * 7) + .07 * Math.sin(a * 13)); return [[Math.sin(a) * r, .09 - u * u * .06, Math.cos(a) * r], [...mix3(C3('#fff0a0'), C3('#ff3a12'), sstep(.3, 1, u)), 1.4 - u * .5]]; }, 6, 34); magmaRock(b, 0, 0, .36, 0, [.8, .52, .72]); magmaRock(b, 0, -.55, .2, .4, [.34, .28, .34]); magmaRock(b, 0, .6, .18, -.3, [.32, .26, .3]); for (let i = 0; i < 5; i++) b.add(ball(1, 8), '#b9a3a6', [Math.sin(i * 2.1) * .2, 1.1 + i * .42, Math.cos(i * 1.7) * .2], { s: .16 + i * .07, glow: -.05 - i * .03, shade: .8 }); } },
  /* Nieve */
  valla: { make: b => { for (const k of [-1, 1]) { b.add(cyl(.065, .08, 1.35, 8), k > 0 ? '#1277b8' : '#e0334f', [k * 5.05, 1.1, 0]); b.add(ball(1, 8), '#ffd24a', [k * 5.05, 1.85, 0], { s: .11, glow: .6 }); for (const y of [1.05, 1.55]) b.tube([[k * 5.05, y, 0], [k * 5.05, y - .17, -4.5], [k * 5.05, y, -9]], .022, .022, '#fff6e4', '#fff6e4', { seg: 8, rad: 4 }); for (let i = 0; i < 7; i++) b.add(prism([[-.3, 0], [.3, 0], [0, -.48]], .025), ['#ff5d8f', '#ffc42e', '#14b1a8', '#7c3fa0'][(i + (k > 0 ? 1 : 0)) % 4], [k * 5.05, 1.5 - Math.sin((i + .5) / 7 * Math.PI) * .15, -.65 - i * 1.27], { r: [0, Math.PI / 2, 0], glow: -.06, shade: 1 }); } } },
  pinoPista: { make: b => { pine(b, true, 0, 0, 1.05); for (let i = 0; i < 10; i++) { const a = i * 2.4, y = 1.3 + i * .33, r = 1.15 * (1 - i / 13); b.add(ball(1, 6), ['#ff5d5d', '#ffd24a', '#4de3ff', '#6dffc9'][i % 4], [Math.cos(a) * r, y, Math.sin(a) * r], { s: .085, glow: 1.2, shade: 1 }); } } },
  publico: { make: b => { for (let r = 0; r < 2; r++) { b.add(box(5.4, .45 + r * .5, .95, .06), r ? '#1277b8' : '#e0334f', [0, .2 + r * .25, -r * .95]); for (let i = 0; i < 6; i++) fan(b, -2.2 + i * .88 + r * .3, .42 + r * .5, -r * .95, i * 3 + r * 2); } b.add(box(5.6, .5, .06, .02), '#ffc42e', [0, .25, .5]); for (let i = 0; i < 9; i++) b.add(prism([[0, .13], [.13, 0], [0, -.13], [-.13, 0]], .08), i % 2 ? '#e0334f' : '#1277b8', [-2.4 + i * .6, .25, .52], { shade: 1 }); } },
  flecha: { make: b => { b.add(box(7.4, .1, 2.6, .05), '#8fd4f5', [0, .02, 0], { glow: .12 }); for (const l of [-1, 0, 1]) for (const k of [-1, 1]) b.add(box(1.15, .06, .34, .02), l ? '#ff5d8f' : '#ff8a1c', [l * LANE + k * .38, .1, 0], { r: [0, k * .72, 0], glow: .75, shade: 1 }); } },
  arcoPista: { make: b => { const n = 15; for (let i = 0; i < n; i++) { const a = i / (n - 1) * Math.PI, c = i % 2 ? '#a9e0fb' : '#dcf5ff'; b.add(box(1.36, 1, 1.15, .17), c, [Math.cos(a) * 5.7, Math.sin(a) * 6.4 - .2, 0], { r: [0, 0, a + Math.PI / 2], glow: .18, shade: .7 }); if (i % 2) crystal(b, Math.cos(a) * 6.15, Math.sin(a) * 6.9 - .2, 0, .15, .7, '#8fd8ff', 0, a - Math.PI / 2, .7); } for (let i = 0; i < 13; i++) { const x = -3.9 + i * .65; b.add(cyl(.11, .005, .55 + (i * 5 % 4) * .22, 6), '#e8faff', [x, 6.4 * Math.sqrt(1 - (x / 5.7) ** 2) - .95, 0], { glow: .35 }); } b.add(ring(5.05, .07, 40, Math.PI), '#4de3ff', [0, -.1, .3], { glow: 1.1, s: [1, 1.14, 1] }); } },
  puerta: { make: b => { for (const [k, c] of [[-1, '#e0334f'], [1, '#1277b8']]) { b.add(cyl(.055, .07, 2.15, 10), '#fffaf0', [k * 1.08, 1.05, 0]); for (let i = 0; i < 4; i++) b.add(cyl(.068, .072, .2, 10), c, [k * 1.08, .35 + i * .5, 0]); b.add(box(.95, .62, .035, .012), c, [k * .58, 1.72, 0], { glow: -.045, shade: .85 }); b.add(prism([[0, .2], [.06, .06], [.2, 0], [.06, -.06], [0, -.2], [-.06, -.06], [-.2, 0], [-.06, .06]], .06), '#fff6e4', [k * .58, 1.72, 0], { glow: -.045, shade: 1 }); b.add(ball(1, 10), '#ffd24a', [k * 1.08, 2.2, 0], { s: .12, glow: .8 }); b.add(ball(1, 9), '#ffffff', [k * 1.08, .04, 0], { s: [.4, .16, .4] }); } } },
  meta: { make: b => { const n = 22; for (let i = 0; i < n; i++) { const a = i / (n - 1) * Math.PI; b.add(ball(1, 12), ['#e0334f', '#ffffff', '#1277b8', '#ffffff'][i % 4], [Math.cos(a) * 5.2, Math.max(.5, Math.sin(a) * 5.6 + .35), 0], { s: [.58, .58, .62], glow: .06, shade: .8 }); } b.add(box(6.6, 1.15, .24, .1), '#23173f', [0, 4.25, .42]); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) b.add(slab(.4, .22, .05), (i + j) % 2 ? '#ffffff' : '#23173f', [-3 + i * .4, 3.8 + j * .22, .56], { shade: 1 }); for (let i = 0; i < 5; i++) b.add(prism([[0, .26], [.08, .08], [.26, 0], [.08, -.08], [0, -.26], [-.08, -.08], [-.26, 0], [-.08, .08]], .12), '#ffd24a', [-2.2 + i * 1.1, 4.5, .56], { glow: 1 }); for (const k of [-1, 1]) { b.add(box(1.5, .6, 1.4, .14), '#23173f', [k * 5.1, .2, 0]); for (let i = 0; i < 4; i++) b.tube([[k * 5.9, .2, 0], [k * (6 + i * .05), 2.2 + i * .25, -i * .12], [k * (6.2 + i * .28), 3.6 + i * .3, -i * .3]], .05, .02, ['#ff5d8f', '#ffc42e', '#14b1a8', '#7c3fa0'][i], '#ffffff', { seg: 6, rad: 5, bulge: .07, glow0: -.02, glow1: -.12 }); } } }
});
function farolPapel(b, lit) {
  const A = C3(lit ? '#ff7a2a' : '#6f6a8e'), B = C3(lit ? '#ffe08a' : '#9c97b8'), D = C3(lit ? '#c2402a' : '#4c4766');
  surface(b, (u, v) => { const a = v * TAU, y = (u - .5) * 2, r = .56 * Math.sqrt(Math.max(.14, 1 - y * y * .9)) * (1 + .05 * Math.cos(a * 12)), rib = Math.cos(a * 12) > .86 ? 1 : 0, hoop = Math.abs(((u * 6) % 1) - .5) > .44 ? 1 : 0; const c = mix3(mix3(A, B, Math.max(0, 1 - Math.abs(y + .25) * 1.1)), D, Math.max(rib * .55, hoop * .4)); return [[Math.sin(a) * r, y * .7, Math.cos(a) * r], [...c, lit ? 1.25 : .05]]; }, 18, 48);
  for (const k of [-1, 1]) { b.add(cyl(.25, .25, .12, 16), lit ? '#8a2f3a' : IRON, [0, k * .73, 0]); b.add(ring(.25, .04, 16), '#ffd24a', [0, k * .73, 0], { r: [Math.PI / 2, 0, 0], glow: lit ? .6 : .15 }); } b.add(ring(.11, .025, 10), '#ffd24a', [0, .9, 0], { glow: .2 }); b.add(ball(1, 8), '#ffd24a', [0, -.86, 0], { s: .07, glow: lit ? .8 : .1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.add(cyl(.013, .013, .42, 4), lit ? '#ff5d8f' : '#8a7f9c', [Math.cos(a) * .04, -1.1, Math.sin(a) * .04], { glow: -.02 }); }
}
/* Ídolo de piedra: obstáculo bajo del tramo de lianas */
OBST.idolo = { kind: 'ataque', y0: 0, y1: .85, make: b => { for (const x of [-.66, 0, .66]) { const h = x ? .72 : .86; b.add(box(.58, h, .56, .1), x ? '#b48f86' : '#c9a58f', [x, h / 2 - .02, 0], { shade: .55 }); b.add(box(.64, .14, .62, .04), '#e0c3a8', [x, h - .05, 0]); for (const k of [-1, 1]) b.add(box(.12, .12, .06, .02), '#4df0d8', [x + k * .13, h * .6, .28], { glow: 1.2 }); b.add(box(.3, .07, .06, .02), '#5a3f3c', [x, h * .3, .28]); b.add(box(.1, .18, .1, .03), '#a5847f', [x, h * .46, .3]); } b.leaves([.3, .5, .1], [.95, .35, .35], 26, .22, JUNGLE, { sway: .02 }); } };

/* Bloques de hielo azul con postes de aviso: contrastan con la pista blanca */
OBST.bolaPista = { kind: 'ataque', y0: 0, y1: .85, make: b => {
  for (const [x, s, z] of [[-.58, .46, 0], [.08, .52, .06], [.68, .42, -.04]]) { boulder(b, false, x, s * .7, z, [s, s * .95, s], '#2f8fd6'); b.add(ball(1, 9), '#e8f6ff', [x, s * 1.28, z], { s: [s * .72, s * .3, s * .72], shade: .9 }); }
  for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) b.add(cyl(.06, .06, .34, 8), i % 2 ? '#ffffff' : '#e0234f', [k * 1.08, .17 + i * .34, .1], { glow: .25, shade: 1 }); b.add(ball(1, 9), '#ff3a2a', [k * 1.08, 1.8, .1], { s: .13, glow: 1.3 }); } b.add(box(2.1, .24, .04, .01), '#ffc42e', [0, 1.28, .1], { glow: .4 }); for (let i = 0; i < 5; i++) b.add(box(.2, .25, .05, .01), '#23173f', [-.84 + i * .42, 1.28, .1], { r: [0, 0, .5] });
} };

/* ---------- Remolino de los portales ---------- */
const VORTEX = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uBend: U.uBend, uTime: U.uTime },
  vertexShader: 'uniform vec2 uBend; varying vec2 u; void main(){ u = uv * 2.0 - 1.0; vec3 transformed = position; vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); float b = max(0.0, -mvPosition.z - 6.0); mvPosition.xy += uBend * b * b; gl_Position = projectionMatrix * mvPosition; }',
  fragmentShader: 'uniform float uTime; varying vec2 u; void main(){ float r = length(u); if (r > 1.0) discard; float a = atan(u.y, u.x); float s = sin(a * 3.0 + 9.0 * log(r + 0.05) - uTime * 5.0) * 0.5 + 0.5; float t = sin(a * 5.0 - 6.0 * r + uTime * 3.0) * 0.5 + 0.5; vec3 c = mix(vec3(0.3, 0.2, 0.9), vec3(0.3, 0.9, 1.0), s); c = mix(c, vec3(1.0, 0.45, 0.85), t * 0.4); float e = smoothstep(1.0, 0.75, r) * (0.18 + 0.6 * s * smoothstep(0.0, 0.5, r)) + smoothstep(0.35, 0.0, r) * 0.5; gl_FragColor = vec4(c * e, 1.0); }' });
/* Nieve con surcos peinados, destellos y sombra azul */
const SNOW = bendy(new T.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x24303a }), 'snow', s => {
  s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvP = position;');
  s.fragmentShader = 'uniform float uTime; varying vec3 vP;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float ds = length(vViewPosition), nr = 1.0 - smoothstep(10.0, 46.0, ds), track = 1.0 - smoothstep(3.6, 4.1, abs(vP.x));
    float gv = sin(vP.x * 21.0 + 0.5 * sin(vP.z * 0.35)) * 0.5 + 0.5; diffuseColor.rgb *= 1.0 - vec3(0.2, 0.11, 0.04) * gv * track * nr;
    float dr = n3(vP * vec3(0.5, 0.8, 0.22)); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.78, 0.89, 1.0), diffuseColor.rgb, smoothstep(0.25, 0.7, dr));`)
    .replace('#include <emissivemap_fragment>', `vec3 sp = floor(vP * vec3(13.0, 13.0, 13.0)); float tw = h3(sp + 3.0); totalEmissiveRadiance += vec3(0.8, 0.95, 1.0) * step(0.988, tw) * (0.5 + 0.5 * sin(uTime * 5.0 + tw * 900.0)) * nr * 1.1;`);
});

/* ---------- Decorado y efectos de cada tramo ---------- */
Object.assign(Mech, {
  ribbon: null, carve: null, light: null, rope2: null, fire: 0, finale: 0,
  ready() { if (this.ribbon) return; FX.init(); this.ribbon = new Ribbon(46, true); this.carve = [new Ribbon(60, false), new Ribbon(60, false)]; this.vortex = [0, 1].map(() => { const m = new T.Mesh(new T.CircleGeometry(4.1, 56), VORTEX); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return m; }); },
  deco(id, x, d, y = 0, o = {}) { const t = this.put(id, 0, d, y, { deco: true, ...o }); t.m.position.x = x; t.m.rotation.set(o.rx || 0, o.ry || 0, 0); t.m.scale.setScalar(o.s || 1); t.m.castShadow = o.shadow !== false; return t; },
  undecorate() { if (!this.ribbon) return; this.ribbon.clear(); this.carve.forEach(c => c.clear()); this.vortex.forEach(m => { m.visible = false; }); this.finale = 0; if (this.rope2) { world.remove(this.rope2); this.rope2.geometry.dispose(); this.rope2 = null; } },
  decorate(z, a, L, v) {
    this.ready(); const c = this.cur;
    if (z === 0) { for (let d = a, i = 0; d < a + L; d += 15, i++) { this.deco('lotoGigante', (i % 2 ? 1 : -1) * 4.05, d, 0, { s: .62 + (i % 3) * .14, ry: i }); if (i % 2) this.deco('libelula', 0, d + 8, 2, { fly: i + 1, shadow: false }); } }
    else if (z === 1) for (const t of this.things.slice()) { if (t.spin) this.deco('balsa', t.lane * LANE, t.d, 0, { bob: t.lane }); }
    else if (z === 2) { // guirnalda de focos que une los faroles
      const F = this.things.filter(t => t.id === 'farolApagado'), b = new Geo(); for (let i = 0; i < F.length - 1; i++) { const p = F[i], q = F[i + 1], mid = k => [lerp(p.lane, q.lane, k) * LANE, lerp(p.y, q.y, k) + 1 - Math.sin(k * Math.PI) * .55, -lerp(p.d, q.d, k) + a]; b.tube([0, .25, .5, .75, 1].map(mid), .02, .02, '#5a4a6a', '#5a4a6a', { seg: 10, rad: 4 }); for (let k = 1; k < 6; k++) { const m = mid(k / 6); b.add(ball(1, 7), ['#ffd24a', '#ff7a5a', '#7fe0ff'][(i + k) % 3], [m[0], m[1] - .1, m[2]], { s: .085, glow: 1.2, shade: 1 }); } }
      this.rope2 = b.mesh(false); this.rope2.position.z = -a; world.add(this.rope2);
    } else if (z === 3) for (const t of this.things.slice()) { if (t.rope) this.deco('ramaArco', 0, t.pivot, 0, { ry: t.lane === 1 ? Math.PI : 0 }); }
    else if (z === 5) { this.deco('volcanGrande', 33, a + L * .62, -1, { vol: 1, shadow: false }); this.deco('volcanGrande', -36, a + L * .95, -1.5, { vol: 1.2, s: 1.15, ry: 2, shadow: false }); }
    else if (z === 6) {
      const tilt = (d, w) => Math.atan2(this.H(d + w) - this.H(d), w), clear = d => !c.kick.some(k => d > k - 10 && d < k + 3);
      for (let d = a + 30; d < a + L - 34; d += 9) this.deco('valla', 0, d, this.H(d), { rx: tilt(d, 9) }); for (let d = a + 34, i = 0; d < a + L - 30; d += 13, i++) this.deco('pinoPista', (i % 2 ? 1 : -1) * (6.7 + (i % 3) * .4), d, this.H(d) - .5, { s: .85 + (i % 4) * .1, ry: i });
      for (const k of c.kick) { for (let i = 0; i < 4; i++) { const d = k - 12.4 + i * 3.4; this.deco('flecha', 0, d, this.H(d) + .06, { rx: tilt(d - .8, 1.6), shadow: false }); } for (const q of [-1, 1]) this.deco('publico', q * 7.6, k + (q > 0 ? -3 : 7), this.H(k + 6) + .5, { ry: -q * 1.05 }); }
      for (const f of [.385, .41, .435, .62, .645]) { const d = a + L * f; if (clear(d)) this.deco('arcoPista', 0, d, this.H(d)); }
    }
  },
  /* Suelta de faroles al completar la cadena */
  release() { this.finale = 1; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; this.put('farolVivo', 0, G.dist + 14 + i * 3.1, rnd(-1, 2), { free: s * rnd(1.5, 13), up: rnd(1.6, 3.4), ph: rnd(0, TAU) }); } },
  effects(dt) {
    if (!this.ribbon) return; const c = this.cur, t = G.t, live = c && G.state !== 'menu' && !G.podium;
    if (live) {
      const near = o => { const r = o.d - G.dist; return r > -6 && r < 95 ? r : null; }, py = P.y;
      for (const o of this.things) {
        if (o.deco && !o.vol) o.m.visible = o.d - G.dist < (o.id === 'ramaArco' ? 105 : 72) && o.d - G.dist > -12; // el decorado lejano no se dibuja
        const r = near(o); if (r === null) continue;
        if (o.fly) { o.m.position.set(Math.sin(t * 1.3 + o.fly) * 3.1, 2.1 + Math.sin(t * 2.7 + o.fly * 2) * .5, -(o.d + Math.sin(t * .9 + o.fly) * 4)); o.m.rotation.set(0, Math.cos(t * 1.3 + o.fly) * -.9, Math.sin(t * 40) * .12); }
        if (o.bob !== undefined) { o.m.position.y = Math.sin(t * 2 + o.bob) * .04; o.m.rotation.z = Math.sin(t * 1.6 + o.bob) * .03; }
        if (o.id === 'lirio') { if (!o.hit) { const k = .5 + .5 * Math.sin(t * 5 - o.d * .1); FX.add(o.lane * LANE, .12, -r, 4.6, 4.6, FLAT, YEL, .2 + k * .2); FX.add(o.lane * LANE, .25, -r, 1.8, 5, BEAM, YEL, .1 + k * .1); } }
        else if (o.id.startsWith('paquete') && !o.hit) { FX.glow(o.m.position.x, o.m.position.y, -r, 2.6, PC[o.kind], .5); FX.add(o.lane * LANE, .1, -r, 4, 4, FLAT, PC[o.kind], .45); }
        else if (o.id.startsWith('buzon')) { const mine = this.carry === o.kind && !o.hit, k = mine ? .6 + .35 * Math.sin(t * 9) : .14; FX.add(o.lane * LANE, .1, -r, 4.4, 4.4, FLAT, PC[o.kind], mine ? k : .22); if (mine) { FX.add(o.lane * LANE, 0, -r, 2.7, 9, BEAM, PC[o.kind], k * .75); for (let i = 0; i < 6; i++) { const q = r * ((i / 6 + t * .7) % 1); if (q > 2) FX.add(o.lane * LANE, .1, -q, 1.6, 1.6, FLAT, PC[o.kind], .75); } } }
        else if (o.id === 'farolApagado') { if (o.rise) { FX.glow(o.m.position.x, o.m.position.y, -r, 4.6, ORA, .75); FX.add(o.m.position.x, .1, -r, 4.2, 5.4, FLAT, ORA, .6); } else FX.add(o.lane * LANE, o.y, -r, 1.9, 1.9, HALO, YEL, .3 + .25 * Math.sin(t * 5 + o.d)); }
        else if (o.free !== undefined) { o.y += o.up * dt; o.d += G.speed * dt * .72; o.m.position.set(o.free + Math.sin(t * 1.1 + o.ph) * .5, o.y, -o.d); o.m.rotation.y = t * .6 + o.ph; FX.glow(o.m.position.x, o.y, G.dist - o.d, 4, ORA, .5); }
        else if (o.grab && !o.hit) { o.m.rotation.z = t * 1.4; FX.glow(o.lane * LANE, 2.1, -r, 3, YEL, .55); FX.add(o.lane * LANE, 2.1, -r, 2.6 + Math.sin(t * 5) * .3, 2.6 + Math.sin(t * 5) * .3, HALO, YEL, .45); }
        else if (o.vol) { const s = o.s || 1, x = o.m.position.x, y = 17 * s - 1; FX.glow(x, y + 1, -r, 15 * s, RED, .9); for (let i = 0; i < 16; i++) { const q = (t * .55 + i * .0625 * o.vol) % 1, a = i * 2.4, w = 3 + (i % 4) * 1.5; FX.glow(x + Math.cos(a) * w * q * 1.5, y + (15 + (i % 3) * 4) * q - 17 * q * q, -r + Math.sin(a) * w * q, (2.4 - q * 1.5) * s, q < .4 ? YEL : ORA, 1.1 * (1 - q * .7)); } }
      }
      const act = this.active();
      if (c.z === 6) for (const o of obs) if (o.id === 'bolaPista') { const r = o.d - G.dist; if (r > 0 && r < 70) for (const k of [-1, 1]) FX.glow(o.lane * LANE + k * 1.08, o.base + 1.8, -r, 1.5, RED, .6 + .4 * Math.sin(t * 9)); }
      if (c.z === 4) for (const o of obs) if (o.flip) { const r = o.d - G.dist; if (r > -1 && r < 70) { const q = o.kind === 'high' ? YEL : PNK; FX.add(o.lane * LANE, CEIL - .12, -r, 3.4, 3.4, FLAT, q, .75); FX.glow(o.lane * LANE, CEIL - (o.kind === 'high' ? 1.9 : .5), -r, 2.8, q, .35); } }
      if (c.z === 4) {
        [c.a + 2, c.b - 4].forEach((d, i) => { const r = d - G.dist, m = this.vortex[i]; m.visible = r > -8 && r < 110; if (m.visible) { m.position.set(0, 4.1, -r); FX.glow(0, 4.1, -r, 13, VIO, .35); } });
        if (act) { for (let i = 0; i < 12; i++) { const q = (t * .5 + i / 12) % 1; FX.add(Math.sin(i * 5.3) * 4, q * CEIL, -4 - (i * 7.3 % 26), .25, 1.5, GLOW, i % 2 ? CYA : VIO, Math.sin(q * Math.PI) * .7); } FX.add(P.x, lerp(.1, CEIL - .12, this.flip), 0, 3.2, 3.2, FLAT, CYA, .6 * this.flip); if (P.ground && Math.random() < dt * 9) FX.wave(P.x, CEIL - .1, G.dist, CYA, 2.2, .4); }
      }
      if (c.z === 5) {
        for (const o of obs) {
          if (o.sky > 0 && o.m.visible) { const p = o.m.position, z = G.dist + p.z; FX.glow(p.x, p.y + .4, z, 5.5, ORA, 1); for (let i = 1; i < 9; i++) FX.glow(p.x + i * .55, p.y + i * 1.25, z - i * .5, 3.4 - i * .28, i < 4 ? YEL : ORA, .85 - i * .085); if (Math.random() < .6) parts.emit(p.x + rnd(0, 2), p.y + rnd(2, 5), z, rnd(-.5, .5), rnd(0, 1), 0, ASH, rnd(.25, .5), .9, -1); }
          if (o.sky > 0) FX.add(o.lane * LANE, .1, -(o.d - G.dist), 3.6, 3.6, FLAT, RED, .55 + .3 * Math.sin(t * 16));
          else if (o.sky === -1) { const r = o.d - G.dist; FX.add(o.lane * LANE, .15, -r, 4.6, 4.6, FLAT, ORA, .8); FX.glow(o.lane * LANE, .6, -r, 2.8, ORA, .5); }
        }
        if (act) for (let i = 0; i < 10; i++) { const q = (t * .28 + i * .1) % 1; FX.glow(Math.sin(i * 4.7 + t * .4) * 8, q * 11, -5 - (i * 6.1 % 32), .32, i % 2 ? YEL : ORA, Math.sin(q * Math.PI)); }
      }
      // estelas: surcos en la nieve y cinta de luz al volar
      const snowy = this.snow(), x = P.x, air = !P.ground;
      if (snowy) { const off = air || this.onRail ? 0 : 1; this.carve[0].push(x - .16, this.H(G.dist, x - .16) + .055, off); this.carve[1].push(x + .16, this.H(G.dist, x + .16) + .055, off); if (!air && Math.abs(P.x - P.lane * LANE) > .1) for (let i = 0; i < 4; i++) parts.emit(x, py + .15, .5, Math.sign(P.x - P.lane * LANE) * rnd(2, 6), rnd(1.5, 4), rnd(0, 3), C_PARTY[3], rnd(.1, .22), .6); }
      this.carve.forEach(r => { if (r.pts.length) r.draw(.06, k => [.42, .62, .82, (1 - k) * .75]); });
      const fly = act && air && (c.z === 0 || c.z === 3 || snowy && py - this.H(G.dist) > 1); if (fly || this.ribbon.pts.length) { this.ribbon.push(x, py + .75, fly ? 1 : 0); if (!fly && !this.ribbon.pts.some(p => p.on)) this.ribbon.clear(); const set = c.z === 0 ? [PNK, YEL] : c.z === 3 ? [GRN, YEL] : [CYA, PNK]; this.ribbon.draw(.2, k => { const q = mix3(set[0], set[1], k); return [q[0], q[1], q[2], (1 - k) * .62]; }); if (fly) FX.glow(x, py + .8, .3, 2.6, set[0], .35); }
    } else { this.ribbon.mesh.visible = false; this.carve.forEach(r => { r.mesh.visible = false; }); this.vortex.forEach(m => { m.visible = false; }); }
    FX.flush(dt);
  }
});
const YEL = hue('#ffc84a'), ORA = hue('#ff7a24'), RED = hue('#ff3a2a'), CYA = hue('#48d8ff'), VIO = hue('#8f5cff'), PNK = hue('#ff5d9a'), GRN = hue('#54e08a'), ASH = lin('#4a3a40');

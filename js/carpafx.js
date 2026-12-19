'use strict';
/* Espectáculo de la pelea contra Don Bigotes: burbujas de verdad, ciudad hundida, piel nacarada,
   remolinos, géiseres, corona de agua y furia. Las reglas siguen en boss.js y carpa.js. */

/* ---------- Burbujas y gotas: círculos con borde, brillo y tornasol ---------- */
const Bub = {
  max: 340, i: 0, list: [], mesh: null,
  init() {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.A = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); this.K = new T.InstancedBufferAttribute(new Float32Array(this.max * 2), 2); this.A.setUsage(T.DynamicDrawUsage); this.K.setUsage(T.DynamicDrawUsage); g.setAttribute('iA', this.A); g.setAttribute('iK', this.K);
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uBend: U.uBend, uTime: U.uTime },
      vertexShader: 'uniform vec2 uBend; uniform float uTime; attribute vec4 iA; attribute vec2 iK; varying vec2 u; varying float k, a, s; void main(){ u = position.xy; k = iK.x; s = iA.x * 3.0 + iA.y; vec4 v = modelViewMatrix * vec4(iA.xyz, 1.0); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b; float w = sin(uTime * 9.0 + s * 4.0) * 0.09 * (1.0 - k); v.xy += position.xy * iA.w * vec2(1.0 + w, 1.0 - w); a = iK.y * smoothstep(0.6, 2.6, -v.z) * (1.0 - smoothstep(40.0, 80.0, -v.z)); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'varying vec2 u; varying float k, a, s; void main(){ float r = length(u); if (r > 1.0) discard; float rim = smoothstep(0.55, 0.93, r) * (1.0 - smoothstep(0.95, 1.0, r)); float hi = smoothstep(0.24, 0.10, length(u - vec2(-0.38, 0.42))) + 0.5 * smoothstep(0.13, 0.05, length(u - vec2(0.36, -0.44))); vec3 ir = 0.5 + 0.5 * cos(6.283 * (r * 1.1 + u.y * 0.3 + s * 0.1 + vec3(0.0, 0.33, 0.67))); vec3 c = mix(vec3(0.62, 0.98, 1.0), ir, 0.35) + hi; float al = rim * 0.9 + hi + 0.10; vec3 f = vec3(0.86, 0.98, 1.0) * (0.82 + 0.25 * u.y); float fa = smoothstep(1.0, 0.7, r) * 0.82; gl_FragColor = vec4(mix(c, f + hi * 0.4, k), clamp(mix(al, fa, k), 0.0, 1.0) * a); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh); for (let i = 0; i < this.max; i++) this.list.push({ t: 0, m: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, k: 0, g: 0 });
  },
  emit(x, y, z, vx, vy, vz, r, life, k = 0, g = 0) { const o = this.list[this.i = (this.i + 1) % this.max]; if (o) Object.assign(o, { x, y, z, vx, vy, vz, r, t: life, m: life, k, g }); },
  clear() { this.list.forEach(o => { o.t = 0; }); },
  update(dt, moved) {
    const A = this.A.array, K = this.K.array; let n = 0;
    for (const o of this.list) { if (o.t <= 0) continue; o.t -= dt; if (o.k < .5) { const d = Math.exp(-1.6 * dt); o.vx *= d; o.vz *= d; o.vy = damp(o.vy, 2.2 + o.r * 4, 1.5, dt); } else o.vy -= o.g * dt; o.x += (o.vx + (o.k < .5 ? Math.sin(G.t * 5 + o.r * 60) * .4 : 0)) * dt; o.y += o.vy * dt; o.z += o.vz * dt + moved; const q = clamp(o.t / o.m, 0, 1); A.set([o.x, o.y, o.z, o.r * Math.min(1, (1 - q) * 8 + .3) * (o.k > .5 ? .5 + q * .5 : 1)], n * 4); K[n * 2] = o.k; K[n * 2 + 1] = Math.min(1, q * 5); n++; }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; this.A.needsUpdate = this.K.needsUpdate = true;
  }
};
Bub.init();
{ const emit = Particles.prototype.emit; // en esta pelea lo blanco son burbujas (abajo) o gotas (arriba); lo demás flota más lento
  Particles.prototype.emit = function (x, y, z, vx, vy, vz, c, s = .1, life = .6, g = 14) { if (Boss.fish() || Boss.foamT > 0) { if (c.r > .55 && c.g > .6 && c.b > .6) { Boss.under ? Bub.emit(x, y, z, vx, vy, vz, s * rnd(.8, 1.7), life * 1.7) : Bub.emit(x, y, z, vx, vy, vz, s * rnd(.7, 1.5), life * 1.2, 1, g); return; } if (Boss.under) { vx *= .6; vy *= .6; vz *= .6; g *= .2; life *= 1.4; } } emit.call(this, x, y, z, vx, vy, vz, c, s, life, g); }; }

/* ---------- Piel nacarada con escamas por píxel ---------- */
const CARP_HEAD = 'uniform float uFlash, uRage;\n', CARP_LIGHT = 'totalEmissiveRadiance += vec3(1.0, 0.92, 0.82) * uFlash + vec3(1.0, 0.10, 0.20) * vRim * 0.9 * uRage; { vec3 ir = 0.5 + 0.5 * cos(6.283 * (vRim * 0.9 + vP.z * 0.5 + vP.y * 0.4 + vec3(0.0, 0.33, 0.67))); totalEmissiveRadiance += ir * vRim * 0.42; }';
const CARP_SKIN = makeMat('carpa', false, 78, { specular: 0x6b5a48, skin: true, head: CARP_HEAD, extra: `{ float r = length(vP.xy / vec2(0.6, 0.72)), m = smoothstep(1.06, 0.98, r) * smoothstep(-0.47, -0.40, vP.z) * smoothstep(0.0, 0.2, 1.0 - abs(vP.y) * 1.15); float q = vP.z * 9.5, w = floor(q), a = atan(vP.x, vP.y) * 6.0 + mod(w, 2.0) * 0.5; vec2 f = vec2(fract(a) - 0.5, q - w); float d = length(vec2(f.x, (f.y - 0.05) * 0.8)); float e = smoothstep(0.60, 0.48, d), l = smoothstep(0.50, 0.40, d) * smoothstep(0.24, 0.36, d); diffuseColor.rgb *= mix(1.0, 0.52 + 0.52 * e, m); totalEmissiveRadiance += (diffuseColor.rgb * 0.22 + vec3(0.16, 0.13, 0.07)) * l * m; }` + CARP_LIGHT });
const CARP_FIN = makeMat('aleta', false, 60, { specular: 0x554433, skin: true, head: CARP_HEAD, extra: 'totalEmissiveRadiance += vColor * vec3(0.30, 0.20, 0.12);' + CARP_LIGHT });
function dressCarp(h) {
  h.root.traverse(o => { if (o.isMesh) o.material = CARP_FIN; }); for (const j of [h.body.children[0], h.mid, h.tail]) j.children.forEach(m => { if (m.isMesh) m.material = CARP_SKIN; });
  h.tail.scale.setScalar(1.22); h.wings.forEach(w => w.scale.setScalar(1.18));
  // hombreras de concha con rubí, lunares y cicatriz
  joint(h.body, [0, 0, 0], b => {
    for (const k of [-1, 1]) { for (let j = 0; j < 7; j++) { const a = (j - 3) * .3; b.tube([[k * .5, .1, -.36], [k * (.57 + Math.cos(a) * .05), .1 + Math.cos(a) * .17, -.36 + Math.sin(a) * .17], [k * .56, .1 + Math.cos(a) * .33, -.36 + Math.sin(a) * .36]], .05, .035, '#ffb01c', j % 2 ? '#fff0a8' : '#ff9ab8', { seg: 5, rad: 7, flat: .6, bulge: .02, glow0: .2, glow1: .35 }); } b.add(ball(1, 12), '#e0334f', [k * .59, .12, -.36], { s: [.05, .075, .075], glow: 1 }); b.add(ring(.09, .022, 18), '#ffd65a', [k * .585, .12, -.36], { r: [0, Math.PI / 2, 0], glow: .5 });
      for (let i = 0; i < 4; i++) b.add(ball(1, 8), '#fff0d8', [k * (.31 + i * .025), -.06 - (i % 2) * .05, -1.13 + i * .07], { s: .018, glow: .3 }); }
    b.tube([[.26, .36, -1.04], [.4, .12, -1.16], [.38, -.04, -1.1]], .016, .01, '#ffd9c8', '#ffd9c8', { seg: 6, rad: 5 });
  }, CARP_FIN);
  // perla que cuelga de la corona y se enciende al cargar un ataque
  h.lure = joint(h.body, [0, .78, -.66], b => { b.tube([[0, 0, 0], [0, .3, -.18], [0, .34, -.5], [0, .14, -.78]], .028, .016, '#ffb01c', '#fff0a8', { seg: 14, rad: 7, glow0: .3, glow1: .6 }); b.add(ball(1, 18), '#eafffa', [0, .04, -.82], { s: .105, glow: 1.1 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.tube([[0, .13, -.8], [Math.cos(a) * .08, .1, -.8 + Math.sin(a) * .08], [Math.cos(a) * .11, .02, -.82 + Math.sin(a) * .11]], .014, .006, '#ffc42e', '#ffc42e', { seg: 4, rad: 5, glow0: .4, glow1: .4 }); } }, CARP_FIN);
  // velos largos que ondean detrás
  h.veils = [-1, 1].map(k => joint(h.mid, [k * .2, .1, .7], b => { for (const s of [0, 1]) surface(b, (u, v) => { const q = s ? 1 - v : v, w = .13 * (1 - u * .6); return [[k * (u * .5 + Math.sin(u * 5) * .06), (q - .5) * w * 2 - u * u * .2 + Math.sin(u * 6 + k) * .07, u * 2.1], [...mix3(C3('#ff5a2a'), C3('#ffe9a8'), u), -(.02 + u * u * .16)]]; }, 16, 5); }, CARP_FIN));
}

/* ---------- Agua en movimiento: remolino, géiser, corona de agua y onda de choque ---------- */
const flowMat = (frag, o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: o.add ? T.AdditiveBlending : T.NormalBlending, uniforms: { uBend: U.uBend, uTime: U.uTime, k: { value: 0 } },
  vertexShader: 'uniform vec2 uBend; varying vec2 u; varying float f; void main(){ u = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); f = abs(dot(n, normalize(-v.xyz))); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b; gl_Position = projectionMatrix * v; }',
  fragmentShader: 'uniform float uTime, k; varying vec2 u; varying float f; ' + SEA_NOISE + ' void main(){ ' + frag + ' }' });
const swirl = () => new T.Mesh(new T.LatheGeometry(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return new T.Vector2(.5 + t ** .7 * 2.5 + Math.sin(t * 7) * .1, t * 9); }), 36).rotateX(Math.PI / 2), flowMat('float a = u.x * 6.2832, s = sin(a * 4.0 + u.y * 22.0 - uTime * 17.0) * 0.5 + 0.5, t = n(vec2(u.x * 18.0, u.y * 9.0 - uTime * 5.0)); float d = smoothstep(0.35, 0.95, s * 0.7 + t * 0.5); gl_FragColor = vec4(mix(vec3(0.10, 0.55, 0.75), vec3(0.85, 1.0, 1.0), d), d * (1.0 - u.y) * smoothstep(0.0, 0.08, u.y) * (1.25 - f) * k);'));
const geyserMesh = () => new T.Mesh(new T.CylinderGeometry(1.5, .75, 13, 30, 10, true).translate(0, 6.5, 0), flowMat('float s = n(vec2(u.x * 14.0, u.y * 5.0 - uTime * 7.0)) * 0.6 + n(vec2(u.x * 30.0, u.y * 12.0 - uTime * 12.0)) * 0.5; float d = smoothstep(0.34, 0.72, s); gl_FragColor = vec4(mix(vec3(0.25, 0.85, 0.95), vec3(1.0), d), (0.10 + d * 0.42) * smoothstep(1.0, 0.55, u.y + (1.0 - k) * 0.5) * k);'));
const crownMesh = () => new T.Mesh(new T.LatheGeometry(Array.from({ length: 14 }, (_, i) => { const t = i / 13; return new T.Vector2(1 + t * t * 1.5, t * 3.4); }), 44), flowMat('float a = u.x * 44.0; float edge = 0.45 + 0.5 * n(vec2(a * 0.55, 2.0)) + 0.12 * n(vec2(a * 1.7, uTime * 3.0)); float body = smoothstep(edge, edge - 0.10, u.y); float s = n(vec2(a, u.y * 5.0 - uTime * 4.0)); vec3 c = mix(vec3(0.20, 0.75, 0.82), vec3(1.0), smoothstep(0.45, 0.85, s + u.y * 0.5)); c = mix(c, vec3(1.0), smoothstep(edge - 0.2, edge - 0.06, u.y)); gl_FragColor = vec4(c, body * (0.5 + 0.4 * s) * k);'));
const shockMesh = () => new T.Mesh(new T.SphereGeometry(1, 36, 22), flowMat('float r = pow(1.0 - f, 2.2); gl_FragColor = vec4(vec3(0.55, 1.0, 0.98) * (r + 0.06 * n(u * 30.0)) * k, 1.0);', { add: true }));

/* ---------- Ciudad hundida ---------- */
const SUNK = ['#b7c9b4', '#9db5a8', '#c9d6bd', '#8ba69e'];
const BIG_PROPS = [
  b => { for (let i = 0; i < 5; i++) { const w = 9 - i * 1.7, y = i * 1.5; b.add(box(w, 1.5, w, .12), SUNK[i % 4], [0, y + .75, 0]); b.add(box(w + .3, .22, w + .3, .05), '#dfe8cf', [0, y + 1.5, 0]); for (let j = 0; j < 5 - i; j++) for (const k of [-1, 1]) b.add(box(.06, .55, .5, .03), j % 2 ? '#4df0d8' : '#ffd24a', [k * w / 2, y + .75, (j - (4 - i) / 2) * 1.5], { glow: 1.3 }); } for (let i = 0; i < 9; i++) b.add(box(.42, .24, 2, .04), '#dfe8cf', [-4.8 + i * .42, .2 + i * .86, 0]); b.add(box(2, 1.7, 2, .1), SUNK[1], [0, 8.2, 0]); b.add(cyl(.1, 1.7, 1.3, 4), '#ff7a5c', [0, 9.6, 0], { r: [0, Math.PI / 4, 0] }); b.add(ball(1, 12), '#eafffa', [0, 10.5, 0], { s: .42, glow: 1.4 }); b.leaves([0, 3, 0], [4.8, 2.6, 4.8], 90, .55, ['#1f8a6a', '#4fb880', '#7ad0a0'], { min: -1, sway: .05 }); }, // templo
  b => { for (const [x, z, h, r] of [[0, 0, 7.5, 1.2], [2.6, 1.2, 5.2, .9], [-2.2, 1.6, 4.2, .8]]) { b.add(cyl(r * .86, r * 1.1, h, 14), SUNK[(h | 0) % 4], [x, h / 2, z]); for (let i = 0; i < 3; i++) b.add(ring(r * 1.02 - i * .05, .1, 20), '#dfe8cf', [x, h * (.3 + i * .25), z], { r: [Math.PI / 2, 0, 0] }); b.add(cyl(.05, r * 1.35, r * 1.7, 14), ['#ff7a5c', '#b06bff', '#ff9ab8'][h * 3 % 3 | 0], [x, h + r * .85, z]); b.add(ball(1, 10), '#ffd24a', [x, h + r * 1.8, z], { s: .2, glow: 1.3 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.add(box(.34, .6, .12, .05), i % 2 ? '#ffd98a' : '#4df0d8', [x + Math.cos(a) * r * .98, h * (.42 + (i % 3) * .17), z + Math.sin(a) * r * .98], { r: [0, Math.PI / 2 - a, 0], glow: 1.4 }); } } b.leaves([0, 1.4, .6], [3, 1.2, 1.6], 60, .5, ['#1f8a6a', '#4fb880'], { min: 0, sway: .06 }); }, // torres
  b => { for (let k = 0; k < 3; k++) { const x = [0, 1.9, -1.6][k], h = [3.2, 2.1, 1.5][k], r = [2.2, 1.6, 1.5][k], c = ['#ff7ad9', '#ffb35c', '#8f6bff'][k]; b.tube([[x, 0, k * .7], [x * 1.05, h * .5, k * .7], [x * 1.1, h, k * .7]], .42, .6, c, '#ffe0f2', { seg: 6, rad: 10 }); b.add(cyl(r, r * .5, .34, 22), c, [x * 1.1, h, k * .7], { glow: .15 }); for (let i = 0; i < 20; i++) { const a = i * 2.4, q = Math.sqrt(i / 20) * r * .95; b.add(ball(1, 7), i % 3 ? '#fff0f8' : '#ffe98a', [x * 1.1 + Math.cos(a) * q, h + .2, k * .7 + Math.sin(a) * q], { s: [.16, .13, .16], glow: .55 }); } } }, // corales mesa
  b => { for (let i = 0; i < 8; i++) { const a = i * 2.4, r = i ? .5 + (i % 3) * .34 : 0, h = 3.4 - i * .28, x = Math.cos(a) * r, z = Math.sin(a) * r, c = ['#ffd24a', '#ff9a3a', '#4df0d8'][i % 3]; b.add(cyl(.34, .22, h, 14), c, [x, h / 2, z], { r: [Math.sin(a) * .12, 0, -Math.cos(a) * .12], glow: .1 }); b.add(ring(.31, .07, 16), '#fff6d0', [x - Math.cos(a) * -.12 * h / 2, h, z], { r: [Math.PI / 2, 0, 0], glow: .7 }); b.add(cyl(.24, .24, .03, 14), '#5a1a3a', [x - Math.cos(a) * -.12 * h / 2, h - .02, z]); } b.grass(0, 0, 0, 1.7, 36, .8, ['#2aa878', '#58d090', '#1f7a6a']); } // esponjas
];
/* Orilla del sendero: pastos, piedras, estrellas y perlas de luz */
const edgeGeo = v => { const b = new Geo(); for (const k of [-1, 1]) { for (let i = 0; i < 15; i++) { const z = -5 + i * .68, x = k * (4.7 + Math.sin(i * 2.7 + v) * .28); boulder(b, i % 3 ? 1 : 0, x, .12, z, [.36 + (i % 3) * .12, .26 + (i % 2) * .12, .36], ['#5d8c98', '#78a6a4', '#4a7688', '#8ab8a8'][(i + v) % 4]); } for (let i = 0; i < 7; i++) b.grass(k * (5.3 + (i % 3) * .5), 0, -4.6 + i * 1.45, .55, 15, .95, [['#1f9a6a', '#58d090', '#a8f0a0'], ['#7a4fd0', '#c08aff', '#ff9ae0']][(i + v) % 3 ? 0 : 1]); for (let i = 0; i < 3; i++) { const z = -3.4 + i * 3.3, x = k * 4.75; b.tube([[x, .2, z], [x - k * .05, .8, z], [x - k * .22, 1.15, z]], .06, .035, '#ffb35c', '#ffe9a8', { seg: 5, rad: 6, glow1: .4 }); b.add(ball(1, 12), (i + v) % 2 ? '#8ffff0' : '#ffd98a', [x - k * .26, 1.3, z], { s: .18, glow: 1.5 }); } for (let i = 0; i < 2; i++) b.add(prism(star5(.34, .15), .1), ['#ff7a5c', '#ffc42e', '#ff7ad9'][(i + v) % 3], [k * (4.2 - i * .5), .16, -2 + i * 4.6], { r: [-Math.PI / 2, 0, i + v], glow: .25 }); } return b.build(); };
const archGeo = () => { const b = new Geo(); for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI, x = Math.cos(a) * 8.6, y = 1 + Math.sin(a) * 13.2; b.add(box(1.5, 2, 1.7, .16), SUNK[i % 4], [x, y, 0], { r: [0, 0, a] }); if (i % 2) { b.add(ball(1, 12), i % 4 === 1 ? '#4df0d8' : '#ffd24a', [x * .93, y - Math.sin(a) * .9, -.9], { s: .28, glow: 1.4 }); b.leaves([x, y, 0], [1, .9, 1.1], 16, .5, ['#1f8a6a', '#4fb880', '#7ad0a0'], { min: -1, sway: .06 }); } else b.tube([[x * 1.06, y + .7, .3], [x * 1.12, y + 1.5, .4], [x * 1.2, y + 2, .2]], .22, .07, ['#ff7a5c', '#ff7ad9', '#ffb35c'][i % 3], '#ffe0c8', { seg: 5, rad: 7, glow1: .5 }); } for (const k of [-1, 1]) b.add(box(2.5, 1.4, 2.7, .16), SUNK[2], [k * 8.6, .4, 0]); for (let i = 0; i < 9; i++) { const x = -5.6 + i * 1.4, top = 1 + Math.sqrt(1 - (x / 8.6) ** 2) * 12.3, l = 1 + (i * 5 % 4) * .5; b.tube([[x, top, 0], [x + .1, top - l * .5, 0], [x, top - l, 0]], .03, .03, '#58d090', '#58d090', { seg: 3, rad: 4 }); b.add(ball(1, 10), i % 2 ? '#ff9ae0' : '#8ffff0', [x, top - l - .16, 0], { s: .19, glow: 1.4 }); } return b.build(); };

const CITY_F = `uniform float uTime, fury; uniform vec3 uHor; varying vec3 d; ${SEA_NOISE}
  float sky(float x, float s, float a){ float c = floor(x * s), f = fract(x * s) - 0.5, r = h(vec2(c, s)); float t = a * (0.35 + r) * step(0.28, r); return t * (r > 0.86 ? smoothstep(0.5, 0.12, abs(f)) * 0.5 + step(abs(f), 0.22) * 0.5 : 1.0 - floor(abs(f) * 14.0) * 0.14); }
  void main(){ vec3 r = normalize(d); float y = r.y, x = atan(r.x, -r.z); vec3 deep = mix(vec3(0.004, 0.06, 0.16), vec3(0.07, 0.01, 0.12), fury), mid = mix(vec3(0.02, 0.36, 0.52), vec3(0.20, 0.07, 0.34), fury), top = mix(vec3(0.36, 0.96, 0.88), vec3(0.95, 0.42, 0.62), fury);
    vec3 c = mix(uHor, deep, smoothstep(0.02, -0.5, y)); c = mix(c, mid, smoothstep(0.0, 0.3, y)); c = mix(c, top, smoothstep(0.22, 0.72, y)); c += uHor * 0.55 * exp(-abs(y - 0.03) * 12.0);
    vec2 s = r.xz / max(0.12, y + 0.05); float w = n(s * 1.5 + uTime * 0.22) * n(s * 2.4 - uTime * 0.2) + n(s * 5.0 + uTime * 0.4) * 0.12; c += top * smoothstep(0.26, 0.6, w) * smoothstep(0.18, 0.55, y) * 0.95;
    float a = atan(r.x - 0.05, 0.66 - y), ray = n(vec2(a * 8.0 + uTime * 0.10, 1.0)) * n(vec2(a * 19.0 - uTime * 0.17, 4.0)) + 0.4 * n(vec2(a * 43.0 + uTime * 0.3, 7.0)) * n(vec2(a * 11.0, 9.0)); c += top * smoothstep(0.2, 0.85, ray) * smoothstep(-0.16, 0.45, y) * 0.62;
    float e2 = sky(x + 1.7, 4.6, 0.15), e1 = sky(x, 2.6, 0.14); float hill = n(vec2(x * 5.0, 3.0)) * 0.07;
    float m2 = smoothstep(0.004, -0.004, y - max(e2, hill + 0.02)), m1 = smoothstep(0.004, -0.004, y - max(e1, hill * 0.8)); c = mix(c, mix(uHor, mid, 0.45) * 0.85, m2 * 0.75); c = mix(c, uHor * 0.46, m1 * 0.8);
    vec2 g = vec2(x * 95.0, y * 120.0); float lit = step(0.84, h(floor(g))) * step(abs(fract(g.x) - 0.5), 0.26) * step(abs(fract(g.y) - 0.5), 0.33); c += mix(vec3(0.35, 1.0, 0.85), vec3(1.0, 0.75, 0.3), step(0.5, h(floor(g) + 7.0))) * lit * max(m1, m2 * 0.5) * step(0.015, y) * (0.5 + 0.2 * sin(uTime * 2.0 + floor(g.x)));
    gl_FragColor = vec4(c, 1.0); }`;
const BED_F = `uniform float uTime, fury; uniform vec3 uHor; varying vec2 p; varying float z; ${SEA_NOISE} ${CAUS}
  void main(){ float wr = n(p * 0.55) * 4.0, rip = sin(p.y * 4.6 + p.x * 0.7 + wr) * 0.5 + 0.5, path = smoothstep(4.5, 3.5, abs(p.x) + n(p * 0.9) * 0.7);
    vec3 c = mix(vec3(0.34, 0.52, 0.46), vec3(0.96, 0.84, 0.58), n(p * 0.3) * 0.55 + 0.25 + rip * 0.2); c *= 0.84 + 0.16 * n(p * 11.0) + 0.06 * rip; c = mix(c, vec3(0.16, 0.42, 0.36), smoothstep(5.0, 8.0, abs(p.x) + n(p * 0.5) * 2.5) * 0.55);
    vec2 t = vec2(p.x * 0.8, p.y * 0.8); t.x += mod(floor(t.y), 2.0) * 0.5; vec2 f = abs(fract(t) - 0.5); float id = h(floor(t)), tile = smoothstep(0.47, 0.42, max(f.x, f.y)) * step(0.22, id) * path; vec3 st = mix(vec3(0.42, 0.66, 0.60), vec3(0.78, 0.86, 0.68), id) * (0.82 + 0.25 * n(p * 5.0)); c = mix(c, st, tile * 0.72); c *= 1.0 - smoothstep(0.40, 0.48, max(f.x, f.y)) * path * step(0.22, id) * 0.28;
    float star = smoothstep(0.17, 0.13, length(fract(t) - 0.5)) * step(0.90, id) * path; c += mix(vec3(0.2, 1.0, 0.85), vec3(1.0, 0.3, 0.5), fury) * star * (0.6 + 0.3 * sin(uTime * 3.0 + id * 40.0));
    c = mix(c * vec3(0.74, 0.95, 0.96), c * vec3(0.62, 0.45, 0.72), fury * 0.7); c += mix(vec3(0.55, 0.92, 0.75), vec3(0.95, 0.45, 0.65), fury) * caus(p * 0.8, uTime) * 0.46; gl_FragColor = vec4(mix(c, uHor, smoothstep(24.0, 90.0, z)), 1.0); }`;
const FURY = { hor: lin('#7a3f9c'), key: lin('#ffb0c8'), hemi: lin('#a080e0'), gnd: lin('#3a2468') };
const CALM = { hor: lin('#22acc8'), key: lin('#dcfff4'), hemi: lin('#8ae8f0'), gnd: lin('#2a7890') };
const FU = { value: 0 }; Post.furyU = FU;

const seaBase = { init: Sea.init, set: Sea.set, draw: Sea.draw };
Object.assign(Sea, {
  init() {
    if (this.ready) return; seaBase.init.call(this); const add = m => { m.frustumCulled = false; m.visible = false; scene.add(m); this.all.push(m); return m; };
    for (const [m, f] of [[this.back, CITY_F], [this.bed, BED_F]]) { m.material.uniforms.fury = FU; m.material.fragmentShader = f; m.material.needsUpdate = true; }
    const big = BIG_PROPS.map(f => { const b = new Geo(); f(b); return b.build(); }), edges = [0, 1, 2].map(edgeGeo), solid = g => { const m = add(new T.Mesh(g, MAT)); m.castShadow = m.receiveShadow = true; return m; };
    this.city = Array.from({ length: 14 }, (_, i) => { const k = i % 2 ? 1 : -1, t = [0, 2, 1, 3, 0, 1, 2][i % 7], far = t < 2, m = solid(big[t]); m.rotation.y = k > 0 ? 0 : Math.PI; m.scale.setScalar(far ? 1.15 : .9); return { m, x: k * (far ? 17 + (i % 3) * 2.5 : 8.5 + (i % 3) * 1.4), z: 4 - i * 10 }; });
    this.edges = Array.from({ length: 14 }, (_, i) => ({ m: solid(edges[i % 3]), z: 5 - i * 10 })); this.arch = { m: solid(archGeo()), z: -60 };
  },
  set(on) { const was = this.on; seaBase.set.call(this, on); if (was !== on) { U.uSea.value = on ? 1 : 0; Bub.clear(); FU.value = 0; } },
  draw(dt, moved) {
    seaBase.draw.call(this, dt, moved); const t = G.t;
    for (const p of this.city) { p.z += moved; if (p.z > 16) p.z -= 140; p.m.position.set(p.x, BED - .4 + sstep(5, 26, Math.abs(p.x)) * 2.4, p.z); } for (const p of this.edges) { p.z += moved; if (p.z > 12) p.z -= 140; p.m.position.set(0, BED - .1, p.z); } this.arch.z += moved; if (this.arch.z > 14) this.arch.z -= 125; this.arch.m.position.set(0, BED - .4, this.arch.z);
    if (Math.random() < dt * 26) { const z = rnd(-34, 2), v = Math.sin(Math.floor(z / 6) * 7.3) * 9; Bub.emit(v + rnd(-.4, .4), BED + .2, z, rnd(-.3, .3), rnd(1, 2.4), 0, rnd(.05, .22), rnd(3, 5.5)); }
    for (let i = 0; i < 34; i++) { const z = (i * 3.9 + G.dist) % 34 - 32, x = Math.sin(i * 12.9) * 10 + Math.sin(t * .6 + i) * .5, y = BED + 1 + (i * 2.7 + Math.sin(t * .5 + i * 2) * .6) % 11; FX.glow(x, y, z, .17 + (i % 3) * .07, i % 4 ? WHT : YEL, .5 + .3 * Math.sin(t * 3 + i)); } // polvo que flota en la luz
  }
});

/* ---------- Se engancha a la pelea ---------- */
const carpBase = {}; for (const k of ['init', 'reset', 'start', 'enterSea', 'surface', 'strikeLane', 'hit', 'defeat', 'weather', 'step', 'draw', 'cam']) carpBase[k] = Boss[k];
Object.assign(Boss, {
  foamT: 0, crownT: 0, shockT: 0, fury: false,
  init() {
    carpBase.init.call(this); dressCarp(this.pez); const add = (m, o = 3) => { m.frustumCulled = false; m.visible = false; m.renderOrder = o; scene.add(m); return m; };
    this.swirl = add(swirl()); this.jets = [0, 1, 2].map(() => ({ m: add(geyserMesh()), t: 0 })); this.crown = add(crownMesh()); this.crownAt = [0, 0]; this.shock = add(shockMesh(), 4);
  },
  reset() { carpBase.reset.call(this); this.foamT = this.crownT = this.shockT = 0; this.fury = false; FU.value = 0; Bub.clear(); for (const m of [this.swirl, this.crown, this.shock, ...this.jets.map(j => j.m)]) m.visible = false; },
  start() { carpBase.start.call(this); this.fury = false; },
  splashCrown(x, z, s = 1) { this.crownT = 1; this.crownAt = [x, z, s]; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; Bub.emit(x + Math.cos(a) * 1.4 * s, .3, z + Math.sin(a) * 1.4 * s, Math.cos(a) * rnd(2, 6), rnd(6, 14) * s, Math.sin(a) * rnd(2, 6), rnd(.06, .26), rnd(.8, 1.4), 1, 16); } },
  boomAt(s = 9) { this.shockT = 1; this.shockS = s; const p = this.heron.root.position; this.shock.position.set(p.x, this.y + 4.4, p.z); },
  enterSea() { carpBase.enterSea.call(this); this.crownT = 0; this.crown.visible = false; for (let i = 0; i < 70; i++) Bub.emit(P.x + rnd(-4, 4), P.y + rnd(-5, 3), rnd(-7, 2), rnd(-1, 1), rnd(1, 4), rnd(-1, 1), rnd(.06, .34), rnd(1.4, 3)); },
  surface() { carpBase.surface.call(this); this.foamT = 1.5; this.splashCrown(P.x, 0, 1); },
  strikeLane(a) { carpBase.strikeLane.call(this, a); if (!this.fish()) return; this.geyser = null; const x = a.lane * LANE, j = this.jets.find(q => q.t <= 0) || this.jets[0]; j.t = 1; j.m.position.set(x, BED - .3, -.6); for (let i = 0; i < 46; i++) Bub.emit(x + rnd(-.8, .8), BED + rnd(0, 8), -.6 + rnd(-.7, .7), rnd(-2, 2), rnd(7, 15), rnd(-1.5, 1.5), rnd(.07, .3), rnd(.8, 1.7)); },
  hit() {
    const fish = this.fish(); if (fish) { this.boomAt(8); const p = this.at(); for (let i = 0; i < 46; i++) { const a = rnd(0, TAU), q = rnd(2, 9); Bub.emit(p[0], p[1], p[2] + 1, Math.cos(a) * q, Math.sin(a) * q, rnd(0, 6), rnd(.08, .34), rnd(1, 2.2)); } }
    carpBase.hit.call(this);
    if (fish && this.phase !== 'huye' && !this.fury && this.hp <= this.max / 2) { this.fury = true; toast('¡Se enfureció!'); Sound.gulp(); G.shake = .45; this.boomAt(22); for (const s of [12, 20, 30]) this.ringAt(s > 15 ? RED : PNK, s, .4 + s * .02); }
  },
  defeat() { const fish = this.fish(); carpBase.defeat.call(this); if (fish) { this.fury = false; this.boomAt(26); } },
  weather(dt) {
    carpBase.weather.call(this, dt); FU.value = damp(FU.value, this.under && this.fury ? 1 : 0, 1.8, dt); Post.final && (Post.final.uniforms.fury.value = FU.value); if (!this.under) return;
    const k = FU.value, f = calm ? 0 : this.flash, m = (o, n) => o.copy(CALM[n]).lerp(FURY[n], k); m(U.uHor.value, 'hor'); scene.fog.color.copy(U.uHor.value); m(key.color, 'key'); m(hemi.color, 'hemi'); m(hemi.groundColor, 'gnd'); key.intensity = lerp(.92, .72, k) + f * .4; hemi.intensity = lerp(.74, .6, k) + f * .4; U.uGlow.value = lerp(.85, 1.35, k);
  },
  step(dt) {
    const was = this.phase; carpBase.step.call(this, dt); this.foamT = Math.max(0, this.foamT - dt);
    if (this.kind === 'carpa' && was !== this.phase) { if (this.phase === 'salta') this.splashCrown(P.x, -9, 1.7); if (this.phase === 'picada') this.boomAt(6); }
    if (this.kind === 'carpa' && this.phase === 'hunde' && this.t > .3 && this.crownT < .5) this.splashCrown(P.x, -.6, 1.3);
  },
  draw(dt, moved) {
    carpBase.draw.call(this, dt, moved); Bub.update(dt, moved); const t = G.t;
    if ((this.crownT = Math.max(0, this.crownT - dt * 1.05)) > 0) { const k = 1 - this.crownT, [x, z, s] = this.crownAt; this.crownAt[1] += moved; this.crown.visible = !this.under; this.crown.position.set(x, -.1, z); this.crown.scale.set(s * (.7 + k * 1.1), s * Math.sin(Math.min(1, k * 1.15) * Math.PI) * 1.25 + .01, s * (.7 + k * 1.1)); this.crown.material.uniforms.k.value = Math.min(1, this.crownT * 2.2); } else this.crown.visible = false;
    if ((this.shockT = Math.max(0, this.shockT - dt * 1.5)) > 0) { const k = 1 - this.shockT; this.shock.visible = this.under; this.shock.scale.setScalar(.5 + this.shockS * (1 - (1 - k) ** 3)); this.shock.material.uniforms.k.value = this.shockT ** 1.4 * 1.1; } else this.shock.visible = false;
    for (const j of this.jets) { if (j.t > 0) j.t -= dt * 1.5; j.m.visible = j.t > 0 && this.under; if (j.m.visible) { j.m.position.z += moved * .25; j.m.scale.set(.75 + (1 - j.t) * .55, Math.min(1, (1 - j.t) * 7 + .2), .75 + (1 - j.t) * .55); j.m.material.uniforms.k.value = Math.min(1, j.t * 2.4); } }
    const bite = this.fish() && this.phase === 'picada'; this.swirl.visible = bite; if (!this.fish()) return;
    const h = this.pez, p = h.root.position, warn = this.phase === 'avisa', hunt = this.phase === 'rayo' || this.phase === 'rafaga', c = p.y + 4.3 * 1.0;
    if (bite) { const m = this.swirl; m.position.set(p.x, c, p.z + 4.2); m.rotation.set(0, Math.PI, 0); m.material.uniforms.k.value = Math.min(1, this.t * 5); for (let i = 0; i < 2; i++) { const a = rnd(0, TAU); Bub.emit(p.x + Math.cos(a) * 2, c + Math.sin(a) * 2, p.z - 1, Math.cos(a) * 2, Math.sin(a) * 2, -5, rnd(.08, .26), 1.2); } }
    // la perla se carga, los velos ondean y deja un rastro de burbujas al aletear
    const load = warn ? clamp(this.t / this.atk.warn, 0, 1) : hunt ? .8 + .2 * Math.sin(t * 14) : .15; h.lure.rotation.x = Math.sin(t * 2.7) * .12 - load * .25; h.lure.rotation.z = Math.sin(t * 2.1) * .16; h.veils.forEach((v, i) => { v.rotation.y = Math.sin(t * 2.4 + i * 2) * .25; v.rotation.x = Math.sin(t * 1.9 + i) * .16; });
    if (!this.under) return; const e = new V3(0, .04, -.82); h.root.updateMatrixWorld(true); h.lure.localToWorld(e); const tone = this.fury ? RED : AQU; FX.glow(e.x, e.y, e.z, 1.5 + load * 2.8, tone, .7 + load * .6); FX.glow(e.x, e.y, e.z + .05, .6 + load * .8, WHT, .9); if (load > .4) { FX.add(e.x, e.y, e.z, 4.5 * load, .2, GLOW, WHT, .7); FX.add(e.x, e.y, e.z, .2, 4.5 * load, GLOW, WHT, .7); }
    const w = new V3(); if (this.phase !== 'huye' && Math.random() < .4) { const i = Math.random() * 2 | 0; w.set((i ? 1 : -1) * 1, -.2, .2); h.wings[i].localToWorld(w); Bub.emit(w.x, w.y, w.z, rnd(-.5, .5), rnd(-.5, 1), 2, rnd(.05, .15), 1.4); }
    for (const o of obs) if (o.proj && o.id === 'tuna' && Math.random() < .5) { const m = o.m.position; Bub.emit(m.x + rnd(-.3, .3), m.y + .6, -o.r - .4, rnd(-.6, .6), rnd(.2, 1.4), -2, rnd(.05, .2), 1.1); }
    if (this.phase !== 'llega' && Math.random() < .5) for (const k of [-1, 1]) Bub.emit(P.x + k * .22, P.y + .55, .95, rnd(-.3, .3), rnd(0, .6), 3, rnd(.04, .1), .9); // patada del ajolote
    for (const a of this.acts) if (a.bolt && Math.random() < .8) Bub.emit(a.lane * LANE + rnd(-.5, .5), BED + .2, -.6 + rnd(-.4, .4), rnd(-.4, .4), rnd(3, 6), 0, rnd(.06, .18), 1.2);
  },
  cam(a, l) { carpBase.cam.call(this, a, l); if (this.under && !calm && this.phase === 'llega') { const k = Math.sin(clamp(this.t / 2.1, 0, 1) * Math.PI); a.x += k * 3.4; a.y -= k * 1.6; a.z -= k * 1.2; l.y += k * .9; } }
});

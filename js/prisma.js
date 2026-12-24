'use strict';
/* Prisma: el premio por completar todos los logros, junto con 30.000 flores.
   Cuerpo de cristal tallado, corona y abanico de gemas, y las tres medallas girando a su alrededor. */
const IRIS7 = ['#ff5d8f', '#ff9f4a', '#ffe04a', '#5fe08a', '#4dd8ff', '#6f8dff', '#c07aff'];
/* Cristal tallado. La marca de brillo dice qué es cada pieza: 1,5 cabeza, 1,6 cuerpo, 1,7 brazos, piernas y cola, 1,95 gemas que ya vienen con caras planas.
   Cada píxel busca su faceta, la aplana y calcula lo que refleja y cómo parte la luz en colores: por eso cambia al moverse. */
const CRYSTAL = makeMat('cristal', false, 22, { specular: 0x1d1a1a, skin: true, head: `
uniform mat3 normalMatrix;
vec3 hv(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
vec3 estudio(vec3 r){ vec3 c = mix(vec3(0.05, 0.03, 0.26), vec3(0.28, 0.58, 1.0), smoothstep(-0.5, 0.9, r.y));
  c += vec3(1.0, 0.16, 0.55) * 0.8 * smoothstep(0.35, 1.0, dot(r, vec3(-0.88, -0.1, 0.46))) + vec3(0.05, 0.9, 0.8) * 0.6 * smoothstep(0.35, 1.0, dot(r, vec3(0.88, -0.2, 0.43)));
  return c + vec3(1.7, 1.65, 1.6) * smoothstep(0.90, 0.95, dot(r, vec3(-0.40, 0.72, 0.57))) + vec3(1.0, 1.05, 1.2) * smoothstep(0.95, 0.975, dot(r, vec3(0.62, 0.45, 0.64))); }
`, extra: `if (vGlow > 1.35) { bool gem = vGlow > 1.84; vec3 v = normalize(vViewPosition), n = normal, h = vec3(0.5); float line = 0.0;
  if (gem) h = hv(floor(vColor * 40.0)); else {
    float sz = vGlow < 1.55 ? 0.165 : vGlow < 1.65 ? 0.135 : 0.09, rad = vGlow < 1.55 ? 0.40 : vGlow < 1.65 ? 0.29 : 0.13, a = 9.0, b = 9.0; vec3 q = vP / sz, base = floor(q - 0.5), at = vec3(0.0), nx = vec3(1.0);
    for (int i = 0; i < 8; i++) { vec3 g = base + vec3(mod(float(i), 2.0), mod(floor(float(i) / 2.0), 2.0), floor(float(i) / 4.0)), k = hv(g), p = g + 0.5 + (k - 0.5) * 0.62; float d = dot(q - p, q - p); if (d < a) { b = a; nx = at; a = d; at = p; h = k; } else if (d < b) { b = d; nx = p; } }
    float e = sqrt(b) - sqrt(a); // cada faceta es una mesa plana con bisel alrededor, como una piedra tallada
    n = normalize(n - normalMatrix * (vP - at * sz) / rad + normalMatrix * (h - 0.5) * 0.45 + normalMatrix * normalize(nx - at) * 0.55 * step(e, 0.30)); line = max(smoothstep(0.055, 0.0, e), smoothstep(0.03, 0.0, abs(e - 0.30)) * 0.5); }
  normal = n; float f = clamp(dot(n, v), 0.0, 1.0), fres = pow(1.0 - f, 3.0), key = 0.5 + 0.5 * dot(n, vec3(-0.40, 0.72, 0.57));
  vec3 w = vec3(5.0, 8.0, 6.0), rr = refract(-v, n, 0.74), rg = refract(-v, n, 0.67), rb = refract(-v, n, 0.60); float ph = h.x * 6.28 + seaT * 0.35;
  vec3 arco = pow(0.5 + 0.5 * sin(vec3(dot(rr, w), dot(rg, w) + 2.0, dot(rb, w) + 4.1) * 1.4 + ph), vec3(2.2)), tono = gem ? vColor * vColor * 0.9 + vColor * 0.22 : vColor * (0.72 + 0.5 * h.y);
  vec3 c = tono * (0.10 + 1.15 * key * key) + (tono * 0.8 + 0.07) * arco * 0.75 + estudio(reflect(-v, n)) * (0.16 + 0.60 * fres);
  c = mix(c, tono * 0.5 + vec3(0.50, 0.52, 0.62), line * (0.22 + 0.5 * key)); c += vec3(1.0) * pow(0.5 + 0.5 * sin(seaT * 2.2 + h.y * 40.0), 24.0) * step(0.80, h.z) * 0.5;
  diffuseColor.rgb = vColor * 0.10; totalEmissiveRadiance = c * 0.86; }` });
/* aurora: de rosa arriba a celeste abajo */
const AURORA = ['#19c8f0', '#3f8cff', '#7a5cff', '#c050f0', '#ff5cb8'].map(C3), aurora = t => { t = clamp(t, 0, .999) * 4; const i = Math.floor(t); return mix3(AURORA[i], AURORA[i + 1], t - i); };
/* gema tallada: punta larga, base corta y cada cara con su propio tono, como un cristal de verdad */
function gema(b, x, y, z, r, h, color, rx = 0, rz = 0, glow = .5) {
  const m = new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new V3(1, 1, 1)), N = 6, C = C3(color), W = [1, 1, 1], D = C3('#4a3ab0'), at = (i, q, v) => new V3(Math.cos(i / N * TAU) * q, v, Math.sin(i / N * TAU) * q).applyMatrix4(m), top = new V3(0, h, 0).applyMatrix4(m), low = new V3(0, -h * .18, 0).applyMatrix4(m);
  const tri = (a, c, d, k) => { const B = b.p.length / 3, n = c.clone().sub(a).cross(d.clone().sub(a)).normalize(); for (const v of [a, c, d]) { b.p.push(v.x, v.y, v.z); b.n.push(n.x, n.y, n.z); b.c.push(...k); b.g.push(1.95); } b.i.push(B, B + 1, B + 2); };
  for (let i = 0; i < N; i++) { const q = [.02, .2, .08, .28, .04, .15][i], k = mix3(C, W, q), s = mix3(C, D, .28 - q * .25), a = at(i, r, h * .2), c = at(i + 1, r, h * .2), e = at(i, r * .72, h * .66), f = at(i + 1, r * .72, h * .66); tri(a, e, c, k); tri(c, e, f, mix3(k, W, .06)); tri(e, top, f, mix3(k, W, .16)); tri(a, c, low, s); }
}
COAT.cristal = (p, x, y, z, c) => {
  if (p === 'limb') return [...aurora(.13), 1.7]; if (p === 'tail') return aurora(.62 - z * 1.6); if (p === 'body') return [...mix3(aurora(.28 + y * .8), [1, 1, 1], .1 * sstep(.1, -.1, z)), 1.6];
  const q = Math.hypot(x / .375, (y - .27) / .215); if (z < -.08 && q < 1) return mix3(mix3(C3('#c9baff'), C3('#ff6cb4'), sstep(.2, .36, Math.abs(x)) * sstep(.34, .16, y) * .75), C3('#7a5cf0'), sstep(.72, 1, q) * .6); // la cara queda lisa
  return [...aurora(.42 + y * .85), 1.5];
};
FITS.medallero = { sleeve: 0, pants: false, wears: (x, y, z) => { const ax = Math.abs(x); return z < 0 && Math.abs(ax - Math.max(0, y - .28) * .62) < .036 && y > .27 && y < .53 || z < 0 && Math.hypot(x, y - .235) < .088; }, cloth: (x, y, z) => { const d = Math.hypot(x, y - .235); if (d < .092) return inStar(x, y - .235, .06) ? [...C3('#fff8d8'), .8] : d > .07 ? C3('#e8920e') : [...GOLD3, .15]; const t = (Math.abs(x) - Math.max(0, y - .28) * .62 + .036) / .072; return C3(IRIS7[clamp(Math.floor(t * 7), 0, 6)]); } };
PACK.abanico = b => { // abanico de cristales, uno de cada color
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .34, L = .62 - Math.abs(i - 4) * .055; gema(b, Math.sin(a) * .14, .3 + Math.cos(a) * .1, .3 + Math.abs(i - 4) * .012, .092, L * 1.15, IRIS7[i % 7], .3, -a, .6); } for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .36; gema(b, Math.sin(a) * .1, .27 + Math.cos(a) * .08, .37, .058, .36, i % 2 ? '#ffffff' : IRIS7[(i * 2 + 1) % 7], .5, -a, .55); }
  b.add(cached('gema', () => new T.OctahedronGeometry(1, 0)), '#e8dcff', [0, .25, .42], { s: [.13, .16, .08], glow: 1.95 }); b.add(ring(.17, .026, 34), '#ffd24a', [0, .25, .4], { glow: .4 }); };
HATS.diamantes = b => { // corona de cristales
  b.add(ring(1, .05, 40), '#ffe08a', [0, .5, .02], { r: [Math.PI / 2, 0, 0], s: [.385, .355, .385], glow: .35 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.sin(a), z = -Math.cos(a), h = i === 0 ? .42 : i % 2 ? .2 : .29; gema(b, x * .36, .5, .02 + z * .33, i === 0 ? .082 : .062, h * 1.15, IRIS7[i % 7], z * .24, -x * .24, .7); }
  b.add(cached('gema', () => new T.OctahedronGeometry(1, 0)), '#4de8ff', [0, .52, -.385], { s: [.062, .08, .045], glow: 1.95 }); for (const k of [-1, 1]) for (let i = 0; i < 2; i++) b.add(cached('gema', () => new T.OctahedronGeometry(1, 0)), IRIS7[i * 3 + (k > 0 ? 1 : 0)], [k * (.33 + i * .035), .2 - i * .05, -.285 + i * .03], { s: [.026, .034, .018], r: [0, -k * .85, 0], glow: 1.1 }); };
SKINS.push({ id: 'prisma', name: 'Prisma', note: 'Lo consiguió todo, y se nota', cost: 0, todo: 1, skin: '#b9a8ff', back: '#6a5cf0', belly: '#d8f4ff', gill: '#7a4dff', tip: '#ff6cc8', iris: '#22c8ff', scarf: '#5a3fd0', bag: '#8f9cf0', fit: 'medallero', hat: 'diamantes', coat: 'cristal', pack: 'abanico', c1: '#ffffff', c2: '#ffd24a', gillGlow: .55, free: 1, medallas: 1 });
{ const make = makeLotl, anim = animLotl;
  makeLotl = function (s) { const L = make(s); if (!s.medallas) return L; for (const g of [...L.arms, ...L.legs, ...L.tail]) for (const j of [g, g.userData.bend]) if (j) j.children.forEach(m => { if (m.isMesh) m.geometry.attributes.glow.array.fill(1.7); }); L.root.traverse(m => { if (m.material === SKIN) m.material = CRYSTAL; }); L.medallas = ['#ffc42e', '#dfe6f4', '#e0935a'].map((c, i) => joint(L.root, [0, 0, 0], b => { b.add(cyl(.105, .105, .028, 28), c, [0, 0, 0], { r: [Math.PI / 2, 0, 0], glow: .3 }); b.add(ring(.1, .016, 30), '#ffffff', [0, 0, 0], { glow: .5 }); for (const k of [-1, 1]) { b.add(prism(star5(.062, .027), .012), '#fffbe0', [0, 0, k * .017], { glow: .9 }); b.add(prism([[0, 0], [k * .09, .15], [k * .03, .16], [0, .05]], .012), IRIS7[(i * 2 + (k > 0 ? 0 : 4)) % 7], [0, .085, 0], { glow: .3 }); } })); return L; };
  animLotl = function (L, mode, t, dt, speed) { anim(L, mode, t, dt, speed); if (!L.medallas) return; L.medallas.forEach((m, i) => { const a = -t * 1.3 + i / 3 * TAU; m.position.set(Math.sin(a) * .88, 1.02 + Math.sin(t * 1.8 + i * 2) * .22, Math.cos(a) * .76 + .1); m.rotation.set(0, t * 2.6 + i, 0); m.visible = mode !== 'slide'; }); };
  const FXC = [PNK, ORA, YEL, GRN, CYA, AQU, VIO], one = (R, t, run) => { const { x, y, z } = R.position; FX.glow(x, y + 1.1, z + .8, 2.6, [PNK, CYA, VIO][Math.floor(t * .7) % 3], .13); for (let i = 0; i < 14; i++) { const a = t * 1.1 + i / 14 * TAU; FX.glow(x + Math.sin(a) * .95, y + .12, z + Math.cos(a) * .85, .3, FXC[i % 7], .55); } for (let i = 0; i < 4; i++) { const q = t * 1.1 + i * .37, n = Math.floor(q) * 11 + i * 29, k = Math.sin((q - Math.floor(q)) * Math.PI); Shine.glint(x + (Shine.hash(n) - .5) * 1.6, y + .4 + Shine.hash(n + 3) * 1.8, z - .3 + Shine.hash(n + 6) * .6, .34, k); } if (run) for (let i = 0; i < 7; i++) FX.glow(x + (i - 3) * .1, y + .35, z + .9 + (Math.sin(t * 9 + i) + 1) * .16, .42, FXC[i], .3); if (Math.random() < (run ? .6 : .14)) parts.emit(x + rnd(-.6, .6), y + rnd(.3, 1.8), z + rnd(0, .5), rnd(-.5, .5), rnd(.2, 1.3), run ? rnd(3, 7) : 0, lin(pick(IRIS7)), rnd(.04, .09), .9, 1); };
  const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); if (lotl.medallas && lotl.root.visible && !Town.open) one(lotl.root, G.t, G.state === 'play'); for (const b of Race.bots) if (b.L.medallas && b.L.root.visible) one(b.L.root, G.t + b.ph, true); }; }

'use strict';
/* Personajes esculpidos. Cada pieza se define como una forma matemática (distancia a la superficie),
   se funde con sus vecinas y se convierte en una malla suave pintada por posición.
   El frente de los personajes mira hacia -Z. */

/* ---------- Escultor ---------- */
const C3 = hex => { const c = lin(hex); return [c.r, c.g, c.b]; };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, v) => smooth((v - a) / (b - a));
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, a, b, r0, r1 = r0) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(r0, r1, t); };
const fuse = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

const AX = new V3(1, 0, 0), AY = new V3(0, 1, 0);
/* Convierte f(x,y,z) en malla (redes de superficie) y la pinta con paint(x,y,z) -> [r,g,b,brillo] */
/* Nivel de detalle de la pintura: mientras se arma un ajolote, los triángulos que cruzan un cambio de color se parten en otros más finos */
let FINE = 0, DETAIL = 2; // DETAIL: 2 para el que se ve de cerca, 1 para los rivales
Geo.prototype.sculpt = function (f, paint, min, max, h, lit = f) { // lit: forma que se usa para la luz, si conviene más lisa que f
  const fine = FINE, brush = h * .42 / (1 << fine);
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / h) + 1), [nx, ny, nz] = n, st = [1, nx, nx * ny], v = new Float32Array(nx * ny * nz), id = new Int32Array(v.length).fill(-1), P = [], N = [], C = [];
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let q = 0; q < nx; q++, i++) v[i] = f(min[0] + q * h, min[1] + j * h, min[2] + k * h);
  const off = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], e = h * .4;
  // color promediado sobre la superficie alrededor del punto: bordes pintados limpios
  const soft = (x, y, z, g) => {
    const u = new V3(...g).cross(Math.abs(g[1]) > .8 ? AX : AY).normalize().multiplyScalar(brush), w = new V3(...g).cross(u), s = [0, 0, 0, 0];
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = paint(x + u.x * a + w.x * b, y + u.y * a + w.y * b, z + u.z * a + w.z * b, g); for (let i = 0; i < 4; i++) s[i] += (c[i] || 0) / 5; }
    return s;
  };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let q = 0; q < nx - 1; q++) {
    const i = q + j * nx + k * nx * ny; let m = 0; for (let c = 0; c < 8; c++) if (v[i + off[c]] < 0) m |= 1 << c;
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, w = 0;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || (m >> a & 1) === (m >> b & 1)) continue; const va = v[i + off[a]], t = va / (va - v[i + off[b]]); sx += (a & 1) + (bit === 1 ? t : 0); sy += (a >> 1 & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0); w++; }
    let x = min[0] + (q + sx / w) * h, y = min[1] + (j + sy / w) * h, z = min[2] + (k + sz / w) * h, g;
    for (let r = 0; r < 2; r++) { const d = f(x, y, z); const F = r ? lit : f; g = [F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)]; const l = Math.hypot(...g) || 1; g = g.map(u => u / l); if (!r) { const s = clamp(d, -h * .6, h * .6); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; } }
    id[i] = P.length; P.push([x, y, z]); N.push(g); C.push(soft(x, y, z, g));
  }
  const base = this.p.length / 3; let tris = []; const put = a => { for (const i of a) tris.push(i); };
  for (let a = 0; a < 3; a++) { const sb = st[(a + 1) % 3], sc = st[(a + 2) % 3];
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let q = 1; q < nx - 1; q++) {
      const i = q + j * nx + k * nx * ny, A = v[i] < 0, B = v[i + st[a]] < 0; if (A === B) continue;
      const c = [id[i - sb - sc], id[i - sc], id[i], id[i - sb]]; if (c.includes(-1)) continue;
      put(A ? [c[0], c[1], c[2], c[0], c[2], c[3]] : [c[0], c[2], c[1], c[0], c[3], c[2]]);
    } }
  // cada punto nuevo se apoya en la forma real y toma su propia inclinación
  const settle = (p, g) => { const r = h * .25, d = clamp(f(p[0], p[1], p[2]), -h * .3, h * .3), [x, y, z] = p = p.map((u, i) => u - g[i] * d), q = [lit(x + r, y, z) - lit(x - r, y, z), lit(x, y + r, z) - lit(x, y - r, z), lit(x, y, z + r) - lit(x, y, z - r)], l = Math.hypot(...q); return [p, l > r * .2 ? q.map(u => u / l) : g]; };
  tris = refine(P, N, C, tris, fine, soft, paint, settle);
  for (const i of tris) this.i.push(base + i);
  P.forEach((p, i) => { const c = C[i]; this.p.push(p[0], p[1], p[2]); this.n.push(N[i][0], N[i][1], N[i][2]); this.c.push(c[0], c[1], c[2]); this.g.push(c[3] || 0); });
  return this;
};
/* Parte los triángulos que cruzan un cambio de color; settle(punto, normal) acomoda cada punto nuevo sobre la superficie */
function refine(P, N, C, tris, fine, soft, paint, settle) {
  const far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[3] - b[3]) * .5;
  for (let l = 0; l < fine && tris.length < 110000; l++) { // cada lado se decide una sola vez, así los triángulos vecinos siempre encajan
    const seen = new Map(), out = [], total = P.length;
    const cut = (a, b) => {
      const key = a < b ? a * total + b : b * total + a; let m = seen.get(key); if (m !== undefined) return m; m = -1;
      const p = P[a], q = P[b], c = C[a], d = C[b], diff = far(c, d);
      if (diff > .07 || !l) { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, z = (p[2] + q[2]) / 2; let g = [N[a][0] + N[b][0], N[a][1] + N[b][1], N[a][2] + N[b][2]]; const s = Math.hypot(...g) || 1; g = g.map(u => u / s);
        const e = diff > .07 ? soft(x, y, z, g) : [...paint(x, y, z, g), 0].slice(0, 4); if (diff > .07 || far(e, c.map((u, i) => (u + d[i]) / 2)) > .07) { m = P.length; const [w, o] = settle([x, y, z], g); P.push(w); N.push(o); C.push(e); } }
      seen.set(key, m); return m;
    };
    for (let i = 0; i < tris.length; i += 3) {
      const a = tris[i], b = tris[i + 1], c = tris[i + 2], x = cut(a, b), y = cut(b, c), z = cut(c, a), k = (x >= 0) + (y >= 0) + (z >= 0);
      if (!k) out.push(a, b, c);
      else if (k === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z);
      else if (k === 1) x >= 0 ? out.push(a, x, c, x, b, c) : y >= 0 ? out.push(a, b, y, a, y, c) : out.push(a, b, z, z, b, c);
      else x < 0 ? out.push(c, z, y, z, a, b, z, b, y) : y < 0 ? out.push(a, x, z, x, b, c, x, c, z) : out.push(b, y, x, y, c, a, y, a, x);
    }
    tris = out;
  }
  return tris;
}
/* Tubo curvo que se afina, con degradado de color de la base a la punta */
Geo.prototype.tube = function (pts, r0, r1, c0, c1, { seg = 8, rad = 7, glow0 = 0, glow1 = 0, flat = 1, bulge = 0 } = {}) {
  const curve = new T.CatmullRomCurve3(pts.map(p => new V3(...p))), g = new T.TubeGeometry(curve, seg, 1, rad), A = g.attributes.position, B = g.attributes.normal, ix = g.index.array, a = C3(c0), b = C3(c1), ps = [];
  for (let i = 0; i <= seg; i++) ps.push(curve.getPointAt(i / seg));
  const base = this.p.length / 3; for (const i of ix) this.i.push(base + i);
  for (let i = 0; i < A.count; i++) { const s = i / (rad + 1) | 0, t = s / seg, r = lerp(r0, r1, t) + bulge * Math.sin(t * Math.PI), p = ps[s], c = mix3(a, b, t); this.p.push(p.x + (A.getX(i) - p.x) * r, p.y + (A.getY(i) - p.y) * r, p.z + (A.getZ(i) - p.z) * r * flat); this.n.push(B.getX(i), B.getY(i), B.getZ(i)); this.c.push(...c); this.g.push(lerp(glow0, glow1, t)); }
  return this;
};
/* Esfera pintada por posición local, para ojos nítidos */
Geo.prototype.orb = function (pos, s, r, paint, n = 34) {
  const g = new T.SphereGeometry(1, n, n * .7 | 0), base = this.p.length / 3, A = g.attributes.position, m = new T.Matrix4().compose(new V3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...r)), new V3(...s)), nm = new T.Matrix3().getNormalMatrix(m), v = new V3();
  const P = [], C = [], fine = FINE && n > 30 ? FINE + 1 : 0, k = .004; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); P.push([x, y, z]); C.push([...paint(x, y, z), 0].slice(0, 4)); }
  // en los bordes el color se promedia en un radio mínimo, para que la curva salga limpia
  const soft = (x, y, z) => { const s = [0, 0, 0, 0]; for (const [a, b] of [[0, 0], [k, 0], [-k, 0], [0, k], [0, -k]]) { const c = paint(x + a, y + b, z); for (let i = 0; i < 4; i++) s[i] += (c[i] || 0) / 5; } return s; };
  for (const i of refine(P, P.slice(), C, Array.from(g.index.array), fine, soft, paint, (p, g) => [g, g])) this.i.push(base + i);
  for (let i = 0; i < P.length; i++) { const [x, y, z] = P[i], c = C[i]; v.set(x, y, z).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.set(x, y, z).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c[0], c[1], c[2]); this.g.push(c[3] || 0); }
  return this;
};
const SKIN = makeMat('skin', false, 22, { specular: 0x1d1a1a, skin: true }), EYE = makeMat('eye', false, 160, { specular: 0x9a9a9a });
const joint = (parent, pos, fn, mat = SKIN) => { const g = new T.Group(); g.position.set(...pos); if (fn) { const b = new Geo(); fn(b); g.add(b.mesh(true, mat)); } parent.add(g); return g; };

/* ---------- Los cinco ajolotes ---------- */
const SKINS = [
  { id: 'lotl', name: 'Lotl', note: 'El cartero más veloz del canal', cost: 0, skin: '#ff9db3', back: '#f27496', belly: '#ffe9e2', gill: '#d3164f', tip: '#ff7fa0', iris: '#19a7b8', scarf: '#ffc42e', bag: '#9a5b34', fit: 'cartero', c1: '#12899a', c2: '#ffd24a' },
  { id: 'jade', name: 'Jade', note: 'Cultiva calabazas en su chinampa', cost: 500, skin: '#63c98f', back: '#2f9468', belly: '#e6f8cf', gill: '#e2601f', tip: '#ffb45e', iris: '#c9761b', scarf: '#e0334f', bag: '#7b4a2c', fit: 'overol', c1: '#3564a8', c2: '#ffd24a' },
  { id: 'piloto', name: 'Brisa', note: 'Sueña con volar papalotes', cost: 1500, skin: '#86cdf6', back: '#4795d8', belly: '#f2fbff', gill: '#274fc0', tip: '#7fa8ff', iris: '#6a45c9', scarf: '#e8443f', bag: '#b0432f', fit: 'piloto', c1: '#8a4a2b', c2: '#fff0d8' },
  { id: 'ambar', name: 'Ámbar', note: 'Teje las coronas del mercado', cost: 3000, skin: '#ffca55', back: '#ee9526', belly: '#fff6d6', gill: '#dd3a22', tip: '#ff9a5e', iris: '#2f9e57', scarf: '#8a3fa8', bag: '#8a4b2a', fit: 'bordado', c1: '#fff8ec', c2: '#d81b55' },
  { id: 'noche', name: 'Nocturno', note: 'Sus branquias brillan en la oscuridad', cost: 6000, skin: '#5a54a0', back: '#322d68', belly: '#b3aae8', gill: '#18bfae', tip: '#7dfff0', iris: '#4df0d8', scarf: '#ff5d8f', bag: '#3a3570', fit: 'estrellas', c1: '#1d1a45', c2: '#ffe98a', gillGlow: 1 }
];
/* Manchitas repartidas por el lomo */
const SPOTS = Array.from({ length: 26 }, (_, i) => { const y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r, .1 + (i * 37 % 10) * .011]; });
const spotted = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; let m = 0; for (const s of SPOTS) m = Math.max(m, 1 - sstep(s[3] * .7, s[3] * 1.15, Math.hypot(x / l - s[0], y / l - s[1], z / l - s[2]))); return m; };

/* disfraces.js agrega aquí trajes, dibujos de piel y cosas para la espalda */
const FITS = {}, COAT = {}, PACK = {};
const botHead = (x, y, z) => ell(x, y, z, 0, .3, .01, .468, .345, .392);
const simple = f => { const d = DETAIL; DETAIL = 1; try { return f(); } finally { DETAIL = d; } };
function makeLotl(s) { const d = DETAIL; if (s.medallas || s.galaxia || s.liso) DETAIL = Math.min(1, d); FINE = DETAIL; try { return sculptLotl(s); } finally { FINE = 0; DETAIL = d; } } // Prisma tiene dibujo en todo el cuerpo: con un nivel le alcanza
/* papalote que se abre al volar */
function makeKite(root) {
  const kite = new Geo();
  kite.add(prism([[0, .95], [.85, .1], [0, .1]], .05), '#ffc42e', [0, 0, 0], { shade: 1 }); kite.add(prism([[0, .95], [-.85, .1], [0, .1]], .05), '#ff4f79', [0, 0, 0], { shade: 1 }); kite.add(prism([[0, .1], [.85, .1], [0, -1.1]], .05), '#ff7a4d', [0, 0, 0], { shade: 1 }); kite.add(prism([[0, .1], [0, -1.1], [-.85, .1]], .05), '#14b1a8', [0, 0, 0], { shade: 1 });
  kite.add(box(.05, 2.1, .06, .01), '#fff6e4', [0, -.07, -.03], { shade: 1 }); kite.add(box(1.72, .05, .06, .01), '#fff6e4', [0, .1, -.03], { shade: 1 });
  for (let i = 0; i < 5; i++) for (const k of [-1, 1]) kite.add(ball(1, 8), ['#ffc42e', '#14b1a8', '#ff4f79'][i % 3], [Math.sin(i * 1.4) * .12 + k * .08, -1.3 - i * .24, 0], { s: [.1, .06, .04], r: [0, 0, k * .5] });
  for (const k of [-1, 1]) kite.add(cyl(.012, .012, 1.5, 4), '#fff6e4', [k * .2, -.85, -.5], { r: [.85, 0, k * .12] });
  const kiteM = kite.mesh(); kiteM.position.set(0, 2.15, -.35); kiteM.rotation.x = -1.05; kiteM.scale.setScalar(.8); kiteM.visible = false; root.add(kiteM); return kiteM;
}
function sculptLotl(s) {
  const F = FITS[s.fit], coat = COAT[s.coat];
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const col = Object.fromEntries(['skin', 'back', 'belly', 'gill', 'tip', 'iris', 'scarf', 'bag', 'c1', 'c2'].map(k => [k, C3(s[k])])), blush = mix3(col.skin, C3('#ff4f78'), .6), glow = s.gillGlow || 0, dark = C3('#24142b'), white = [1, 1, 1];

  /* Torso con traje, correa y collar de bufanda */
  const trunk = (x, y, z) => { const ax = Math.abs(x); let d = ell(x, y, z, 0, .25, 0, .29, .34, .255); d = fuse(d, ell(ax, y, z, .14, .03, 0, .135, .12, .14), .1); d = fuse(d, ell(ax, y, z, .17, .42, 0, .12, .1, .12), .1); d = fuse(d, cap(x, y, z, [0, .08, .1], [0, .12, .25], .17, .12), .12); return fuse(d, cap(x, y, z, [0, .45, 0], [0, .62, 0], .17, .15), .08); };
  const wears = (x, y, z) => {
    const ax = Math.abs(x), front = z < 0; if (F) return F.wears(x, y, z);
    switch (s.fit) {
      case 'cartero': return y > .1 && y < .52 && (!front || ax > .045 + Math.max(0, y - .36) * .5);
      case 'overol': return y < .27 || (front && y < .42 && ax < .15) || (y < .56 && Math.abs(ax - .15) < .038);
      case 'piloto': return y > .07 && y < .54 && (!front || ax > .07 + Math.max(0, y - .3) * .4);
      case 'bordado': return y > .04 && y < .55;
      default: return y > .02 && y < .55 && (!front || ax > .1 + (.5 - y) * .12);
    }
  };
  const strap = (x, y, z) => s.free ? 1 : Math.abs((x * .64 + (y - .3) * .77)) - .03;
  // grosor de la ropa y de la correa, con el borde en rampa para que el relieve no salga dentado
  const R = .013, NEAR = [[0, 0, 0], [R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, 0, R], [0, 0, -R]];
  const torsoF = (x, y, z) => { const o = trunk(x, y, z); if (Math.abs(o) > .065) return o; let t = 0; for (const n of NEAR) if (wears(x + n[0], y + n[1], z + n[2])) t += .02 / 7; return o - Math.max(t, .036 * sstep(.018, -.012, strap(x, y, z))); };
  const torsoL = (x, y, z) => trunk(x, y, z) - .036 * sstep(.018, -.012, strap(x, y, z));
  const cloth = (x, y, z) => {
    const ax = Math.abs(x), fr = z < 0, a = Math.atan2(x, -z), dot = (px, py, r) => fr && Math.hypot(x - px, y - py) < r; if (F) return F.cloth(x, y, z, col, ax, fr);
    switch (s.fit) {
      case 'cartero': if (y < .142 || y > .485) return col.c2; if (dot(.075, .22, .021) || dot(.075, .31, .021) || dot(.075, .4, .021)) return col.c2; return fr && Math.abs(x + .17) < .055 && Math.abs(y - .36) < .012 ? col.c2 : mix3(mix3(col.c1, dark, .3), col.c1, sstep(.08, .4, y));
      case 'overol': if (dot(.15, .4, .03) || dot(-.15, .4, .03)) return col.c2; if (fr && ax < .085 && y > .24 && y < .345) return ax > .07 || y < .255 ? C3('#f5d9a0') : mix3(col.c1, white, .12); return mix3(mix3(col.c1, dark, .25), col.c1, sstep(-.05, .3, y));
      case 'piloto': if (y < .115) return mix3(col.c1, dark, .45); if (fr && ax < .115 + Math.max(0, y - .3) * .4 || y > .47) return col.c2; return mix3(mix3(col.c1, dark, .35), col.c1, sstep(.1, .42, y));
      case 'bordado': { const band = (c, w, h1, h2, k) => Math.abs(y - c - Math.abs(((a * k / Math.PI + 9) % 1) - .5) * w) < h1 ? h2 : null; return band(.06, .05, .014, col.c2, 7) || band(.1, .05, .012, C3('#1d8f86'), 7) || band(.38, .06, .014, C3('#8a3fa8'), 6) || (Math.hypot(((a * 5 / Math.PI + 9) % 1 - .5) * .17, y - .27) < .033 ? col.c2 : Math.hypot(((a * 5 / Math.PI + 9.5) % 1 - .5) * .17, y - .25) < .022 ? C3('#ff9a12') : mix3(mix3(col.c1, C3('#d9b9a0'), .35), col.c1, sstep(.02, .3, y))); }
      default: { const u = (a * 4.2 + 40) % 1 - .5, w = (y * 8.5 + Math.floor(a * 4.2 + 40) * .37) % 1 - .5; return Math.hypot(u * .55, w) < .13 ? [...col.c2, 1.1] : y < .055 || fr && ax < .125 + (.5 - y) * .12 ? col.tip : mix3(col.c1, C3('#3a3486'), sstep(.1, .5, y)); }
    }
  };
  joint(body, [0, 0, 0], b => {
    b.sculpt(torsoF, (x, y, z) => {
      if (strap(x, y, z) < .004) return mix3(col.bag, white, .1 * sstep(.03, 0, Math.abs(x * .64 + (y - .3) * .77)));
      if (wears(x, y, z)) return cloth(x, y, z);
      const sk = mix3(col.skin, col.back, sstep(-.05, .22, z) * .8); const sb = mix3(sk, col.belly, sstep(.17, .11, Math.hypot(x, (y - .2) * .75)) * sstep(.02, -.1, z)); return coat ? coat('body', x, y, z, sb, col) : sb;
    }, [-.42, -.14, -.38], [.42, .72, .46], .0145, torsoL);
    // bufanda con pliegues
    b.sculpt((x, y, z) => { const a = Math.atan2(x, z), r = Math.hypot(x, z * 1.05), yy = y - .535 + Math.cos(a) * .02; return (Math.hypot(r - .2, yy * .82) - .068 - Math.sin(a * 7 + yy * 26) * .008) * .8; }, (x, y, z) => mix3(mix3(col.scarf, dark, .28), col.scarf, sstep(.46, .57, y + Math.sin(Math.atan2(x, z) * 7 + (y - .535) * 26) * .025)), [-.32, .42, -.32], [.32, .65, .32], .02);
    if (PACK[s.pack]) { PACK[s.pack](b, s); return; }
    // mochila: cuerpo, tapa, bolsillo, hebillas, costuras y cartas
    const bag = s.bag, light = '#' + lin(s.bag).lerp(lin('#ffffff'), .06).convertLinearToSRGB().getHexString();
    b.add(box(.46, .37, .2, .075), bag, [0, .2, .345], { shade: .7 }); b.add(box(.49, .2, .225, .07), light, [0, .31, .35], { shade: .85 }); b.add(box(.3, .16, .09, .04), light, [0, .12, .445], { shade: .8 });
    for (const k of [-1, 1]) { b.add(box(.045, .24, .03, .012), bag, [k * .13, .245, .47], { shade: 1 }); b.add(box(.07, .055, .03, .014), '#ffd24a', [k * .13, .185, .482], { shade: .85 }); b.add(box(.1, .24, .13, .04), bag, [k * .255, .14, .36], { shade: .75 }); }
    for (let i = 0; i < 11; i++) b.add(slab(.022, .008, .008), '#f5d9a0', [-.2 + i * .04, .222, .466], { shade: 1 });
    b.add(box(.3, .23, .03, .012), '#fffaf0', [.05, .45, .3], { r: [-.1, 0, -.2], shade: .95 }); b.add(box(.27, .21, .03, .012), '#ffe2c2', [-.08, .43, .335], { r: [-.1, 0, .17], shade: .95 });
    b.add(box(.06, .07, .034, .01), s.scarf, [.135, .515, .3], { r: [-.1, 0, -.2], shade: 1 }); b.add(cyl(.032, .032, .036, 14), '#d81b55', [-.08, .47, .335], { r: [Math.PI / 2 - .1, 0, 0], shade: 1 });
    b.tube([[-.12, .4, .35], [-.1, .47, .39], [.1, .47, .39], [.12, .4, .35]], .022, .022, bag, bag, { seg: 10 });
  });
  const tails = [[.13, -.35], [.03, .15]].map(([x, rz], i) => { const g = joint(body, [x, .53, .19], b => b.sculpt((px, py, pz) => { const w = .052 + pz * .05, wav = Math.sin(pz * 14 + i) * .012; return Math.max(Math.abs(px) - w, Math.abs(py - wav) - .016, pz - .36 + i * .05, -pz - .02) * .7; }, (px, py, pz) => pz > .25 - i * .05 && pz < .29 - i * .05 ? C3('#fff6e4') : mix3(col.scarf, dark, .12 + .1 * Math.sin(pz * 14 + i)), [-.1, -.06, -.05], [.1, .06, .4], .0145)); g.rotation.z = rz; return g; });

  /* Cabeza: cráneo, hocico y mejillas fundidos, con aleta en la nuca */
  const head = new T.Group(); head.position.set(0, .6, -.02); body.add(head);
  const skull = s.screen ? botHead : (x, y, z) => { const ax = Math.abs(x); let d = ell(x, y, z, 0, .29, .01, .455, .335, .37); d = fuse(d, ell(x, y, z, 0, .165, -.19, .31, .155, .2), .12); d = fuse(d, ell(ax, y, z, .27, .16, -.13, .14, .115, .14), .1); d = fuse(d, ell(ax, y, z, .23, .42, -.22, .12, .06, .08), .09); d = fuse(d, ell(x, y, z, 0, .54, .2, .035, .13, .22), .07); return fuse(d, ell(ax, y, z, .4, .33, .05, .085, .16, .1), .07); };
  joint(head, [0, 0, 0], b => {
    b.sculpt(skull, (x, y, z) => {
      let c = mix3(col.skin, col.back, sstep(-.02, .34, z * .8 + (y - .3) * .55) * .85);
      const sp = coat ? 0 : spotted(x, y - .28, z) * sstep(-.14, .02, z + (y - .4) * .3); c = mix3(c, glow ? col.tip : mix3(col.back, dark, .12), sp * (glow ? .8 : .55));
      c = mix3(c, col.belly, sstep(.235, .155, y + Math.abs(x) * .12) * sstep(.12, -.08, z) * .95);
      c = mix3(c, blush, sstep(.105, .03, Math.hypot(Math.abs(x) - .335, (y - .185) * 1.25)) * sstep(0, -.1, z) * .28);
      c = mix3(c, col.gill, sstep(.52, .64, y) * sstep(.05, .0, Math.abs(x)) * .75); if (coat) { c = coat('head', x, y, z, c, col); return [c[0], c[1], c[2], c[3] || 0]; } return [...c, glow * sp * .7];
    }, [-.56, -.04, -.45], [.56, .72, .47], .0215);
    // boca sonriente con lengua, nariz y cejas
    const face = (x, y) => { let z = -.5; while (skull(x, y, z) > .002 && z < 0) z += .004; return z; };
    if (s.screen) { FINE = Math.min(1, DETAIL); dressHead(b, s, face); FINE = DETAIL; return; } // la cara va en la pantalla
    const mz = face(0, .15);
    b.sculpt((x, y, z) => Math.max(ell(x, y, z, 0, .175, mz + .004, .088, .07, .03), y - .176 - x * x * 2.4) * .8, (x, y, z) => mix3(C3('#7a1836'), C3('#ff7d92'), sstep(.142, .126, y + x * x * 3)), [-.12, .08, mz - .05], [.12, .22, mz + .06], .0085);
    b.tube([-1, -.6, 0, .6, 1].map(k => [k * .118, .178 + k * k * .034, face(k * .118, .178 + k * k * .034) - .003]), .0095, .0095, '#4a1a2c', '#4a1a2c', { seg: 16, rad: 6 });
    for (const k of [-1, 1]) { b.orb([k * .045, .248, face(k * .045, .248) + .002], [.0115, .009, .008], [0, 0, 0], () => mix3(col.back, dark, .5), 10); b.tube([-1, 0, 1].map(q => { const x = k * (.225 + q * .078), y = .44 + q * .03 + (1 - q * q) * .008; return [x, y, face(x, y) - .006]; }), .021, .01, '#' + lin(s.back).lerp(lin('#24142b'), .62).convertLinearToSRGB().getHexString(), s.back, { seg: 8, rad: 6 }); }
    FINE = Math.min(1, DETAIL); dressHead(b, s, face); FINE = DETAIL;
  });
  /* Mirada decidida: ojos rasgados, pupila alargada y párpado pesado; se cierran para parpadear */
  const EX = .222, EYY = .315, EZ = -.292, YAW = -.42;
  const led = s.screen ? ledFace(head, s) : null;
  const eyes = led ? led.eyes : joint(head, [0, EYY, 0], b => {
    for (const k of [-1, 1]) {
      const p = [k * EX, 0, EZ], r = [0, k * YAW, 0];
      b.orb(p, [.092, .08, .07], r, (x, y, z) => {
        const d = Math.hypot(x * 1.1, y * .96); if (z > -.1) return dark;
        if (d > .66) return mix3(C3('#f3ece0'), C3('#8d7f8c'), sstep(.05, .55, y) * .75 + sstep(.8, 1, d) * .5); // blanco, con sombra del párpado
        if (d > .56) return mix3(col.iris, dark, .85);
        if (Math.hypot(x / .17, y / .4) < 1) return [.004, .003, .008];
        return [...mix3(mix3(col.iris, dark, .55), col.iris, clamp(.55 - y * .9 + .09 * Math.sin(Math.atan2(y, x) * 18), 0, 1)), glow * .6 + .05];
      }, 44);
      const q = new V3(-.24 * .092, .16 * .08, -.97 * .071).applyEuler(new T.Euler(...r)); b.orb([p[0] + q.x, q.y, p[2] + q.z], [.0115, .0125, .006], r, () => [1, 1, 1, .6], 12);
    }
  }, EYE);
  if (!led) joint(head, [0, 0, 0], b => {
    for (const k of [-1, 1]) {
      const cs = Math.cos(k * YAW), sn = Math.sin(k * YAW);
      // párpado superior inclinado hacia la nariz y párpado inferior fino
      const edge = x => EYY + .022 + (k * x - EX) * .34, low = x => EYY - .05 + (k * x - EX) * .12;
      b.sculpt((x, y, z) => { const dx = x - k * EX, dz = z - EZ, e = ell(cs * dx - sn * dz, y - EYY, sn * dx + cs * dz, 0, 0, 0, .106, .095, .085); return Math.max(e, Math.min(edge(x) - y, y - low(x))); },
        (x, y, z) => y < EYY ? mix3(col.skin, col.back, .35) : y < edge(x) + .012 ? mix3(col.back, dark, .7) : mix3(col.skin, col.back, .55), [k * EX - .13, EYY - .12, EZ - .11], [k * EX + .13, EYY + .12, EZ + .11], .0065);
    }
  });

  /* Branquias: tres ramas por lado, cada una con su propio vaivén */
  const gills = [-1, 1].map(k => {
    const g = joint(head, [k * .41, .34, .06]); g.userData.twigs = [];
    [[.92, .43], [.24, .5], [-.4, .38]].forEach(([ang, len], n) => g.userData.twigs.push(joint(g, [0, (1 - n) * .085, .02 * n], b => {
      const at = t => { const a = ang + t * t * .5; return [k * Math.cos(a) * len * t, Math.sin(a) * len * t, .1 * t * t]; }, ps = [0, .25, .5, .75, 1].map(at);
      b.tube(ps, .05, .012, s.skin, s.gill, { seg: 14, rad: 9, glow1: glow * .6 });
      for (let i = 0; i < 15; i++) { const t = .16 + i * .058, p = at(Math.min(t, 1)), q = at(Math.min(t, 1) + .02), a = Math.atan2(q[1] - p[1], (q[0] - p[0]) * k), fl = (.15 - Math.abs(t - .5) * .12) * (1.05 - n * .08);
        for (const u of [-1, 1]) { const f = a + u * (1.02 - t * .35), e = [p[0] + k * Math.cos(f) * fl, p[1] + Math.sin(f) * fl, p[2] + .03], m = [p[0] + k * Math.cos(f + u * .25) * fl * .55, p[1] + Math.sin(f + u * .25) * fl * .55, p[2] + .035]; b.tube([p, m, e], .0135, .004, s.gill, s.tip, { seg: 5, rad: 5, bulge: .006, glow0: glow * .6, glow1: glow }); } }
    })));
    return g;
  });

  /* Brazos y piernas con codo y rodilla; manos y pies con dedos */
  const limbPaint = (x, y, z) => { const c = mix3(col.skin, col.back, sstep(-.04, .1, z) * .4); return coat ? coat('limb', x, y, z, c, col) : c; };
  const sleeve = { cartero: 0, overol: 0, piloto: 1, bordado: 1, estrellas: 1 }[s.fit] || F && F.sleeve, pants = s.fit === 'overol' || !!F && F.pants;
  const arms = [-1, 1].map(k => {
    const a = joint(body, [k * .235, .42, 0], b => b.sculpt((x, y, z) => { let d = cap(x, y, z, [0, 0, 0], [k * .03, -.15, 0], .078, .062); if (sleeve && y > -.105) d -= .02; return d; }, (x, y, z) => sleeve && y > -.112 ? (y < -.082 ? (s.fit === 'piloto' ? mix3(col.c1, dark, .4) : col.c2) : mix3(col.c1, dark, .08)) : limbPaint(x, y, z), [-.14, -.25, -.13], [.14, .13, .13], .0155));
    const f = joint(a, [k * .03, -.15, 0], b => b.sculpt((x, y, z) => { let d = cap(x, y, z, [0, 0, 0], [0, -.1, 0], .062, .05); d = fuse(d, ell(x, y, z, 0, -.145, 0, .056, .058, .062), .04); for (let i = 0; i < 3; i++) d = fuse(d, cap(x, y, z, [0, -.16, (i - 1) * .034], [k * -.008, -.222, (i - 1) * .056], .021, .019), .022); return fuse(d, cap(x, y, z, [0, -.13, -.04], [k * -.03, -.168, -.09], .021, .018), .025); }, (x, y, z) => mix3(limbPaint(x, y, z), col.belly, sstep(-.185, -.235, y) * .6), [-.1, -.27, -.13], [.1, .08, .12], .0125));
    a.userData.bend = f; return a;
  });
  const legs = [-1, 1].map(k => {
    const a = joint(body, [k * .14, .02, 0], b => b.sculpt((x, y, z) => cap(x, y, z, [0, 0, 0], [0, -.15, 0], .118, .086) - (pants ? .012 : 0), (x, y, z) => pants ? mix3(F && F.leg ? C3(F.leg) : col.c1, dark, .15) : limbPaint(x, y, z), [-.17, -.27, -.17], [.17, .16, .17], .0175));
    const f = joint(a, [0, -.15, 0], b => b.sculpt((x, y, z) => { let d = cap(x, y, z, [0, 0, 0], [0, -.12, 0], .086, .072) - (pants && y > -.07 ? .014 : 0); d = fuse(d, ell(x, y, z, 0, -.17, -.045, .088, .052, .125), .05); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * .05; d = fuse(d, cap(x, y, z, [q * .8, -.178, -.11], [q * 1.45, -.188, -.2 + Math.abs(q) * .35], .027, .023), .024); } return Math.max(d, -.222 - y); }, (x, y, z) => pants && y > -.073 ? (y < -.04 ? mix3(col.c1, white, .35) : mix3(col.c1, dark, .15)) : mix3(limbPaint(x, y, z), col.belly, sstep(-.15, -.21, z) * .55), [-.15, -.25, -.26], [.15, .1, .12], .0155));
    a.userData.bend = f; return a;
  });

  /* Cola en tres tramos encadenados con aleta translúcida */
  const tail = []; let parent = body;
  [[[0, .11, .2], .135, .105, .2], [[0, .035, .2], .105, .07, .2], [[0, .035, .2], .07, .014, .25]].forEach(([p, r0, r1, len], i) => {
    const g = joint(parent, p, b => b.sculpt((x, y, z) => { let d = cap(x, y, z, [0, 0, 0], [0, .03, len], r0, r1); const t = clamp((z + i * .2) / .65, 0, 1), top = .12 + Math.sin(t * Math.PI) * .13, fin = Math.max(Math.abs(x) - lerp(.022, .01, Math.abs(y) / .25), y - top * (i === 2 ? Math.sqrt(Math.max(0, 1 - (z / (len + .06)) ** 2)) : 1), -y - top * .72 * (i === 2 ? Math.sqrt(Math.max(0, 1 - (z / (len + .06)) ** 2)) : 1), -z + (i ? -.02 : .03), z - len - (i === 2 ? .06 : .02)); return fuse(d, fin * .8, .035); }, (x, y, z) => { const e = sstep(.07, .2, Math.abs(y)); const tc = mix3(col.skin, col.back, .55); return [...mix3(coat ? coat('tail', x, y, z, tc, col) : tc, mix3(col.gill, col.tip, sstep(.12, .25, Math.abs(y)) * .7), e), glow * e * .7]; }, [-.17, -.22, -.15], [.17, .29, len + .12], .018));
    tail.push(g); parent = g;
  });

  const kiteM = makeKite(root);
  root.scale.setScalar(1.12);
  return { shine: s.shine, led, root, body, head, eyes, gills, arms, legs, tail, tails, kite: kiteM, ph: 0, flip: 0, blink: 2 };
}

/* Lo que cada quien lleva en la cabeza */
function dressHead(b, s) {
  const c1 = C3(s.c1), dk = C3('#24142b'), gold = C3('#ffd24a');
  const hat = s.hat || s.fit;
  if (hat === 'gorro') { // gorro tejido con pompón
    b.sculpt((x, y, z) => { const r = Math.hypot(x, (z - .03) * 1.12), rib = Math.sin(Math.atan2(x, z) * 22) * .006; return fuse(Math.max(ell(x, y, z - .03, 0, .5, 0, .37, .36, .33) - rib, .5 - y), Math.max(Math.abs(r - .37) - .05 - rib, Math.abs(y - .51) - .065), .03) * .9; }, (x, y, z) => y < .58 ? C3('#ffffff') : Math.abs((y * 9) % 1 - .5) < .22 ? C3('#e0334f') : c1, [-.5, .38, -.44], [.5, .95, .48], .0195);
    b.leaves([0, .93, .03], [.12, .12, .12], 90, .1, ['#ffffff', '#dcefff'], { sway: .01, min: -1 }); return;
  }
  if (hat === 'magma') { for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * .42, h = .3 - Math.abs(i - 3) * .05; crystal(b, Math.sin(a) * .33, .5, .04 + Math.cos(a) * .3, .055, h, i % 2 ? '#ffb03a' : '#ff5a1c', Math.cos(a) * .3, -Math.sin(a) * .3, 1.1); } b.add(ring(.35, .04, 26), '#2e2428', [0, .52, .02], { r: [Math.PI / 2, 0, 0], s: [1, .9, 1] }); return; }
  if (hat === 'cartero') {
    const tilt = (x, y, z) => [x, (y - .56) * .985 + (z - .05) * .17, (z - .05) * .985 - (y - .56) * .17];
    b.sculpt((x, y, z) => { const [a, q, c] = tilt(x, y, z); let d = fuse(ell(a, q, c, 0, .095, .02, .3, .115, .28), Math.max(Math.hypot(a, c * 1.06) - .262, Math.abs(q) - .06), .05); const v = Math.max(ell(a, q, c, 0, .01, -.16, .25, .05, .24), -ell(a, q, c, 0, -.045, -.12, .27, .055, .26), c + .05); return Math.min(d, v); },
      (x, y, z) => { const [a, q, c] = tilt(x, y, z); if (c < -.275 || (c < -.24 && q < .015)) return mix3(c1, dk, .55); return Math.abs(q) < .032 ? gold : mix3(mix3(c1, dk, .25), c1, sstep(0, .15, q)); }, [-.35, .4, -.42], [.35, .82, .4], .0175);
    b.add(box(.13, .09, .03, .012), '#fffaf0', [0, .69, -.235], { r: [.35, 0, 0], shade: 1 }); b.add(prism([[-.055, .035], [.055, .035], [0, -.02]], .04), '#e0334f', [0, .69, -.238], { r: [.35, 0, 0], shade: 1 });
  } else if (s.fit === 'overol') {
    b.sculpt((x, y, z) => { const r = Math.hypot(x, z - .03), w = Math.sin(Math.atan2(x, z) * 3) * .018, brim = Math.max(r - .66, Math.abs(y - .53 - w + r * .06) - .018) * .85, crown = Math.max(ell(x, y, z - .03, 0, .58, 0, .31, .25, .3), .5 - y); return fuse(brim, crown, .05); },
      (x, y, z) => { const r = Math.hypot(x, z - .03), weave = .5 + .5 * Math.sin(r * 95) * Math.sin(Math.atan2(x, z) * 34); if (y > .575 && y < .65 && r < .34) return C3('#d8304a'); return mix3(C3('#dfa945'), C3('#ffe29a'), weave * .7 + (r > .62 ? -.4 : .1)); }, [-.7, .42, -.66], [.7, .87, .72], .0225);
    flower(b, [.25, .65, -.17], .11, '#ffffff', '#ffc42e', [0, -.9, 0]); b.add(ball(1, 10), '#4f9e45', [.31, .6, -.08], { s: [.03, .04, .1], r: [.3, .5, 0] });
  } else if (s.fit === 'piloto') {
    const skull = (x, y, z) => ell(x, y, z, 0, .3, .03, .475, .36, .385);
    b.sculpt((x, y, z) => Math.max(skull(x, y, z), .43 - y + z * -.16), (x, y, z) => Math.abs(y - .455 - z * .16) < .02 || Math.abs(x) < .012 ? C3('#f5d9a0') : mix3(mix3(c1, dk, .3), c1, sstep(.4, .65, y)), [-.52, .3, -.42], [.52, .7, .46], .0195);
    b.add(ring(.425, .03, 34), '#3a2430', [0, .51, .03], { r: [Math.PI / 2 - .1, 0, 0], s: [1.02, .86, 1.5], shade: 1 });
    for (const k of [-1, 1]) { const r = [1.12, 0, 0], p = [k * .155, .575, -.3]; b.add(cyl(.145, .155, .09, 26), '#d99a2e', p, { r: [-Math.PI / 2 + .45, 0, 0], shade: .8 }); b.orb([p[0], p[1] + .02, p[2] - .035], [.12, .12, .045], [-.45, 0, 0], (x, y) => [...mix3(C3('#1d7fb8'), C3('#c8fbff'), sstep(-.4, .8, y + x * .5)), .25], 24); b.orb([p[0] - .04, p[1] + .07, p[2] - .058], [.03, .018, .008], [-.45, 0, .5], () => [1, 1, 1, .7], 10); }
    b.add(box(.06, .04, .06, .015), '#d99a2e', [0, .575, -.33], { shade: .8 });
  } else if (s.fit === 'bordado') {
    const cs = [['#ff5d8f', '#ffe08a'], ['#ffffff', '#ffc42e'], ['#8a3fa8', '#ffd24a'], ['#ff8a2a', '#fff0b0']];
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + .1; b.add(ball(1, 8), i % 2 ? '#4fae57' : '#2f8d55', [Math.cos(a) * .37, .49 + Math.sin(i * 2) * .02, .03 + Math.sin(a) * .31], { s: [.035, .028, .085], r: [.4 * Math.sin(i), -a + .5, 0] }); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU - Math.PI / 2, big = i === 0 || i % 3 === 0 ? 1.3 : .95; for (const l of [0, 1]) flower(b, [Math.cos(a) * (.375 + l * .022), .53 + l * .015 + (i === 0 ? .03 : 0), .03 + Math.sin(a) * (.325 + l * .022)], .098 * big * (1 - l * .35), cs[(i + l) % 4][0], cs[i % 4][1], [-.35 * Math.sin(-a), Math.PI / 2 - a, l * .4]); }
  } else {
    // diadema de luna y antenas luminosas
    b.add(ring(.4, .024, 34), '#ffe98a', [0, .5, .0], { r: [Math.PI / 2 + .06, 0, 0], s: [1, .93, 1], glow: .35, shade: 1 });
    b.sculpt((x, y, z) => Math.max(ell(x, y, z, 0, .615, -.31, .098, .098, .03), -(Math.hypot(x - .042, y - .64) - .078)), () => [...C3('#fff0a0'), .9], [-.13, .48, -.37], [.13, .75, -.25], .011);
    for (const k of [-1, 1]) { b.tube([[k * .14, .56, -.1], [k * .2, .74, -.16], [k * .31, .8, -.26]], .016, .008, s.skin, s.tip, { seg: 10, glow1: .8 }); b.orb([k * .315, .8, -.27], [.042, .042, .042], [0, 0, 0], () => [...C3('#b8fff4'), 1.3], 16); }
  }
}

/* Animación por estados; cada pieza se acerca con suavidad a su pose */
function animLotl(L, mode, t, dt, speed = 14) {
  L.ph += dt * (7 + speed * .42);
  const p = L.ph, s = Math.sin(p), c = Math.cos(p), k = mode === 'run' ? 34 : 16, wave = Math.sin(t * .9) > 0;
  let by = .405, brx = 0, brz = 0, bry = 0, hrx = 0, hry = 0, hrz = 0, a = [0, 0], az = [.15, .15], el = [.3, .3], l = [0, 0], kn = [-.08, -.08], tw = .35, ts = 2.4, trx = .05, g = Math.sin(t * 2.6) * .1, fl = .12, lid = 1;
  if (mode === 'idle') {
    by += Math.sin(t * 2.6) * .016; brz = Math.sin(t * 1.3) * .035; hry = Math.sin(t * .8) * .22; hrz = Math.sin(t * 1.3 + .6) * .07; a = wave ? [.15, 2.7] : [.12, .12]; az = wave ? [.2, .5 + Math.sin(t * 9) * .25] : [.2, .2]; el = wave ? [.4, .45] : [.4, .4];
  } else if (mode === 'run') {
    by += Math.abs(c) * .1 - .01; brx = -.2; bry = s * .16; brz = s * .05; hrx = .13; hry = -s * .1; a = [s * 1.05, -s * 1.05]; el = [1.35 + s * .3, 1.35 - s * .3]; l = [-s * 1.05 + .15, s * 1.05 + .15]; kn = [-.25 - Math.max(0, -c) * 1.35, -.25 - Math.max(0, c) * 1.35]; tw = .5; ts = p / Math.max(t, .01); g = -.22 + Math.sin(p * 2) * .16; fl = .5; trx = .12;
  } else if (mode === 'surf') {
    by = .35 + Math.sin(t * 5) * .018; brx = -.2; brz = Math.sin(t * 2.3) * .09; hry = .55; hrx = .1; a = [.2, .2]; az = [1.35 + Math.sin(t * 3) * .18, 1.2 - Math.sin(t * 3) * .18]; el = [.25, .35]; l = [.75, -.12]; kn = [-.62, -.5]; g = -.2 + Math.sin(t * 7) * .12; fl = .55;
  } else if (mode === 'jump') {
    by += .08; brx = -.1; a = [2.5, 2.5]; az = [.5, .5]; l = [1, -.3]; kn = [-1.25, -.7]; trx = -.4; g = .4; fl = -.3;
  } else if (mode === 'slide') {
    by = .24; brx = -1.42; hrx = 1.05; a = [2.9, 2.9]; az = [.25, .25]; el = [.1, .1]; l = [-.25 + s * .3, -.25 - s * .3]; kn = [-.3, -.3]; tw = .7; ts = 9; g = -.45; fl = .3;
  } else if (mode === 'fly') {
    by = .6; brx = -.45 + Math.sin(t * 3) * .08; brz = Math.sin(t * 2) * .12; hrx = .3; a = [2.8, 2.8]; az = [.3, .3]; el = [.15, .15]; l = [-.4 + Math.sin(t * 5) * .25, -.4 - Math.sin(t * 5) * .25]; kn = [-.6, -.6]; g = -.3; fl = .5;
  } else if (mode === 'nada') { // nado de crol con patada y cola ondulante
    by = .62; brx = -1.2 + Math.sin(t * 5) * .07; bry = Math.sin(t * 5) * .22; brz = Math.sin(t * 2.5) * .1; hrx = .85; hry = -Math.sin(t * 5) * .12; a = [1.5 + Math.sin(t * 5) * 1.35, 1.5 - Math.sin(t * 5) * 1.35]; az = [.35, .35]; el = [.35 - Math.cos(t * 5) * .3, .35 + Math.cos(t * 5) * .3]; l = [Math.sin(t * 12) * .42, -Math.sin(t * 12) * .42]; kn = [-.28, -.28]; tw = .75; ts = 7; g = -.35; fl = .55; trx = 0;
  } else if (mode === 'glide') { // baja de pie, colgado del papalote, con las piernas listas para correr
    by = .5; brx = .06 + Math.sin(t * 2.2) * .05; brz = Math.sin(t * 1.8) * .07; hrx = -.04; hry = Math.sin(t * 1.2) * .14; a = [2.95, 2.95]; az = [.24, .24]; el = [.12, .12]; l = [.28 + Math.sin(t * 3) * .14, .1 - Math.sin(t * 3) * .14]; kn = [-.42, -.28]; g = -.12; fl = .3; tw = .4;
  } else if (mode === 'fiesta') {
    by += Math.abs(Math.sin(t * 5.2)) * .17; bry = Math.sin(t * 2.6) * .35; brz = Math.sin(t * 5.2) * .12; hrz = -Math.sin(t * 5.2) * .16; hrx = -.12; a = [2.85, 2.85]; az = [.32, .32]; el = [.25, .25]; l = [Math.max(0, Math.sin(t * 5.2)) * .9, Math.max(0, -Math.sin(t * 5.2)) * .9]; kn = [-.5, -.5]; g = Math.sin(t * 10) * .3; tw = .6; ts = 8;
  } else if (mode === 'dead') {
    by = .2; brx = 1.45; a = [2.2, 2.2]; az = [.9, .9]; l = [.5, .2]; kn = [-.6, -.2]; g = .5; lid = .16;
  }
  const d = (o, key, v) => { o[key] = damp(o[key], v, k, dt); };
  d(L.body.position, 'y', by); d(L.body.rotation, 'x', brx); d(L.body.rotation, 'y', bry); d(L.body.rotation, 'z', brz);
  d(L.head.rotation, 'x', hrx); d(L.head.rotation, 'y', hry); d(L.head.rotation, 'z', hrz);
  [0, 1].forEach(i => {
    const sd = i ? 1 : -1;
    d(L.arms[i].rotation, 'x', a[i]); d(L.arms[i].rotation, 'z', sd * az[i]); d(L.arms[i].userData.bend.rotation, 'x', el[i]); d(L.legs[i].rotation, 'x', l[i]); d(L.legs[i].userData.bend.rotation, 'x', kn[i]);
    d(L.gills[i].rotation, 'z', sd * g); d(L.gills[i].rotation, 'y', -sd * Math.abs(g) * .5);
    L.gills[i].userData.twigs.forEach((w, n) => { w.rotation.z = sd * Math.sin(t * 3.1 + n * 1.1 + i) * .06; w.rotation.y = -sd * (.1 + Math.sin(t * 2.3 + n * .9) * .09); });
    L.tails[i].rotation.x = damp(L.tails[i].rotation.x, (fl > .2 ? -.1 : 1.05) - fl * .25 + Math.sin(t * (fl > .2 ? 13 : 2.5) + i * 1.3) * (fl > .2 ? .22 : .05), 14, dt); L.tails[i].rotation.y = Math.sin(t * 5 + i) * .12;
  });
  L.tail.forEach((q, i) => { q.rotation.y = Math.sin(t * ts - i * .85) * tw * (.55 + i * .3); d(q.rotation, 'x', trx - i * .06); });
  L.blink -= dt; if (L.blink < -.14) L.blink = rnd(1.6, 4.2);
  L.eyes.scale.y = Math.min(lid, L.blink < 0 ? .1 + Math.abs(L.blink + .07) / .07 * .9 : 1);
}

/* ---------- Doña Zancuda: garza elegante, gruñona y con rebozo ---------- */
function makeHeron() {
  const root = new T.Group(), W = C3('#fbf8f2'), G = C3('#8ba0ba'), D = C3('#4a5a78'), K = C3('#262b42'), O = '#ff9d2e', shawl = C3('#b51e5c'), gold = C3('#ffd24a');
  const body = joint(root, [0, 1.35, 0], b => {
    const f = (x, y, z) => { let d = ell(x, y * .97 + z * .24, z * .97 - y * .24, 0, 0, 0, .385, .39, .6); d = fuse(d, cap(x, y, z, [0, .2, -.36], [0, .62, -.6], .2, .125), .16); d = fuse(d, cap(x, y, z, [0, .62, -.6], [0, .95, -.5], .12, .1), .07); return fuse(d, cap(x, y, z, [0, .95, -.5], [0, 1.2, -.45], .1, .11), .07); };
    b.sculpt(f, (x, y, z) => { const q = Math.sin(y * 34 + Math.sin(x * 22) * 1.6) * .5 + .5; let c = mix3(W, G, sstep(.02, .3, y * .5 + z * .55) * sstep(.5, .3, y)); c = mix3(c, D, q * .14 * sstep(.5, .2, y)); return Math.abs(x) < .035 && z < -.4 && y > .25 && Math.sin(y * 44) > .1 ? K : c; }, [-.48, -.52, -.82], [.48, 1.36, .78], .031);
    // rebozo con flecos y collar
    b.sculpt((x, y, z) => { const r = f(x, y, z), e = y + z * .42; return Math.max(r - .042 - Math.sin(Math.atan2(x, z) * 9) * .007, -.02 - e + Math.abs(x) * .12, e - .235); }, (x, y, z) => { const e = y + z * .42; return e < .03 || e > .2 ? gold : Math.abs(((Math.atan2(x, z) * 4 + 20) % 1) - .5) + Math.abs(e - .115) * 7 < .42 ? C3('#ff9fc4') : mix3(mix3(shawl, K, .2), shawl, sstep(0, .2, e)); }, [-.5, -.25, -.82], [.5, .72, .55], .026);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; let r = .2; while (r < .8) { const x = Math.sin(a) * r, z = Math.cos(a) * r, y = -.02 - z * .42 + Math.abs(x) * .12; if (f(x, y, z) > .04) break; r += .015; } const x = Math.sin(a) * r, z = Math.cos(a) * r, y = -.02 - z * .42 + Math.abs(x) * .12; b.tube([[x, y, z], [x * 1.04, y - .06, z * 1.04], [x * 1.05, y - .13, z * 1.05]], .014, .008, '#ffd24a', '#ff9fc4', { seg: 4, rad: 5 }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.orb([Math.sin(a) * .135, .78 + Math.cos(a) * .035, -.565 + Math.cos(a) * .13], [.03, .03, .03], [0, 0, 0], () => [1, .95, .88, .25], 12); }
    // plumas de la cola en abanico
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; b.tube([[u * .1, -.02, .45], [u * .24, -.12, .8], [u * .42, -.26 + Math.abs(u) * .05, 1.18 - Math.abs(u) * .12]], .05, .02, i % 2 ? '#8ba0ba' : '#6d82a0', '#262b42', { seg: 8, rad: 8, bulge: .045 }); }
  });
  const head = joint(body, [0, 1.2, -.46], b => {
    b.sculpt((x, y, z) => { const ax = Math.abs(x); let d = ell(x, y, z, 0, .02, 0, .215, .205, .255); d = fuse(d, ell(x, y, z, 0, -.02, -.2, .1, .085, .14), .08); d = fuse(d, ell(ax, y, z, .12, .12, -.14, .085, .035, .075), .035); return d; }, (x, y, z) => { const m = sstep(.06, .13, y + z * .22 + .02) * sstep(-.23, -.12, z); return mix3(mix3(W, C3('#ffc9a0'), sstep(.1, .02, Math.hypot(Math.abs(x) - .15, (y + .06) * 1.2, (z + .1) * .8)) * .7), K, m); }, [-.28, -.25, -.38], [.28, .28, .32], .019);
    const beak = (y0, up) => b.sculpt((x, y, z) => { const t = clamp((-z - .2) / .68, 0, 1), r = lerp(.082, .008, t ** .8), yy = y - y0 + t * t * .05; return Math.max(Math.hypot(x, yy * (up ? 1 : 1.25)) - r, up ? -yy : yy, z + .2, -z - .9) * .75; }, (x, y, z) => mix3(mix3(C3('#ff7a1f'), C3('#ffc04a'), sstep(-.1, .03, y)), C3('#7a2f1a'), sstep(-.72, -.88, z) * .8), [-.12, -.18, -.93], [.12, .1, -.15], .0155);
    beak(-.012, true); beak(-.03, false);
    for (const k of [-1, 1]) {
      b.orb([k * .145, .045, -.165], [.078, .082, .06], [0, k * -.62, 0], (x, y, z) => { const d = Math.hypot(x, y); return z > -.2 || d > .9 ? K : d < .36 ? [.005, .005, .01] : [...mix3(C3('#ff9d1e'), C3('#fff07a'), sstep(.3, .9, d)), .3]; }, 28);
      b.orb([k * .185, .08, -.215], [.014, .016, .008], [0, k * -.62, 0], () => [1, 1, 1, 1], 10);
      b.tube([[k * .045, .075, -.245], [k * .13, .118, -.245], [k * .225, .185, -.165]], .026, .014, '#262b42', '#262b42', { seg: 8, rad: 7 }); // ceño fruncido
      b.orb([k * .2, -.1, -.02], [.034, .042, .034], [0, 0, 0], () => [...gold, .3], 14);
      for (let i = 0; i < 2; i++) b.tube([[k * .04, .17, .1 + i * .04], [k * (.1 + i * .05), .27 - i * .03, .36], [k * (.13 + i * .09), .12 - i * .05, .68 - i * .08]], .032, .007, '#262b42', i ? '#8ba0ba' : '#4a5a78', { seg: 10, rad: 7, bulge: .012 });
    }
    b.tube([[0, .19, .05], [0, .34, .26], [0, .3, .62]], .036, .008, '#262b42', '#b51e5c', { seg: 12, rad: 7, bulge: .012 });
  });
  /* Alas con tres capas de plumas superpuestas */
  const wings = [-1, 1].map(k => joint(body, [k * .33, .13, -.02], b => {
    b.sculpt((x, y, z) => fuse(cap(x * k, y, z, [0, 0, 0], [.46, .03, -.08], .12, .075), cap(x * k, y, z, [.46, .03, -.08], [.98, 0, .02], .075, .03), .07), (x, y, z) => mix3(W, G, sstep(.1, .7, x * k) * .8), [k > 0 ? -.15 : -1.05, -.16, -.24], [k > 0 ? 1.05 : .15, .18, .18], .027);
    [[13, .5, .62, '#4a5a78', '#1d2136', 0], [11, .34, .5, '#7d93b0', '#4a5a78', .022], [9, .2, .4, '#e8edf3', '#8ba0ba', .044]].forEach(([n, len, sp, c0, c1, up]) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), x = .06 + t * .86, a = lerp(1.5, .22, t ** 1.5), L = len * (.75 + Math.sin(t * Math.PI * .75) * .6), z0 = -.04 + Math.sin(t * 2) * -.02, e = [k * (x + Math.cos(a) * L), up - .03, z0 + Math.sin(a) * L]; b.tube([[k * x, up, z0], [k * (x + Math.cos(a) * L * .5), up + .015, z0 + Math.sin(a) * L * .5], e], .03, .01, c0, c1, { seg: 6, rad: 7, bulge: .034 }); } });
  }));
  const legs = [-1, 1].map(k => joint(root, [k * .17, 1.1, .05], b => {
    b.tube([[0, .06, 0], [0, -.16, .01], [0, -.32, .02]], .1, .04, '#e8edf3', '#8ba0ba', { seg: 6, rad: 10 }); b.tube([[0, -.28, .02], [0, -.52, .06], [0, -.56, .06], [0, -1.02, 0]], .032, .028, O, '#e87a1c', { seg: 14, rad: 9 }); b.add(ball(1, 12), '#e87a1c', [0, -.54, .06], { s: [.048, .055, .048] });
    for (const [x, z] of [[-.16, -.26], [0, -.33], [.16, -.26], [0, .17]]) { b.tube([[0, -1.02, 0], [x * .55, -1.035, z * .55], [x, -1.06, z]], .03, .018, '#e87a1c', O, { seg: 6, rad: 7 }); b.tube([[x, -1.06, z], [x * 1.12, -1.07, z * 1.18]], .017, .003, '#262b42', '#262b42', { seg: 3, rad: 6 }); }
  }));
  root.scale.setScalar(.86); root.visible = false;
  return { root, body, head, wings, legs, z: 12 };
}

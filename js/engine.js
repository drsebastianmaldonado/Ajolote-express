'use strict';
/* Motor: utilidades, materiales con mundo curvo, constructor de geometría, agua, cielo y paletas. */
const T = THREE;
const V3 = T.Vector3;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lin = hex => new T.Color(hex).convertSRGBToLinear();

/* Uniforms compartidos por todos los materiales */
const U = {
  uBend: { value: new T.Vector2(0, -.0011) },
  uGlow: { value: .2 },
  uTime: { value: 0 },
  uDist: { value: 0 },
  uRim: { value: new T.Color() },
  uDeep: { value: new T.Color() },
  uShal: { value: new T.Color() },
  uFoam: { value: new T.Color() },
  uHor: { value: new T.Color() },
  uCave: { value: 0 }, uLava: { value: 0 }, uErupt: { value: 0 }, uSand: { value: 0 }, uNeon: { value: 0 }, uSpace: { value: 0 }, uEcl: { value: new T.Vector3() }, // cuánto pesan la luz de la cueva y la del volcán
  uPit: { value: Array.from({ length: 5 }, () => new T.Vector2(1e9, 1e9)) }, // agujeros en el agua: metro donde empieza y donde termina
  uSea: { value: 0 } // 1 bajo el agua: la red de luz baja sobre todo
};

/* Curva el mundo en espacio de cámara: todo cae y gira hacia el horizonte */
const BEND = `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
float bz = max(0.0, -mvPosition.z - 6.0);
mvPosition.xy += uBend * bz * bz;
gl_Position = projectionMatrix * mvPosition;
`;

function bendy(mat, name, extra) {
  mat.customProgramCacheKey = () => 'bend-' + name;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { seaT: U.uTime, seaD: U.uDist });
    s.vertexShader = 'uniform vec2 uBend;\n' + s.vertexShader.replace('#include <project_vertex>', BEND);
    if (extra) extra(s);
  };
  return mat;
}

/* Material principal: color por vértice, luz propia (faroles) y borde iluminado */
const NOISE = `
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }
`;
/* Red de luz que hace la superficie al moverse */
const CAUS = `
float caus(vec2 p, float t){ p += vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t * 0.8)) * 0.75; float a = sin(p.x * 1.7 + t * 0.9) + sin(p.y * 1.9 - t * 1.1);
  p = mat2(0.8, 0.6, -0.6, 0.8) * p * 1.37; float b = sin(p.x * 1.5 - t) + sin(p.y * 1.8 + t * 0.7); return min(1.3, pow(max(0.0, 1.0 - abs(a) * 0.55), 7.0) + 0.75 * pow(max(0.0, 1.0 - abs(b) * 0.55), 7.0)); }
`;
/* Luces del entorno: cristales de colores a los lados y claros en el techo (cueva), arroyos de lava (volcán).
   w = posición en el mundo, n = normal en el mundo, z = metro del camino. js/luz.js usa las mismas posiciones */
const ENVL = `
vec3 gem(float i){ i = mod(i, 4.0); return i < 0.5 ? vec3(0.02, 0.55, 1.0) : i < 1.5 ? vec3(0.34, 0.12, 1.0) : i < 2.5 ? vec3(1.0, 0.09, 0.48) : vec3(0.05, 1.0, 0.45); }
vec3 neonCol(float i){ i = mod(i, 5.0); return i < 0.5 ? vec3(0.02, 0.70, 1.0) : i < 1.5 ? vec3(1.0, 0.05, 0.52) : i < 2.5 ? vec3(0.42, 0.10, 1.0) : i < 3.5 ? vec3(1.0, 0.50, 0.05) : vec3(0.05, 1.0, 0.50); }
vec3 neonLight(vec3 w, vec3 n, float z, float t){ float c = floor(z / 8.0), zc = (c + 0.5) * 8.0, win = smoothstep(4.5, 1.0, abs(z - zc)); vec3 sum = vec3(0.0);
  for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec3 d = vec3(s * 7.0, 3.2, zc) - vec3(w.x, w.y, z); float q = dot(d, d); sum += neonCol(c * 2.0 + (s > 0.0 ? 3.0 : 0.0)) * win * (0.35 + 0.65 * max(0.0, dot(n, d / sqrt(q + 0.01)))) * 4.2 / (1.0 + q * 0.085) * (0.82 + 0.18 * sin(t * 5.9 + c)); }
  return sum; }
vec3 envLight(vec3 w, vec3 n, float z, float t, float cave, float lava){ vec3 sum = vec3(0.0);
  if (cave > 0.0) { float c = floor(z / 11.0), zc = (c + 0.5) * 11.0, win = smoothstep(5.5, 1.5, abs(z - zc));
    for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec3 d = vec3(s * 6.6, 1.5, zc) - vec3(w.x, w.y, z); float q = dot(d, d); sum += gem(c * 3.0 + (s > 0.0 ? 1.0 : 0.0)) * win * (0.35 + 0.65 * max(0.0, dot(n, d / sqrt(q + 0.01)))) * 3.4 / (1.0 + q * 0.14) * (0.85 + 0.15 * sin(t * 1.3 + c * 2.0 + s)) * cave; }
    float k = floor(z / 27.0); vec2 p = vec2(w.x - sin(k * 2.4) * 3.0, z - (k + 0.5) * 27.0); sum += vec3(0.55, 0.78, 1.0) * smoothstep(3.4, 0.6, length(p)) * max(0.0, n.y * 0.8 + 0.2) * 0.95 * cave; }
  if (lava > 0.0) { float f = 0.82 + 0.18 * sin(z * 0.7 + t * 2.3) * sin(z * 0.31 - t * 1.7);
    for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec2 d = vec2(s * 6.95 - w.x, 0.35 - w.y); float q = dot(d, d); sum += vec3(1.0, 0.27, 0.04) * f * (0.3 + 0.7 * max(0.0, dot(n.xy, d / sqrt(q + 0.01)))) * 3.6 / (1.0 + q * 0.24) * lava; } }
  return sum; }
`;
/* Lo que cada material recibe de ese entorno: luz de color, vetas y grietas encendidas, y lava que fluye (glow > 2.5) */
const envMat = textured => `
  if (uCave + uLava > 0.0) { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz), eW = vec3(vW.xy, vW.z - seaD); totalEmissiveRadiance += diffuseColor.rgb * envLight(vW, nW, eW.z, seaT, uCave, uLava);
  ${textured ? `float dv = length(vViewPosition), far2 = 1.0 - smoothstep(30.0, 85.0, dv), side = smoothstep(4.9, 5.6, abs(vW.x)), lum = smoothstep(0.35, 0.12, dot(vColor, vec3(0.33))) * step(vGlow, 0.05);
    if (uCave > 0.0) { float a = n3(eW * vec3(0.55, 0.7, 0.55)), m = smoothstep(0.42, 0.62, n3(eW * 0.16 + 4.0)), wall = max(side, smoothstep(7.0, 9.0, vW.y)) * lum * far2;
      totalEmissiveRadiance += mix(vec3(0.04, 0.75, 0.9), vec3(0.5, 0.16, 1.0), n3(eW * 0.2)) * smoothstep(0.022, 0.0, abs(a - 0.5)) * m * wall * 0.7 * (0.75 + 0.25 * sin(seaT * 1.6 + eW.z * 0.5)) * uCave;
      float g = h3(floor(eW * 9.0)); totalEmissiveRadiance += vec3(0.6, 0.85, 1.0) * step(0.988, g) * wall * pow(0.5 + 0.5 * sin(seaT * 2.5 + g * 900.0), 6.0) * 1.1 * uCave; }
    if (uLava > 0.0) { float a = n3(vec3(eW.xz * 0.55, 3.0)) * 0.7 + n3(vec3(eW.xz * 1.5, 9.0)) * 0.3, crack = smoothstep(0.035, 0.0, abs(a - 0.5)) * smoothstep(0.75, 0.95, nW.y) * smoothstep(0.75, 0.35, vW.y) * side * step(vGlow, 0.05) * (1.0 - smoothstep(40.0, 100.0, dv));
      totalEmissiveRadiance += mix(vec3(1.0, 0.16, 0.01), vec3(1.0, 0.62, 0.12), crack) * crack * (1.1 + 0.4 * sin(seaT * 1.4 + eW.z * 0.4)) * uLava; }` : ''} }
  if (uSand + uNeon + uSpace > 0.0) { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz), eW = vec3(vW.xy, vW.z - seaD);
    if (uNeon > 0.0) totalEmissiveRadiance += diffuseColor.rgb * neonLight(vW, nW, eW.z, seaT) * uNeon;
  ${textured ? `float dv = length(vViewPosition), side = smoothstep(5.0, 5.6, abs(vW.x)), flat1 = smoothstep(0.85, 0.97, nW.y) * smoothstep(0.75, 0.4, vW.y) * side;
    if (uSand > 0.0) { vec2 q = eW.xz + vec2(n3(vec3(eW.xz * 0.35, 1.0)), n3(vec3(eW.xz * 0.35, 7.0))) * 2.2; float rip = sin(q.y * 5.2 + q.x * 1.6) * 0.5 + 0.5; diffuseColor.rgb *= 1.0 + (rip - 0.5) * 0.30 * flat1 * (1.0 - smoothstep(25.0, 60.0, dv)) * uSand; float g = h3(floor(eW * 14.0)); totalEmissiveRadiance += vec3(1.0, 0.9, 0.6) * step(0.991, g) * side * smoothstep(0.2, 0.5, dot(vColor, vec3(0.33))) * pow(0.5 + 0.5 * sin(seaT * 3.0 + g * 900.0), 8.0) * (1.0 - smoothstep(20.0, 45.0, dv)) * uSand; }
    if (uNeon > 0.0) { vec2 g = abs(fract(eW.xz * 0.5) - 0.5); float line = smoothstep(0.035 + dv * 0.0006, 0.0, min(g.x, g.y)) * flat1 * step(vGlow, 0.05); float run = pow(0.5 + 0.5 * sin(eW.z * 0.35 + seaT * 5.9), 6.0); totalEmissiveRadiance += mix(vec3(0.05, 0.55, 0.95), vec3(0.95, 0.10, 0.65), 0.5 + 0.5 * sin(eW.z * 0.06)) * line * (0.35 + 1.5 * run) * (1.0 - smoothstep(45.0, 100.0, dv)) * uNeon; }
    if (uSpace > 0.0) { float g = h3(floor(eW * 10.0)); totalEmissiveRadiance += mix(vec3(0.5, 0.7, 1.0), vec3(1.0, 0.7, 1.0), fract(g * 77.0)) * step(0.989, g) * side * pow(0.5 + 0.5 * sin(seaT * 2.0 + g * 900.0), 5.0) * (1.0 - smoothstep(25.0, 55.0, dv)) * uSpace; }` : ''} }
  ${textured ? `if (vGlow > 1.9 && vGlow < 2.3) { totalEmissiveRadiance -= vColor * vGlow * uGlow; vec3 nF = normalize((vec4(normal, 0.0) * viewMatrix).xyz); // fachada con ventanas
    if (abs(nF.y) < 0.5) { vec2 q = vec2(abs(nF.x) > 0.5 ? vP.z : vP.x, vP.y) / vec2(0.62, 0.74); vec2 c = floor(q), f = abs(fract(q) - 0.5); float h = h3(vec3(c, floor(dot(vColor, vec3(31.0))))), h4 = h3(vec3(c.yx + 5.0, 3.0)), lod = smoothstep(35.0, 95.0, length(vViewPosition)); float pane = step(f.x, 0.33) * step(f.y, 0.30), on = step(0.42, h) * (0.45 + 0.55 * h4) * step(0.04, abs(sin(seaT * 0.35 + h * 60.0))); vec3 wc = h4 < 0.45 ? vec3(1.0, 0.72, 0.36) : h4 < 0.75 ? vec3(0.25, 0.85, 1.0) : vec3(1.0, 0.25, 0.75); totalEmissiveRadiance += mix(wc * pane * on, vec3(0.16, 0.13, 0.17), lod) * 1.05; diffuseColor.rgb *= 1.0 - 0.3 * pane; } }` : ''}
  if (vGlow > 2.5) { float steep = step(abs((vec4(normal, 0.0) * viewMatrix).y), 0.75); vec2 q = mix(vP.xz * 1.3 + vec2(0.0, seaT * 0.35), vec2(vP.z * 2.3, vP.y * 0.6 + seaT * 1.7), steep); q += vec2(sin(q.y * 1.3 + seaT * 0.5), cos(q.x * 1.5 - seaT * 0.4)) * 0.35; float a = abs(sin(q.x * 2.1 + sin(q.y * 1.3)) + sin(q.y * 1.9 + cos(q.x * 1.7 + seaT * 0.3))), hot = smoothstep(1.5, 0.15, a); diffuseColor.rgb *= 0.2; totalEmissiveRadiance = mix(vColor * vec3(0.5, 0.4, 0.4), vColor * 1.1 + vec3(0.16, 0.2, 0.05), hot * hot); }
`;
// textured = textura pintada (madera, hierba, piedra); sin ella queda liso, para personajes y flores
const makeMat = (name, textured, shininess, o = {}) => bendy(new T.MeshPhongMaterial({ vertexColors: true, shininess, specular: o.specular || (textured ? 0x161616 : 0x1c1c1c) }), name, s => {
  s.vertexShader = 'uniform float uTime;\nattribute float glow;\nvarying float vGlow;\nvarying float vRim;\nvarying vec3 vP;\nvarying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    if (glow < 0.0) { float ph = position.x * 0.9 + position.z * 0.7 + modelMatrix[3].x; transformed.x += (sin(uTime * 1.7 + ph) + 0.4 * sin(uTime * 4.1 + ph * 2.3)) * glow; transformed.z += cos(uTime * 1.3 + ph * 1.4) * glow * 0.7; }`).replace(
    '#include <worldpos_vertex>',
    `#include <worldpos_vertex>
    vGlow = max(glow, 0.0); vP = position; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;
    vRim = pow(1.0 - abs(dot(normalize(-mvPosition.xyz), normalize(transformedNormal))), 3.0);`);
  s.fragmentShader = 'uniform float uGlow;\nuniform vec3 uRim;\nuniform float uSea, seaT, seaD, uCave, uLava, uSand, uNeon, uSpace;\nvarying float vGlow;\nvarying float vRim;\nvarying vec3 vP;\nvarying vec3 vW;\n' + CAUS + ENVL + (o.head || '') + (textured ? NOISE : '') + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + (textured ? `
      float fd = 1.0 - smoothstep(18.0, 70.0, length(vViewPosition));
      float tx = 0.0; if (fd > 0.0) tx = n3(vP * vec3(5.0, 14.0, 5.0)) * 0.5 * fd; tx += n3(vP * vec3(1.3, 2.2, 1.3)) * 0.5 + 0.25 * (1.0 - fd);
      diffuseColor.rgb *= 0.8 + 0.4 * tx;` : ''))
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * vGlow * uGlow + uRim * vRim * 0.24; if (uSea > 0.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(0.7, 1.0, 0.9) * caus(vec2(vW.x, vW.z - seaD) * 0.8 + vW.y * 0.3, seaT) * smoothstep(-0.25, 0.7, normal.y) * uSea;' + envMat(textured) + (o.skin ? 'totalEmissiveRadiance += vColor * (0.025 + vRim * 0.34);' : '') + (o.extra || ''));
});
const MAT = makeMat('main', true, 18), SOFT = makeMat('soft', false, 42);

/* ---------- Geometrías base (con caché) ---------- */
const geoCache = {};
const cached = (key, make) => geoCache[key] || (geoCache[key] = make());

function box(w, h, d, r = .06) {
  if (r <= .03) return slab(w, h, d); // piezas finas: sin bisel, mucho más ligeras
  return cached(`b${w},${h},${d},${r}`, () => {
    r = Math.min(r, w / 2, h / 2, d / 2) * .999;
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal;
    const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      let len = 0;
      for (let k = 0; k < 3; k++) {
        const t = p.array[i * 3 + k];
        v[k] = Math.sign(t) * (Math.abs(t) > .4 ? half[k] : half[k] - r);
        q[k] = clamp(v[k], -(half[k] - r), half[k] - r);
        len += (v[k] - q[k]) ** 2;
      }
      len = Math.sqrt(len) || 1;
      for (let k = 0; k < 3; k++) {
        const dir = (v[k] - q[k]) / len;
        p.array[i * 3 + k] = q[k] + dir * r;
        n.array[i * 3 + k] = dir;
      }
    }
    return g;
  });
}
const slab = (w, h, d, seg = 1) => cached(`s${w},${h},${d},${seg}`, () => new T.BoxGeometry(w, h, d, 1, 1, seg));
const cyl = (rt, rb, h, n = 8) => cached(`c${rt},${rb},${h},${n}`, () => new T.CylinderGeometry(rt, rb, h, n));
const ball = (r, n = 10) => cached(`o${r},${n}`, () => new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)));
const ring = (r, t, n = 16, arc = TAU) => cached(`t${r},${t},${n},${arc}`, () => new T.TorusGeometry(r, t, 6, n, arc));
const prism = (pts, depth) => cached(`p${pts},${depth}`, () => {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
});

/* Une muchas piezas de color en una sola malla (una sola llamada de dibujo) */
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.i = []; }
  add(geo, color, pos = [0, 0, 0], o = {}) {
    const { r = [0, 0, 0], s = 1, glow = 0, shade = .78 } = o;
    const g = geo, base = this.p.length / 3;
    const sc = Array.isArray(s) ? s : [s, s, s];
    const m = new T.Matrix4().compose(new V3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...r)), new V3(...sc));
    const nm = new T.Matrix3().getNormalMatrix(m);
    if (!g.boundingBox) g.computeBoundingBox();
    const y0 = g.boundingBox.min.y, dy = (g.boundingBox.max.y - y0) || 1;
    const c = lin(color), v = new V3(), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const k = lerp(shade, 1, (P.getY(i) - y0) / dy);
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r * k, c.g * k, c.b * k);
      this.g.push(glow);
    }
    if (g.index) for (const i of g.index.array) this.i.push(base + i); else for (let i = 0; i < P.count; i++) this.i.push(base + i);
    return this;
  }
  build() {
    const b = new T.BufferGeometry();
    b.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    b.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    b.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    b.setAttribute('glow', new T.Float32BufferAttribute(this.g, 1));
    b.setIndex(this.i);
    return b;
  }
  mesh(cast = true, mat = SOFT) {
    const m = new T.Mesh(this.build(), mat);
    m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }
}

/* ---------- Paletas de luz por zona ---------- */
const PALS = {
  dia: { top: '#1c8fd0', mid: '#74d3ea', hor: '#ffedcb', sun: '#fff3c9', key: '#fff0cf', hemi: '#bfeaff', gnd: '#6c9a72', deep: '#0a8f9d', shal: '#35cfc0', foam: '#eafff6', mount: '#3f8f9a', keyI: 1.02, hemiI: .68, glow: .12, night: 0, disc: [.28, .30, -1] },
  tarde: { top: '#5b3a94', mid: '#ff7a6c', hor: '#ffcf83', sun: '#fff0b0', key: '#ffd09c', hemi: '#ffc9c4', gnd: '#7a5a86', deep: '#1b6a8f', shal: '#3fb5b0', foam: '#ffe2b4', mount: '#7d3f7c', keyI: 1.02, hemiI: .62, glow: .4, night: .1, disc: [-.22, .12, -1] },
  noche: { top: '#0a0f36', mid: '#26317c', hor: '#5b62b5', sun: '#eef2ff', key: '#a9b9ff', hemi: '#7483dc', gnd: '#2a2f66', deep: '#102a60', shal: '#2c84b4', foam: '#b9e6ff', mount: '#1c235c', keyI: .66, hemiI: .62, glow: 1, night: 1, disc: [.3, .36, -1] },
  alba: { top: '#4a83d6', mid: '#f6a4c2', hor: '#ffe3d2', sun: '#fff6df', key: '#ffe0cf', hemi: '#ffd5e6', gnd: '#6d8fa0', deep: '#2393a6', shal: '#86ddd2', foam: '#ffffff', mount: '#7b74ae', keyI: .98, hemiI: .68, glow: .3, night: .15, disc: [-.3, .2, -1] }
};
for (const k in PALS) {
  const p = PALS[k];
  for (const n in p) if (typeof p[n] === 'string') p[n] = lin(p[n]);
  p.disc = new V3(...p.disc).normalize();
}

/* ---------- Escena ---------- */
const canvas = document.getElementById('lienzo');
// con WebGL 2 los bordes se suavizan en el acabado final (post.js); hacerlo también aquí sería pagarlo dos veces
const renderer = new T.WebGLRenderer({ canvas, antialias: typeof WebGL2RenderingContext === 'undefined', powerPreference: 'high-performance' });
renderer.outputEncoding = T.sRGBEncoding;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
scene.fog = new T.Fog(0xffffff, 38, 138);
const camera = new T.PerspectiveCamera(60, 1, .1, 400);
const world = new T.Group();   // todo lo que se queda atrás al correr
scene.add(world);

const hemi = new T.HemisphereLight(0xffffff, 0xffffff, .7);
const key = new T.DirectionalLight(0xffffff, 1);
key.position.set(-13, 26, 2); key.target.position.set(0, 0, -15);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -32, right: 32, top: 18, bottom: -18, near: 1, far: 70 });
key.shadow.bias = -.0012; key.shadow.normalBias = .03;
scene.add(hemi, key, key.target);
// luz suave de frente para que la cara luzca en el menú
const fill = new T.DirectionalLight(0xfff1e2, 0); fill.position.set(3, 4, -8); scene.add(fill);

/* ---------- Cielo: degradado, astro, nubes, estrellas y volcanes ---------- */
const skyU = {
  uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uHor: U.uHor, uSunC: { value: new T.Color() },
  uMount: { value: new T.Color() }, uNight: { value: 0 }, uDisc: { value: new V3(0, .2, -1) }, uTime: U.uTime, uCave: U.uCave, uLava: U.uLava, uErupt: U.uErupt, uSand: U.uSand, uNeon: U.uNeon, uSpace: U.uSpace, uEcl: U.uEcl,
  uInv: { value: new T.Matrix4() }, uCam: { value: new T.Matrix4() }
};
const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
  uniforms: skyU, depthWrite: false, // se pinta al final y solo donde no hay nada delante
  vertexShader: `uniform mat4 uInv, uCam; varying vec3 vD;
    void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); vec4 v = uInv * vec4(position.xy, 1.0, 1.0); vD = mat3(uCam) * (v.xyz / v.w); }`,
  fragmentShader: `uniform vec3 uTop, uMid, uHor, uSunC, uMount, uDisc, uEcl; uniform float uNight, uTime, uCave, uLava, uErupt, uSand, uNeon, uSpace; varying vec3 vD;
    float h(vec2 p){ return fract(sin(dot(mod(p, 289.0), vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float cloud(vec2 q){ return n(q * 1.4) * 0.52 + n(q * 3.1) * 0.27 + n(q * 6.7) * 0.14 + n(q * 14.0) * 0.07; }
    vec3 neonTop(float k){ return k < 0.34 ? vec3(0.1, 0.8, 1.0) : k < 0.67 ? vec3(1.0, 0.15, 0.65) : vec3(1.0, 0.7, 0.2); }
    float volcano(float a, float c, float w, float t){ float d = abs(mod(a - c + 3.14159, 6.28318) - 3.14159); return min(t, w * exp(-d * 4.2)); }
    void main(){
      vec3 d = normalize(vD); float e = d.y + 0.1; float a = atan(d.x, -d.z);
      vec3 c = mix(uHor, uMid, smoothstep(0.02, 0.34, e)); c = mix(c, uTop, smoothstep(0.26, 0.85, e));
      float s = dot(d, uDisc);
      c += uSunC * (pow(max(s, 0.0), 26.0) * 0.34 + pow(max(s, 0.0), 5.0) * 0.1);
      vec2 g = vec2(a * 42.0, d.y * 46.0), gi = floor(g), gf = fract(g) - 0.5;
      float st = step(0.9, h(gi)) * smoothstep(0.16, 0.0, length(gf + (h(gi + 7.0) - 0.5) * 0.5));
      c += st * uNight * smoothstep(0.1, 0.4, e) * (0.6 + 0.4 * sin(uTime * 2.0 + h(gi + 3.0) * 40.0));
      c = mix(c, uSunC, smoothstep(0.9935, 0.9942, s));
      if (uEcl.z > 0.5) { // eclipse: corona y la luna negra que cruza por delante
        float an = atan(d.y - uDisc.y, d.x - uDisc.x), ray = 0.72 + 0.28 * sin(an * 9.0 + sin(an * 4.0 + uTime * 0.3) * 1.6); c += vec3(1.0, 0.80, 0.55) * pow(max(s, 0.0), 150.0) * 1.15 * ray * uEcl.y; c += vec3(0.55, 0.65, 1.0) * pow(max(s, 0.0), 26.0) * 0.30 * uEcl.y;
        float s2 = dot(d, normalize(uDisc + vec3(uEcl.x, uEcl.x * 0.18, 0.0))); c = mix(c, mix(uTop * 0.8, vec3(0.012, 0.008, 0.035), uEcl.y), smoothstep(0.9932, 0.9939, s2) * mix(smoothstep(0.991, 0.996, s), 1.0, uEcl.y)); }
      vec2 q = d.xz / (abs(d.y) + 0.22); q.x += uTime * 0.012;
      float cl = cloud(q), lit = clamp((cl - cloud(q + uDisc.xz * vec2(0.16, -0.16) + vec2(0.0, 0.07))) * 5.0 + 0.55, 0.0, 1.0);
      float m = smoothstep(0.5, 0.64, cl) * smoothstep(0.1, 0.3, e);
      vec3 cc = mix(mix(uMid, uTop, 0.3) * 0.92 + 0.08, mix(uSunC, vec3(1.0), 0.5), lit);
      c = mix(c, cc * mix(1.0, 0.5, uNight), m * mix(0.85, 0.35, uNight) * (1.0 - 0.75 * uEcl.y * smoothstep(0.975, 0.99, s)));
      float m1 = 0.085 + 0.02 * sin(a * 5.0 + 1.0) + 0.014 * sin(a * 11.0) + volcano(a, 0.62, 0.34, 0.2) + volcano(a, -1.0, 0.2, 0.15) + volcano(a, 2.75, 0.34, 0.2) + volcano(a, -2.5, 0.2, 0.16);
      float m2 = 0.07 + 0.022 * sin(a * 7.0 + 2.0) + 0.012 * sin(a * 17.0 + 0.6);
      vec3 f1 = mix(uHor, uMount, 0.46 * smoothstep(-0.02, 0.2, e) + 0.14);
      f1 = mix(f1, mix(uHor, vec3(1.0), 0.6), smoothstep(0.225, 0.235, e + 0.014 * sin(a * 60.0)) * 0.75);
      c = mix(c, f1, smoothstep(0.0, 0.003, m1 - e));
      c = mix(c, mix(uHor, uMount, 0.72 * smoothstep(-0.03, 0.12, e)), smoothstep(0.0, 0.003, m2 - e));
      if (uLava > 0.0) { // ceniza alumbrada desde abajo, y el volcán grande en erupción
        c = mix(c, mix(vec3(0.07, 0.03, 0.05), vec3(1.0, 0.20, 0.04), smoothstep(0.55, 0.08, e) * (0.35 + 0.65 * lit)), m * 0.75 * uLava);
        c *= 1.0 - 0.34 * uErupt * smoothstep(0.12, 0.6, e); float x = a - 0.2, top = 0.232, up = e - top, sway = (n(vec2(e * 9.0 - uTime * 0.5, 2.0)) - 0.5) * 0.16 * smoothstep(0.0, 0.3, up);
        float cone = min(top - 0.012 * sin(x * 90.0), 0.05 + 0.31 * exp(-abs(x) * 3.9)); float inC = smoothstep(0.002, -0.002, e - cone); c = mix(c, mix(uHor * 0.75, vec3(0.10, 0.04, 0.05), smoothstep(0.02, 0.17, e)) + vec3(0.5, 0.10, 0.01) * smoothstep(top - 0.13, top, e) * exp(-abs(x) * 14.0), inC * uLava * 0.94);
        float plume = step(0.0, up) * smoothstep(0.035 + up * (0.42 + uErupt * 0.3), 0.0, abs(x + sway)) * smoothstep(0.62 + uErupt * 0.35, 0.0, up) * (0.55 + 0.25 * uErupt + 0.6 * n(vec2(x * 22.0, e * 16.0 - uTime * 0.9)));
        c = mix(c, mix(vec3(0.95, 0.28, 0.06), vec3(0.10, 0.05, 0.07), smoothstep(0.02, 0.22, up)), clamp(plume, 0.0, 0.92) * uLava);
        c += vec3(1.0, 0.35, 0.06) * exp(-(x * x * 26.0 + up * up * 60.0)) * (0.85 + 0.15 * sin(uTime * 3.0)) * (0.9 + uErupt * 0.5) * uLava; c += vec3(0.85, 0.16, 0.03) * exp(-(x * x * 5.0 + up * up * 9.0)) * step(0.0, up) * uErupt * (0.42 + 0.15 * sin(uTime * 6.0)) * uLava;
        float H = 0.13 + uErupt * (0.34 + 0.06 * sin(uTime * 4.0)), w2 = 0.012 + uErupt * 0.016 + up * (0.22 + uErupt * 0.16) + smoothstep(H * 0.5, H, up) * 0.06 * uErupt; float fount = step(0.0, up) * smoothstep(w2, 0.0, abs(x)) * smoothstep(H, H * 0.2, up) * (n(vec2(x * 90.0, e * 60.0 - uTime * 7.0)) + uErupt * 0.35); vec2 bg = vec2(x * 46.0, (up - 1.4 * x * x) * 40.0 - uTime * (3.0 + sign(x) * 0.6)); float bomb = step(0.90, h(floor(bg))) * smoothstep(0.3, 0.0, length(fract(bg) - 0.5)) * step(0.0, up) * smoothstep(0.30, 0.0, abs(x)) * smoothstep(0.5, 0.1, up) * uErupt; c += vec3(1.0, 0.6, 0.18) * bomb * 1.6 * uLava; c += vec3(1.0, 0.72, 0.25) * fount * 1.5 * uLava;
        float run = smoothstep(0.011, 0.0, abs(x - sin(e * 34.0) * 0.022 + 0.01)) + smoothstep(0.008, 0.0, abs(x - 0.02 - (top - e) * 0.42 - sin(e * 41.0) * 0.016)); c += vec3(1.0, 0.36, 0.05) * run * step(e, top) * smoothstep(0.10, 0.15, e) * (1.0 + uErupt) * (0.8 + 0.2 * sin(e * 80.0 + uTime * 3.0)) * uLava; }
      if (uSand > 0.0) { // pirámides y dunas con cresta iluminada
        float py = max(max(0.30 - abs(a - 0.34) * 0.95, 0.215 - abs(a + 0.30) * 0.95), 0.17 - abs(a - 0.78) * 0.95); float edge = (a > 0.34 && 0.30 - abs(a - 0.34) * 0.95 >= py - 0.001) || (a > -0.30 && a < 0.0) || a > 0.78 ? 1.0 : 0.0; float row = fract(e * 70.0);
        vec3 pc = mix(uHor, mix(uMount * 1.25, uMount * 0.62, edge), 0.72) * (0.94 + 0.08 * step(0.5, row)); c = mix(c, pc, smoothstep(0.002, -0.001, e - py) * step(0.04, py) * uSand);
        float d1 = 0.105 + 0.030 * sin(a * 3.1 + 0.6) + 0.012 * sin(a * 7.3 + 2.0), d2 = 0.070 + 0.026 * sin(a * 4.3 + 2.4) + 0.010 * sin(a * 11.0); float s1 = smoothstep(-0.4, 0.6, cos(a * 3.1 + 0.6)), s2 = smoothstep(-0.4, 0.6, cos(a * 4.3 + 2.4));
        c = mix(c, mix(uHor, mix(uMount * 0.8, uMount * 1.35, s1), 0.55), smoothstep(0.002, -0.001, e - d1) * uSand); c = mix(c, mix(uHor, mix(uMount * 0.78, uMount * 1.4, s2), 0.72), smoothstep(0.002, -0.001, e - d2) * uSand); }
      if (uNeon > 0.0) { // sol a rayas, rascacielos y reflectores
        vec3 v = mix(uHor, uMid, smoothstep(0.02, 0.30, e)); v = mix(v, uTop, smoothstep(0.26, 0.8, e)); float q = length(vec2(a + 0.06, e - 0.27)), sunM = smoothstep(0.172, 0.168, q), band = step(0.28 + (0.40 - e) * 0.9, fract(e * 34.0)); band = max(band, step(0.31, e)); v += vec3(1.0, 0.12, 0.55) * exp(-q * 6.5) * 0.75; v = mix(v, mix(vec3(1.0, 0.06, 0.48), vec3(1.0, 0.80, 0.28), smoothstep(0.12, 0.44, e)) * 1.15, sunM * band);
        float st2 = step(0.94, h(gi + 9.0)) * smoothstep(0.14, 0.0, length(gf)); v += st2 * smoothstep(0.3, 0.6, e) * 0.8;
        for (int i = 0; i < 3; i++) { float bi = float(i), ba = -0.75 + bi * 0.72 + sin(uTime * (0.22 + bi * 0.07) + bi * 2.0) * 0.32, w3 = a - ba * (0.55 + e * 1.1); v += (i == 1 ? vec3(0.10, 0.65, 1.0) : vec3(0.85, 0.20, 1.0)) * smoothstep(0.018 + e * 0.05, 0.0, abs(w3)) * smoothstep(0.95, 0.1, e) * 0.26; }
        for (int L = 0; L < 2; L++) { float lf = float(L), sc = L == 0 ? 15.0 : 9.0, ci = floor(a * sc + lf * 3.7), fx = fract(a * sc + lf * 3.7), hh = h(vec2(ci, 4.0 + lf)), tp = (L == 0 ? 0.13 : 0.085) + hh * hh * (L == 0 ? 0.26 : 0.16); tp += step(abs(fx - 0.5), 0.05) * step(0.6, hh) * 0.05; tp *= step(0.06, fx) * step(fx, 0.94); float inB = step(e, tp); vec3 bc = mix(uHor * (L == 0 ? 0.42 : 0.20), vec3(0.03, 0.02, 0.10), L == 0 ? 0.45 : 0.8); vec2 wq = vec2(fx * 7.0, e * (L == 0 ? 120.0 : 92.0)), wi = floor(wq), wf = abs(fract(wq) - 0.5); float on = step(0.58, h(wi + ci * 7.0)) * step(wf.x, 0.3) * step(wf.y, 0.28); bc += (h(wi + ci) < 0.5 ? vec3(0.15, 0.75, 1.0) : h(vec2(ci, 2.0)) < 0.5 ? vec3(1.0, 0.65, 0.25) : vec3(1.0, 0.15, 0.65)) * on * (L == 0 ? 0.45 : 0.8); bc += neonTop(hh) * smoothstep(0.006, 0.0, abs(e - tp + 0.004)) * 0.9; v = mix(v, bc, inB); }
        c = mix(c, v, uNeon); }
      if (uSpace > 0.0) { // espacio: nebulosa, Tierra y planeta con anillos
        vec3 v = vec3(0.006, 0.006, 0.028); vec2 nq = vec2(a * 2.2, e * 2.6); float n1 = cloud(nq + vec2(uTime * 0.004, 3.0)), n2 = cloud(nq * 1.7 + 11.0); v += uMid * smoothstep(0.42, 0.80, n1) * 1.5 + vec3(0.04, 0.32, 0.62) * smoothstep(0.45, 0.82, n2) * 0.6 + vec3(0.95, 0.35, 0.45) * smoothstep(0.62, 0.85, n1 * 0.6 + n2 * 0.5) * 0.35;
        for (int i = 0; i < 3; i++) { vec2 g2 = vec2(a, d.y) * (34.0 + float(i) * 31.0) + float(i) * 13.0, i2 = floor(g2), f2 = fract(g2) - 0.5; float r2 = h(i2); v += mix(vec3(0.7, 0.85, 1.0), vec3(1.0, 0.85, 0.65), h(i2 + 4.0)) * step(0.83, r2) * smoothstep(0.17, 0.0, length(f2 + (h(i2 + 7.0) - 0.5) * 0.6)) * (0.55 + 0.45 * sin(uTime * 2.2 + r2 * 90.0)) * 1.15; }
        vec2 sh = vec2(fract(uTime * 0.11) * 3.4 - 1.5, 0.85 - fract(uTime * 0.11) * 0.75), sd = vec2(a, e) - sh; float al = dot(sd, vec2(-0.976, 0.218)), pr = abs(dot(sd, vec2(0.218, 0.976))); v += vec3(0.8, 0.95, 1.0) * smoothstep(0.004, 0.0, pr) * step(0.0, al) * smoothstep(0.26, 0.0, al) * 0.9;
        vec2 pE = (vec2(a - 0.27, e - 0.40)) / 0.155; float rE = length(pE); v += vec3(0.15, 0.45, 1.0) * exp(-max(0.0, rE - 1.0) * 7.0) * 0.55 * step(1.0, rE); if (rE < 1.0) { float zE = sqrt(1.0 - rE * rE); vec3 nE = vec3(pE, zE); vec2 uvE = vec2(atan(nE.x, nE.z) + uTime * 0.03, nE.y) * 2.6; float land = cloud(uvE + 2.0), cl2 = cloud(uvE * 1.6 + vec2(uTime * 0.012, 9.0)); vec3 pc = mix(vec3(0.02, 0.16, 0.50), vec3(0.03, 0.34, 0.62), nE.y * 0.5 + 0.5); pc = mix(pc, mix(vec3(0.10, 0.42, 0.14), vec3(0.62, 0.48, 0.22), smoothstep(0.55, 0.7, land)), smoothstep(0.50, 0.53, land)); pc = mix(pc, vec3(0.95), smoothstep(0.80, 0.90, abs(nE.y) + land * 0.08)); pc = mix(pc, vec3(1.0), smoothstep(0.52, 0.68, cl2) * 0.85); float li = clamp(dot(nE, normalize(vec3(-0.55, 0.45, 0.60))) * 1.25 + 0.12, 0.03, 1.2); v = pc * li + vec3(0.2, 0.55, 1.0) * pow(1.0 - zE, 3.0) * 0.7; }
        vec2 pS = (vec2(a + 0.50, e - 0.56)) / 0.075; pS = mat2(0.94, 0.34, -0.34, 0.94) * pS; float rS = length(pS), ringR = length(vec2(pS.x, pS.y * 3.6)), ringM = smoothstep(1.32, 1.40, ringR) * smoothstep(2.25, 2.15, ringR) * (0.6 + 0.4 * sin(ringR * 24.0)); if (rS < 1.0) { float zS = sqrt(1.0 - rS * rS); vec3 sc3 = mix(vec3(0.95, 0.62, 0.30), vec3(1.0, 0.85, 0.60), 0.5 + 0.5 * sin(pS.y * 13.0)); v = sc3 * clamp(dot(vec3(pS, zS), normalize(vec3(-0.6, 0.4, 0.6))) * 1.2 + 0.1, 0.04, 1.2); } v = mix(v, vec3(1.0, 0.82, 0.62), ringM * 0.85 * max(step(1.0, rS), step(pS.y, 0.0)));
        float h1 = 0.085 + 0.018 * sin(a * 6.0 + 1.0) + 0.012 * sin(a * 17.0) + 0.03 * smoothstep(0.10, 0.06, abs(abs(a + 0.72) - 0.13)), h2b = 0.062 + 0.014 * sin(a * 9.0 + 2.0); v = mix(v, mix(uMount, uHor, 0.35) * (0.75 + 0.35 * n(vec2(a * 40.0, e * 60.0))), smoothstep(0.002, -0.001, e - h1)); v = mix(v, uMount * (0.62 + 0.3 * n(vec2(a * 30.0, e * 50.0))), smoothstep(0.002, -0.001, e - h2b)); c = mix(c, v, uSpace); }
      if (uCave > 0.0) { // paredes de roca, un claro en el techo y gusanos de luz
        float rk = n(vec2(a * 5.0, e * 7.0)) * 0.55 + n(vec2(a * 13.0, e * 17.0)) * 0.3 + n(vec2(a * 31.0, e * 37.0)) * 0.15; vec3 deep = mix(vec3(0.010, 0.008, 0.05), vec3(0.05, 0.04, 0.17), rk * rk * 1.6);
        vec3 v = mix(uHor * 1.15, deep, smoothstep(0.02, 0.36, e)); v += vec3(0.05, 0.42, 0.62) * exp(-abs(e - 0.06) * 11.0) * (0.55 + 0.45 * n(vec2(a * 7.0, 1.0)));
        vec2 ho = vec2((a - 0.12) * 1.25, e - 0.56); float hr = length(ho) + (n(vec2(atan(ho.y, ho.x) * 2.5, 5.0)) - 0.5) * 0.07; v = mix(v, vec3(0.62, 0.86, 1.0), smoothstep(0.125, 0.095, hr)); v += vec3(0.30, 0.55, 0.9) * exp(-max(0.0, hr - 0.1) * 9.0) * 0.6;
        float ray = n(vec2(a * 16.0 + uTime * 0.05, 3.0)) * smoothstep(0.55, 0.0, abs(a - 0.12 + (0.56 - e) * 0.1) * 1.6) * smoothstep(0.58, 0.46, e) * smoothstep(-0.02, 0.2, e); v += vec3(0.28, 0.5, 0.85) * ray * 0.55;
        float spire = smoothstep(0.004, -0.004, e - 0.09 - 0.16 * pow(abs(sin(a * 9.0 + 1.0)), 9.0) * (0.5 + n(vec2(floor(a * 2.86), 8.0)))); v = mix(v, mix(uHor * 0.62, vec3(0.16, 0.55, 0.85), pow(abs(sin(a * 9.0 + 1.0)), 24.0) * 0.8), spire * 0.8);
        vec2 gw = vec2(a * 34.0, d.y * 30.0), wi = floor(gw), wf = fract(gw) - 0.5; float worm = step(0.72, h(wi)) * smoothstep(0.13, 0.0, length(wf + (h(wi + 7.0) - 0.5) * 0.6)); v += mix(vec3(0.15, 1.0, 0.85), vec3(0.45, 0.6, 1.0), h(wi + 2.0)) * worm * smoothstep(0.2, 0.42, e) * smoothstep(0.11, 0.2, hr) * (0.55 + 0.45 * sin(uTime * 1.6 + h(wi + 3.0) * 40.0)); c = mix(c, v, uCave); }
      gl_FragColor = vec4(c, 1.0);
      #include <encodings_fragment>
    }`
}));
sky.frustumCulled = false; sky.renderOrder = 10;
scene.add(sky);

/* ---------- Agua ---------- */
Object.assign(U, { uMidS: skyU.uMid, uDiscS: skyU.uDisc, uSunS: skyU.uSunC, uNightW: skyU.uNight });
const waterMat = bendy(new T.MeshPhongMaterial({ color: 0xffffff, specular: 0, shininess: 1 }), 'water', s => {
  s.vertexShader = 'varying vec2 vW;\n' + s.vertexShader.replace('#include <worldpos_vertex>',
    '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xz;');
  s.fragmentShader = `uniform float uTime, uDist, uNightW, uCave, uLava, uSand, uNeon, uSpace; uniform vec3 uDeep, uShal, uFoam, uHor, uMidS, uDiscS, uSunS; varying vec2 vW; uniform vec2 uPit[5]; vec3 wGlint;
    ${ENVL}
    vec2 wave(vec2 d, float f, float s, float a, vec2 p){ return d * a * cos(dot(d, p) * f + uTime * s); }
    vec2 h2(vec2 p){ p = mod(p, 289.0); return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    float cells(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y));
        vec2 o = 0.5 + 0.4 * sin(uTime * 1.1 + 6.28 * h2(i + g)); float d = length(g + o - f);
        if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      return b - a; }
    ` + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 wp = vec2(vW.x, uDist - vW.y); float far = length(vW), pitE = 9.0;
      for (int i = 0; i < 5; i++) { float e = max(uPit[i].x - wp.y, wp.y - uPit[i].y); if (e < 0.0 && abs(wp.x) < 5.4) discard; pitE = min(pitE, abs(e)); }
      // ondas: pendiente del agua para reflejos y destellos
      vec2 gr = wave(vec2(0.2, 0.98), 1.7, 1.9, 0.07, wp) + wave(vec2(0.86, 0.5), 2.9, 2.4, 0.05, wp) + wave(vec2(-0.7, 0.71), 4.3, 3.1, 0.045, wp) + wave(vec2(0.45, -0.89), 7.9, 4.2, 0.035, wp) + wave(vec2(-0.95, 0.3), 12.7, 5.0, 0.03, wp);
      float calmF = 1.0 - smoothstep(20.0, 110.0, far) * 0.75;
      vec3 wn = normalize(vec3(-gr.x * calmF, 1.0, gr.y * calmF));
      vec3 vd = normalize(cameraPosition - vec3(vW.x, 0.0, vW.y)), rf = reflect(-vd, wn);
      float k = cells(wp * vec2(0.62, 0.42) + gr * 2.2), k2 = cells(wp * vec2(1.25, 0.9) + gr * 3.0 + 7.0);
      float near = 1.0 - smoothstep(10.0, 60.0, far);
      float line = (1.0 - smoothstep(0.0, 0.11 + far * 0.004, k)) * 0.26 + (1.0 - smoothstep(0.0, 0.12, k2)) * 0.1;
      vec3 wc = mix(uShal, uDeep, smoothstep(-0.16, 0.16, gr.x + gr.y * 0.8) * 0.5 + 0.24);
      wc = mix(wc, uShal, smoothstep(0.75, 1.25, min(abs(abs(wp.x) - 1.25), 1.0)) * 0.22 * step(abs(wp.x), 3.75));
      wc = mix(wc, uFoam, line * near);
      // reflejo del cielo y de las orillas
      float fr = 0.06 + 0.8 * pow(1.0 - max(dot(vd, wn), 0.0), 3.5);
      vec3 sk = mix(uHor, uMidS, smoothstep(-0.12, 0.26, rf.y));
      wc = mix(wc, mix(wc, uDeep * 0.55, 0.6), smoothstep(2.4, 4.3, abs(vW.x + gr.x * 4.0)) * near * 0.6);
      wc = mix(wc, sk, clamp(fr, 0.0, 0.5));
      float bank = smoothstep(4.12, 4.5, abs(wp.x) + 0.1 * sin(wp.y * 2.2 + uTime * 2.0) + gr.x);
      wc = mix(wc, uFoam, max(bank * 0.75, smoothstep(1.5, 0.3, pitE + gr.x * 2.0) * 0.8));
      float sp = pow(max(dot(rf, uDiscS), 0.0), 260.0);
      wGlint = uSunS * (sp * 0.35 + smoothstep(0.45, 0.8, sp) * 0.45);
      // de noche, los faroles de la orilla se reflejan en franjas temblorosas
      float lx = abs(vW.x) - 3.1 + gr.x * 5.0, lz = wp.y * 0.393 + gr.y * 3.0, cellL = floor(lz / 3.14159 + 0.5);
      float lamp = exp(-lx * lx * 0.9) * pow(abs(cos(lz)), 5.0) * (0.55 + 0.45 * sin(wp.y * 5.0 + gr.x * 40.0 + uTime * 2.0));
      wGlint += mix(vec3(1.0, 0.42, 0.14), vec3(1.0, 0.24, 0.42), step(0.5, fract(cellL * 0.5))) * lamp * uNightW * 0.75 * near * (1.0 - min(1.0, uCave + uLava + uNeon + uSpace));
      if (uNeon > 0.0) { vec3 rp = vec3(vW.x + gr.x * 11.0, 0.0, -wp.y + gr.y * 11.0); float strk = 0.5 + 0.5 * sin(wp.y * 2.2 + gr.x * 40.0 + uTime * 1.3); wc = mix(wc, wc * 0.55, uNeon * 0.6); wGlint += neonLight(rp, vec3(0.0, 1.0, 0.0), rp.z, uTime) * (0.16 + 0.62 * strk * smoothstep(0.3, 4.3, abs(vW.x))) * (0.35 + 0.65 * near) * uNeon;
        float lane = smoothstep(0.05, 0.0, abs(abs(wp.x) - 1.25)), dsh = smoothstep(0.1, 0.0, abs(fract(wp.y * 0.16 - uTime * 0.9) - 0.5) - 0.22); wGlint += vec3(0.10, 0.75, 1.0) * lane * (0.25 + 0.9 * dsh) * near * uNeon; }
      if (uSand > 0.0) wGlint += vec3(1.0, 0.95, 0.7) * smoothstep(0.82, 1.0, sin(wp.x * 7.0 + gr.x * 60.0) * sin(wp.y * 5.0 + gr.y * 60.0 + uTime * 2.0)) * near * 0.35 * uSand * (1.0 - uNightW);
      if (uSpace > 0.0) { // río de estrellas
        vec2 fl = vec2(wp.x * 0.55, wp.y * 0.16 - uTime * 0.12) + gr * 0.9; float c1 = cells(fl), c2 = cells(fl * 2.1 + 5.0); vec3 neb = mix(vec3(0.02, 0.02, 0.12), vec3(0.16, 0.05, 0.42), smoothstep(0.0, 0.5, c1)); neb = mix(neb, vec3(0.04, 0.30, 0.62), smoothstep(0.25, 0.0, c2) * 0.45); neb += vec3(0.55, 0.20, 0.85) * exp(-wp.x * wp.x * 0.16) * 0.16 * (0.7 + 0.3 * sin(wp.y * 0.35 - uTime)); wc = mix(wc, neb, uSpace * 0.93);
        for (int i = 0; i < 2; i++) { float sc = 1.5 + float(i) * 1.7; vec2 q2 = vec2(wp.x, wp.y - uTime * (1.2 + float(i))) * sc, i2 = floor(q2), f2 = fract(q2) - 0.5, r2 = h2(i2); wGlint += mix(vec3(0.6, 0.85, 1.0), vec3(1.0, 0.75, 0.95), r2.y) * step(0.80, r2.x) * smoothstep(0.20, 0.0, length(f2 + (r2.yx - 0.5) * 0.5)) * (0.5 + 0.5 * sin(uTime * 3.0 + r2.y * 50.0)) * 1.1 * near * uSpace; }
        wGlint += vec3(0.35, 0.55, 1.0) * smoothstep(3.5, 4.5, abs(wp.x) + gr.x) * 0.35 * uSpace; }
      if (uCave + uLava > 0.0) { // la luz de las orillas se refleja temblando, y algo brilla dentro del agua
        vec3 rp = vec3(vW.x + gr.x * 9.0, 0.0, -wp.y + gr.y * 9.0); float band = 0.55 + 0.45 * sin(wp.y * 3.0 + gr.x * 34.0 + uTime * 1.5);
        wGlint += envLight(rp, vec3(0.0, 1.0, 0.0), rp.z, uTime, uCave, uLava) * (0.10 + 0.34 * band * smoothstep(1.0, 4.4, abs(vW.x))) * (0.35 + 0.65 * near) * vec3(1.0, 0.95, 1.0);
        vec2 gi = floor(wp * 2.6), gf = fract(wp * 2.6) - 0.5; vec2 rr = h2(gi); wGlint += vec3(0.15, 0.95, 0.9) * step(0.86, rr.x) * smoothstep(0.24, 0.0, length(gf + (rr - 0.5) * 0.5)) * pow(0.5 + 0.5 * sin(uTime * 1.8 + rr.y * 40.0), 3.0) * near * 0.9 * uCave;
        wGlint += vec3(1.0, 0.30, 0.05) * line * near * 0.5 * smoothstep(1.5, 4.5, abs(vW.x)) * uLava; }
      diffuseColor.rgb = wc;`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += wGlint;');
});
const water = new T.Mesh(new T.PlaneGeometry(120, 280, 24, 90).rotateX(-Math.PI / 2), waterMat);
water.position.z = -35; water.renderOrder = 5; // después de lo que la tapa, y antes del cielo
water.receiveShadow = true; water.frustumCulled = false;
scene.add(water);

/* Mezcla dos paletas y la aplica a luces, niebla, cielo y agua */
const tmpC = new T.Color();
function applyPalette(a, b, t) {
  const mix = (target, n) => target.copy(a[n]).lerp(b[n], t);
  const num = n => lerp(a[n], b[n], t);
  mix(skyU.uTop.value, 'top'); mix(skyU.uMid.value, 'mid'); mix(U.uHor.value, 'hor'); mix(skyU.uSunC.value, 'sun'); mix(skyU.uMount.value, 'mount');
  mix(U.uDeep.value, 'deep'); mix(U.uShal.value, 'shal'); mix(U.uFoam.value, 'foam'); mix(U.uRim.value, 'hor');
  mix(key.color, 'key'); mix(hemi.color, 'hemi'); mix(hemi.groundColor, 'gnd');
  scene.fog.color.copy(U.uHor.value);
  key.intensity = num('keyI'); hemi.intensity = num('hemiI'); U.uGlow.value = num('glow'); skyU.uNight.value = num('night');
  skyU.uDisc.value.copy(a.disc).lerp(b.disc, t).normalize();
}

/* ---------- Partículas y ondas (instanciadas) ---------- */
const dummy = new T.Object3D();
class Particles {
  constructor(n) {
    this.n = n; this.list = []; this.i = 0;
    this.mesh = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), bendy(new T.MeshBasicMaterial(), 'part'), n);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < n; i++) { this.list.push({ p: new V3(), v: new V3(), life: 0, max: 1, s: .1, g: 0 }); this.mesh.setColorAt(i, tmpC.set(0xffffff)); }
    scene.add(this.mesh);
  }
  emit(x, y, z, vx, vy, vz, color, size = .1, life = .6, g = 14) {
    const i = this.i = (this.i + 1) % this.n, o = this.list[i];
    o.p.set(x, y, z); o.v.set(vx, vy, vz); o.life = o.max = life; o.s = size; o.g = g;
    this.mesh.setColorAt(i, color); this.mesh.instanceColor.needsUpdate = true;
  }
  burst(x, y, z, color, count, power, size = .12, life = .7, g = 14) {
    for (let i = 0; i < count; i++) {
      const a = rnd(0, TAU), u = rnd(.3, 1) * power;
      this.emit(x, y, z, Math.cos(a) * u, rnd(.2, 1.2) * power, Math.sin(a) * u, Array.isArray(color) ? pick(color) : color, size * rnd(.6, 1.3), life * rnd(.7, 1.2), g);
    }
  }
  update(dt, scroll) {
    this.list.forEach((o, i) => {
      if (o.life > 0) {
        o.life -= dt; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); o.p.z += scroll;
        dummy.position.copy(o.p); dummy.rotation.set(o.life * 9, o.life * 7, 0);
        dummy.scale.setScalar(Math.max(0, o.life / o.max) ** .5 * o.s);
      } else dummy.scale.setScalar(0);
      dummy.updateMatrix(); this.mesh.setMatrixAt(i, dummy.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
class Ripples {
  constructor(n) {
    this.n = n; this.i = 0; this.list = [];
    const m = bendy(new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 'ripple');
    this.mesh = new T.InstancedMesh(new T.RingGeometry(.82, 1, 24).rotateX(-Math.PI / 2), m, n);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < n; i++) { this.list.push({ x: 0, z: 0, life: 0, max: 1, s: 1 }); this.mesh.setColorAt(i, tmpC.set(0)); }
    scene.add(this.mesh);
  }
  emit(x, z, s = 1, life = .36) { const o = this.list[this.i = (this.i + 1) % this.n]; o.x = x; o.z = z; o.s = s; o.life = o.max = life; }
  update(dt, scroll) {
    this.list.forEach((o, i) => {
      let k = 0;
      if (o.life > 0) { o.life -= dt; o.z += scroll; k = Math.max(0, o.life / o.max); }
      dummy.rotation.set(0, 0, 0); dummy.position.set(o.x, .05, o.z); dummy.scale.setScalar(k > 0 ? o.s * (1.2 - k) : 0);
      dummy.updateMatrix(); this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, tmpC.copy(U.uFoam.value).multiplyScalar(k * .6));
    });
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true;
  }
}

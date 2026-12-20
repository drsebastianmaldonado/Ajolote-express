'use strict';
/* Espectáculo de la pelea contra doña Zancuda: tormenta, traje de batalla, ataques, golpes y final.
   Las reglas de la pelea viven en boss.js; aquí solo cambia cómo se ve. */

U.uFlash = { value: 0 }; U.uRage = { value: 0 };
const BOSS_SKIN = makeMat('jefa', false, 34, { specular: 0x2a2626, skin: true, head: 'uniform float uFlash, uRage;\n', extra: 'totalEmissiveRadiance += vec3(1.0, 0.92, 0.82) * uFlash + vec3(1.0, 0.08, 0.16) * (vRim * 1.1 + 0.05) * uRage;' });
const MAG = hue('#ff2f7f'), ICE = hue('#9fdcff'), WHT = hue('#ffffff');
const FEATHER = ['#ffffff', '#8ba0ba', '#262b42', '#b51e5c'].map(lin);

/* ---------- Ataques redibujados ---------- */
OBST.tuna.make = b => {
  const A = C3('#8f0f3f'), B = C3('#ff2f74'), Y = C3('#ffb03a');
  surface(b, (u, v) => { const a = v * TAU, p = u * Math.PI, rib = Math.cos(a * 9), r = .62 * Math.sin(p) ** .85 * (1 + rib * .07); return [[Math.sin(a) * r, .62 - Math.cos(p) * .64, Math.cos(a) * r], [...mix3(mix3(A, B, .5 + rib * .5), Y, sstep(.72, 1, u) * .8), .35 + .3 * Math.max(0, rib)]]; }, 14, 54);
  for (let i = 0; i < 34; i++) { const y = 1 - (i + .5) / 17, r = Math.sqrt(1 - y * y), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; b.tube([[d[0] * .56, .62 + d[1] * .58, d[2] * .56], [d[0] * .78, .62 + d[1] * .8, d[2] * .78], [d[0] * .98, .62 + d[1] * 1, d[2] * .98]], .04, .003, '#ffe9a8', '#ffffff', { seg: 2, rad: 4, glow0: .7, glow1: 1.2 }); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.tube([[Math.cos(a) * .1, 1.18, Math.sin(a) * .1], [Math.cos(a) * .26, 1.4, Math.sin(a) * .26], [Math.cos(a) * .44, 1.46, Math.sin(a) * .44]], .04, .01, '#7ed04b', '#ffd24a', { seg: 4, rad: 5, bulge: .05, glow0: .2, glow1: .8 }); }
};
OBST.ola.make = b => {
  const D = C3('#0d5f92'), M = C3('#2fc3dc'), F = C3('#ffffff');
  const prof = [[-.95, 0], [-.6, .16], [-.3, .42], [-.08, .68], [.14, .86], [.38, .9], [.56, .76], [.54, .58], [.4, .54]]; // perfil: sube por detrás y se enrosca hacia el jugador
  surface(b, (u, v) => { const q = u * 8, i = Math.min(7, q | 0), k = q - i, x = (v - .5) * 2.54, h = 1 + Math.sin(x * 2.6) * .05, z = lerp(prof[i][0], prof[i + 1][0], k), y = lerp(prof[i][1], prof[i + 1][1], k) * h, streak = .5 + .5 * Math.sin(x * 17 + u * 5); return [[x, y, z], [...mix3(mix3(D, M, sstep(0, .55, u) * (.65 + streak * .35)), F, sstep(.52, .74, u) * (.7 + streak * .3)), .12 + sstep(.4, .9, u) * .4]]; }, 24, 22);
  surface(b, (u, v) => { const x = (v - .5) * 2.54; return [[x, lerp(.02, .56, u), lerp(.34, .42, u) - Math.sin(u * Math.PI) * .42], [...mix3(C3('#0a4a78'), M, u), .22]]; }, 8, 12);
  for (let i = 0; i < 15; i++) { const x = -1.2 + i * .171; b.add(ball(1, 7), '#ffffff', [x, .8 + Math.sin(i * 2.3) * .06, .5 + Math.cos(i * 1.7) * .08], { s: [.13, .1 + (i % 3) * .03, .12], glow: .5, shade: 1 }); if (i % 2) b.add(ball(1, 6), '#e8fbff', [x, .06, .55 + (i % 3) * .1], { s: [.2, .1, .22], glow: .4, shade: 1 }); }
};
OBST.pluma.make = b => {
  for (let i = 0; i < 3; i++) {
    const y = 1.88 + i * .5, k = i % 2 ? -1 : 1, at = t => [k * lerp(-1.22, 1.22, t), y + Math.sin(t * Math.PI) * .13 + (t - .5) * .16, 0]; b.tube([0, .3, .6, 1].map(at), .038, .01, '#fff6e4', '#ffe08a', { seg: 12, rad: 6, glow0: .6, glow1: 1 });
    for (let j = 0; j < 17; j++) { const t = .1 + j * .053, p = at(t), l = .3 * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .6 + .05; for (const q of [-1, 1]) b.tube([p, [p[0] + k * l * .55, p[1] + q * l * .55, .01], [p[0] + k * l * 1.05, p[1] + q * l * .85, 0]], .03, .006, j > 11 ? '#262b42' : '#7d93b0', j > 11 ? '#ff2f7f' : '#e8f4ff', { seg: 3, rad: 4, bulge: .028, flat: .5, glow0: .1, glow1: j > 11 ? 1.1 : .5 }); }
  }
};
POWERS.bomba.make = b => {
  b.add(ball(1, 16), '#ff5a1c', [0, 0, 0], { s: .3, glow: 1.1 }); b.add(ball(1, 12), '#fff2a8', [0, .06, 0], { s: .2, glow: 1.5 });
  for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const a = (i + k * .5) / 8 * TAU, X = Math.cos(a), Z = Math.sin(a), up = k ? .62 : .12; b.tube([[X * .14, -.2, Z * .14], [X * .46, -.02 + up * .35, Z * .46], [X * (k ? .4 : .74), .18 + up, Z * (k ? .4 : .74)]], .05, .012, k ? '#ffd24a' : '#ff3f7f', k ? '#fff2a8' : '#ffb03a', { seg: 6, rad: 6, bulge: .12, glow0: .5, glow1: 1 }); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05; b.tube([[0, .1, 0], [Math.cos(a) * .1, .5, Math.sin(a) * .1], [Math.cos(a) * .24, .8, Math.sin(a) * .24]], .018, .012, '#ffd24a', '#ffffff', { seg: 4, rad: 4, glow0: 1, glow1: 1.4 }); b.add(ball(1, 6), '#fff2a8', [Math.cos(a) * .25, .82, Math.sin(a) * .25], { s: .05, glow: 1.5 }); }
};

/* ---------- Traje de batalla ---------- */
function dressBoss(h) {
  h.root.traverse(o => { if (o.material === SKIN) o.material = BOSS_SKIN; });
  const gold = C3('#ffc42e'), amber = C3('#b8721a'), wine = C3('#8a0f46'), pink = C3('#ff3f86'), night = C3('#1c1a3c');
  // penacho: abanico de plumas largas con ojos de color, banda dorada y joya
  h.crest = joint(h.head, [0, .1, .06], b => {
    for (let i = 0; i < 13; i++) { const a = (i - 6) / 6 * 1.32, L = .98 - Math.abs(i - 6) * .045, x = Math.sin(a), y = Math.cos(a), c = i % 3; b.tube([[x * .16, y * .16, .04], [x * L * .55, y * L * .55, .1], [x * L, y * L, .26]], .03, .014, ['#b51e5c', '#128f88', '#2b3f9c'][c], ['#ff5d9a', '#4df0d8', '#7fa0ff'][c], { seg: 8, rad: 7, bulge: .062, flat: .5, glow0: .05, glow1: .4 }); b.add(ball(1, 9), '#ffd24a', [x * L * .93, y * L * .93, .2], { s: [.062, .062, .03], glow: .7 }); b.add(ball(1, 8), '#24142b', [x * L * .93, y * L * .93, .177], { s: [.034, .034, .02] }); }
    b.add(ring(.205, .042, 26, Math.PI * 1.1), '#ffc42e', [0, .02, -.02], { r: [.1, 0, -.16], glow: .35 }); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; b.add(ball(1, 8), i % 2 ? '#4df0d8' : '#ff3f7f', [Math.sin(a) * .215, .02 + Math.cos(a) * .215, -.055], { s: .036, glow: 1 }); }
  }, BOSS_SKIN);
  // pechera escamada, hombreras y cinturón
  joint(h.body, [0, 0, 0], b => {
    for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - r; i++) { const a = (i - (8 - r) / 2) * .27, y = .5 - r * .13, q = .235 + r * .047; b.add(ball(1, 8), r % 2 ? '#ffb01c' : '#ffd65a', [Math.sin(a) * q * 1.12, y, -.42 - Math.cos(a) * q * .62 + r * -.005 + (r > 2 ? (r - 2) * .06 : 0)], { s: [.075, .09, .035], r: [.25, -a, 0], glow: .12, shade: .6 }); }
    b.add(ball(1, 14), '#4df0d8', [0, .33, -.655], { s: [.07, .09, .04], glow: 1.2 }); b.add(ring(.085, .024, 20), '#ffc42e', [0, .33, -.66], { s: [1, 1.25, 1], glow: .4 });
    for (const k of [-1, 1]) { for (let j = 0; j < 3; j++) b.add(ball(1, 12), ['#ffc42e', '#b51e5c', '#ffd65a'][j], [k * (.34 + j * .035), .26 - j * .075, -.1], { s: [.17 - j * .012, .07, .22 - j * .02], r: [0, 0, -k * .5], glow: .1, shade: .6 }); b.add(cyl(.004, .035, .2, 7), '#ffe9a8', [k * .47, .36, -.1], { r: [0, 0, -k * .55], glow: .3 }); }
  }, BOSS_SKIN);
  // capa que ondea: valores negativos de brillo = viento
  const cape = new Geo(); for (const side of [1, -1]) surface(cape, (u, v) => { const w = lerp(.36, .98, u ** .8), x = (v - .5) * 2 * w * side, fold = Math.sin(v * 22) * .05 * u, hem = u > .93 ? 1 : 0, dot = Math.hypot(((v * 7) % 1 - .5) * .9, (u * 6) % 1 - .5) < .2; return [[x, .34 + u * .1 - u * u * .62 + fold + side * .006, .05 + u * 1.75], [...(hem ? gold : dot ? pink : mix3(side > 0 ? wine : night, pink, sstep(.6, 1, u) * .25)), -(u * u * .13)]]; }, 18, 30);
  const m = cape.mesh(true, BOSS_SKIN); h.body.add(m); h.cape = m;
  h.legs.forEach(l => { const g = new Geo(); for (const y of [-.36, -.44]) g.add(ring(.05, .02, 14), '#ffc42e', [0, y, .035], { r: [Math.PI / 2, 0, 0], glow: .4 }); g.add(ball(1, 8), '#ff3f7f', [0, -.4, -.02], { s: .03, glow: 1 }); l.add(g.mesh(true, BOSS_SKIN)); });
}

/* ---------- Tornado ---------- */
const twistMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uBend: U.uBend, uTime: U.uTime, k: { value: 1 }, ca: { value: new T.Color('#3a2f66') }, cb: { value: new T.Color('#e8d4ff') } },
  vertexShader: 'uniform vec2 uBend; uniform float uTime; varying vec2 u; varying float f; void main(){ u = uv; vec3 p = position; p.x += sin(uTime * 2.2 + uv.y * 5.0) * 0.5 * uv.y; p.z += cos(uTime * 1.8 + uv.y * 4.0) * 0.5 * uv.y; vec4 m = modelViewMatrix * vec4(p, 1.0); float b = max(0.0, -m.z - 6.0); m.xy += uBend * b * b; vec3 n = normalize(normalMatrix * normal); f = abs(dot(n, normalize(-m.xyz))); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'uniform float uTime, k; uniform vec3 ca, cb; varying vec2 u; varying float f; void main(){ float a = u.x * 6.2832; float s = sin(a * 3.0 + u.y * 26.0 - uTime * 13.0) * 0.5 + 0.5; float t = sin(a * 7.0 + u.y * 44.0 - uTime * 21.0) * 0.5 + 0.5; float d = s * 0.65 + t * 0.35; float e = smoothstep(0.0, 0.12, u.y) * smoothstep(1.0, 0.8, u.y) * (0.55 + 0.45 * (1.0 - f)); gl_FragColor = vec4(mix(ca, cb, d * d), e * (0.3 + 0.68 * d) * k); }' });
const funnel = (() => { const p = []; for (let i = 0; i <= 26; i++) { const h = i / 26; p.push(new T.Vector2(.55 + h ** 1.9 * 4.6 + Math.sin(h * 9) * .12, h * 17)); } return new T.LatheGeometry(p, 34); })();

/* ---------- Avisos en los carriles: cruces = cambia de carril, flechas arriba = salta, abajo = agáchate ---------- */
const warnMat = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uBend: U.uBend, uTime: U.uTime, c: { value: new T.Color() }, p: { value: 0 }, m: { value: 0 } },
  vertexShader: 'uniform vec2 uBend; varying vec2 u; void main(){ u = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b; gl_Position = projectionMatrix * v; }',
  fragmentShader: `uniform float uTime, p, m; uniform vec3 c; varying vec2 u;
    float bar(float d, float w){ return 1.0 - smoothstep(w, w + 0.035, abs(d)); }
    void main(){ float x = u.x * 2.0 - 1.0, e = smoothstep(0.8, 0.9, abs(x)) * (1.0 - smoothstep(0.96, 1.0, abs(x))); float cell = u.y * 5.0, y = fract(cell) * 2.0 - 1.0, s;
      if (m < 0.5) s = max(bar(y - x * 0.9, 0.17), bar(y + x * 0.9, 0.17)) * step(abs(x), 0.62) * step(abs(y), 0.62);
      else if (m > 2.5) s = bar(length(vec2(x, y * 1.6)) - 0.46, 0.13); // círculos: ponte aquí
      else { float dir = m < 1.5 ? 1.0 : -1.0; float yy = fract(cell - dir * uTime * 2.4) * 2.0 - 1.0; s = bar(yy * dir + abs(x) * 0.85 - 0.25, 0.2) * step(abs(x), 0.7); }
      float sweep = smoothstep(1.0 - p - 0.04, 1.0 - p, u.y), edge = exp(-abs(u.y - (1.0 - p)) * 26.0), puls = 0.72 + 0.28 * sin(uTime * 22.0); float a = 0.16 + sweep * 0.26 + s * 0.8 * puls + e * 0.95 + edge * 0.9; a *= smoothstep(0.0, 0.05, u.y) * smoothstep(1.0, 0.93, u.y);
      gl_FragColor = vec4(mix(c, vec3(1.0), s * 0.35 + edge * 0.7), min(a, 0.95)); }` });
const WARN = { tuna: ['#ff2f4b', 0], ola: ['#2fd0e8', 1], pluma: ['#ffc42e', 2], picada: ['#ff2f4b', 0] };

const STORM = { top: '#0f0d2b', mid: '#47296c', hor: '#d9607f', sun: '#ffd0dc', mount: '#1a1238', deep: '#0e1a46', shal: '#4157a8', foam: '#ffd6e6', key: '#ffb6c8', hemi: '#8f7fd0', gnd: '#2c2456' };
for (const k in STORM) STORM[k] = lin(STORM[k]);

/* ---------- Se enganchan a la pelea ---------- */
const bossBase = { init: Boss.init, reset: Boss.reset, start: Boss.start, bar: Boss.bar, takeOff: Boss.takeOff, fire: Boss.fire, hit: Boss.hit, defeat: Boss.defeat, draw: Boss.draw, step: Boss.step };
Object.assign(Boss, {
  mood: 0, bolt: 0, boltT: 1.5, flash: 0, slow: 0, boom: 0, landed: false, charge: 0,
  init() {
    bossBase.init.call(this); dressBoss(this.heron);
    this.marks.forEach(m => { m.material = warnMat(); m.renderOrder = 2; });
    this.twist = twistMat(); this.tornado = new T.Mesh(funnel, this.twist); this.tornado.renderOrder = 3; this.far = [-1, 1].map(k => { const m = new T.Mesh(funnel, twistMat()); m.material.uniforms.ca.value.set('#1a1440'); m.material.uniforms.cb.value.set('#8f78c8'); m.position.set(k * 46, -4, k > 0 ? -92 : -108); m.scale.set(2.1, 2.5, 2.1); return m; });
    // rayos: tres siluetas quebradas con ramas
    const white = bendy(new T.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 'rayo');
    this.bolts = [0, 1, 2].map(n => { const b = new Geo(); let x = 0; const main = []; for (let i = 0; i <= 12; i++) { main.push([x, 34 - i * 3, 0]); x += Math.sin(i * 5.3 + n * 2.1) * 2.2; } for (let i = 0; i < 12; i++) b.tube([main[i], main[i + 1]], .24, .2, '#ffffff', '#ffffff', { seg: 1, rad: 4 }); for (const i of [3, 6, 8]) { const k = (i + n) % 2 ? 1 : -1, p = main[i]; b.tube([p, [p[0] + k * 2.6, p[1] - 3, .4], [p[0] + k * 3.6, p[1] - 7, 0]], .15, .02, '#ffffff', '#ffffff', { seg: 3, rad: 4 }); } return new T.Mesh(b.build(), white); });
    for (const m of [this.tornado, ...this.far, ...this.bolts]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
    // más nubes: un mar por debajo del vuelo
    const proto = this.clouds[0].m; for (let i = 0; i < 12; i++) { const m = proto.clone(); m.visible = false; scene.add(m); this.clouds.push({ m, x: (i % 2 ? 1 : -1) * rnd(1, 15), y: rnd(5.6, 7.4), z: -6 - i * 11, s: rnd(1.2, 2.1), low: true }); }
  },
  reset() { bossBase.reset.call(this); Object.assign(this, { mood: 0, bolt: 0, flash: 0, slow: 0, boom: 0, charge: 0, landed: false }); U.uFlash.value = U.uRage.value = 0; for (const m of [this.tornado, ...this.far, ...this.bolts]) m.visible = false; $('jefe-entra').classList.remove('va'); },
  start() { bossBase.start.call(this); $('toast').classList.remove('go'); this.landed = false; this.y = 24; replay($('jefe-entra'), 'va'); this.strike(0, true); },
  /* Vida: cada corazón perdido se quiebra y la barra tiembla */
  bar() {
    const el = $('jefe'); el.hidden = !this.on; el.classList.toggle('furia', this.air || this.hp <= this.max / 2); $('jefe-fase').textContent = this.air ? 'En el aire' : 'En el canal';
    $('jefe-vida').innerHTML = Array.from({ length: this.max }, (_, i) => `<i class="${i < this.hp ? 'on' : i === this.hp && this.hp < this.max ? 'rota' : ''}"></i>`).join(''); if (this.hp < this.max) replay(el, 'golpe');
  },
  strike(x, big) { this.bolt = .26; this.flash = big ? 1 : .6; this.bolts.forEach((m, i) => { m.visible = false; }); const m = pick(this.bolts); m.visible = true; m.position.set(x, big ? -1 : 2, big ? -this.zz : rnd(-105, -70)); m.scale.set(Math.random() < .5 ? 1 : -1, 1, 1); if (big) G.shake = .5; Sound.thunder(big); },
  at(y = 4) { return [this.x, this.y + y, -this.zz]; },
  ringAt(c, size, life, y = 4) { const p = this.at(y); FX.waves.push({ x: p[0], y: p[1], z: p[2], c, size, life, t: 0, mode: HALO }); },
  takeOff() { bossBase.takeOff.call(this); this.strike(0, true); this.ringAt(MAG, 22, .9); for (const q of [6, 11]) FX.waves.push({ x: P.x, y: .15, z: 0, c: ICE, size: q, life: .8, t: 0, mode: RING }); },
  fire() { const id = this.atk.id; bossBase.fire.call(this); this.charge = 0; if (id !== 'picada') { const c = id === 'ola' ? ICE : id === 'pluma' ? YEL : MAG; this.ringAt(c, 12, .45); parts.burst(this.x, this.y + 3.4, -this.zz + 1, [lin(WARN[id][0]), C_PARTY[3]], 20, 7, .17, .5, 4); } },
  hit() {
    const p = this.at(); this.slow = .16; this.flash = .55; U.uFlash.value = .6; for (const [c, s, l] of [[WHT, 7, .3], [YEL, 13, .5], [MAG, 20, .7]]) this.ringAt(c, s, l);
    for (let i = 0; i < 34; i++) parts.emit(p[0], p[1], p[2], rnd(-8, 8), rnd(-3, 9), rnd(-4, 8), pick(FEATHER), rnd(.16, .36), rnd(.9, 1.6), 3.2); bossBase.hit.call(this);
  },
  defeat() { this.slow = .75; this.flash = 1; this.boom = 1.7; bossBase.defeat.call(this); },
  /* Cámara lenta breve en golpes y final; se aplica al paso de tiempo del juego */
  pace(dt) { if (this.slow <= 0 || calm) return dt; this.slow -= dt; return dt * .34; },
  /* Cielo de tormenta encima de la paleta del mundo */
  weather(dt) {
    this.mood = damp(this.mood, this.on && this.phase !== 'huye' ? 1 : 0, this.on ? 2.2 : 1.1, dt); this.flash = Math.max(0, this.flash - dt * 2.6); const m = this.mood * .84; if (m < .01) return;
    const to = (c, n) => c.lerp(STORM[n], m); to(skyU.uTop.value, 'top'); to(skyU.uMid.value, 'mid'); to(U.uHor.value, 'hor'); to(skyU.uSunC.value, 'sun'); to(skyU.uMount.value, 'mount'); to(U.uDeep.value, 'deep'); to(U.uShal.value, 'shal'); to(U.uFoam.value, 'foam'); to(key.color, 'key'); to(hemi.color, 'hemi'); to(hemi.groundColor, 'gnd'); U.uRim.value.copy(U.uHor.value); scene.fog.color.copy(U.uHor.value);
    const f = calm ? this.flash * .25 : this.flash; key.intensity = lerp(key.intensity, .64, m) + f * .5; hemi.intensity = lerp(hemi.intensity, .5, m) + f * .85; U.uGlow.value = lerp(U.uGlow.value, .95, m); skyU.uNight.value = lerp(skyU.uNight.value, .12, m); skyU.uMid.value.lerp(STORM.foam, f * .5);
  },
  step(dt) {
    bossBase.step.call(this, dt); if (!this.on) return;
    if (this.phase !== 'huye' && (this.boltT -= dt) <= 0) { this.boltT = rnd(1.6, 4.2); this.strike(rnd(-48, 48)); }
    if (this.phase === 'entra' && !this.landed && this.t > .75) { this.landed = true; G.shake = .4; for (const q of [8, 14, 22]) FX.waves.push({ x: 0, y: .2, z: -this.zz, c: q > 14 ? MAG : ICE, size: q, life: .5 + q * .03, t: 0, mode: RING }); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; parts.emit(Math.cos(a) * 2, .3, -this.zz + Math.sin(a) * 2, Math.cos(a) * rnd(4, 9), rnd(5, 11), Math.sin(a) * 5, U.uFoam.value, rnd(.14, .3), .9); } Sound.play('crash'); }
    if (this.phase === 'huye' && this.boom > 0) { const b = this.boom; this.boom -= dt; if (Math.floor(b * 7) !== Math.floor(this.boom * 7)) { const p = this.at(rnd(1.5, 6)), x = p[0] + rnd(-3, 3); FX.waves.push({ x, y: p[1], z: p[2], c: pick([YEL, ORA, MAG, WHT]), size: rnd(5, 11), life: .45, t: 0, mode: HALO }); parts.burst(x, p[1], p[2], [...C_PARTY, FEATHER[0]], 18, 9, .24, 1, 6); G.shake = Math.max(G.shake, .16); Sound.play('pop'); } }
  },
  draw(dt, moved) {
    const was = this.phase; this.bolt = Math.max(0, this.bolt - dt); if (this.bolt === 0) this.bolts.forEach(m => { m.visible = false; }); else this.bolts.forEach(m => { if (m.visible) m.material.opacity = Math.random() < .25 ? .25 : 1; });
    U.uFlash.value = damp(U.uFlash.value, 0, 7, dt); U.uRage.value = damp(U.uRage.value, this.on && this.phase !== 'huye' && (this.air || this.hp <= this.max / 2) ? .55 + .25 * Math.sin(G.t * 6) : 0, 4, dt);
    if (this.on && was === 'entra' && this.t < .75) this.y = lerp(24, .1, (this.t / .75) ** 2);
    bossBase.draw.call(this, dt, moved);
    this.clouds.forEach(c => { if (c.low && c.y > 7.6) { c.y = rnd(5.6, 7.4); c.x = Math.sign(c.x) * rnd(1, 15); } });
    for (const o of scn) if (SCN[o.id].over) o.m.visible = this.mood < .25; // nada cuelga delante de ella
    const t = G.t, show = this.mood > .05 && G.state !== 'menu' && !G.podium; this.far.forEach((m, i) => { m.visible = show; m.material.uniforms.k.value = this.mood * .8; m.position.x = (i ? 1 : -1) * 46 + Math.sin(t * .3 + i * 2) * 7; });
    if (show) { // lluvia y hojas arrastradas por el viento
      const n = 30 * this.mood | 0; for (let i = 0; i < n; i++) { const q = (t * 1.7 + i * .377) % 1, x = Math.sin(i * 12.9) * 12, z = -3 - (i * 7.7 % 30); FX.add(x + q * 2, (P.air ? 6 : 0) + (1 - q) * 14, z, .07, 1.9, BEAM, ICE, .5); } if (!P.air) for (let i = 0; i < 5; i++) { const q = (t * 2.2 + i * .2) % 1; FX.add(Math.sin(i * 7.1 + Math.floor(t * 2.2 + i * .2) * 3.7) * 3.6, .08, -2 - (i * 5.3 + Math.floor(t * 2.2 + i * .2) * 4.1) % 18, q * 1.3, q * 1.3, RING, ICE, (1 - q) * .5); }
    }
    const rise = this.on && this.phase === 'sube', tk = rise ? Math.sin(clamp(this.t / RISE, 0, 1) * Math.PI) ** .6 : 0; this.tornado.visible = tk > .01; if (rise) { this.tornado.position.set(P.x * .4, -.3, -7.5); this.tornado.scale.set(.8 + tk * .45, 1.15, .8 + tk * .45); this.twist.uniforms.k.value = tk * .95; for (let i = 0; i < 9; i++) { const q = (t * .8 + i / 9) % 1, a = t * 7 + i * 2.1, r = 1.2 + q * q * 4.4; FX.glow(P.x * .4 + Math.cos(a) * r, q * 16, -7.5 + Math.sin(a) * r, .9, i % 2 ? ICE : MAG, 1 - q); } }
    if (!this.on) return;
    const h = this.heron, p = h.root.position, warn = this.phase === 'avisa', id = this.atk && this.atk.id, flee = this.phase === 'huye'; h.root.updateMatrixWorld(true);
    h.crest.rotation.x = -.12 + Math.sin(t * 3.4) * .06 + (warn ? -.16 : 0); h.crest.scale.setScalar(damp(h.crest.scale.x, warn ? 1.22 : 1, 9, dt)); h.cape.rotation.x = (this.air ? -.5 : -.18) + Math.sin(t * 4) * .09;
    const cy = this.y + 4, furious = this.air || this.hp <= this.max / 2, tone = warn ? hue(WARN[id][0]) : furious ? MAG : VIO;
    if (!flee) { FX.glow(p.x, cy, p.z - 1.5, 17 + Math.sin(t * 3) * 1.4, tone, warn ? .42 : .24); if (!this.air) FX.add(p.x, .12, p.z, 9, 9, FLAT, tone, .35); }
    const e = new V3(); for (const k of [-1, 1]) { e.set(k * .15, .05, -.24); h.head.localToWorld(e); FX.glow(e.x, e.y, e.z + .2, furious ? 2 : 1.3, furious ? RED : YEL, furious ? 1.1 : .6); if (furious && this.phase !== 'sube') FX.add(e.x + k * .3, e.y + .25, e.z, 1.7, .35, GLOW, RED, .6); }
    // carga del ataque: energía que entra en espiral hasta formar una esfera
    if (warn) { const c = clamp(this.t / this.atk.warn, 0, 1), X = p.x, Y = this.y + 3.2, Z = p.z + 3; FX.glow(X, Y, Z, .8 + c * 3.6, tone, .5 + c * .7); FX.glow(X, Y, Z + .1, c * 1.4, WHT, c); for (let i = 0; i < 10; i++) { const q = (t * 1.5 + i / 10) % 1, a = i * 2.4 + t * 3, r = (1 - q) * 5; FX.glow(X + Math.cos(a) * r, Y + Math.sin(a) * r, Z, .35 + q * .5, tone, q); } }
    this.marks.forEach(m => { if (!m.visible) return; const u = m.material.uniforms, w = WARN[id]; u.c.value.set(w[0]); u.m.value = w[1]; u.p.value = clamp(this.t / this.atk.warn, 0, 1); });
    this.cells.forEach(c => { if (!c.g.visible) return; const q = c.g.position, k = clamp(this.t / this.atk.warn, 0, 1), col = hue(WARN[id][0]); c.g.children[0].rotation.z = t * 2; FX.add(q.x, q.y, q.z, 3.5 - k * .8, 3.5 - k * .8, HALO, col, .9); FX.glow(q.x, q.y, q.z, 2.6, col, .25 + .3 * k); FX.add(q.x, q.y, q.z + .05, 1.5, .16, GLOW, WHT, .8); FX.add(q.x, q.y, q.z + .05, .16, 1.5, GLOW, WHT, .8); });
    // estelas de los proyectiles
    for (const o of obs) if (o.proj) {
      const m = o.m.position, z = -o.r, c = o.id === 'tuna' ? MAG : o.id === 'ola' ? ICE : YEL;
      if (o.id === 'tuna') { if (o.row === undefined) o.m.rotation.y = t * 7; FX.glow(m.x, m.y + .62, z, 3, c, .85); for (let i = 1; i < 6; i++) FX.glow(m.x + Math.sin(t * 20 + i) * .12, m.y + .62 + i * .13, z - i * .75, 2 - i * .27, i < 3 ? YEL : c, .75 - i * .12); if (o.row === undefined) FX.add(m.x, .1, z, 3.4, 3.4, FLAT, c, .5); }
      else if (o.id === 'ola') { FX.add(m.x, .85 + m.y, z + .4, 3.2, .7, GLOW, ICE, .55); if (Math.random() < .5) parts.emit(m.x + rnd(-1.1, 1.1), m.y + .9, z + .3, rnd(-1, 1), rnd(2, 4.5), rnd(1, 4), U.uFoam.value, rnd(.08, .18), .5); }
      else for (let i = 0; i < 3; i++) { FX.add(m.x, m.y + 1.9 + i * .5, z, 3.1, .45, GLOW, c, .5); FX.add(m.x, m.y + 1.9 + i * .5, z - 1.4, 2.2, .25, GLOW, ICE, .35); }
    }
    // flores bomba: faro de luz para encontrarlas
    for (const o of items) if (o.id === 'bomba') { const r = o.d - G.dist; if (r < 60 && r > -3) { FX.glow(o.x, o.y, -r, 3.4 + Math.sin(t * 7) * .5, ORA, .75); FX.add(o.x, o.y, -r, 2.6 + Math.sin(t * 5) * .4, 2.6 + Math.sin(t * 5) * .4, HALO, YEL, .5); FX.add(o.x, this.air ? o.y - .5 : 0, -r, 1.5, 8, BEAM, YEL, .55); if (!this.air) FX.add(o.x, .1, -r, 4, 4, FLAT, ORA, .5); } }
    for (const s of this.shots) for (let i = 0; i < 12; i++) { const k = s.t - i * .035; if (k < 0) break; const a = t * 24 - i * .7, w = i * .05; FX.glow(lerp(s.x, this.x, k) + Math.cos(a) * w, lerp(s.y, cy, k) + Math.sin(k * Math.PI) * 2 + Math.sin(a) * w, -k * this.zz, 2.8 - i * .19, i < 3 ? WHT : i < 7 ? YEL : ORA, 1 - i * .075); }
    if (this.phase === 'picada') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 6; FX.add(p.x + Math.cos(a) * 1.6, cy - 1 + Math.sin(a) * 1.6, p.z - 2.5 - (i % 3), .5, 2.6, GLOW, i % 2 ? RED : YEL, .7); } FX.glow(p.x, cy + 1.6, p.z + 2.6, 4.2, WHT, .6); if (Math.abs(this.zz) < 1.2 && !this.passed) { this.passed = true; G.shake = .3; FX.waves.push({ x: p.x, y: AIR_MID + .6, z: 1, c: RED, size: 14, life: .5, t: 0, mode: HALO }); } } else this.passed = false;
    if (flee) { for (let i = 0; i < 7; i++) FX.add((i - 3) * 4.4 + Math.sin(t + i) * .8, P.air ? 4 : 0, -22 - (i % 3) * 9, 4.5, 34, BEAM, YEL, .3 * (1 - this.mood)); if (Math.random() < .7) parts.emit(rnd(-9, 9), P.y + rnd(5, 9), rnd(-26, -8), rnd(-1.4, 1.4), rnd(-2, -.6), 0, pick(FEATHER), rnd(.12, .26), 2.4, .3); }
    if (Math.random() < .12) parts.emit(p.x + rnd(-3, 3), cy + rnd(-1, 1), p.z, rnd(-1.5, 1.5), rnd(-2, 0), 6, pick(FEATHER), .17, 1.5, .8);
    if (this.air && !this.land && Math.random() < dt * 2.2) { const c = pick(this.clouds); if (c.m.visible) FX.waves.push({ x: c.x, y: c.y, z: c.z, c: ICE, size: 9, life: .25, t: 0, mode: GLOW }); }
  }
});
/* Trueno sintetizado */
Sound.thunder = function (big) { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime + (big ? 0 : rnd(.1, .4)), v = big ? .5 : .16; this.hiss(t, .09, { f: 3200, vol: v * .9, q: .6 }); this.hiss(t + .05, big ? 1.5 : 1.1, { f: 420, to: 60, vol: v, q: .5 }); this.tone(64, t + .04, big ? 1 : .7, { to: 28, vol: v * .8 }); };

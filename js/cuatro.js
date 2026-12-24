'use strict';
/* Cuatro ajolotes más: Surfi (surfista), Faraón, Medusa y Trueno (tormenta).
   AURA guarda las luces y partículas de los que las tienen; se dibujan alrededor de quien lo lleve puesto. */
const AURA = {}, BOLT = [[.03, .5], [-.17, .0], [-.03, .02], [-.1, -.48], [.19, .1], [.05, .08], [.17, .5]], boltOf = s => BOLT.map(p => p.map(v => +(v * s).toFixed(3)));
const cell2 = (u, v) => Shine.hash(Math.floor(u) * 12.9 + Math.floor(v) * 78.2);

/* ---------- Trajes ---------- */
Object.assign(FITS, {
  hawaiana: { sleeve: 1, pants: true, leg: '#2468c8', wears: (x, y, z) => y < .12 || y < .55 && (z > 0 || Math.abs(x) > .055 + Math.max(0, y - .3) * .35), cloth: (x, y, z, c, ax, fr) => {
    const a = Math.atan2(x, -z); if (y < .12) { if (y > .085) return fr && ax < .02 ? PAPER : mix3(c.c2, INK, .25); return Math.abs(((a * 1.6 + 20) % 1) - .5) < .09 ? PAPER : c.c2; } if (fr && ax < .075 + Math.max(0, y - .3) * .35) return PAPER;
    const U = a * 2.1 + 20, V = y * 5.4 + (Math.floor(U) % 2) * .5 + 20, h = cell2(U, V), u = (U % 1 - .5) * .42, v = (V % 1 - .5) * .185, r = Math.hypot(u, v), t = Math.atan2(u, v) + h * 6; if (r < .02) return C3('#fff0a0'); if (r < .05 + .026 * Math.cos(t * 5)) return C3(['#ffd24a', '#ffffff', '#ff9fd0'][h * 3 | 0]);
    const l = Math.abs(((a * 4.2 + y * 7 + 40) % 1) - .5); return l < .07 && r > .085 ? C3('#1fa06a') : mix3(c.c1, INK, sstep(.3, .05, y) * .2); } },
  faraon: { sleeve: 0, pants: false, wears: (x, y) => y > .335 && y < .52 || y < .135, cloth: (x, y, z, c, ax, fr) => {
    const a = Math.atan2(x, -z); if (y > .335) { const q = (y - .335) / .185; if (q < .16) return Math.abs(((a * 7 + 40) % 1) - .5) < .28 ? [...C3('#2fd8c8'), .3] : GOLD3; if (q < .26) return GOLD3; if (q < .48) return Math.abs(((a * 6 + 40) % 1) - .5) < .13 ? GOLD3 : c.c1; if (q < .56) return GOLD3; if (q < .78) return Math.abs(((a * 6 + 40.5) % 1) - .5) < .13 ? GOLD3 : C3('#d8324a'); return GOLD3; }
    if (y > .095) return fr && Math.hypot(x, (y - .115) * 1.3) < .028 ? [...C3('#ff4f5e'), .7] : GOLD3; if (fr && ax < .055) return ax > .042 || Math.abs(((y * 16 + 20) % 1) - .5) < .14 ? GOLD3 : c.c1; return mix3(PAPER, C3('#cbb896'), .5 + .5 * Math.sin(a * 24)); } },
  trueno: { sleeve: 0, pants: false, wears: (x, y, z) => y > .07 && y < .135 || z < 0 && Math.hypot(x, y - .33) < .098, cloth: (x, y, z, c, ax, fr) => {
    if (y < .15) return fr && ax < .05 ? GOLD3 : Math.abs(y - .102) > .024 ? GOLD3 : c.c1; const d = Math.hypot(x, y - .33); if (d > .08) return GOLD3; const v = (y - .33) / .062, w = v > 0 ? .3 - v * .1 : .3 + v * .3, m = v > 0 ? x / .062 - .08 - v * .35 : x / .062 + .02 - v * .3; return Math.abs(v) < 1 && Math.abs(m) < w ? [...C3('#fff6a0'), 1.2] : c.c1; } }
});

/* ---------- Piel ---------- */
Object.assign(COAT, {
  /* brillo de medusa: degradado y lunares de luz */
  medusa(p, x, y, z, c, col) { const g = mix3(c, col.tip, p === 'limb' ? sstep(.05, -.2, y) * .75 : p === 'tail' ? .35 + .3 * Math.sin(z * 14) : sstep(.3, 0, y) * .35); if (p === 'head' && z > -.12) { const s = spotted(x, y - .28, z); return s > .1 ? [...mix3(g, [1, 1, 1], s * .8), .12 + s * .7] : [...g, .12]; } return [...g, p === 'limb' && y < -.1 ? .4 : .12]; },
  /* relámpagos dibujados en la piel */
  relampago(p, x, y, z, c) {
    if (p === 'head' && z < -.14 && y > .1 && y < .5 && Math.abs(x) < .34) return c; const a = p === 'tail' ? z * 7 : p === 'limb' ? Math.atan2(x, z) * .32 : Math.atan2(x, z) * (p === 'head' ? 1.12 : .8), q = y * (p === 'limb' ? 11 : 8.5), zig = Math.abs((q + 20) % 2 - 1) * .34, w = Math.abs(((a + zig + 40) % 1) - .5);
    return w < .032 ? [...C3('#fff6a0'), 1.1] : w < .075 ? [...mix3(C3('#4dc8ff'), c, sstep(.04, .075, w)), .5 * sstep(.075, .035, w)] : mix3(c, C3('#8fa0e0'), sstep(.3, 1, Math.sin(y * 7 + a * 5)) * .25); }
});

/* ---------- Espalda ---------- */
Object.assign(PACK, {
  tablaSurf(b) { // tabla de surf cruzada, con correa
    const r = [-.08, 0, -1.02], Y = .58, put = (w, l, c, z, o = {}) => b.add(prism(surfShape(w, l), .022), c, [.02, Y, z], { r, ...o }); put(.25, .8, '#fff6e4', .385); put(.225, .765, '#ff7a3d', .4); put(.17, .7, '#ffd24a', .413); put(.115, .63, '#fff6e4', .426);
    const at = (x, y) => { const c = Math.cos(r[2]), s = Math.sin(r[2]); return [.02 + x * c - y * s, Y + x * s + y * c, .452]; }; for (const [y, w] of [[.3, .11], [.36, .1], [-.42, .1]]) b.add(box(w * 1.9, .03, .014, .004), '#12a39b', at(0, y), { r }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, q = at(Math.sin(a) * .062, Math.cos(a) * .062 - .06); b.add(ball(1, 12), '#ff4f79', q, { s: [.048, .048, .012] }); } b.add(ball(1, 12), '#fff0a0', at(0, -.06), { s: [.03, .03, .02] });
    for (const k of [-1, 0, 1]) b.add(prism([[0, 0], [.1, 0], [.03, -.13]], .02), '#12a39b', at(k * .07, -.6 - (k ? 0 : .06)), { r: [-.1, Math.PI / 2, r[2]] }); b.tube([[-.24, .46, -.1], [-.29, .36, .1], [-.2, .28, .32]], .022, .022, '#12a39b', '#12a39b', { seg: 8, rad: 6 }); },
  alasFaraon(b) { // alas de plumas doradas y azules con un escarabajo y el sol
    const cs = ['#1f4fd0', '#ffc42e', '#2fd8c8', '#ffe08a']; for (const k of [-1, 1]) { b.tube([[k * .05, .3, .3], [k * .3, .5, .38], [k * .6, .56, .42]], .05, .03, '#ffc42e', '#ffe08a', { seg: 10, rad: 9, glow0: .15, glow1: .3 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 10 - r; i++) { const t = (i + .5) / (10 - r), a = lerp(-1.5, -.1, t), L = (.5 - r * .13) * (.65 + t * .5), p = [k * lerp(.08, .58, t), lerp(.32, .55, Math.sqrt(t)), lerp(.31, .42, t) + r * .02]; b.tube([p, [p[0] + k * Math.cos(a) * L * .6, p[1] + Math.sin(a) * L * .6, p[2] + .03], [p[0] + k * Math.cos(a) * L, p[1] + Math.sin(a) * L, p[2] + .05]], .042, .02, cs[(i + r) % 2 + (r === 1 ? 2 : 0)], cs[(i + r + 1) % 2 + (r === 2 ? 2 : 0)], { seg: 5, rad: 7, flat: .45, glow0: .08, glow1: .22 }); } }
    b.add(ball(1, 22), '#1f4fd0', [0, .24, .38], { s: [.125, .16, .085], glow: .15 }); b.add(box(.012, .27, .02, .004), '#ffd24a', [0, .21, .46], { glow: .3 }); b.add(ball(1, 16), '#2fd8c8', [0, .4, .38], { s: [.085, .06, .07], glow: .2 }); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) b.tube([[k * .1, .18 + i * .08, .4], [k * .19, .16 + i * .1, .43], [k * .2, .1 + i * .13, .46]], .014, .008, '#ffd24a', '#ffd24a', { seg: 5, rad: 6 });
    b.add(ball(1, 22), '#ff5a3a', [0, .56, .4], { s: [.1, .1, .035], glow: .8 }); b.add(ring(.105, .018, 34), '#ffe08a', [0, .56, .41], { glow: .5 }); },
  volantes(b) { // tiras rizadas de medusa
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, P = Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [u * (.16 + t * .12) + Math.sin(t * 9 + i) * .035, .48 - t * (.72 - Math.abs(u) * .22), .24 + t * .2 - Math.abs(u) * .05 + Math.cos(t * 8 + i * 2) * .03]; }); b.tube(P, .045, .012, i % 2 ? '#ff9fe8' : '#c89aff', i % 2 ? '#8ff6ff' : '#ffd0f8', { seg: 26, rad: 7, flat: .4, glow0: .35, glow1: .9 }); } b.tube(loop(20, .47, .235, .235, .02), .05, .05, '#ffc0f0', '#ffc0f0', { seg: 34, rad: 8, glow0: .3, glow1: .3 }); },
  rayos(b) { // dos rayos cruzados sobre una nube
    b.add(cyl(.1, .1, .03, 34), '#ffd24a', [0, .33, -.262], { r: [Math.PI / 2 - .12, 0, 0], glow: .15 }); b.add(cyl(.082, .082, .034, 34), '#1f2858', [0, .33, -.264], { r: [Math.PI / 2 - .12, 0, 0] }); b.add(prism(boltOf(.13), .02), '#fff6a0', [0, .33, -.288], { r: [-.12, 0, 0], glow: 1.1 });
    for (const k of [-1, 1]) { b.add(prism(boltOf(1.12), .05), '#ffffff', [k * .2, .5, .37], { r: [-.08, 0, k * -.55], glow: .5 }); b.add(prism(boltOf(1), .07), '#ffd21e', [k * .2, .5, .375], { r: [-.08, 0, k * -.55], glow: .95 }); } for (const [x, y, z, s] of [[0, .16, .4, .17], [-.17, .13, .36, .13], [.17, .13, .36, .13], [-.07, .28, .4, .12], [.1, .26, .4, .11]]) b.add(ball(1, 18), y > .2 ? '#aab4dc' : '#7f8abf', [x, y, z], { s: [s, s * .8, s * .75] }); }
});

/* ---------- Cabeza ---------- */
Object.assign(HATS, {
  lentesSol(b, s) { // lentes de sol, pelo aclarado por el sol y flor
    for (const k of [-1, 1]) { const r = [0, k * -.42, k * .06]; b.add(box(.235, .165, .05, .05), '#ff9a2e', [k * .235, .322, -.4], { r }); b.add(box(.195, .125, .05, .045), '#1a1a3a', [k * .238, .322, -.408], { r }); b.add(box(.13, .018, .01, .004), '#8fe8ff', [k * .225, .355, -.436], { r: [0, k * -.42, k * .06 + .35], glow: .7 }); b.tube([[k * .33, .335, -.36], [k * .455, .345, -.18], [k * .47, .35, .02]], .018, .016, '#ff9a2e', '#ff9a2e', { seg: 9, rad: 6 }); } b.tube([[-.13, .34, -.435], [0, .36, -.445], [.13, .34, -.435]], .018, .018, '#ff9a2e', '#ff9a2e', { seg: 6, rad: 6 });
    for (const [x, z, L, w, i] of [[-.2, .16, .3, .1, 0], [.02, .22, .32, .11, 1], [.2, .14, .3, .1, 0], [-.24, .02, .3, .1, 1], [-.1, .06, .36, .12, 0], [.1, .04, .36, .12, 1], [.24, 0, .28, .1, 0], [-.2, -.12, .34, .1, 0], [-.05, -.14, .4, .115, 1], [.12, -.14, .34, .1, 0]]) { const y = .6 - Math.hypot(x, z) * .45; b.tube([[x - .06, y - .03, z + .03], [x, y + .12, z - .02], [x + L * .5, y + .17, z - .07], [x + L * .95, y + .04, z - .1], [x + L * 1.1, y - .03, z - .06]], w, .012, '#e9a72a', i ? '#fff3c0' : '#ffe28a', { seg: 16, rad: 10, flat: .62 }); }
    flower(b, [-.3, .56, -.15], .13, '#ff4f79', '#ffe08a', [-.5, .6, .4], .1); },
  nemes(b, s) { // tocado de rayas con cobra
    const az = C3('#1f4fd0'), brow = (x, z) => .475 - z * .1 - Math.max(0, z) * 1.35; b.sculpt((x, y, z) => Math.max(shell(x, y, z, .035), brow(x, z) - y), (x, y, z) => y < brow(x, z) + .055 && z < .12 ? [...GOLD3, .12] : Math.abs(((Math.hypot(x * .8, z - .02) * 9 + y * 3.2 + 10) % 1) - .5) < .25 ? GOLD3 : az, [-.56, -.1, -.48], [.56, .78, .5], .0195);
    for (const k of [-1, 1]) { const at = t => { const P = [[.43, .5, -.1], [.52, .32, -.12], [.5, .1, -.17], [.38, -.08, -.26], [.33, -.28, -.29]], q = t * 4, i = Math.min(3, q | 0), f = q - i; return [0, 1, 2].map(n => lerp(P[i][n], P[i + 1][n], f)); }; for (let i = 0; i < 17; i++) { const p = at(i / 16), q = at(Math.min(1, i / 16 + .03)), o = at(Math.max(0, i / 16 - .03)), z = Math.atan2((q[0] - o[0]), -(q[1] - o[1])); b.add(box(.13 + (i > 13 ? .02 : 0), .056, .05, .012), i === 16 || i % 2 ? '#ffc42e' : '#1f4fd0', [k * p[0], p[1], p[2]], { r: [0, k * -.55, k * z], glow: i % 2 ? .12 : .05 }); } }
    b.tube([[0, .5, -.38], [0, .6, -.45], [0, .7, -.4], [0, .8, -.41], [0, .86, -.47]], .035, .028, '#ffc42e', '#ffe08a', { seg: 16, rad: 9, glow0: .2, glow1: .3 }); b.add(ball(1, 18), '#ffc42e', [0, .755, -.405], { s: [.092, .095, .028], glow: .2 }); b.add(ball(1, 14), '#1f4fd0', [0, .75, -.428], { s: [.05, .065, .014], glow: .2 }); b.add(ball(1, 14), '#ffd860', [0, .87, -.47], { s: [.045, .035, .055], glow: .2 }); for (const k of [-1, 1]) b.add(ball(1, 8), '#ff3f4f', [k * .026, .885, -.5], { s: .012, glow: 1.6 }); b.add(ball(1, 14), '#ff4f5e', [0, .52, -.4], { s: [.04, .034, .02], glow: .8 });
    for (const k of [-1, 1]) b.tube([[k * .33, .3, -.29], [k * .39, .285, -.24], [k * .42, .25, -.19]], .013, .006, '#1a1440', '#1a1440', { seg: 6, rad: 5 }); b.tube([[0, .085, -.36], [0, .0, -.4], [0, -.07, -.37]], .032, .02, '#1f4fd0', '#ffc42e', { seg: 7, rad: 8, glow1: .2 }); },
  campana(b, s) { // campana de medusa con lunares y borde ondulado
    b.sculpt((x, y, z) => { const a = Math.atan2(x, z - .02), w = Math.sin(a * 10) * .022, r = Math.hypot(x, z - .02), o = ell(x, y, z - .02, 0, .56, 0, .53 + w, .43, .51 + w), i = ell(x, y, z - .02, 0, .5, 0, .47, .38, .45); return Math.max(o, -i, .565 + Math.sin(a * 10) * .028 - y); }, (x, y, z) => { const a = Math.atan2(x, z - .02), t = sstep(.56, .98, y), g = mix3(mix3(C3('#ff8fe0'), C3('#b98cff'), sstep(0, .5, t)), C3('#8fe8ff'), sstep(.5, 1, t)); if (y < .625 + Math.sin(a * 10) * .028) return [...C3('#ffe0fa'), .7]; const m = Math.abs(((a * 10 / TAU + 20) % 1) - .5); return [...(m < .05 ? mix3(g, [1, 1, 1], .55) : g), m < .05 ? .7 : .3]; }, [-.62, .48, -.58], [.62, 1.04, .62], .0205);
    for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; for (const [q, y, s2] of [[.485, .72, .034], [.36, .875, .024]]) b.add(ball(1, 12), '#ffffff', [Math.sin(a) * q, y, .02 + Math.cos(a) * q * .97], { s: s2, glow: 1.1 }); } b.add(ball(1, 14), '#ffffff', [0, 1, .02], { s: [.05, .025, .05], glow: 1 }); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) b.add(ball(1, 9), i % 2 ? '#8ff6ff' : '#ff9fe8', [k * (.31 + i * .035), .2 - i * .04, -.3 + i * .03], { s: .018, glow: 1 }); },
  nubarron(b) { // nube de tormenta con rayos que salen hacia arriba
    for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, s = .125 + Shine.hash(i * 3) * .045; b.add(ball(1, 18), i % 3 ? '#8a94c8' : '#6d77b0', [Math.sin(a) * .34, .56 + Shine.hash(i) * .035, .02 - Math.cos(a) * .31], { s: [s, s * .82, s] }); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, s = .14 + Shine.hash(i * 5) * .05; b.add(ball(1, 18), i % 2 ? '#c4ccee' : '#a8b2e0', [Math.sin(a) * .2, .68 + Shine.hash(i + 4) * .04, .03 - Math.cos(a) * .19], { s: [s, s * .85, s] }); } b.add(ball(1, 20), '#e4eaff', [0, .77, .03], { s: [.19, .13, .18] });
    for (const [x, z, h, r] of [[0, -.1, .52, 0], [-.21, .0, .38, .38], [.21, .0, .38, -.38]]) { b.add(prism(boltOf(h * 1.14), .035), '#ffffff', [x, .9 - Math.abs(x) * .3, z + .008], { r: [0, 0, r], glow: .6 }); b.add(prism(boltOf(h), .055), '#ffd21e', [x, .9 - Math.abs(x) * .3, z], { r: [0, 0, r], glow: 1 }); } }
});

SKINS.push(
  { id: 'surfi', name: 'Surfi', note: 'Espera la ola perfecta desde que amanece', cost: 3800, skin: '#5fd6d6', back: '#22a0b0', belly: '#e6fff6', gill: '#ff7a3d', tip: '#ffe08a', iris: '#2a6fd0', scarf: '#ffd24a', bag: '#12a39b', fit: 'hawaiana', hat: 'lentesSol', pack: 'tablaSurf', c1: '#e8384f', c2: '#2468c8', free: 1 },
  { id: 'faraon', name: 'Faraón', note: 'Su pirámide está en el fondo del lago', cost: 13000, skin: '#f2c27c', back: '#cf8f44', belly: '#fff0d0', gill: '#1f4fd0', tip: '#5ff0e0', iris: '#12a39b', scarf: '#ffc42e', bag: '#1f4fd0', fit: 'faraon', hat: 'nemes', pack: 'alasFaraon', c1: '#1f4fd0', c2: '#ffc42e', gillGlow: .35, free: 1, aura: 'faraon' },
  { id: 'medusa', name: 'Medusa', note: 'Flota más de lo que camina', cost: 17000, skin: '#f0c4ff', back: '#b98cff', belly: '#ffffff', gill: '#ff6fd0', tip: '#7ff0ff', iris: '#a04ae0', scarf: '#ffd8f6', bag: '#b98cff', fit: 'felpa', hat: 'campana', coat: 'medusa', pack: 'volantes', c1: '#ff9fe8', c2: '#7ff0ff', gillGlow: .8, free: 1, aura: 'medusa', liso: 1 },
  { id: 'trueno', name: 'Trueno', note: 'Donde pisa, se escucha la tormenta', cost: 22000, skin: '#46569c', back: '#28336c', belly: '#a9b8f0', gill: '#ffd21e', tip: '#ffffff', iris: '#ffe04a', scarf: '#dfe6ff', bag: '#28336c', fit: 'trueno', hat: 'nubarron', coat: 'relampago', pack: 'rayos', c1: '#1f2858', c2: '#ffd21e', gillGlow: 1, free: 1, aura: 'trueno', liso: 1 }
);

/* ---------- Lo que se mueve: tentáculos de la medusa y nubecitas de la tormenta ---------- */
{ const make = makeLotl, anim = animLotl;
  const thread = i => b => { const L = .62 + (i % 3) * .16, P = Array.from({ length: 10 }, (_, j) => { const t = j / 9; return [Math.sin(t * 8 + i) * .035 * t, -t * L, Math.cos(t * 7 + i) * .03 * t]; }); b.tube(P, .02, .007, '#ff9fe8', i % 2 ? '#8ff6ff' : '#d8b0ff', { seg: 22, rad: 6, glow0: .5, glow1: 1.1 }); b.add(ball(1, 9), '#ffffff', P[9], { s: .02, glow: 1.4 }); };
  const puff = b => { for (const [x, y, s] of [[0, 0, .1], [-.09, -.02, .07], [.09, -.02, .075], [.02, .06, .07]]) b.add(ball(1, 14), y > 0 ? '#e4eaff' : '#a8b2e0', [x, y, 0], { s: [s, s * .85, s * .85] }); b.add(prism(boltOf(.2), .025), '#ffd21e', [0, -.13, 0], { glow: 1.2 }); };
  makeLotl = function (s) { const L = make(s); L.aura = s.aura; if (s.id === 'medusa') L.hilos = Array.from({ length: 9 }, (_, i) => { const a = -1.75 + i / 8 * 3.5, g = joint(L.head, [Math.sin(a) * .47, .58, .02 + Math.cos(a) * .45], thread(i)); g.userData.a = a; return g; }); if (s.id === 'trueno') L.nubes = [0, 1, 2].map(() => joint(L.root, [0, 0, 0], puff)); return L; };
  animLotl = function (L, mode, t, dt, speed) {
    anim(L, mode, t, dt, speed); const low = mode === 'slide', run = mode === 'run' ? .45 : mode === 'jump' || mode === 'fly' ? .25 : 0;
    if (L.hilos) L.hilos.forEach((g, i) => { const a = g.userData.a, o = .16 + run + Math.sin(t * 2.6 + i * .8) * .13; g.rotation.set(-Math.cos(a) * o - run * .5, 0, Math.sin(a) * o + Math.sin(t * 1.9 + i) * .07); g.scale.y = low ? .4 : 1 + Math.sin(t * 2.6 + i) * .06; });
    if (L.nubes) L.nubes.forEach((m, i) => { const a = t * .95 + i / 3 * TAU; m.position.set(Math.sin(a) * .98, 1.25 + Math.sin(t * 1.7 + i * 2) * .16, Math.cos(a) * .85 + .1); m.rotation.set(0, 0, Math.sin(t * 2 + i) * .12); m.visible = !low; });
  };
}

/* ---------- Luces ---------- */
AURA.faraon = (x, y, z, t, run) => {
  FX.glow(x, y + 1.05, z + .55, 2.7, ORA, .26); FX.add(x, y + .05, z, 2.3, 2.3, FLAT, YEL, .42); for (let i = 0; i < 10; i++) { const q = (t * .32 + i / 10) % 1, a = i * 2.4 + q * 5; FX.glow(x + Math.sin(a) * (.95 - q * .3), y + .1 + q * 2.1, z + Math.cos(a) * (.85 - q * .3), .2, i % 3 ? YEL : CYA, Math.sin(q * Math.PI) * .9); }
  for (let i = 0; i < 2; i++) { const q = t * .8 + i * .5, n = Math.floor(q) * 9 + i * 23; Shine.glint(x + (Shine.hash(n) - .5) * 1.6, y + .5 + Shine.hash(n + 3) * 1.6, z - .3, .28, Math.sin((q - Math.floor(q)) * Math.PI) * .8); } if (Math.random() < (run ? .6 : .1)) parts.emit(x + rnd(-.4, .4), y + rnd(.1, .8), z + .4, rnd(-.5, .5), rnd(.1, .8), run ? rnd(3, 6) : 0, lin(pick(['#ffd24a', '#ffe9b0', '#e8b060'])), rnd(.03, .07), .8, 1.5);
};
AURA.medusa = (x, y, z, t, run) => {
  const p = .5 + .5 * Math.sin(t * 2.6); FX.glow(x, y + 1.9, z + .1, 2.4 + p * .4, PNK, .22 + p * .1); FX.glow(x, y + 1, z + .6, 2.6, VIO, .28); FX.add(x, y + .05, z, 2.2 + p * .3, 2.2 + p * .3, FLAT, CYA, .42);
  for (let i = 0; i < 12; i++) { const q = (t * .24 + i / 12) % 1, a = i * 2.4; FX.glow(x + Math.sin(a + q * 2) * (.6 + (i % 3) * .2), y + .1 + q * 2.6, z + Math.cos(a + q * 2) * .7 + (run ? q * 1.2 : 0), .13 + (i % 3) * .05, i % 2 ? CYA : PNK, Math.sin(q * Math.PI) * .9); }
};
AURA.trueno = (x, y, z, t, run) => {
  FX.glow(x, y + 1.1, z + .5, 2.7, CYA, .24); FX.add(x, y + .05, z, 2.4, 2.4, FLAT, YEL, .35 + .2 * Math.random()); for (let i = 0; i < 2; i++) { const q = t * (1.15 + i * .3) + i * .5, n = Math.floor(q), u = q - n; if (u > .3) continue; // un rayo corto que cae a un lado
    const s = Shine.hash(n + i * 40) < .5 ? -1 : 1; let X = x + s * (.55 + Shine.hash(n + 2) * .35), Z = z + (Shine.hash(n + 5) - .3) * .7; const k = (1 - u / .3) * (Math.sin(t * 90) > -.3 ? 1 : .35); for (let j = 0; j < 9; j++) { const N = X + (Shine.hash(n * 9 + j + i * 7) - .5) * .32; for (let m = 0; m < 3; m++) { const f = m / 3; FX.glow(lerp(X, N, f), y + 2.35 - (j + f) * .26, Z, .3, WHT, k); FX.glow(lerp(X, N, f), y + 2.35 - (j + f) * .26, Z, .6, CYA, k * .35); } X = N; } FX.add(X, y + .06, Z, 1.2, 1.2, FLAT, CYA, k); }
  for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i * .37) % 1, a = i * 2.4; FX.add(x + Math.sin(a) * .5, y + 1.75 - q * 1.6, z + Math.cos(a) * .45, .06, .26, GLOW, CYA, .7 * Math.sin(q * Math.PI)); } if (run && Math.random() < .6) parts.emit(x + rnd(-.4, .4), y + rnd(.1, 1.4), z + .4, rnd(-1, 1), rnd(.4, 2), rnd(3, 7), lin(pick(['#fff6a0', '#8fe8ff', '#ffffff'])), rnd(.03, .07), .5, 4);
};
{ const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); const one = (L, t, run) => { const f = L.root.visible && AURA[L.aura]; if (f) { const p = L.root.position; f(p.x, p.y, p.z, t, run); } }; if (!Town.open) one(lotl, G.t, G.state === 'play'); for (const b of Race.bots) one(b.L, G.t + b.ph, true); }; }

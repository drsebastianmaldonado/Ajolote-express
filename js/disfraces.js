'use strict';
/* Disfraces: doce ajolotes que no vienen de ningún mundo; se compran con flores.
   Cada uno combina traje (FITS), dibujo de la piel (COAT), lo que lleva en la espalda (PACK) y sombrero (HATS).
   Cuerpo: frente hacia -Z, pecho en y .3, espalda en z .25. Cabeza: centro en y .29, coronilla en y .62. */
const INK = C3('#24142b'), PAPER = C3('#fffaf0'), GOLD3 = C3('#ffd24a');
const inStar = (x, y, r) => { const a = Math.atan2(x, y), q = Math.abs(((a / TAU * 5 + 10.5) % 1) - .5) * 2, d = Math.hypot(x, y); return d < r * lerp(1, .46, 1 - Math.abs(1 - q)); };
const seg7 = { 1: 'bc', 0: 'abcdef', 7: 'abc' }, digit = (n, x, y, w, h, t) => { const s = { a: [0, h, w, t], b: [w, h / 2, t, h / 2], c: [w, -h / 2, t, h / 2], d: [0, -h, w, t], e: [-w, -h / 2, t, h / 2], f: [-w, h / 2, t, h / 2] }; return [...seg7[n]].some(k => Math.abs(x - s[k][0]) < s[k][2] + t * .3 && Math.abs(y - s[k][1]) < s[k][3] + t * .3); };

/* ---------- Trajes ---------- */
const bare = { wears: () => false, cloth: () => PAPER };
Object.assign(FITS, {
  felpa: bare,
  ninja: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (y > .08 && y < .165) return mix3(c.c2, INK, Math.abs((y * 60) % 1 - .5) * .3); if (fr && Math.abs(x * .8 - (y - .3) * .75) < .022 && y > .165) return c.c2; if (fr && y > .165 && Math.abs(-x * .8 - (y - .3) * .75) < .016 && x < 0) return mix3(c.c2, INK, .3);
    return mix3(c.c1, [1, 1, 1], .05 + .014 * Math.sin(y * 60 + x * 20)); } },
  heroe: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (fr && inStar(x, y - .335, .088)) return [...c.c2, .35]; if (fr && Math.hypot(x, y - .335) < .108) return mix3(c.c1, INK, .55); if (y > .075 && y < .125) return fr && ax < .045 ? PAPER : c.c2; if (y <= .075) return c.tip; if (ax > .17 - (y - .12) * .1 && y < .4) return mix3(c.c1, INK, .28); return c.c1; } },
  pirata: { sleeve: 1, pants: false, wears: (x, y) => y > -.02 && y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (y > .07 && y < .13) return fr && ax < .05 && (ax > .028 || Math.abs(y - .1) > .014) ? GOLD3 : mix3(C3('#5a2f1c'), INK, .2); if (y <= .07) return mix3(c.c1, INK, .3); if (!fr || ax > .105 + Math.max(0, y - .36) * .3) return fr && ax < .125 + Math.max(0, y - .36) * .3 ? GOLD3 : mix3(mix3(c.c1, INK, .2), c.c1, sstep(.1, .45, y)); return (y * 13) % 1 < .5 ? c.c2 : PAPER; } },
  abeja: { sleeve: 0, pants: false, wears: (x, y) => y < .5, cloth: (x, y, z, c) => (y * 5.6 + 5.1) % 1 < .48 ? c.c1 : c.c2 },
  mago: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    const a = Math.atan2(x, -z); if (y > .08 && y < .13) return GOLD3; if (fr && ax < .018) return GOLD3; const u = ((a * 2.4 + 20) % 1 - .5) * .3, v = ((y * 5 + Math.floor(a * 2.4 + 20) * .5) % 1 - .5) * .2; if (inStar(u, v, .042)) return [...c.c2, .9]; return mix3(c.c1, c.tip, sstep(.5, -.1, y) * .4); } },
  robot: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (fr && ax < .125 && y > .22 && y < .41) { if (ax > .108 || y < .237 || y > .393) return INK; const h = [.05, .11, .07, .13, .06, .1][Math.min(5, Math.floor((x + .108) / .036))], on = (x + .108) % .036 > .009 && y - .245 < h; return on ? [...c.c2, 1.5] : [...C3('#123050'), .25]; }
    if (Math.abs(y - .15) < .008 || Math.abs(y - .46) < .008 || !fr && ax < .008) return mix3(c.c1, INK, .6); if (fr && Math.hypot(ax - .2, y - .19) < .018) return [...C3('#ff5d6a'), 1.2]; if (y < .1) return mix3(c.c1, INK, .35); return mix3(c.c1, [1, 1, 1], sstep(.15, .5, y) * .3); } },
  chef: { sleeve: 1, pants: false, wears: (x, y) => y > -.02 && y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (y < .17) return fr || y < .13 ? ((x * 9 + 9) % 1 < .5) === ((y * 9 + 9) % 1 < .5) ? c.c2 : PAPER : PAPER; if (y < .195) return c.c2; if (fr) for (const q of [.245, .32, .395]) if (Math.hypot(ax - .06, y - q) < .016) return GOLD3; if (fr && Math.abs(x - .1) < .006) return C3('#d8c8c0'); return mix3(c.c1, C3('#d8c8e0'), sstep(.4, .15, y) * .4); } },
  futbol: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (y < .09) return mix3(c.c1, INK, .35); if (y < .115 || y > .49) return c.c2; if (fr && (digit(1, -x + .062, y - .31, .02, .062, .012) || digit(0, -x - .038, y - .31, .032, .062, .012))) return PAPER; return (Math.atan2(x, -z) * 2.9 + 20.5) % 1 < .5 ? c.c1 : c.tip; } },
  rey: { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
    if (y > .08 && y < .14) return fr && Math.hypot(x, y - .11) < .03 ? [...C3('#4de3ff'), .6] : GOLD3; if (fr && ax < .03) return GOLD3; if (fr) for (const q of [.2, .28, .36]) if (Math.abs(y - q) < .009 && ax < .11) return GOLD3; const a = Math.atan2(x, -z); return Math.abs(((a * 3 + 20) % 1 - .5)) + Math.abs(((y * 8 + Math.floor(a * 3 + 20) * .5) % 1 - .5)) < .2 ? mix3(c.c1, GOLD3, .6) : mix3(mix3(c.c1, INK, .25), c.c1, sstep(0, .4, y)); } }
});

/* ---------- Dibujo de la piel: parte (head, body, limb, tail), posición y color que ya tenía ---------- */
Object.assign(COAT, {
  tigre(p, x, y, z, c) {
    const ax = Math.abs(x), d = C3('#3a1c14'); if (p === 'limb') return mix3(c, d, sstep(.35, .6, Math.sin(y * 62 + z * 8)) * .95); if (p === 'tail') return mix3(c, d, sstep(.25, .5, Math.sin(z * 34 + Math.abs(y) * 10)) * .95);
    if (p === 'body') return mix3(c, d, sstep(.3, .55, Math.sin(y * 40 - ax * 9)) * sstep(.06, .15, ax + Math.max(0, z)));
    if (z < -.14 && y > .42 && ax < .13) return mix3(c, d, sstep(.2, .5, Math.sin(y * 78)) * sstep(.13, .09, ax)); return mix3(c, d, sstep(.3, .55, Math.sin((y - .3) * 36 + ax * 14 - z * 5)) * sstep(-.16, -.04, z) * .95);
  },
  panda(p, x, y, z, c) { const d = C3('#2a2438'); if (p === 'limb') return d; if (p === 'tail') return c; if (p === 'body') return mix3(c, d, sstep(.31, .35, y)); const u = (Math.abs(x) - .235) * .9 + (y - .3) * .35, v = (y - .295) * 1.02; return mix3(c, d, sstep(.14, .122, Math.hypot(u, v)) * sstep(-.1, -.16, z)); },
  dragon(p, x, y, z, c, col) {
    if (p === 'limb') return mix3(c, col.back, sstep(.2, .5, Math.sin(y * 70)) * .5); const a = p === 'tail' ? z * 12 : Math.atan2(x, z) * 5, v = (p === 'tail' ? y : y) * 13, row = Math.floor(v), fx = ((a + row * .5 + 40) % 1) - .5, fy = v - row, r = Math.hypot(fx, fy - .95); if (p !== 'tail' && z < -.12 && y < .42) return c;
    return mix3(mix3(c, col.back, .35), r > .62 && r < .8 ? col.tip : c, r > .62 && r < .8 ? .45 : .5);
  },
  robot(p, x, y, z, c) {
    const ax = Math.abs(x), ln = mix3(c, INK, .6); if (p === 'limb') return Math.sin(y * 85) > .55 ? ln : mix3(c, [1, 1, 1], .12); if (p === 'tail') return Math.sin(z * 60) > .6 ? ln : c; if (p === 'body') return c;
    return mix3(c, [1, 1, 1], sstep(.25, .6, y) * .25);
  },
  antifaz(p, x, y, z, c, col) { if (p !== 'head') return c; const ax = Math.abs(x), d = Math.hypot((ax - .215) / .19, (y - .33 - (ax - .2) * .28) / .115); return z < -.06 && (d < 1 || ax < .1 && Math.abs(y - .335) < .05) ? mix3(col.c1, INK, d > .9 ? .5 : .12) : c; },
  miel(p, x, y, z, c) { const d = C3('#3a2418'); if (p === 'tail') return Math.sin(z * 26) > 0 ? d : c; if (p === 'limb') return y < -.1 ? d : c; return c; }
});

/* ---------- En la espalda ---------- */
/* Capa de tela: se abre hacia abajo y ondea; se dibuja por los dos lados */
function cape(b, out, inn, w = 1, trim = null) {
  for (const side of [0, 1]) surface(b, (u, v) => {
    if (side) v = 1 - v; const q = (v - .5) * 2, a = q * lerp(1.15, .95, u), r = lerp(.25, .5, u) * w, y = .52 - u * .6 + Math.abs(q) * .03, fold = Math.sin(q * 11) * .025 * u, z = .05 + Math.cos(a) * (r + fold) + u * .05 + (side ? .012 : 0);
    return [[Math.sin(a) * (r + fold) * 1.08, y, z], trim && (u > .88 || Math.abs(q) > .93) ? C3(trim) : mix3(C3(side ? out : inn), INK, (.5 + .5 * Math.sin(q * 11 + 2)) * .16)];
  }, 14, 34);
}
Object.assign(PACK, {
  capaHeroe(b, s) { cape(b, s.scarf, s.c2); },
  capaReal(b, s) { cape(b, '#c01f3a', '#ffe9c0', 1.06, '#ffffff'); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 1.9; b.add(ball(1, 6), '#23173f', [Math.sin(a) * .55, -.045, .1 + Math.cos(a) * .535], { s: [.018, .035, .018] }); } for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 3.6; b.add(ball(1, 9), '#ffffff', [Math.sin(a) * .25, .5 + Math.abs(a) * .015, .02 + Math.cos(a) * .25], { s: .075 }); } },
  rollos(b, s) { // pergaminos cruzados y una estrella de papel
    for (const k of [-1, 1]) { const r = [0, 0, k * .8]; b.add(cyl(.062, .062, .56, 16), '#f5e2b8', [0, .27, .33 + k * .035], { r }); for (const e of [-1, 1]) { b.add(cyl(.075, .075, .05, 16), s.c2, [-Math.sin(k * .8) * .29 * e, .27 + Math.cos(.8) * .29 * e, .33 + k * .035], { r }); b.add(ball(1, 8), '#ffd24a', [-Math.sin(k * .8) * .34 * e, .27 + Math.cos(.8) * .34 * e, .33 + k * .035], { s: .035 }); } b.add(cyl(.067, .067, .08, 16), '#e0334f', [0, .27, .33 + k * .035], { r }); }
    b.add(prism([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * TAU, r = i % 2 ? .045 : .14; return [+(Math.cos(a) * r).toFixed(3), +(Math.sin(a) * r).toFixed(3)]; }), .03), '#c8d0ea', [0, .27, .46], { r: [0, 0, .3], glow: .1 }); b.add(cyl(.028, .028, .05, 12), '#23173f', [0, .27, .465], { r: [Math.PI / 2, 0, 0] }); },
  cofre(b) { // cofre del tesoro entreabierto
    b.add(box(.5, .27, .26, .03), '#8a4b24', [0, .16, .37]); b.add(cyl(.135, .135, .5, 18), '#9c5a2c', [0, .36, .41], { r: [0, 0, Math.PI / 2] }); for (const x of [-.2, 0, .2]) { b.add(box(.05, .29, .28, .015), '#ffc42e', [x, .16, .37], { glow: .08 }); b.add(ring(.137, .016, 20), '#ffc42e', [x, .36, .41], { r: [0, Math.PI / 2, 0], glow: .08 }); } b.add(box(.1, .11, .04, .015), '#ffe08a', [0, .25, .51], { glow: .15 }); b.add(ball(1, 8), '#23173f', [0, .25, .535], { s: .02 });
    for (let i = 0; i < 11; i++) b.add(cyl(.042, .042, .016, 12), '#ffd75a', [-.19 + (i % 6) * .075, .3 + (i % 3) * .016, .49 - (i % 2) * .03], { r: [1 + Math.sin(i), 0, Math.cos(i * 2) * .5], glow: .35 }); b.add(ball(1, 8), '#ff3f6f', [.12, .325, .51], { s: .035, glow: .5 }); b.add(ball(1, 8), '#3fe0c0', [-.1, .33, .515], { s: .032, glow: .5 }); },
  bambu(b) { // manojo de bambú con cesta
    b.add(cyl(.17, .14, .28, 18), '#c9924a', [0, .14, .38]); for (let i = 0; i < 3; i++) b.add(ring(.16 + i * .006, .016, 22), i % 2 ? '#e8bd78' : '#9a6a30', [0, .05 + i * .1, .38], { r: [Math.PI / 2, 0, 0] });
    [[-.08, .62, -.16], [.03, .78, .05], [.1, .56, .2], [0, .5, -.04]].forEach(([x, h, t], i) => { const top = [x - Math.sin(t) * h, .2 + h, .4 + (i % 2) * .05]; b.tube([[x, .16, .38 + (i % 2) * .05], top], .032, .028, '#5fae3c', '#8fd45a', { seg: 2, rad: 9 }); for (let j = 1; j < 4; j++) b.add(ring(.033, .009, 12), '#3f8a30', [lerp(x, top[0], j / 4), lerp(.16, top[1], j / 4), .39 + (i % 2) * .05], { r: [Math.PI / 2, 0, 0] }); for (const k of [-1, 1]) b.add(ball(1, 8), k > 0 ? '#6cc24a' : '#4f9e38', [top[0] + k * .07, top[1] - .03, top[2]], { s: [.085, .02, .03], r: [0, 0, k * .6] }); }); },
  alasMiel(b) { // alas de abeja
    for (const k of [-1, 1]) for (const [a, L, w] of [[.75, .58, .19], [-.15, .4, .14]]) { const p = [k * (.1 + Math.cos(a) * L * .55), .34 + Math.sin(a) * L * .55, .36]; b.add(ball(1, 20), '#dff6ff', p, { s: [L * .55, w, .018], r: [0, k * -.35, k * a], glow: .3 }); b.add(ball(1, 16), '#a9e0ff', [p[0], p[1], p[2] + .006], { s: [L * .4, w * .62, .018], r: [0, k * -.35, k * a], glow: .35 }); } b.add(ball(1, 14), '#3a2418', [0, .3, .28], { s: [.12, .14, .08] }); },
  alasDragon(b, s) { // alas con huesos y membrana
    for (const k of [-1, 1]) { const root = [k * .09, .36, .26], el = [k * .42, .72, .4], tips = [[k * .95, .7, .46], [k * .86, .34, .46], [k * .6, .08, .42], [k * .24, .06, .34]]; b.tube([root, el], .045, .032, s.back, s.back, { seg: 4, rad: 8 }); tips.slice(0, 3).forEach(t => b.tube([el, [(el[0] + t[0]) / 2, (el[1] + t[1]) / 2 + .05, (el[2] + t[2]) / 2 + .02], t], .028, .008, s.back, s.tip, { seg: 6, rad: 7 })); b.add(cyl(.004, .03, .12, 8), '#fff0c8', [el[0], el[1] + .07, el[2]]);
      for (const f of [0, 1]) for (let i = 0; i < 3; i++) { const A = tips[i], B = tips[i + 1]; surface(b, (u, v) => { if (f) v = 1 - v; const sag = Math.sin(v * Math.PI) * .12 * u, e = [0, 1, 2].map(n => lerp(A[n], B[n], v)), p = [0, 1, 2].map(n => lerp(el[n], e[n], u)); const q = Math.hypot(e[0] - el[0], e[1] - el[1]) || 1; p[0] -= (e[0] - el[0]) / q * sag; p[1] -= (e[1] - el[1]) / q * sag; p[2] += (f ? -.005 : .005) + Math.sin(v * Math.PI) * .03; return [p, [...mix3(C3(s.c1), C3(s.tip), u * .75), .12]]; }, 5, 8); } } },
  libro(b, s) { // libro de hechizos con cristal
    b.add(box(.4, .46, .13, .025), s.c1, [0, .25, .34], { r: [-.06, 0, .12] }); b.add(box(.36, .42, .09, .01), '#fff3d6', [.025, .245, .35], { r: [-.06, 0, .12] }); b.add(box(.4, .46, .03, .02), s.c1, [0, .25, .42], { r: [-.06, 0, .12] }); for (const [x, y] of [[-.16, .07], [.2, .04], [-.2, .46], [.15, .44]]) b.add(box(.08, .08, .05, .015), '#ffd24a', [x, y, .42], { r: [-.06, 0, .12], glow: .15 }); b.add(ring(.1, .016, 24), '#ffd24a', [0, .25, .44], { glow: .3 }); b.add(prism(star5(.085, .036), .03), '#8ff0ff', [0, .25, .445], { glow: 1.3 }); b.add(box(.035, .16, .02, .006), '#ff5d8f', [.06, 0, .38]); },
  cohetes(b, s) { // mochila cohete
    b.add(box(.2, .34, .13, .04), '#4a5078', [0, .26, .31]); for (const k of [-1, 1]) { b.add(cyl(.095, .105, .36, 20), '#e8ecff', [k * .15, .26, .38]); b.add(cached('punta', () => new T.ConeGeometry(.1, .16, 20)), '#ff5d6a', [k * .15, .52, .38]); for (const y of [.14, .36]) b.add(ring(.102, .014, 22), '#ffc42e', [k * .15, y, .38], { r: [Math.PI / 2, 0, 0] }); b.add(cyl(.06, .095, .09, 18), '#3a4068', [k * .15, .04, .38]); b.add(ball(1, 12), '#4de3ff', [k * .15, -.02, .38], { s: [.055, .1, .055], glow: 1.6 }); b.add(ball(1, 10), '#ffffff', [k * .15, 0, .38], { s: [.03, .06, .03], glow: 1.6 }); b.add(prism([[0, 0], [k * .1, -.1], [0, .12]], .025), '#ff5d6a', [k * .25, .14, .38]); } b.add(ball(1, 10), s.c2, [0, .34, .385], { s: .04, glow: 1.6 }); },
  olla(b, s) { // olla, cucharón y sartén
    b.add(cyl(.2, .17, .26, 24), '#d0405a', [0, .16, .4]); b.add(ring(.2, .022, 26), '#f07a8a', [0, .29, .4], { r: [Math.PI / 2, 0, 0] }); b.add(cyl(.205, .205, .025, 24), '#f07a8a', [0, .305, .4]); b.add(ball(1, 12), '#ffd24a', [0, .345, .4], { s: .035 }); for (const k of [-1, 1]) b.add(ring(.055, .016, 14), '#ffd24a', [k * .22, .2, .4]);
    b.add(cyl(.16, .14, .045, 24), '#33304a', [.02, .4, .33], { r: [Math.PI / 2 - .15, 0, 0] }); b.tube([[.1, .52, .33], [.2, .68, .34], [.26, .82, .35]], .024, .03, '#8a5430', '#b0703c', { seg: 4, rad: 8 }); b.tube([[-.14, .3, .3], [-.22, .56, .32], [-.26, .76, .34]], .015, .015, '#c8d0ea', '#e8ecff', { seg: 5, rad: 7 }); b.add(ball(1, 14), '#c8d0ea', [-.275, .8, .34], { s: [.065, .065, .045] }); },
  balon(b) { // pelota en su red
    b.add(ball(1, 28), '#ffffff', [0, .26, .46], { s: .215, shade: .85 }); const ph = 1.618, V = []; for (const i of [-1, 1]) for (const j of [-ph, ph]) V.push([0, i, j], [i, j, 0], [j, 0, i]); for (const p of V) { const l = Math.hypot(...p), n = p.map(q => q / l), g = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(...n))); b.add(cyl(.072, .076, .02, 5), '#2a2550', [n[0] * .208, .26 + n[1] * .208, .46 + n[2] * .208], { r: [g.x, g.y, g.z] }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; b.add(ring(.222, .006, 30), '#8df0d8', [0, .26, .46], { r: [0, a, 0], glow: .2 }); } b.add(ring(.222, .006, 30), '#8df0d8', [0, .26, .46], { r: [Math.PI / 2, 0, 0], glow: .2 }); b.tube([[0, .48, .46], [0, .55, .36], [0, .5, .22]], .02, .02, '#8df0d8', '#8df0d8', { seg: 6, rad: 6 }); }
});

/* ---------- En la cabeza ---------- */
const shell = (x, y, z, g = 0) => fuse(ell(x, y, z, 0, .3, .02, .472 + g, .352 + g, .388 + g), ell(x, y, z, 0, .165, -.19, .326 + g, .17 + g, .217 + g), .1);
const ears = (b, c, inn, x, y, r, flat = .5) => { for (const k of [-1, 1]) { b.add(ball(1, 20), c, [k * x, y, .03], { s: [r, r, r * flat], r: [0, 0, -k * .25] }); b.add(ball(1, 16), inn, [k * x, y - .01, .03 - r * flat * .62], { s: [r * .62, r * .62, r * flat * .5], r: [0, 0, -k * .25] }); } };
const HATS = {
  capucha(b, s) { // capucha de ninja: solo se ven los ojos
    const c = C3(s.c1); b.sculpt((x, y, z) => Math.max(shell(x, y, z, .012), Math.min(y - .225, .425 - y, -.1 - z)), (x, y, z) => y < .24 && z < -.1 ? mix3(c, [1, 1, 1], .09 + .05 * Math.sin(y * 90)) : mix3(c, [1, 1, 1], .04 + .012 * Math.sin(y * 70 + x * 12)), [-.54, -.1, -.46], [.54, .72, .46], .0195);
    b.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [Math.sin(a) * .452, .465 + Math.cos(a) * -.015, .02 - Math.cos(a) * .375]; }), .038, .038, s.c2, s.c2, { seg: 44, rad: 8 }); b.add(box(.24, .095, .03, .012), '#d8def0', [0, .478, -.385], { r: [.28, 0, 0], glow: .06 }); b.add(prism([[0, .032], [.028, 0], [0, -.032], [-.028, 0]], .02), '#23173f', [0, .478, -.4], { r: [.28, 0, 0] });
    b.add(ball(1, 12), s.c2, [0, .46, .42], { s: [.06, .05, .05] }); for (const k of [-1, 1]) b.tube([[0, .46, .42], [k * .1, .42, .56], [k * .16, .3, .7], [k * .12, .24, .84]], .035, .05, s.c2, s.c2, { seg: 10, rad: 7, flat: .5 }); },
  capitan(b, s) { // casco de héroe con alerones y estrella
    const c = C3(s.c1), d = C3(s.c2); b.sculpt((x, y, z) => Math.max(shell(x, y, z, .01), .455 - y + z * -.1 - sstep(.1, 0, Math.abs(x)) * .05 * (z < 0 ? 1 : 0)), (x, y, z) => Math.abs(x) < .045 || y < .48 + z * -.1 ? d : mix3(mix3(c, INK, .25), c, sstep(.45, .65, y)), [-.52, .34, -.44], [.52, .72, .46], .0195);
    b.add(prism(star5(.085, .036), .04), '#fff6c8', [0, .565, -.335], { r: [.75, 0, 0], glow: .9 }); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) b.tube([[k * .4, .47 + i * .02, .02 + i * .07], [k * (.5 + i * .02), .62 + i * .01, .1 + i * .08], [k * (.5 - i * .03), .78 - i * .06, .22 + i * .09]], .045, .006, '#ffffff', s.c2, { seg: 8, rad: 7, flat: .6 }); },
  tricornio(b, s) { // sombrero pirata, pluma y parche
    const c = C3(s.c1); b.sculpt((x, y, z) => { const q = z - .03, r = Math.hypot(x, q), a = Math.atan2(x, -q), up = .5 - .5 * Math.cos(a * 3), yb = .49 + (r / .56) ** 2 * (.03 + up * .23), brim = Math.max(r - .56, Math.abs(y - yb) - .02) * .6, crown = Math.max(ell(x, y, q, 0, .54, 0, .34, .23, .31), .49 - y); return fuse(brim, crown, .04); }, (x, y, z) => { const r = Math.hypot(x, z - .03); return r > .525 ? GOLD3 : r < .37 && y > .53 && y < .585 ? C3('#e0334f') : mix3(c, [1, 1, 1], .05); }, [-.64, .4, -.6], [.64, .9, .66], .0215);
    b.add(ball(1, 14), '#fff6e4', [0, .665, -.335], { s: [.075, .062, .03], r: [.3, 0, 0] }); for (const k of [-1, 1]) { b.add(ball(1, 8), '#23173f', [k * .028, .67, -.365], { s: .015 }); for (let i = 0; i < 3; i++) b.tube([[k * .06, .665 + (i - 1) * .025, -.335], [k * .125, .675 + (i - 1) * .055, -.33]], .013, .007, '#fff6e4', '#fff6e4', { seg: 2, rad: 6 }); }
    { const at = t => [.3 + Math.sin(t * 2.6) * .16 - t * .12, .6 + t * .62, .1 + t * t * .42]; b.tube([0, .25, .5, .75, 1].map(at), .02, .008, '#fff6e4', '#fff6e4', { seg: 12, rad: 6 }); for (let i = 0; i < 24; i++) { const t = .14 + i / 24 * .88, p = at(Math.min(1, t)), L = .2 * Math.sin(Math.min(1, t * .92 + .12) * Math.PI) + .05; for (const k of [-1, 1]) b.tube([p, [p[0] + k * L * .7, p[1] + L * .35, p[2] + .02], [p[0] + k * L, p[1] + L * .05, p[2] + .09]], .022, .004, '#ff5d8f', '#ffb060', { seg: 5, rad: 5, flat: .6 }); } }
    b.add(ball(1, 22), '#1d1830', [.224, .317, -.318], { s: [.122, .108, .075], r: [0, -.42, 0] }); b.tube([[.33, .36, -.28], [.2, .45, -.31], [0, .49, -.35], [-.24, .5, -.28], [-.42, .47, -.08]], .013, .013, '#1d1830', '#1d1830', { seg: 18, rad: 6 }); b.add(prism(star5(.04, .017), .02), '#ffd24a', [.262, .325, -.392], { r: [0, -.42, 0], glow: .5 }); },
  felino(b, s) { ears(b, s.skin, '#fff0dc', .27, .6, .15); for (const k of [-1, 1]) { b.add(ball(1, 14), '#3a1c14', [k * .285, .69, .045], { s: [.1, .065, .07], r: [0, 0, -k * .4] }); for (let i = 0; i < 2; i++) b.tube([[k * .2, .2 - i * .04, -.37], [k * .38, .21 - i * .06, -.42], [k * .5, .23 - i * .09, -.38]], .007, .003, '#ffffff', '#ffffff', { seg: 6, rad: 5 }); } b.add(ball(1, 12), '#5a2418', [0, .262, -.395], { s: [.04, .026, .025] }); flower(b, [-.4, .62, -.08], .1, '#ff5d6a', '#ffe08a', [0, .9, 0]); },
  osito(b) { ears(b, '#2a2438', '#5a5070', .3, .6, .145, .6); b.add(ball(1, 12), '#2a2438', [0, .262, -.395], { s: [.042, .028, .025] }); b.tube([[.3, .66, -.08], [.38, .82, -.06], [.36, .94, 0]], .016, .012, '#5fae3c', '#8fd45a', { seg: 6, rad: 7 }); for (const [x, y, r] of [[.46, .88, -.5], [.28, .95, .7], [.43, 1, .3]]) b.add(ball(1, 10), '#6cc24a', [x, y, -.03], { s: [.095, .03, .035], r: [0, 0, r] }); },
  antenas(b) { for (const k of [-1, 1]) { b.tube([[k * .13, .58, -.08], [k * .2, .84, -.1], [k * .33, .98, -.2]], .022, .016, '#3a2418', '#3a2418', { seg: 12, rad: 8 }); b.add(ball(1, 16), '#ffc42e', [k * .345, .99, -.21], { s: .07, glow: .5 }); } b.leaves([0, .58, .06], [.24, .09, .22], 110, .1, ['#fff0b0', '#ffd75a', '#ffe68a'], { min: -.2, sway: .004 }); flower(b, [.3, .57, -.19], .115, '#ffffff', '#ffb01e', [-.3, -.7, 0]); },
  cuernos(b, s) { for (const k of [-1, 1]) { b.tube([[k * .2, .55, .02], [k * .3, .76, .06], [k * .28, .95, .2], [k * .2, 1.04, .36]], .075, .01, '#fff0c8', '#e8a04a', { seg: 16, rad: 12 }); for (let i = 1; i < 5; i++) { const t = i / 6; b.add(ring(.07 * (1 - t * .8), .01, 16), '#d89a50', [k * (.2 + Math.sin(t * 2.6) * .1), .57 + t * .46, .02 + t * t * .3], { r: [Math.PI / 2 - .4 - t, 0, -k * .4] }); } } for (let i = 0; i < 7; i++) { const a = -.75 + i * .42, r = .1 - Math.abs(i - 2.5) * .012; b.add(cyl(.004, r * .62, r * 1.9, 4), i % 2 ? s.gill : s.tip, [0, .3 + Math.cos(a) * .37, .02 + Math.sin(a) * .42], { r: [a, 0, 0], s: [.5, 1, 1.2] }); } for (const k of [-1, 1]) b.add(cyl(.018, .003, .06, 8), '#ffffff', [k * .085, .135, -.395]); },
  hechicero(b, s) { // sombrero torcido con estrellas que brillan
    const c = C3(s.c1), t = C3(s.tip); b.sculpt((x, y, z) => { const q = z - .03, r = Math.hypot(x, q), a = Math.atan2(x, q); return Math.max(r - .62, Math.abs(y - .51 - Math.sin(a * 2 + .6) * .025 + r * .04) - .02) * .8; }, (x, y, z) => Math.hypot(x, z - .03) > .575 ? GOLD3 : mix3(c, INK, .12), [-.68, .4, -.64], [.68, .62, .7], .0215);
    b.tube([[0, .5, .03], [0, .78, .05], [.05, 1.02, .12], [.2, 1.18, .24], [.4, 1.13, .34]], .34, .02, s.c1, s.tip, { seg: 22, rad: 22 }); b.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [Math.sin(a) * .335, .565, .03 + Math.cos(a) * .335]; }), .042, .042, '#ffd24a', '#ffd24a', { seg: 40, rad: 8 }); b.add(ball(1, 14), '#fff0a8', [.43, 1.1, .35], { s: .06, glow: 1.3 });
    for (const [a, y, r, q] of [[.3, .72, .075, .285], [-.75, .82, .055, .235], [2.7, .74, .08, .275], [-2.5, .9, .06, .2]]) b.add(prism(star5(r, r * .43), .03), '#fff0a8', [-Math.sin(a) * q, y, .045 - Math.cos(a) * q], { r: [0, a, 0], glow: 1.2 }); b.add(ring(.07, .02, 20, 4.4), '#8ff0ff', [0, .575, -.345], { r: [0, 0, .9], glow: 1.2 }); },
  antenaBot(b, s) { // casquete de metal, antena y orejeras
    b.sculpt((x, y, z) => Math.max(shell(x, y, z, .012), .49 - y), (x, y, z) => Math.abs(x) < .06 ? GOLD3 : mix3(C3(s.c1), [1, 1, 1], .25), [-.5, .42, -.42], [.5, .72, .44], .0195); b.tube(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [Math.sin(a) * .408, .495, .02 - Math.cos(a) * .338]; }), .022, .022, '#4a5078', '#4a5078', { seg: 56, rad: 8 }); b.add(cyl(.06, .09, .07, 18), '#4a5078', [0, .68, .02]); b.tube([[0, .7, .02], [.03, .86, .03], [0, .98, .04]], .02, .014, '#c8d0ea', '#c8d0ea', { seg: 6, rad: 8 }); b.add(ball(1, 18), '#ff5d6a', [0, 1.02, .04], { s: .075, glow: 1.4 }); b.add(ring(.1, .012, 22), '#ffd24a', [0, 1.02, .04], { r: [1.2, .3, 0], glow: .6 });
    for (const k of [-1, 1]) { b.add(cyl(.11, .13, .09, 22), '#4a5078', [k * .455, .34, .04], { r: [0, 0, Math.PI / 2] }); b.add(ring(.085, .018, 22), s.c2, [k * .51, .34, .04], { r: [0, Math.PI / 2, 0], glow: 1.5 }); b.add(ball(1, 12), '#e8ecff', [k * .505, .34, .04], { s: [.03, .05, .05] }); } },
  gorroChef(b, s) { b.add(cyl(.345, .33, .19, 34), '#ffffff', [0, .58, .02], { s: [1, 1, .95] }); b.add(cyl(.35, .345, .045, 34), s.c2, [0, .51, .02], { s: [1, 1, .95] }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.add(ball(1, 18), i % 2 ? '#ffffff' : '#f6f0fa', [Math.sin(a) * .25, .8 + (i % 2) * .03, .02 + Math.cos(a) * .24], { s: [.19, .19, .19], shade: .85 }); } b.add(ball(1, 18), '#ffffff', [0, .9, .02], { s: [.26, .17, .25] }); b.add(ball(1, 14), '#ff4f4f', [.14, .6, -.31], { s: [.075, .07, .05] }); b.add(prism(star5(.055, .02), .02), '#4fae57', [.14, .665, -.325], { r: [-.5, 0, 0] });
    for (const k of [-1, 1]) b.tube([[k * .015, .222, -.405], [k * .1, .205, -.41], [k * .17, .245, -.385]], .026, .006, '#5a2f1c', '#8a4b2a', { seg: 8, rad: 8 }); },
  goleador(b, s) { // vincha y pelo parado
    b.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [Math.sin(a) * .462, .47, .02 - Math.cos(a) * .375]; }), .042, .042, s.c2, s.c2, { seg: 46, rad: 8 }); b.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [Math.sin(a) * .474, .47, .02 - Math.cos(a) * .388]; }), .032, .032, '#ffffff', '#ffffff', { seg: 46, rad: 8, flat: 1 });
    for (let i = 0; i < 19; i++) { const a = i * 2.4, r = Math.sqrt(i / 19) * .25, x = Math.sin(a) * r, z = .02 + Math.cos(a) * r * .95, y = .6 - r * r * .7; b.tube([[x, y, z], [x * 1.25, y + .13, z + .02], [x * 1.5 + Math.sin(i) * .03, y + .25 - r * .25, z + .1]], .055, .006, '#3a2f9c', i % 3 ? '#6a5af0' : '#4de3c8', { seg: 6, rad: 7 }); } for (const k of [-1, 1]) for (let i = 0; i < 2; i++) b.add(box(.075, .018, .012, .004), i ? '#ffffff' : s.c2, [k * .33, .205 - i * .028, -.275], { r: [0, -k * .85, k * .1] }); },
  corona(b) { // corona real con joyas
    b.add(cyl(.335, .315, .14, 36), '#ffc42e', [0, .57, .02], { s: [1, 1, .95], glow: .12 }); for (const y of [.5, .64]) b.add(ring(.335, .022, 36), '#ffe08a', [0, y, .02], { r: [Math.PI / 2, 0, 0], s: [1, .95, 1], glow: .2 }); b.add(ball(1, 24), '#c01f3a', [0, .64, .02], { s: [.295, .21, .28] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a), z = -Math.cos(a); b.add(cyl(.012, .075, .23, 4), '#ffc42e', [x * .33, .75, .02 + z * .315], { r: [0, -a, 0], s: [1, 1, .5], glow: .15 }); b.add(ball(1, 12), '#fff6d8', [x * .33, .885, .02 + z * .315], { s: .042, glow: .4 }); b.add(ball(1, 12), ['#4de3ff', '#ff4f8f', '#5dffa8', '#ffb03a'][i % 4], [x * .345, .57, .02 + z * .328], { s: [.04, .048, .04], glow: .7 }); } for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; b.tube([[Math.sin(a) * .31, .66, .02 + Math.cos(a) * .3], [0, 1, .02], [-Math.sin(a) * .31, .66, .02 - Math.cos(a) * .3]], .024, .024, '#ffd24a', '#ffd24a', { seg: 16, rad: 7, glow0: .15, glow1: .15 }); } b.add(ball(1, 16), '#4de3ff', [0, 1.02, .02], { s: .07, glow: .8 }); b.add(prism(star5(.085, .036), .04), '#fff6c8', [0, 1.14, .02], { glow: 1 }); }
};
{ const old = dressHead; dressHead = function (b, s, face) { if (HATS[s.hat]) HATS[s.hat](b, s, face); else old(b, s, face); }; }

/* ---------- Los doce ---------- */
SKINS.push(
  { id: 'chef', name: 'Sazón', note: 'Cocina los mejores tamales del canal', cost: 2000, skin: '#ffb9a0', back: '#ec8468', belly: '#fff2e8', gill: '#d8403a', tip: '#ffb08a', iris: '#8a4b1a', scarf: '#e0334f', bag: '#8a4b2a', fit: 'chef', hat: 'gorroChef', pack: 'olla', c1: '#ffffff', c2: '#e0334f' },
  { id: 'gol', name: 'Golazo', note: 'Nunca falla un penal', cost: 2500, skin: '#8fe0c8', back: '#3fa890', belly: '#f2fff8', gill: '#6a4fe0', tip: '#b8a8ff', iris: '#4a3fc0', scarf: '#ffffff', bag: '#3a2f9c', fit: 'futbol', hat: 'goleador', pack: 'balon', c1: '#6a4fe0', c2: '#2fe0b8', free: 1 },
  { id: 'ninja', name: 'Sigilo', note: 'Entrega las cartas sin que nadie lo vea', cost: 3500, skin: '#b8d0e8', back: '#7a94b8', belly: '#f2f8ff', gill: '#e0334f', tip: '#ff8a9a', iris: '#d81b35', scarf: '#e0334f', bag: '#4a2030', fit: 'ninja', hat: 'capucha', pack: 'rollos', c1: '#2a2848', c2: '#e0334f' },
  { id: 'tigre', name: 'Zarpas', note: 'Ruge fuerte, pero da abrazos', cost: 4000, skin: '#ff9a3c', back: '#f07a1e', belly: '#fff4e0', gill: '#3a1c14', tip: '#ffc070', iris: '#4fae3a', scarf: '#2fb8a8', bag: '#7a4020', fit: 'felpa', hat: 'felino', coat: 'tigre', c1: '#3a1c14', c2: '#ffffff' },
  { id: 'panda', name: 'Bambú', note: 'Su merienda va en la espalda', cost: 4500, skin: '#ffffff', back: '#f0eef8', belly: '#ffffff', gill: '#ff6f9c', tip: '#ffc0d4', iris: '#8a5a3a', scarf: '#5fc04a', bag: '#8a5a30', fit: 'felpa', hat: 'osito', coat: 'panda', pack: 'bambu', c1: '#2a2438', c2: '#ffffff' },
  { id: 'abeja', name: 'Zumbi', note: 'Sabe dónde están las mejores flores', cost: 5000, skin: '#ffd24a', back: '#f0a81e', belly: '#fff8d8', gill: '#3a2418', tip: '#ffb01e', iris: '#7a4a1a', scarf: '#ff8a3c', bag: '#3a2418', fit: 'abeja', hat: 'antenas', coat: 'miel', pack: 'alasMiel', c1: '#3a2418', c2: '#ffd24a', free: 1 },
  { id: 'heroe', name: 'Capitana Ola', note: 'Cuida el canal de día y de noche', cost: 6500, skin: '#ffc8a8', back: '#f09a78', belly: '#fff2e8', gill: '#e0334f', tip: '#ffb84a', iris: '#2f6fe0', scarf: '#e8304a', bag: '#8a1f30', fit: 'heroe', hat: 'capitan', coat: 'antifaz', pack: 'capaHeroe', c1: '#2a5ae0', c2: '#ffd24a', free: 1 },
  { id: 'pirata', name: 'Barbacoral', note: 'Busca tesoros en cada orilla', cost: 7500, skin: '#7fd8d0', back: '#3a9c9c', belly: '#eafff8', gill: '#ff6a3c', tip: '#ffc05a', iris: '#c86a1a', scarf: '#e0334f', bag: '#5a2f1c', fit: 'pirata', hat: 'tricornio', pack: 'cofre', c1: '#2f2a58', c2: '#e0334f' },
  { id: 'mago', name: 'Abracadabra', note: 'Su sombrero es más viejo que él', cost: 9000, skin: '#d0b0ff', back: '#9a70e0', belly: '#faf2ff', gill: '#3fc8e8', tip: '#b8f6ff', iris: '#7a3fe0', scarf: '#ffd24a', bag: '#4a2a80', fit: 'mago', hat: 'hechicero', pack: 'libro', c1: '#4a2fa8', c2: '#fff0a8', gillGlow: .7 },
  { id: 'dragon', name: 'Escamas', note: 'Todavía no aprende a echar fuego', cost: 12000, skin: '#5fd07a', back: '#2a8a5a', belly: '#fff0b0', gill: '#ff5a2a', tip: '#ffd24a', iris: '#ffb01e', scarf: '#ff5a2a', bag: '#1f6a48', fit: 'felpa', hat: 'cuernos', coat: 'dragon', pack: 'alasDragon', c1: '#e8502a', c2: '#ffd24a', free: 1 },
  { id: 'robot', name: 'Tuercas', note: 'Su cara es una pantalla y cambia según lo que hace', cost: 15000, skin: '#f4f7ff', back: '#d4dcf2', belly: '#ffffff', gill: '#ff4f8f', tip: '#ffb8d8', iris: '#3fe8ff', scarf: '#ff7a3c', bag: '#4a5078', fit: 'robot', hat: 'antenaBot', coat: 'robot', pack: 'cohetes', screen: 1, c1: '#eef2ff', c2: '#3fe8ff', gillGlow: 1, free: 1 },
  { id: 'rey', name: 'Majestad', note: 'El ajolote más elegante de todo el lago', cost: 25000, skin: '#fff0c0', back: '#f0c860', belly: '#ffffff', gill: '#c01f6a', tip: '#ff9ad0', iris: '#8a2fc0', scarf: '#ffffff', bag: '#c01f3a', fit: 'rey', hat: 'corona', pack: 'capaReal', c1: '#6a2fb8', c2: '#ffd24a', gillGlow: .35, free: 1 }
);

/* ---------- Áureo: el ajolote de oro. El más caro de todos, y el único que brilla de verdad ---------- */
COAT.oro = (p, x, y, z, c, col) => { // oro pulido: bandas de reflejo claras y oscuras que siguen la forma
  const u = p === 'tail' ? z * 9 + y * 4 : y * 9 + x * 2.2 - z * 3, w = Math.sin(u * 2.1) * .5 + Math.sin(u * 4.7 + 1.3) * .3, g = mix3(mix3(C3('#b86a08'), C3('#ffb81e'), sstep(-.7, .15, w)), C3('#fff3b0'), sstep(.3, .75, w)); if (p === 'head' && z < -.12 && y < .4) return [...mix3(g, C3('#ffd55a'), .6), .1]; return [...mix3(g, C3('#ffc630'), .55), .1 + sstep(.4, .8, w) * .16];
};
PACK.alasOro = b => { // alas de plumas doradas
  for (const k of [-1, 1]) { b.tube([[k * .06, .34, .27], [k * .3, .62, .38], [k * .58, .74, .46]], .05, .03, '#ffc42e', '#ffe98a', { seg: 8, rad: 9, glow0: .2, glow1: .4 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const t = (i + .5) / (9 - r), a = lerp(-1.35, .62, t), L = (.5 - r * .12) * (.7 + t * .5), p = [k * lerp(.1, .56, t), lerp(.38, .73, Math.sqrt(t)), lerp(.28, .46, t) + r * .018]; b.tube([p, [p[0] + k * Math.cos(a) * L * .6, p[1] + Math.sin(a) * L * .6 + .02, p[2] + .04], [p[0] + k * Math.cos(a) * L, p[1] + Math.sin(a) * L, p[2] + .09]], .05, .008, ['#f0a010', '#ffc42e', '#ffe98a'][r], ['#ffd24a', '#ffe98a', '#fffbe0'][r], { seg: 5, rad: 7, flat: .5, glow0: .12, glow1: .5 }); } }
};
HATS.laureles = b => { // corona de laureles, joya en la frente y aro flotante
  for (const k of [-1, 1]) for (let i = 0; i < 11; i++) { const a = .16 + i * .25, x = Math.sin(a) * .43, z = .02 - Math.cos(a) * .365, y = .47 + i * .012; for (const q of [-1, 1]) b.add(ball(1, 10), q > 0 ? '#fff0a0' : '#ffc42e', [k * x * (1 + q * .05), y + .035 + q * .03, z], { s: [.034, .095, .022], r: [0, -k * a, -k * (.75 + q * .4)], glow: .35 }); }
  b.add(ball(1, 20), '#ff3f7a', [0, .505, -.375], { s: [.05, .062, .035], glow: .9 }); b.add(ring(.062, .014, 22), '#fff3b0', [0, .505, -.378], { s: [1, 1.22, 1], r: [.25, 0, 0], glow: .6 }); b.add(ring(.3, .028, 44), '#fff0a0', [0, .94, .04], { r: [Math.PI / 2 - .12, 0, 0], glow: 1.3 }); b.add(ring(.3, .012, 44), '#ffffff', [0, .965, .04], { r: [Math.PI / 2 - .12, 0, 0], glow: 1.5 });
};
SKINS.push({ id: 'dorado', name: 'Áureo', note: 'De oro puro. Dicen que solo hay uno en todo el lago', cost: 100000, skin: '#ffc42e', back: '#f0a010', belly: '#fff3b0', gill: '#ffb01e', tip: '#fffbe0', iris: '#ff8a1e', scarf: '#ffffff', bag: '#b86a08', fit: 'felpa', hat: 'laureles', coat: 'oro', pack: 'alasOro', c1: '#ffc42e', c2: '#fff3b0', gillGlow: .8, free: 1, shine: 1 });
const Shine = {
  hash: n => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); },
  glint(x, y, z, s, k) { FX.add(x, y, z, s * .16, s * 2.1, GLOW, WHT, k); FX.add(x, y, z, s * 2.1, s * .16, GLOW, WHT, k); FX.glow(x, y, z, s * .9, YEL, k); }, // destello de cuatro puntas
  one(R, t, run) {
    const { x, y, z } = R.position; FX.glow(x, y + 1.05, z + .5, 3.3 + Math.sin(t * 2.3) * .25, ORA, .34); FX.glow(x, y + 1.2, z + .45, 2, YEL, .3); FX.add(x, y + .05, z, 2.6, 2.6, FLAT, YEL, .5 + .14 * Math.sin(t * 3)); FX.add(x, y, z + .3, 1.7, 5, BEAM, YEL, .13 + .04 * Math.sin(t * 1.7));
    for (let i = 0; i < 6; i++) { const q = t * 1.15 + i * .37, n = Math.floor(q) * 7 + i * 31, u = q - Math.floor(q), k = Math.sin(Math.min(1, u * 1.6) * Math.PI); if (k > .02) this.glint(x + (this.hash(n) - .5) * 1.7, y + .35 + this.hash(n + 3) * 1.9, z - .45 + this.hash(n + 5) * .9, .34 + this.hash(n + 7) * .3, k * 1.15); }
    for (let i = 0; i < 5; i++) { const a = t * 1.6 + i / 5 * TAU; FX.glow(x + Math.sin(a) * 1.05, y + 1 + Math.sin(t * 2 + i * 2) * .5, z + Math.cos(a) * .9, .3, i % 2 ? YEL : WHT, .9); }
    if (Math.random() < (run ? .75 : .16)) parts.emit(x + rnd(-.5, .5), y + rnd(.2, 1.9), z + rnd(0, .5), rnd(-.5, .5), rnd(.2, 1.3), run ? rnd(3, 7) : 0, pick(C_GOLD), rnd(.04, .09), .9, run ? 1.5 : .6);
  },
  draw() { if (lotl.shine && lotl.root.visible && !Town.open) this.one(lotl.root, G.t, G.state === 'play'); for (const b of Race.bots) if (b.skin.shine && b.L.root.visible) this.one(b.L.root, G.t + b.ph, true); }
};
{ const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); Shine.draw(); }; }

/* ---------- Cara de Tuercas: pantalla curva con píxeles de luz ----------
   Cada dibujo es una mitad de la cara (se refleja del otro lado); # encendido, o rosa, . apagado. */
const LED = {
  ojos: ['...##.', '.#####', '######', '##++##', '##++##', '######', '.####.', '......'],
  feliz: ['......', '......', '..##..', '.####.', '##..##', '#....#', '......', '......'],
  golpe: ['......', '#...#.', '.#.#..', '..#...', '.#.#..', '#...#.', '......', '......'],
  fuerza: ['......', '##....', '.###..', '...###', '.###..', '##....', '......', '......']
};
const ledAt = (x, y, out = .009) => { let z = -.46; while (botHead(x, y, z) > 0 && z < 0) z += .002; const n = new V3(x / .219, (y - .3) / .119, (z - .01) / .1537).normalize(); return [[x + n.x * out, y + n.y * out, z + n.z * out], n]; };
function ledFace(head, s) {
  const U = .0236, quad = cached('led', () => new T.PlaneGeometry(1, 1)), dot = (b, i, j, c, glow, oy = 0, size = .9) => { const [p, n] = ledAt((i + .5) * U, .285 + j * U, glow ? .0125 : .0105), X = new V3(0, 1, 0).cross(n).normalize(), e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(X, n.clone().cross(X), n)); b.add(quad, c, [p[0], p[1] - oy, p[2]], { s: [U * size, U * size, 1], r: [e.x, e.y, e.z], glow, shade: 1 }); };
  const inside = (x, y) => { const qx = Math.abs(x) - .25, qy = Math.abs(y - .293) - .085; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - .085; };
  // vidrio negro brillante con marco
  joint(head, [0, 0, 0], b => b.sculpt((x, y, z) => Math.max(botHead(x, y, z) - .008, inside(x, y) * .9, z + .05), () => [.006, .009, .022], [-.4, .08, -.44], [.4, .5, -.02], .0135));
  joint(head, [0, 0, 0], b => {
    b.sculpt((x, y, z) => Math.max(Math.hypot(inside(x, y) - .008, botHead(x, y, z)) - .016, z + .06), () => C3('#4a5078'), [-.42, .06, -.46], [.42, .52, -.03], .0135);
    for (let i = -14; i < 14; i++) for (let j = -7; j < 8; j++) if (inside((i + .5) * U, .285 + j * U) < -.02) dot(b, i, j, '#16294a', 0, 0, .62); // píxeles apagados
    for (const k of [0, 1]) { const m = i => k ? i : -1 - i; for (const [i, j] of [[0, -5], [1, -5], [2, -5], [3, -4], [4, -3]]) dot(b, m(i), j, '#8ff6ff', 1.7); dot(b, m(0), -1, '#2a7f9a', .5); for (const [i, j] of [[9, -4], [10, -4], [11, -4], [10, -5], [9, -5]]) dot(b, m(i), j, '#ff5d9c', 1.5); } // sonrisa, nariz y cachetes rosados
  });
  const set = (name, at) => joint(head, [0, at, 0], b => LED[name].forEach((row, r) => [...row].forEach((ch, q) => { if (ch === '.') return; for (const k of [0, 1]) { const i = 4 + q; dot(b, k ? i : -1 - i, 5 - r, ch === '+' ? '#ffffff' : s.iris, ch === '+' ? 1.9 : 1.6, at); } })));
  const eyes = set('ojos', .31), faces = { feliz: set('feliz', 0), golpe: set('golpe', 0), fuerza: set('fuerza', 0) }; for (const k in faces) faces[k].visible = false; return { eyes, faces, now: '' };
}
{ const anim = animLotl; animLotl = function (L, mode, t, dt, speed) {
  anim(L, mode, t, dt, speed); if (!L.led) return; const b = L === lotl ? null : Race.bots.find(q => q.L === L), hurt = b ? b.slow > 0 : G.state === 'play' && (P.stumble > 0 || Race.active && Race.slow > 0) || mode === 'hit' || G.state === 'over' && !Race.active;
  const n = hurt ? 'golpe' : ['jump', 'fly', 'fiesta'].includes(mode) ? 'feliz' : mode === 'slide' || b && b.boost > 0 || !b && Race.active && Race.boost > 0 ? 'fuerza' : ''; if (n === L.led.now) return; L.led.now = n; L.led.eyes.visible = !n; for (const k in L.led.faces) L.led.faces[k].visible = k === n;
}; }

'use strict';
/* Galaxia: nebulosas y estrellas en la piel, una galaxia que gira en la espalda y tres planetas en órbita. */
const NEBULA = ['#ff4fc4', '#3fc8ff', '#7a4dff'].map(C3), NIGHT3 = C3('#1c1254');
COAT.galaxia = (p, x, y, z, c) => {
  if (p === 'limb') return [...mix3(c, NEBULA[0], .22 + .22 * Math.sin(y * 6 + 1)), .1]; // brazos y piernas parejos, para que no se note la unión
  const w = Math.sin(x * 5 + y * 3.4 + 1) * .5 + Math.sin(z * 6 - y * 5) * .4, a = .5 + .5 * Math.sin(y * 8 + w * 2.4 + x * 3), b = .5 + .5 * Math.sin(x * 7 - y * 6 + w * 2 + z * 4 + 2), e = .5 + .5 * Math.sin(z * 9 + y * 4 + w * 3);
  const face = p === 'head' ? 1 - .55 * sstep(-.1, -.3, z) * sstep(.42, .24, Math.abs(x)) * sstep(.06, .16, y) * sstep(.52, .42, y) : 1; let g = mix3(c, NIGHT3, .42 * e * face); g = mix3(g, NEBULA[0], sstep(.6, 1, a) * .72 * face); g = mix3(g, NEBULA[1], sstep(.66, 1, b) * .66 * face); g = mix3(g, NEBULA[2], sstep(.75, 1, 1 - a) * .4);
  return [...g, .1 + sstep(.7, 1, a) * .16];
};
/* un collar con una luna y su estrella */
FITS.lunar = { sleeve: 0, pants: false, wears: (x, y, z) => z < 0 && Math.hypot(x, y - .27) < .105, cloth: (x, y) => { const d = Math.hypot(x, y - .27), q = Math.hypot(x - .03, y - .285); if (d > .085) return [...C3('#ffd24a'), .3]; return d < .072 && q > .052 ? [...C3('#fff3b8'), .95] : inStar(x - .032, y - .285, .034) ? [...C3('#ffffff'), 1] : C3('#241a66'); } };
/* diadema: una luna creciente al frente y estrellas a los lados */
HATS.lunaEstrellas = b => {
  b.add(ring(1, .034, 44), '#ffd98a', [0, .5, .02], { r: [Math.PI / 2, 0, 0], s: [.385, .355, .385], glow: .4 });
  const moon = []; for (let i = 0; i <= 16; i++) { const a = -2.35 + i / 16 * 4.7 - Math.PI / 2; moon.push([Math.cos(a) * .17, Math.sin(a) * .17]); } for (let i = 16; i >= 0; i--) { const a = -1.95 + i / 16 * 3.9 - Math.PI / 2; moon.push([Math.cos(a) * .128, .058 + Math.sin(a) * .128]); }
  b.add(prism(moon, .055), '#fff0b0', [0, .73, -.31], { r: [.12, 0, 0], glow: .75 }); b.add(prism(star5(.075, .033), .05), '#ffffff', [0, .8, -.32], { r: [.12, 0, 0], glow: 1.2 });
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const a = k * (.62 + i * .5), s = .088 - i * .017; b.add(prism(star5(s, s * .44), .035), ['#ffb8f0', '#8fe8ff', '#fff0b0'][i], [Math.sin(a) * .375, .59 - i * .012, .02 - Math.cos(a) * .345], { r: [0, -a, k * .15], glow: .85 }); }
};
PACK.galaxia = b => { b.add(ball(1, 18), '#2a1c70', [0, .3, .27], { s: [.13, .13, .08] }); b.add(ring(.125, .02, 28), '#ffd98a', [0, .3, .32], { glow: .5 }); };
SKINS.push({ id: 'galaxia', name: 'Galaxia', note: 'Lleva un universo entero en la piel', cost: 30000, ruleta: 1, skin: '#4b35b8', back: '#2a1a80', belly: '#8a6cf0', gill: '#ff4fc4', tip: '#7ff0ff', iris: '#4de3ff', scarf: '#ff7ad8', bag: '#2a1c70', fit: 'lunar', hat: 'lunaEstrellas', coat: 'galaxia', pack: 'galaxia', c1: '#2a1c70', c2: '#ffd98a', gillGlow: .9, free: 1, galaxia: 1 });
{ const make = makeLotl, anim = animLotl;
  /* galaxia espiral: dos brazos de estrellas que van del dorado al rosa y al azul */
  const spiral = b => {
    b.add(ball(1, 18), '#fff6d8', [0, 0, 0], { s: [.13, .13, .07], glow: 1.2 }); b.add(ball(1, 18), '#ffc86a', [0, 0, 0], { s: [.19, .19, .045], glow: .7 });
    for (let arm = 0; arm < 2; arm++) { const P = Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = arm * Math.PI + u * 4.3, r = .12 + u * .56; return [Math.cos(a) * r, Math.sin(a) * r, u * u * .05]; }); b.tube(P, .05, .01, '#ff9ae0', '#4fc8ff', { seg: 40, rad: 8, flat: .3, glow0: .7, glow1: .8 });
      for (let i = 0; i < 46; i++) { const u = (i + 1) / 47, a = arm * Math.PI + u * 4.3 + (Shine.hash(i + arm * 50) - .5) * .5, r = .12 + u * .58 + (Shine.hash(i + 9 + arm * 70) - .5) * .15; b.add(ball(1, 7), u < .3 ? '#fff0b0' : i % 3 ? '#ffffff' : i % 2 ? '#ff9ae0' : '#8fe8ff', [Math.cos(a) * r, Math.sin(a) * r, u * u * .05 + (Shine.hash(i + 5) - .5) * .06], { s: .012 + Shine.hash(i * 3 + arm) * .018, glow: 1.2 }); } }
  };
  const planets = [
    b => { b.add(ball(1, 20), '#ffc46a', [0, 0, 0], { s: .115, glow: .25 }); b.add(ring(1, .1, 40), '#ffe9b8', [0, 0, 0], { r: [1.25, .25, 0], s: [.19, .19, .035], glow: .5 }); b.add(ring(.112, .012, 26), '#e8893f', [0, .02, 0], { r: [Math.PI / 2, 0, 0], glow: .1 }); },
    b => { b.add(ball(1, 20), '#3f9bff', [0, 0, 0], { s: .095, glow: .3 }); for (const [x, y, z, s] of [[.05, .04, -.055, .05], [-.05, -.02, -.06, .042], [.02, -.05, .06, .05], [-.05, .05, .045, .04]]) b.add(ball(1, 10), '#6fe08a', [x, y, z], { s: [s, s * .8, s * .8], glow: .2 }); },
    b => { b.add(ball(1, 18), '#ff8fd6', [0, 0, 0], { s: .075, glow: .35 }); for (const [x, y, z] of [[.035, .03, -.056], [-.03, -.02, -.062], [0, .04, .06], [.05, -.03, .04]]) b.add(ball(1, 8), '#d85fb0', [x, y, z], { s: .02 }); }
  ];
  /* estrellas y constelaciones pegadas a la piel: se eligen puntos de la propia malla, así quedan justo en la superficie */
  const sew = (part, ok, n, gap) => {
    const m = part.children[0].children[0]; if (!m) return; const p = m.geometry.attributes.position, N = m.geometry.attributes.normal, S = [], b = new Geo(), Z = new V3(0, 0, 1);
    for (let i = 0; i < 9000 && S.length < n; i++) { const k = Shine.hash(i + 11) * p.count | 0, v = new V3().fromBufferAttribute(p, k); if (!ok(v.x, v.y, v.z) || S.some(o => o.v.distanceTo(v) < gap)) continue; const w = new V3().fromBufferAttribute(N, k).normalize(); if (v.x * w.x + v.z * w.z < 0) continue; S.push({ v, w, n: 0 }); }
    S.forEach((o, i) => { const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(Z, o.w)), r = i % 4 ? .013 + Shine.hash(i) * .009 : .036, at = o.v.clone().addScaledVector(o.w, .002).toArray(); if (i % 4) b.add(ball(1, 8), i % 3 ? '#ffffff' : '#fff0b0', at, { s: [r, r, r * .5], r: [e.x, e.y, e.z], glow: 1.1 }); else b.add(prism([0, 1, 2, 3, 4, 5, 6, 7].map(j => { const a = j / 8 * TAU, q = j % 2 ? r * .3 : r * 1.25; return [Math.cos(a) * q, Math.sin(a) * q]; }), .012), i % 8 ? '#ffd0f4' : '#ffffff', at, { r: [e.x, e.y, e.z], glow: 1.3 });
      for (let j = 0; j < i; j++) { const c = S[j]; if (o.n > 1 || c.n > 1 || o.v.distanceTo(c.v) > gap * 1.35 || o.w.dot(c.w) < .8 || Shine.hash(i * 7 + j) < .35) continue; o.n++; c.n++; const mid = o.v.clone().add(c.v).multiplyScalar(.5).addScaledVector(o.w.clone().add(c.w).normalize(), .008); b.tube([o.v.toArray(), mid.toArray(), c.v.toArray()], .0035, .0035, '#bfe4ff', '#bfe4ff', { seg: 6, rad: 4, glow0: .7, glow1: .7 }); } });
    part.add(b.mesh(false, SKIN));
  };
  makeLotl = function (s) {
    const L = make(s); if (!s.galaxia) return L; sew(L.head, (x, y, z) => y > .02 && y < .47 && Math.abs(x) < .47 && z < .4 && !(z < -.12 && y > .1 && Math.abs(x) < .33), 30, .105);
    sew(L.body, (x, y, z) => y > 0 && y < .4 && Math.hypot(x, z) < .34 && z < .24 && Math.hypot(x, y - .27, (z + .27) * .4) > .15, 26, .095); L.espiral = joint(L.body, [0, .42, .46], spiral); L.planetas = planets.map(f => joint(L.root, [0, 0, 0], f)); return L;
  };
  animLotl = function (L, mode, t, dt, speed) {
    anim(L, mode, t, dt, speed); if (!L.planetas) return; const flat = mode === 'slide'; L.espiral.rotation.set(-.16, 0, -t * .9); L.espiral.scale.setScalar(flat ? .55 : 1);
    L.planetas.forEach((m, i) => { const [a, y] = Galaxia.spot(t, i); m.position.set(Math.sin(a) * .92, y, Math.cos(a) * .8 + .1); m.rotation.set(.2, t * 1.4 + i, .25); m.visible = !flat; });
  };
}
const Galaxia = {
  spot: (t, i) => [-t * 1.15 + i / 3 * TAU, 1.02 + Math.sin(t * 1.5 + i * 2.1) * .26],
  one(R, t, run) {
    const { x, y, z } = R.position; FX.glow(x, y + 1.05, z + .5, 3.1, VIO, .34); FX.glow(x, y + .95, z + .75, 1.9 + Math.sin(t * 2) * .15, PNK, .34); FX.add(x, y + .05, z, 2.5, 2.5, FLAT, VIO, .5);
    for (let i = 0; i < 3; i++) for (let j = 1; j < 5; j++) { const [a, h] = this.spot(t - j * .09, i); FX.glow(x + Math.sin(a) * 1.03, y + h * 1.12, z + Math.cos(a) * .9 + .11, .3 - j * .05, [YEL, CYA, PNK][i], .7 - j * .14); } // estela de cada planeta
    for (let i = 0; i < 5; i++) { const q = t * .85 + i * .39, n = Math.floor(q) * 11 + i * 37, k = Math.sin((q - Math.floor(q)) * Math.PI); Shine.glint(x + (Shine.hash(n) - .5) * 1.9, y + .4 + Shine.hash(n + 3) * 2, z - .3 + Shine.hash(n + 6) * .8, .22 + Shine.hash(n + 8) * .18, k * .9); }
    { const q = (t * .45) % 1, n = Math.floor(t * .45), u = q * 3; if (u < 1) for (let j = 0; j < 7; j++) FX.glow(x - 1.7 + (u - j * .045) * 3.4, y + 2.75 - (u - j * .045) * (.8 + Shine.hash(n) * .5), z + .7, .34 - j * .04, j ? CYA : WHT, (1 - j / 7) * Math.sin(u * Math.PI)); } // estrella fugaz
    if (run) for (let i = 0; i < 6; i++) FX.glow(x + Math.sin(t * 7 + i) * .22, y + .5 + Math.cos(t * 7 + i) * .22, z + 1 + i * .24, .6 - i * .06, [PNK, VIO, CYA][i % 3], .6 - i * .08);
    if (Math.random() < (run ? .6 : .15)) parts.emit(x + rnd(-.6, .6), y + rnd(.3, 1.8), z + rnd(.1, .6), rnd(-.4, .4), rnd(.1, 1), run ? rnd(3, 7) : 0, lin(pick(['#ffffff', '#ff9ae0', '#8fe8ff', '#b89aff'])), rnd(.03, .08), 1, .6);
  }
};
{ const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); if (lotl.planetas && lotl.root.visible && !Town.open) Galaxia.one(lotl.root, G.t, G.state === 'play'); for (const b of Race.bots) if (b.L.planetas && b.L.root.visible) Galaxia.one(b.L.root, G.t + b.ph, true); }; }

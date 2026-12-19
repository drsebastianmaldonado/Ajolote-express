'use strict';
/* Barcos: cascos curvos generados por secciones. La proa está en z = 0 y mira al jugador (+Z);
   la cubierta superior queda plana a BARGE_H para poder correr sobre ella. */
const BOATS = 6; // 3 tipos de barco repartidos en 4 combinaciones de color

/* Punto del costado: u = metros desde la proa, h = altura de 0 a 1, o = forma del casco */
function hullAt(L, H, o, u, h) {
  const s = clamp(u / o.bow, 0, 1), e = clamp((L - u) / 1.8, 0, 1), tip = (1 - h) * o.rake;
  const w = lerp(o.wb, o.wt, h ** .75) * (1 - (1 - s) ** 2) ** .74 * (.8 + .2 * Math.sqrt(1 - (1 - e) ** 2));
  return [w, (o.y0 || 0) + h * H, -(tip + u * (L - tip) / L)];
}
const stations = L => { const a = [0, .08, .25, .5, .85, 1.3, 1.8, 2.4, 3.1]; for (let z = 4.2; z < L - 2; z += 1.6) a.push(z); a.push(L - 1.6, L - .8, L - .25, L); return a; };

/* Franja del casco entre dos alturas, ambos costados, con normales suaves */
function hullBand(L, H, o, h0, h1, rows = 2) {
  const P = [], N = [], us = stations(L), e = .03;
  const normal = (u, h, k) => {
    const uu = clamp(u, .06, L - .06), a = hullAt(L, H, o, uu - e, h), b = hullAt(L, H, o, uu + e, h), c = hullAt(L, H, o, uu, h - e), d = hullAt(L, H, o, uu, h + e);
    const n = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new V3(d[0] - c[0], d[1] - c[1], d[2] - c[2])).normalize();
    if (n.x < 0) n.negate(); n.x *= k; return n;
  };
  for (const k of [1, -1]) for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < rows; j++) {
    const ha = lerp(h0, h1, j / rows), hb = lerp(h0, h1, (j + 1) / rows);
    const q = [[us[i], ha], [us[i + 1], ha], [us[i + 1], hb], [us[i], hb]];
    for (const t of k > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const p = hullAt(L, H, o, ...q[t]), n = normal(...q[t], k); P.push(p[0] * k, p[1], p[2]); N.push(n.x, n.y, n.z); }
  }
  return raw(P, N);
}
function raw(P, N) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; }
/* Cubierta plana con la silueta del barco, entre los metros a y b */
function deck(L, H, o, y, a, b, k = .97) {
  const us = [a, ...stations(L).filter(u => u > a && u < b), b], P = [], N = [];
  for (let i = 0; i < us.length - 1; i++) {
    const p = hullAt(L, H, o, us[i], 1), q = hullAt(L, H, o, us[i + 1], 1), w = p[0] * k, v = q[0] * k;
    P.push(-w, y, p[2], w, y, p[2], v, y, q[2], -w, y, p[2], v, y, q[2], -v, y, q[2]); for (let n = 0; n < 6; n++) N.push(0, 1, 0);
  }
  return raw(P, N);
}
function rail(b, L, H, o, y, color, t = .1) {
  const us = stations(L);
  for (const k of [-1, 1]) for (let i = 0; i < us.length - 1; i++) {
    const p = hullAt(L, H, o, us[i], 1), q = hullAt(L, H, o, us[i + 1], 1), dx = (q[0] - p[0]) * k, dz = q[2] - p[2];
    b.add(slab(t, t, 1), color, [k * (p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2], { r: [0, Math.atan2(dx, dz), 0], s: [1, 1, Math.hypot(dx, dz) + .03], shade: 1 });
  }
}
/* Tablones de la cubierta superior */
function planks(b, L, H, o, y, c1, c2) {
  const n = Math.round(L / .75), st = L / n;
  for (let i = 0; i < n; i++) b.add(deck(L, H, o, y, i * st, (i + 1) * st - .035, .95), i % 4 === 3 ? c2 : i % 2 ? c1 : '#c98f55', [0, 0, 0], { shade: 1 });
  b.add(deck(L, H, o, y - .02, 0, L, .97), '#7b4a2c', [0, 0, 0], { shade: 1 });
}
function lifeRing(b, p, ry) {
  b.add(ring(.25, .075, 16), '#fff6e4', p, { r: [0, ry, 0], shade: 1 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; b.add(ball(1, 6), '#e0334f', [p[0] + Math.sin(ry) * .02, p[1] + Math.sin(a) * .25, p[2] + Math.cos(a) * .25 * Math.abs(Math.sin(ry))], { s: .105, shade: 1 }); }
}

function boatGeo(L, v, moving) {
  const type = moving ? v % 2 : v % 3, [A, B, C] = BC[v % 4], b = new Geo(), dark = '#35243f', cream = '#fff3d6', H = BARGE_H;
  const side = (o, hh, u, h, fn) => { for (const k of [-1, 1]) { const p = hullAt(L, hh, o, u, h), q = hullAt(L, hh, o, u + .1, h); fn(k, [p[0] * k, p[1], p[2]], k * (Math.PI / 2 - Math.atan2(q[0] - p[0], -(q[2] - p[2])))); } };
  let top;

  if (type === 0) {
    /* Carguero: casco alto y abombado, ojos pintados en la proa, ojos de buey y ancla */
    const o = top = { rake: 1.15, bow: 3.2, wb: .72, wt: 1.13 };
    [[0, .09, dark], [.09, .3, A], [.3, .36, cream], [.36, .76, A], [.76, .84, C], [.84, 1, B]].forEach(([a, c, col]) => b.add(hullBand(L, H, o, a, c, c - a > .15 ? 3 : 1), col, [0, 0, 0], { shade: .9 }));
    b.add(box(.15, 2.95, .2, .05), cream, [0, 1.33, -.5], { r: [Math.atan(1.15 / H), 0, 0] });
    side(o, H, 1.05, .64, (k, p, r) => { b.add(ball(1, 14), '#ffffff', p, { r: [0, r, 0], s: [.27, .25, .08], shade: 1 }); b.add(ball(1, 12), dark, [p[0] + k * .035, p[1] - .02, p[2] + .065], { r: [0, r, 0], s: [.14, .15, .06], shade: 1 }); b.add(ball(1, 6), '#ffffff', [p[0] + k * .03, p[1] + .06, p[2] + .135], { s: .045, shade: 1 }); });
    for (let u = 4; u < L - 1; u += 1.7) side(o, H, u, .56, (k, p, r) => { b.add(ring(.2, .05, 14), '#ffc95a', p, { r: [0, r, 0] }); b.add(ball(1, 10), '#ffe9a8', p, { r: [0, r, 0], s: [.18, .18, .05], glow: 1, shade: 1 }); });
    side(o, H, 2.35, .6, (k, p, r) => { const y = p[1], x = p[0] + k * .06; b.add(slab(.07, .55, .07), '#c9ccd8', [x, y - .1, p[2]]); b.add(ring(.2, .045, 12, Math.PI), '#c9ccd8', [x, y - .24, p[2]], { r: [0, r, Math.PI] }); b.add(ring(.07, .03, 10), '#c9ccd8', [x, y + .22, p[2]], { r: [0, r, 0] }); });
  } else if (type === 1) {
    /* Vapor de pasajeros: casco bajo, cabina con ventanas, cubierta superior y chimeneas */
    const o = { rake: .7, bow: 3, wb: .74, wt: 1.12 }, h = 1.05; top = { rake: 0, bow: 2.5, wb: 1.1, wt: 1.1, y0: 2.36 };
    [[0, .2, dark], [.2, .62, A], [.62, .76, cream], [.76, 1, A]].forEach(([a, c, col]) => b.add(hullBand(L, h, o, a, c), col, [0, 0, 0], { shade: .9 }));
    b.add(deck(L, h, o, h, 0, L), '#c98f55', [0, 0, 0], { shade: 1 }); rail(b, L, h, o, h + .05, C, .13);
    b.add(box(.14, 1.35, .18, .05), cream, [0, .56, -.28], { r: [.58, 0, 0] });
    const len = L - 2.6; b.add(box(1.72, 1.36, len, .28), cream, [0, 1.7, -2 - len / 2], { shade: .86 }); b.add(box(1.76, .26, len + .04, .05), B, [0, 1.22, -2 - len / 2]);
    for (const x of [-.48, 0, .48]) b.add(box(.4, .56, .1, .05), '#9fe8f2', [x, 1.84, -1.99], { glow: .6, shade: .8 });
    for (let z = 3.1; z < L - 1.2; z += 1.25) for (const k of [-1, 1]) { b.add(box(.06, .6, .78, .03), '#ffe39a', [k * .87, 1.84, -z], { glow: 1, shade: .9 }); b.add(box(.1, .07, .92, .02), B, [k * .88, 2.17, -z]); }
    for (let z = 1.5; z < L; z += 2.6) for (const k of [-1, 1]) b.add(cyl(.045, .045, 1.35, 8), C, [k * (z < 2 ? .78 : 1), 1.7, -z]);
    b.add(hullBand(L, .22, top, 0, 1, 1), B, [0, 0, 0], { shade: 1 });
    for (const k of [-1, 1]) { b.add(cyl(.17, .2, .95, 14), A, [k * .84, 3, -(L - 1.3)]); b.add(cyl(.185, .185, .2, 14), cream, [k * .84, 3.18, -(L - 1.3)]); b.add(cyl(.2, .18, .1, 14), dark, [k * .84, 3.5, -(L - 1.3)]); lifeRing(b, [k * .95, 1.8, -(L - 1.4)], Math.PI / 2); }
  } else {
    /* Barca florera: flores y barriles a la vista, toldo con ondas y mascarón en forma de flor */
    const o = { rake: .9, bow: 3.2, wb: .66, wt: 1.12 }, h = 1.1; top = { rake: 0, bow: 2.7, wb: 1.12, wt: 1.12, y0: 2.4 };
    [[0, .18, dark], [.18, .5, B], [.5, .62, C], [.62, 1, A]].forEach(([a, c, col]) => b.add(hullBand(L, h, o, a, c), col, [0, 0, 0], { shade: .9 }));
    b.add(deck(L, h, o, h - .12, 0, L), '#b57b45', [0, 0, 0], { shade: 1 }); rail(b, L, h, o, h + .03, C, .14);
    b.add(box(.15, 1.55, .2, .05), C, [0, .6, -.4], { r: [.68, 0, 0] });
    const cols = ['#ff5d8f', '#ffb52e', '#ff7a2e', '#ffffff', '#c04adf'];
    for (let z = 2, i = 0; z < L - .9; z += 1.15, i++) {
      if (i % 3 === 2) for (const x of [-.45, .45]) { b.add(cyl(.33, .33, .75, 12), '#a8643a', [x, 1.36, -z]); for (const y of [1.15, 1.56]) b.add(cyl(.35, .35, .06, 12), '#ffc95a', [x, y, -z]); }
      else { b.add(box(1.5, .4, .85, .06), '#a8703f', [0, 1.2, -z]); for (let j = 0; j < 6; j++) b.add(ball(1, 8), cols[(i + j) % 5], [-.6 + j * .24, 1.5 + (j % 2) * .1, -z + (j % 2 ? .18 : -.14)], { s: .23 }); }
    }
    for (let z = 1.2; z < L; z += 2.4) for (const k of [-1, 1]) b.add(cyl(.055, .055, 1.35, 8), C, [k * (z < 2 ? .74 : .98), 1.75, -z]);
    b.add(hullBand(L, .18, top, 0, 1, 1), A, [0, 0, 0], { shade: 1 });
    for (let u = .7, i = 0; u < L; u += .62, i++) side(top, .18, u, .2, (k, p, r) => b.add(cyl(.31, .31, .05, 12), i % 2 ? cream : B, [p[0], 2.38, p[2]], { r: [Math.PI / 2, 0, r], shade: 1 }));
    flower(b, [0, 2.28, .06], .36, C, '#ff8a2a', [0, 0, 0], .2);
  }

  planks(b, L, type ? .2 : H, top, H, '#dba468', B);
  rail(b, L, type ? .2 : H, top, H + .05, type === 1 ? cream : C, .11);
  // defensas redondas y banderín en la popa
  for (let z = 4; z < L - 1; z += 3.2) for (const k of [-1, 1]) { b.add(ball(1, 10), cream, [k * 1.1, .62, -z], { s: [.14, .24, .14] }); b.add(slab(.03, .5, .03), dark, [k * 1.12, .98, -z]); }
  b.add(cyl(.035, .045, 1.7, 6), cream, [-1, 3.35, -(L - .35)]); b.add(prism([[0, .28], [.95, 0], [0, -.28]], .04), A, [-1, 3.95, -(L - .35)], { r: [0, .5, 0], shade: 1 });

  if (moving) {
    // señales del barco que se acerca: faroles, espuma en la proa y flechas rojas sobre el agua
    for (const k of [-1, 1]) {
      b.add(ball(1, 12), '#ffdf6b', [k * .6, H + .42, -1.1], { s: [.17, .22, .17], glow: 1.3 }); b.add(cyl(.05, .07, .28, 8), dark, [k * .6, H + .14, -1.1]);
      for (let i = 0; i < 5; i++) b.add(ball(1, 8), '#ffffff', [k * (.2 + i * .28), .1, -.6 - i * .62], { s: [.2 + i * .035, .22 - i * .025, .42], r: [0, -k * .4, 0], glow: .35, shade: 1 });
      for (let i = 0; i < 3; i++) b.add(slab(.95, .05, .24), '#ff2f4b', [k * .31, .1, 2.6 + i * 1.15], { r: [0, k * .75, 0], glow: 1.1, shade: 1 });
    }
  }
  return b;
}

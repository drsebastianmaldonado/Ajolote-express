'use strict';
/* Agujeros del tramo de lianas: pozos de piedra de orilla a orilla. Entre pozo y pozo queda un pedazo de canal
   con el aro de la siguiente liana. No se pueden saltar: hay que ir colgado. El agua se recorta en su shader (uPit). */
const Hoyos = {
  D: 9, W: 4.95, S: 1.05, FLY: .74, LEAD: 1.35, // fondo, medio ancho, segundos de columpio, de vuelo y de aviso
  list: [], mesh: null, lift: null, told: false,
  clear() { this.list = []; this.lift = null; this.told = false; U.uPit.value.forEach(p => p.set(1e9, 1e9)); if (this.mesh) { world.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } },
  at(d) { for (const p of this.list) if (d > p.a && d < p.b) return p; return null; },
  build(a, list) {
    this.list = list; list.forEach((p, i) => U.uPit.value[i].set(p.a, p.b));
    const b = new Geo(), D = this.D, W = this.W, dark = (c, y) => '#' + new T.Color(c).multiplyScalar(lerp(1, .05, clamp(y / D, 0, 1) ** .7)).getHexString();
    list.forEach((p, n) => {
      const z0 = a - p.a, z1 = a - p.b, L = p.b - p.a, zm = (z0 + z1) / 2, rows = 6, rh = D / rows;
      b.add(slab(W * 2 + 2, .3, L + 2), '#030206', [0, -D, zm], { glow: 0, shade: .2 });
      for (let r = 0; r < rows; r++) { // paredes de bloques, más oscuras hacia abajo
        const y = -(r + .5) * rh, c = k => dark(OLDSTONE[(r * 3 + k) % 4], -y - rh * .4);
        for (let k = 0; k < 6; k++) { const w = W / 3, x = -W + (k + .5) * w + (r % 2 ? .35 : 0); b.add(slab(w - .07, rh - .07, .9), c(k), [x, y, z1 - .45 + (k * 7 + r * 5) % 3 * .06], { shade: .62 }); b.add(slab(w - .07, rh - .07, .9), c(k + 1), [x, y, z0 + .45], { shade: .62 }); }
        const m = Math.max(3, Math.round(L / 3.4)), l = L / m; for (const s of [-1, 1]) for (let k = 0; k < m; k++) b.add(slab(.9, rh - .07, l - .07), c(k + 2), [s * (W + .4 + (k * 5 + r) % 3 * .06), y, z0 - (k + .5) * l], { shade: .62 });
      }
      for (const [z, s] of [[z0 + .3, 1], [z1 - .3, -1]]) for (let k = 0; k < 7; k++) { // borde de losas rotas con glifos
        const w = W * 2 / 7, x = -W + (k + .5) * w, d = .62 + (k * 5 + n) % 3 * .1; b.add(box(w - .06, .3, d, .06), OLDSTONE[(k + n) % 4], [x, -.05 - (k * 3 + n) % 2 * .04, z - s * (d - .62) / 2], { r: [0, ((k * 7 + n) % 3 - 1) * .05, 0], shade: .7 });
        if (k % 2) b.add(slab(.42, .04, .16), '#4df0d8', [x, .12, z], { glow: 1.2 }); else b.leaves([x, .1, z + s * .15], [.4, .1, .22], 9, .18, MOSS, { min: 0, sway: .01 });
      }
      for (const [x, w, h] of [[-3.3, 1.5, 7.6], [-.7, .9, 6.4], [2.5, 1.9, 8.2]]) b.add(slab(w, h, .06), '#2fc4e0', [x + (n % 2 ? .5 : 0), -h / 2 + .02, z1 + .16], { glow: 2.7, shade: 1 }); // cascadas en la pared del fondo
      for (const s of [-1, 1]) for (let k = 0; k < L / 4; k++) { const z = z0 - 2 - k * 4, h = 1.2 + (k * 3 + n) % 4 * .5; b.leaves([s * (W - .08), -h / 2, z], [.12, h / 2, .3], 12, .24, JUNGLE, { drop: 1.4, sway: .05, min: -1 }); }
    });
    this.mesh = b.mesh(false, MAT); this.mesh.position.z = -a; world.add(this.mesh);
  },
  /* te salvó algo (tabla, burbuja, continuar…): una hoja gigante te lleva hasta el siguiente aro */
  carry(p) {
    const t = Mech.things.filter(o => o.grab && !o.hit && o.d > G.dist + 1).sort((x, y) => x.d - y.d)[0], to = t && t.d < p.b + 30 + G.speed ? t.d - .4 : p.b + 1.5;
    this.lift = { a: G.dist, b: to, y: P.y }; if (t) P.lane = t.lane; Object.assign(P, { vy: 0, ground: false, slide: 0, stumble: 0 }); P.grace = Math.max(P.grace, .5);
    Sound.play('power'); for (const q of [4, 7]) FX.wave(P.x, P.y, G.dist, GRN, q, .5, HALO); parts.burst(P.x, P.y, 0, [lin('#7ac850'), C_GOLD[0]], 24, 5, .13, .8);
  },
  step() {
    const p = this.at(G.dist); if (!p || Mech.swing || this.lift || P.flying) return;
    if (P.grace > 0 && P.vy <= 0 && P.y < 1.4) { this.carry(p); return; }
    if (P.y > -1.1) return;
    crash(false);
    if (G.state === 'play') this.carry(p); else { P.vy = -5; Sound.play('slide'); toast('¡Al agujero!'); hint('Agárrate de los aros dorados para cruzar'); }
  },
  /* lleva la altura mientras dura la hoja */
  hold() {
    const s = this.lift; if (!s) return false; const k = (G.dist - s.a) / Math.max(1, s.b - s.a); if (k >= 1) { this.lift = null; Object.assign(P, { vy: 0, ground: false }); return false; }
    P.y = lerp(s.y, 1.1, smooth(k * 1.6)) + Math.sin(k * Math.PI) * 1.8; P.vy = 0; P.ground = false; P.grace = Math.max(P.grace, .25); return true;
  },
  fx(t) {
    for (const p of this.list) {
      const r = p.a - G.dist, e = p.b - G.dist; if (e < -4 || r > 95) continue;
      if (r > 0) for (const l of [-1, 0, 1]) FX.add(l * LANE, .14, -r + .3, 2.3, 1, FLAT, RED, .4 + .3 * Math.sin(t * 9));
      for (let i = 0; i < 5; i++) FX.glow(Math.sin(i * 2.7 + p.a) * 3.6, -5.4 + Math.sin(t + i) * .3, -lerp(r, e, (i + .5) / 5), 4.6, CYA, .16); // neblina en el fondo
      for (let i = 0; i < 3; i++) FX.glow([-3.3, -.7, 2.5][i], .1, -e + .4, 1.7, CYA, .3 + .1 * Math.sin(t * 7 + i));
    }
    const g = Mech.things.filter(o => o.grab && !o.hit && o.d > G.dist).sort((x, y) => x.d - y.d)[0]; // columna de luz y flechas hacia el próximo aro
    if (g) { const r = g.d - G.dist; if (r < 90) { FX.add(g.lane * LANE, 0, -r, 1.9, 7, BEAM, YEL, .4 + .15 * Math.sin(t * 7)); if (!this.at(G.dist) && !Mech.swing) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1, z = r - 18 + u * 17; if (z > 1 && !this.at(G.dist + z)) FX.add(g.lane * LANE, .12, -z, 1.7, 1.4, FLAT, YEL, Math.sin(u * Math.PI)); } } }
    if (this.lift) { FX.glow(P.x, P.y - .1, 0, 3.4, GRN, .8); FX.add(P.x, P.y - .05, 0, 2.6, 2.6, FLAT, YEL, .7); if (Math.random() < .5) parts.emit(P.x + rnd(-.5, .5), P.y, .3, rnd(-1, 1), rnd(-1, .5), rnd(2, 5), lin('#7ac850'), .12, .6); }
  }
};

/* la orilla de este mundo lleva boyas y nenúfares sobre el canal: encima de un pozo no se dibujan */
const ORILLA = makeMat('orilla', true, 18, { head: 'uniform vec2 uPit[5];\n', extra: 'if (abs(vW.x) < 4.55 && vW.y > -0.6 && vW.y < 1.3) for (int i = 0; i < 5; i++) if (seaD - vW.z > uPit[i].x && seaD - vW.z < uPit[i].y) discard;' });
{ const get = Pool.get; Pool.get = function (k) { const m = get.call(this, k); if (k === 'bank:3' || k === 'bankl:3') m.material = ORILLA; return m; }; }

Mech.INFO[3] = ['¡Agujeros!', 'Agárrate de los aros dorados y cruza en liana', v => v * 10.45 + 10];
{ const base = { ground: Mech.ground, step: Mech.step, clear: Mech.clear, swinging: Mech.swinging, effects: Mech.effects };
  Object.assign(Mech, {
    lianas(a, L, v) {
      const S = Hoyos.S, step = v * (S + Hoyos.FLY), pits = []; let l = 0; coinLine(0, a + v * .45, 6);
      for (let i = 0; i < 5; i++) {
        const d = a + 6 + v * Hoyos.LEAD + i * step, n = l === 0 ? pick([-1, 1]) : pick([0, 0, l]);
        this.put('liana', l, d, 0, { pivot: d + v * S / 2, rope: true }); this.put('agarre', l, d, 2.1, { grab: true, rope0: this.things[this.things.length - 1] }); this.total++;
        for (let k = 1; k < 7; k++) { const t = k / 6; coins.push({ x: lerp(l, n, smooth(t * 1.2)) * LANE, y: this.swingY(t) + .75, d: d + v * S * t, f: 0 }); }
        pits.push({ a: d + 2.2, b: d + v * (i < 4 ? 1.36 : 1.25) }); l = n;
      }
      Hoyos.build(a, pits);
    },
    clear() { base.clear.call(this); Hoyos.clear(); },
    ground() { return Hoyos.list.length && Hoyos.at(G.dist) ? -Hoyos.D + .2 : base.ground.call(this); },
    step(dt) { base.step.call(this, dt); if (Hoyos.list.length && G.state === 'play') Hoyos.step(); },
    swinging(dt) { return Hoyos.hold() || base.swinging.call(this, dt); },
    effects(dt) { base.effects.call(this, dt); if (Hoyos.list.length && G.state !== 'menu' && !G.podium) Hoyos.fx(G.t); }
  }); }

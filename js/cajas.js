'use strict';
/* Cajas sorpresa: aparecen cada tanto en la carrera, se guardan y se abren al terminar.
   save.boxes guarda las que faltan abrir (0 común, 1 rara, 2 dorada). */
const BOX = [
  { id: 'cajaComun', name: 'Caja sorpresa', c: '#2f9fd8', c1: '#1a6fa8', tape: '#ffc42e', fx: CYA, odds: 70, coins: [30, 150], letters: [[0, 60], [1, 32], [2, 8]] },
  { id: 'cajaRara', name: '¡Caja rara!', c: '#a04ae0', c1: '#6f2aa8', tape: '#ff7ac0', fx: VIO, odds: 24, coins: [120, 400], letters: [[0, 25], [1, 40], [2, 25], [3, 10]] },
  { id: 'cajaOro', name: '¡Caja dorada!', c: '#ffc42e', c1: '#d98a12', tape: '#e0334f', fx: YEL, odds: 6, coins: [400, 1200], letters: [[2, 45], [3, 30], [4, 15], [6, 10]] }
];
const weigh = a => { let r = Math.random() * a.reduce((s, q) => s + q[1], 0); for (const [v, w] of a) if ((r -= w) < 0) return v; return a[0][0]; };
const boxBody = (b, d) => { b.add(box(1.3, .9, 1.3, .1), d.c, [0, .45, 0], { shade: .7 }); for (const y of [.06, .84]) b.add(box(1.36, .1, 1.36, .04), d.c1, [0, y, 0]); for (const k of [-1, 1]) for (const q of [-1, 1]) b.add(box(.16, .94, .16, .04), d.c1, [k * .62, .46, q * .62]); b.add(box(1.34, .92, .26, .03), d.tape, [0, .45, 0], { glow: .12 }); b.add(box(.26, .92, 1.34, .03), d.tape, [0, .45, 0], { glow: .12 }); for (const k of [-1, 1]) { b.add(cyl(.24, .24, .08, 24), '#fff6e4', [0, .46, k * .67], { r: [Math.PI / 2, 0, 0], glow: .25 }); b.add(prism(star5(.17, .07), .06), d.c1, [0, .46, k * .72], { glow: .5 }); } };
const boxLid = (b, d) => { b.add(box(1.46, .26, 1.46, .09), d.c, [0, .13, 0]); b.add(box(1.5, .1, 1.5, .04), d.c1, [0, .03, 0]); b.add(box(1.5, .28, .27, .03), d.tape, [0, .135, 0], { glow: .12 }); b.add(box(.27, .28, 1.5, .03), d.tape, [0, .135, 0], { glow: .12 }); for (const k of [-1, 1]) { b.tube([[0, .3, 0], [k * .26, .62, 0], [k * .56, .56, 0], [k * .5, .32, 0], [0, .3, 0]], .1, .1, d.tape, d.tape, { seg: 16, rad: 8, flat: .45, glow0: .2, glow1: .2 }); b.add(prism([[0, 0], [k * .3, -.05], [k * .42, -.3], [k * .12, -.14]], .06), d.tape, [0, .34, .16], { r: [-.5, 0, 0], glow: .15 }); } b.add(ball(1, 12), d.tape, [0, .34, 0], { s: [.15, .13, .15], glow: .25 }); };
BOX.forEach(d => { PROPS[d.id] = { make: b => { boxBody(b, d); const g = new Geo(); boxLid(g, d); merge(b, g, [0, .9, 0]); } }; });

const Caja = {
  nextD: 1e9, kind: 0, told: false, show: false, phase: '', t: 0, done: null, parts: null, bits: [], Y: 60,
  /* distancia al azar: casi siempre larga, de vez en cuando corta */
  wait() { return 340 + Math.random() ** .7 * 1100; },
  reset() { this.nextD = Daily.active ? 1e9 : 150 + Math.random() * 800; this.told = false; if (this.show) { this.show = false; this.stage(true); } if (this.parts) this.parts.forEach(p => { p.grp.visible = false; }); if (this.coins) this.coins.visible = this.cards.visible = false; },
  place() {
    const d = G.spawnD; if (d < this.nextD || Daily.active || inSpace(zoneAt(d)) || Rocket.gate || Xmas.gate || items.some(o => o.id === 'caja') || Mech.cur && d < Mech.cur.b + 20) return;
    this.nextD = d + this.wait(); if (Math.random() < .15) return; // a veces no sale ninguna
    this.kind = weigh(BOX.map((q, i) => [i, q.odds])); const lane = pick([-1, 0, 1]), m = Pool.get('o:' + BOX[this.kind].id); items.push({ id: 'caja', lane, x: lane * LANE, y: .75, d: d + 6, m, kind: this.kind }); coinLine(lane, d - 5, 4); G.spawnD = d + 16;
  },
  take() { const d = BOX[this.kind]; save.boxes.push(this.kind); stats.boxes = (stats.boxes || 0) + 1; store(); toast(d.name); hint('Se abre al terminar la carrera'); Sound.play('mission'); parts.burst(P.x, P.y + 1, -.3, [lin(d.c), lin(d.tape), C_PARTY[3]], 30, 6, .14, .9); for (const q of [4, 7]) FX.wave(P.x, P.y + .9, G.dist, d.fx, q, .5, HALO); },
  init() {
    this.parts = BOX.map(d => { const grp = new T.Group(), B = new Geo(), L = new Geo(); boxBody(B, d); boxLid(L, d); const body = B.mesh(false), lid = L.mesh(false); grp.add(body, lid); grp.visible = false; scene.add(grp); return { grp, body, lid }; });
    const inst = (g, n) => { const m = new T.InstancedMesh(g, SOFT, n); m.frustumCulled = false; m.visible = false; scene.add(m); return m; }; this.coins = inst(marigoldGeo(), 40); this.cards = inst(Pool.def('i:carta'), 8);
  },
  /* Pantalla para abrirlas, una por una; after se llama al terminar */
  open(after) { if (!this.parts) this.init(); if (Boss.on || Boss.under) Boss.reset(); this.after = after; this.show = true; G.state = 'over'; G.cam = 1; $('toast').classList.remove('go'); show('cajas'); this.stage(false); this.next(); },
  stage(v) { world.visible = water.visible = v; },
  next() {
    this.parts.forEach(p => { p.grp.visible = false; }); this.coins.visible = this.cards.visible = false; this.bits = []; this.i = save.boxes[0]; const p = this.parts[this.i], n = save.boxes.length; p.grp.visible = true; p.lid.position.set(0, .9, 0); p.lid.rotation.set(0, 0, 0); p.lid.scale.setScalar(1); this.phase = 'entra'; this.t = 0; this.hit = false;
    $('k-titulo').textContent = BOX[this.i].name; $('k-quedan').textContent = n > 1 ? `Te quedan ${n} por abrir` : ''; $('k-premio').innerHTML = ''; const b = $('k-boton'); b.textContent = 'Abrir'; b.hidden = false;
  },
  tap() {
    if (!this.show) return; if (this.phase === 'espera' || this.phase === 'entra' && this.t > .5) { this.phase = 'abre'; this.t = 0; $('k-boton').hidden = true; Sound.drumroll(); return; }
    if (this.phase === 'listo') { if (save.boxes.length) this.next(); else this.close(); }
  },
  close() { this.show = false; this.stage(true); this.parts.forEach(p => { p.grp.visible = false; }); this.coins.visible = this.cards.visible = false; const f = this.after; this.after = null; f && f(); },
  pay() {
    const d = BOX[this.i], n = Math.round(lerp(d.coins[0], d.coins[1], Math.random() ** 1.7) / 5) * 5, c = weigh(d.letters); save.boxes.shift(); save.coins += n; save.letters += c; save.tot.cajas = (save.tot.cajas || 0) + 1; store(); this.win = { n, c };
    const q = Math.min(38, 12 + n / 18 | 0); for (let i = 0; i < q; i++) { const a = i * 2.4, r = rnd(.6, 2.2); this.bits.push({ x: 0, y: .9, z: 0, vx: Math.cos(a) * r, vy: rnd(5, 9.5), vz: Math.sin(a) * r * .8 + .4, s: rnd(.8, 1.25), w: rnd(2, 6) }); }
  },
  /* fondo de estrellas para que la caja y las flores resalten */
  sky() { if (!this.show) return; applyPalette(PALS.cosmos, PALS.luna, .5 + .5 * Math.sin(G.t * .2)); for (const n of ['uCave', 'uLava', 'uSand', 'uNeon', 'uErupt']) U[n].value = 0; U.uSpace.value = 1; key.intensity = 1.05; hemi.intensity = .8; U.uGlow.value = .7; },
  cam(a, l) { if (!this.show) return; const k = this.phase === 'abre' ? smooth(this.t) * 1.1 : this.phase === 'listo' || this.phase === 'sale' ? .4 : 0; a.set(Math.sin(G.t * .5) * .25, this.Y + 2.1, 7.4 - k); l.set(0, this.Y + .75, 0); },
  draw(dt) {
    const d0 = !this.show && items.find(o => o.id === 'caja'); if (d0) { const r = d0.d - G.dist, d = BOX[d0.kind]; if (r > -2 && r < 100) { FX.glow(d0.x, 1.3, -r - .4, 5, d.fx, .5); FX.add(d0.x, 0, -r, 1.8, 11, BEAM, d.fx, .4); FX.add(d0.x, .1, -r, 3.6, 3.6, FLAT, d.fx, .6); for (let i = 0; i < 6; i++) { const a = G.t * 2.4 + i * 1.05; FX.glow(d0.x + Math.cos(a) * 1.2, 1 + Math.sin(a * 1.7) * .6, -r + Math.sin(a) * 1.2, .45, i % 2 ? WHT : d.fx, 1); } } }
    if (!this.show) return; this.t += dt; const t = this.t, p = this.parts[this.i], d = BOX[this.i], Y = this.Y, g = p.grp; let y = 0, sq = 1, rz = 0, ry = Math.sin(G.t * .9) * .35 + .45;
    FX.add(0, Y - .05, 0, 5, 4, GLOW, d.fx, .22); for (let i = 0; i < 14; i++) { const a = G.t * .35 + i * .449; FX.glow(Math.cos(a) * 3.1, Y + .8 + Math.sin(G.t * .8 + i * 2) * 1.5, Math.sin(a) * 2 - 1, .28, i % 2 ? WHT : d.fx, .7); }
    if (this.phase === 'entra') { const k = t / .42; if (k < 1) y = (1 - k * k) * 6; else { if (!this.hit) { this.hit = true; Sound.play('land'); for (const q of [4, 7]) FX.waves.push({ x: 0, y: Y, z: 0, c: d.fx, size: q, life: .5, t: 0, mode: RING }); } const u = t - .42; y = Math.abs(Math.sin(u * 8)) * .7 * Math.exp(-u * 5); sq = 1 - Math.exp(-u * 9) * Math.cos(u * 26) * .28; } if (t > 1.1) { this.phase = 'espera'; this.t = 0; } }
    else if (this.phase === 'espera') { const u = t % 1.7; if (u < .45) { rz = Math.sin(u * 42) * .09 * (1 - u / .45); y = Math.sin(u / .45 * Math.PI) * .12; } }
    else if (this.phase === 'abre') { const k = Math.min(1, t / 1.15), q = calm ? .3 : 1; rz = Math.sin(t * 52) * .13 * k * q; sq = 1 + Math.sin(t * 34) * .07 * k * q + k * .1; ry += t * t * 1.5; p.lid.position.y = .9 + Math.abs(Math.sin(t * 24)) * .16 * k; FX.glow(0, Y + .95, .4, 2 + k * 6, d.fx, .5 + k); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 3, R = (1 - (t * 1.6 + i * .37) % 1) * 3.6; FX.glow(Math.cos(a) * R, Y + .8 + Math.sin(a) * R * .8, .2, .5, i % 2 ? YEL : WHT, k * 1.2); } if (t > 1.15) { this.phase = 'sale'; this.t = 0; this.pay(); if (!calm) G.shake = .45; Sound.play('power'); Sound.play('mission'); Sound.play('pop'); parts.burst(0, Y + 1, 0, [...C_PARTY, lin(d.c)], 60, 8, .13, 1.4, 9); for (const q of [5, 9, 14]) FX.waves.push({ x: 0, y: Y + 1, z: 0, c: q > 8 ? d.fx : WHT, size: q, life: .4 + q * .04, t: 0, mode: HALO }); replay($('k-premio'), 'va'); } }
    if (this.phase === 'sale' || this.phase === 'listo') {
      const T0 = this.phase === 'sale' ? t : t + 1.5, k = clamp(T0 / 1.2, 0, 1); p.lid.position.set(T0 * 1.9, .9 + T0 * 6.5 - T0 * T0 * 6, -T0 * 1.6); p.lid.rotation.set(-T0 * 4, T0 * 3, -T0 * 6); p.lid.scale.setScalar(T0 < 1.6 ? 1 : .001); sq = 1 + Math.exp(-T0 * 6) * Math.sin(T0 * 30) * .25; ry = .45 + Math.sin(G.t * .9) * .35;
      const fl = Math.exp(-T0 * 2.2); FX.glow(0, Y + 1, .5, 5 + fl * 9, d.fx, .5 + fl); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + G.t * .35; FX.add(Math.cos(a) * 1.3, Y + .9 + Math.sin(a) * .25, -.6, 1.1, 6.5 + Math.sin(G.t * 2 + i) * 1.2, BEAM, i % 2 ? d.fx : YEL, .24 + fl * .5); }
      this.bits.forEach((o, i) => { if (T0 < 3) { o.vy -= 11 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < 0 && o.vy < 0) { o.y = 0; o.vy *= -.42; o.vx *= .7; o.vz *= .7; } } dummy.position.set(o.x, Y + o.y + .15, o.z); dummy.rotation.set(0, G.t * o.w + i, 0); dummy.scale.setScalar(o.s * Math.min(1, T0 * 6)); dummy.updateMatrix(); this.coins.setMatrixAt(i, dummy.matrix); }); this.coins.count = this.bits.length; this.coins.visible = true; this.coins.instanceMatrix.needsUpdate = true;
      const c = this.win.c; for (let i = 0; i < c; i++) { const e = 1 - (1 - clamp((T0 - .15 - i * .12) / .7, 0, 1)) ** 3, x = (i - (c - 1) / 2) * Math.min(.95, 3.6 / c); dummy.position.set(x * e, Y + .9 + e * (1.55 + Math.sin(G.t * 2.4 + i) * .1), .5 * e); dummy.rotation.set(0, Math.PI + (1 - e) * 9 + Math.sin(G.t * 1.6 + i) * .3, 0); dummy.scale.setScalar(.001 + e * .95); dummy.updateMatrix(); this.cards.setMatrixAt(i, dummy.matrix); if (e > .1) FX.glow(x * e, dummy.position.y, .3, 1.7, WHT, .35 * e); } this.cards.count = c; this.cards.visible = c > 0; this.cards.instanceMatrix.needsUpdate = true;
      const shown = Math.round(this.win.n * smooth(k)); if (shown !== this.shown) { this.shown = shown; if (k < 1 && Math.random() < .4) Sound.play('coin'); $('k-premio').innerHTML = `<b>${icon('flor')}+${fmt(shown)}</b>${c && T0 > .5 ? `<b>${icon('carta')}+${c}</b>` : ''}`; }
      if (this.phase === 'sale' && t > 1.5) { this.phase = 'listo'; this.t = 0; const b = $('k-boton'); b.hidden = false; b.textContent = save.boxes.length ? 'Siguiente caja' : 'Seguir'; $('k-quedan').textContent = `Tienes ${fmt(save.coins)} flores y ${fmt(save.letters)} ${save.letters === 1 ? 'carta' : 'cartas'}`; }
    }
    g.position.set(0, Y + y, 0); g.rotation.set(0, ry, rz); g.scale.set(1.15 * (2 - sq), 1.15 * sq, 1.15 * (2 - sq));
  }
};
Sound.drumroll = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; for (let i = 0; i < 18; i++) this.hiss(t + i * .062, .06, { f: 1500 + i * 60, vol: .07 + i * .012 }); this.tone(180, t, 1.15, { to: 720, vol: .09, type: 'triangle' }); };
{ const w = Boss.weather; Boss.weather = function (dt) { w.call(this, dt); Caja.sky(); }; }
{ const d = Glow.draw; Glow.draw = function (dt) { if (!Caja.show) d.call(this, dt); }; }
/* cuántas llevas en esta carrera */
{ const h = Rocket.hud; Rocket.hud = function (f) { h.call(this, f); const n = stats.boxes || 0, e = $('h-cajas'); if (e.hidden === n > 0) e.hidden = !n; if (Caja.seen !== n) { Caja.seen = n; e.lastElementChild.textContent = n; if (n) replay(e, 'pop'); } }; }

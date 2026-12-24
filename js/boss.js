'use strict';
/* Pelea contra doña Zancuda. Cada cierta distancia la pista se despeja y ella se pone delante:
   marca carriles y ataca; el jugador esquiva y recoge flores bomba que salen disparadas contra ella.
   Con media vida levanta un remolino y la pelea sigue en el aire: tres carriles por dos alturas. */
Object.assign(OBST, {
  tuna: { kind: 'ataque', y0: 0, y1: 1.05, make: b => {
    b.add(ball(1, 14), '#d81b55', [0, .62, 0], { s: [.62, .6, .62], glow: .35 });
    for (let i = 0; i < 22; i++) { const y = 1 - (i + .5) / 11, r = Math.sqrt(1 - y * y), a = i * 2.4; b.add(cyl(.005, .07, .34, 5), '#ffe08a', [Math.cos(a) * r * .7, .62 + y * .68, Math.sin(a) * r * .7], { r: [Math.acos(clamp(y, -1, 1)) * Math.sin(a), 0, -Math.acos(clamp(y, -1, 1)) * Math.cos(a)], glow: .6, shade: 1 }); }
    b.add(ball(1, 8), '#7ed04b', [0, 1.2, 0], { s: [.3, .12, .3] }); } },
  ola: { kind: 'ataque', y0: 0, y1: .8, make: b => {
    for (let i = 0; i < 6; i++) { const x = -1.05 + i * .42; b.add(ball(1, 10), '#28b9c9', [x, .18, 0], { s: [.3, .55, .5], glow: .15 }); b.add(ball(1, 8), '#ffffff', [x, .66 + (i % 2) * .08, .16], { s: [.25, .15, .24], glow: .35, shade: 1 }); } } },
  pluma: { kind: 'ataque', y0: 1.3, y1: 3.3, make: b => {
    for (let i = 0; i < 3; i++) { const y = 1.45 + i * .5, k = i % 2 ? -1 : 1; b.add(ball(1, 12), '#8fa3b8', [0, y, 0], { s: [1.12, .17, .09], r: [0, 0, k * .16], glow: .2 }); b.add(ball(1, 10), '#2a2f45', [k * .85, y + .13, 0], { s: [.42, .14, .1], r: [0, 0, k * .2] }); b.add(cyl(.03, .03, 2.3, 5), '#fff6e4', [0, y, .07], { r: [0, 0, Math.PI / 2 + k * .16], shade: 1 }); } } }
});
POWERS.bomba = { name: 'Flor bomba', color: '#ff7a2e', desc: 'Sale disparada contra la garza', make: b => {
  b.add(ball(1, 14), '#35243f', [0, 0, 0], { s: .34 }); flower(b, [0, 0, .24], .42, '#ff5d2e', '#fff07a', [0, 0, 0], .9); flower(b, [0, 0, -.24], .42, '#ff5d2e', '#fff07a', [0, Math.PI, 0], .9);
  b.add(cyl(.03, .03, .25, 5), '#fff3d6', [0, .42, 0]); b.add(ball(1, 8), '#fff07a', [0, .58, 0], { s: .1, glow: 1.4 }); } };

/* Alturas del vuelo durante la pelea aérea: fila baja y fila alta */
const AIR = [10.7, 13.1], AIR_MID = 11.9;
const RISE = 2.3; // segundos que dura el remolino

const Boss = {
  on: false, air: false, count: 0, nextD: 1150, hp: 0, max: 4, phase: '', t: 0, x: 0, tx: 0, y: 14, zz: 18, hurt: 0, shots: [], atk: null, n: 0, bombT: 0, coinT: 0, land: null,
  heron: null, marks: null, cells: null, clouds: null, puff: 0, quiet: -1, // hasta cuándo no parpadea el jugador: subir y aterrizar no son golpes
  init() {
    this.heron = makeHeron(); this.heron.root.rotation.y = Math.PI; this.heron.root.scale.setScalar(2.7); scene.add(this.heron.root);
    const glowMat = o => bendy(new T.MeshBasicMaterial({ color: lin('#ff2f4b'), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, ...o }), 'mark');
    this.marks = [-1, 0, 1].map(l => { const m = new T.Mesh(new T.PlaneGeometry(2.1, 17, 1, 8).rotateX(-Math.PI / 2), glowMat()); m.position.set(l * LANE, .07, -9.5); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
    // seis miras en el aire: aro, relleno y estela hacia la garza
    this.cells = []; for (const row of [0, 1]) for (const l of [-1, 0, 1]) {
      const g = new T.Group(), mat = glowMat(), fill = glowMat(), y = AIR[row] + .95;
      g.add(new T.Mesh(new T.TorusGeometry(1.02, .075, 8, 34), mat), new T.Mesh(new T.CircleGeometry(1, 28), fill), new T.Mesh(new T.PlaneGeometry(1.5, 12, 1, 6).rotateX(-Math.PI / 2).translate(0, -.9, -6), fill));
      g.children.forEach(m => { m.frustumCulled = false; }); g.position.set(l * LANE, y, -2.2); g.visible = false; scene.add(g); this.cells.push({ g, mat, fill, l, row });
    }
    // nubes esponjosas a los lados y por debajo del vuelo
    const b = new Geo(); [[0, 0, 0, 1.7, 1.1, 1.3], [1.6, -.15, .2, 1.2, .8, 1], [-1.6, -.2, -.1, 1.25, .75, 1.05], [.7, .65, -.2, 1.05, .85, .9], [-.75, .5, .25, 1, .7, .85], [2.6, -.4, 0, .7, .45, .6], [-2.6, -.42, .1, .75, .45, .65]].forEach(c => b.add(ball(1, 13), '#ffffff', c.slice(0, 3), { s: c.slice(3), shade: .82, glow: .12 }));
    const proto = b.mesh(false); proto.receiveShadow = false;
    this.clouds = Array.from({ length: 18 }, (_, i) => { const m = proto.clone(), k = i % 2 ? 1 : -1; m.visible = false; scene.add(m); return { m, x: k * rnd(7.5, 24), y: rnd(6.5, 17), z: -8 - i * 7.5, s: rnd(.7, 1.6) }; });
  },
  reset() {
    if (!this.heron) this.init();
    // aparece en un punto al azar a partir de los 900 metros
    this.shots.forEach(s => Pool.put(s.m)); Object.assign(this, { on: false, air: false, land: null, count: 0, nextD: rnd(900, 2100), phase: '', shots: [], atk: null, y: 14, x: 0, hurt: 0, puff: 0, quiet: -1 }); P.down = 0;
    this.heron.root.visible = false; this.hideMarks(); this.clouds.forEach(c => { c.m.visible = false; }); P.air = false; P.row = 0; $('jefe').hidden = true;
  },
  hideMarks() { this.marks.forEach(m => { m.visible = false; }); this.cells.forEach(c => { c.g.visible = false; }); },
  z() { return 15.5 + Math.min(G.speed, 44) * .16; },
  clearShots(burst) { for (const o of obs) if (o.proj) { if (burst) parts.burst(o.lane * LANE, o.m.position.y + .6, -o.r, C_PARTY, 8, 4); freeObs(o); } obs = obs.filter(o => !o.proj); },
  start() {
    Object.assign(this, { on: true, air: false, land: null, hp: Math.min(4 + this.count, 8), phase: 'entra', t: 0, y: 14, x: 0, tx: 0, zz: this.z(), atk: null, n: 0, bombT: 2.2, coinT: 1, hurt: 0 });
    items = items.filter(o => { if (o.id === 'carta') return true; Pool.put(o.m); return false; });
    this.max = this.hp; P.chase = 0; heronShow = 0; Sound.play('heron'); toast('¡Doña Zancuda!'); this.bar();
    if (this.count === 0) setTimeout(() => { if (this.on && this.kind !== 'carpa') hint('Esquiva sus ataques y toma las flores bomba'); }, 2500);
  },
  bar() { $('jefe').hidden = !this.on; $('jefe-vida').innerHTML = Array.from({ length: this.max }, (_, i) => `<i class="${i < this.hp ? 'on' : ''}"></i>`).join(''); },

  /* ---- Fase aérea ---- */
  takeOff() {
    this.air = true; this.phase = 'sube'; this.t = 0; this.atk = null; this.tx = 0; this.hideMarks(); this.clearShots(true); coins = coins.filter(c => c.d - G.dist > 400);
    items = items.filter(o => { if (o.id !== 'bomba') return true; Pool.put(o.m); return false; });
    this.fly(); Sound.play('heron'); Sound.play('power'); toast('¡Al cielo!'); G.shake = .4;
    if (this.count === 0) setTimeout(() => { if (this.on && this.air) hint(matchMedia('(pointer: coarse)').matches ? 'Desliza arriba y abajo para cambiar de altura' : 'Cambia de altura con ↑ y ↓'); }, 900);
  },
  fly() { Object.assign(P, { air: true, flying: true, row: 0, ground: false, vy: 0, slide: 0, queued: 0, chase: 0, flip: false }); P.grace = Math.max(P.grace, RISE); this.quiet = G.t + RISE; },
  /* Altura del jugador: sube con el remolino, cambia de fila o baja planeando al ganar */
  height(dt) {
    if (this.land) {
      const k = (G.dist - this.land.a) / (this.land.b - this.land.a);
      if (k >= 1) { Object.assign(P, { air: false, flying: false, ground: true, y: 0, vy: 0, row: 0, land: .04, flip: false }); P.grace = Math.max(P.grace, .8); this.quiet = G.t + 1; this.air = false; this.land = null; Fall.impact(); return; }
      P.y = this.landY(Math.max(0, k)); return;
    }
    const to = AIR[P.row] + Math.sin(G.t * 2.6) * .1;
    P.y = damp(P.y, to, this.phase === 'sube' ? 2.2 : 11, dt);
  },
  landY(k) { return AIR[0] * (1 - k ** 1.7); },
  planAir() {
    const r = Math.random(); this.n++;
    if (r < .3 && this.n > 1) { const row = Math.random() < .7 ? P.row : 1 - P.row; this.atk = { id: 'pluma', cells: [-1, 0, 1].map(l => [l, row]), warn: .95 }; this.tx = 0; }
    else if (r < .58 && this.n > 1 || this.n === 3) { this.atk = { id: 'picada', cells: [[P.lane, 0], [P.lane, 1]], warn: 1.05 }; this.tx = P.lane * LANE; }
    else { // marca tu posición y otras, pero siempre deja libre una vecina
      const near = shuffle([[P.lane, 1 - P.row], ...[-1, 1].map(k => [P.lane + k, P.row]).filter(c => Math.abs(c[0]) < 2)])[0];
      const rest = shuffle([0, 1].flatMap(q => [-1, 0, 1].map(l => [l, q])).filter(c => !(c[0] === near[0] && c[1] === near[1]) && !(c[0] === P.lane && c[1] === P.row)));
      this.atk = { id: 'tuna', cells: [[P.lane, P.row], ...rest.slice(0, this.count ? 3 : 2)], warn: .9 }; this.tx = P.lane * LANE * .6;
    }
    this.phase = 'avisa'; this.t = 0;
  },
  fireAir() {
    if (this.atk.id === 'picada') { this.phase = 'picada'; this.t = 0; Sound.play('heron'); return; }
    const r = this.zz - 2; for (const [l, row] of this.atk.cells) { const m = Pool.get('o:' + this.atk.id); obs.push({ type: 'small', ...OBST[this.atk.id], id: this.atk.id, lane: l, row, d: G.dist + r, r, r0: r, proj: true, m }); }
    Sound.play('slide'); this.phase = 'pausa'; this.t = 0;
  },
  hitAir() {
    if (P.grace > 0 || !P.air || this.land) return;
    for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i]; if (!o.proj || o.row === undefined) continue; if (Math.abs(o.r) < .8 && Math.abs(P.x - o.lane * LANE) < 1.1 && Math.abs(P.y - AIR[o.row]) < 1.15) { parts.burst(P.x, P.y + .8, -o.r, C_PARTY, 16, 5); freeObs(o); obs.splice(i, 1); crash(false); return; } }
    if (this.phase === 'picada' && Math.abs(this.zz) < 1.5 && Math.abs(P.x - this.atk.cells[0][0] * LANE) < 1.35) crash(true);
  },

  /* ---- Fase del agua: rojo se esquiva, la ola se salta y las plumas se pasan agachado ---- */
  plan() {
    if (this.air) { this.planAir(); return; }
    const r = Math.random(), hard = this.count > 0 || this.hp < this.max; this.n++;
    if (r < .22 && this.n > 2) this.atk = { id: 'ola', lanes: [-1, 0, 1], warn: .85 };
    else if (r < .42 && this.n > 2) this.atk = { id: 'pluma', lanes: [-1, 0, 1], warn: .85 };
    else if (r < .75 && hard || this.n === 3) { const free = pick([-1, 0, 1]); this.atk = { id: 'tuna', lanes: [-1, 0, 1].filter(l => l !== free), warn: .8 }; }
    else this.atk = { id: 'tuna', lanes: [P.lane], warn: .75 };
    this.tx = this.atk.lanes.length === 1 ? this.atk.lanes[0] * LANE : 0; this.phase = 'avisa'; this.t = 0;
  },
  fire() {
    if (this.air) { this.fireAir(); return; }
    for (const l of this.atk.lanes) { const m = Pool.get('o:' + this.atk.id), r = this.z() - 1.5; m.position.set(l * LANE, 2.5, -(G.dist + r)); obs.push({ type: 'small', ...OBST[this.atk.id], id: this.atk.id, lane: l, d: G.dist + r, r, proj: true, m }); }
    Sound.play('slide'); this.phase = 'pausa'; this.t = 0;
  },
  bomb() { const m = Pool.get('i:bomba'); Sound.play('power'); m.position.set(P.x, P.y + 1, -G.dist); this.shots.push({ m, t: 0, x: P.x, y: P.y + 1 }); },
  hit() {
    this.hp--; this.hurt = .6; G.shake = .25; Sound.play('bump'); Sound.play('pop'); G.score += 200 * baseMult();
    parts.burst(this.x, this.y + 4, -this.zz, C_PARTY, 34, 8, .24, .9, 9); this.bar();
    if (this.hp <= 0) this.defeat(); else if (!this.air && this.hp <= this.max / 2) this.takeOff();
  },
  defeat() {
    this.phase = 'huye'; this.t = 0; this.count++; Sound.play('mission'); Sound.play('heron'); toast('¡La espantaste!');
    stats.bosses++; G.score += 1500 * baseMult(); save.letters++; store(); hint('Premio: una carta y una lluvia de flores');
    this.clearShots(true); this.hideMarks(); items = items.filter(o => { if (o.id !== 'bomba') return true; Pool.put(o.m); return false; });
    if (P.air) { // tobogán de flores desde las nubes hasta el canal
      const a = G.dist + G.speed * .7, b = a + G.speed * 2.9; this.land = { a, b }; P.row = 0; coins = [];
      for (let i = 0; i < 36; i++) { const k = i / 35, d = lerp(a, b, k); coin(Math.round(Math.sin(k * 8)), d, this.landY(k) + .75); if (i % 2) coin(-Math.round(Math.sin(k * 8)) || 1, d, this.landY(k) + .75); }
    } else for (const l of [-1, 0, 1]) coinLine(l, G.dist + 22 + Math.abs(l) * 3, 13, undefined, 2);
  },
  step(dt) {
    if (!this.on) { if (G.spawnD >= this.nextD && G.dist > G.spawnD - 30 && !P.flying) this.start(); return; }
    this.t += dt; this.hurt = Math.max(0, this.hurt - dt);
    const W = lerp(13, 19, Math.min(1, (G.speed - START_V) / (MAX_V - START_V))), home = this.z();
    for (const o of obs) if (o.proj) { o.r -= W * dt; o.d = G.dist + o.r; }
    for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; if ((s.t += dt / .5) >= 1) { Pool.put(s.m); this.shots.splice(i, 1); if (!['huye', 'sube'].includes(this.phase)) this.hit(); } }
    if (this.phase === 'huye') { if (this.t > 1.9 && !this.land) { this.on = false; this.heron.root.visible = false; this.bar(); this.nextD = G.dist + lejos(rnd(1200, 2900)); G.spawnD = G.dist + lejos(62); } return; }
    if (this.phase === 'picada') { // se lanza en picada por tu carril y vuelve por arriba
      this.zz = lerp(home, -11, (this.t / .95) ** 1.5); if (this.t > .95) { this.phase = 'vuelve'; this.t = 0; } this.hitAir(); return;
    }
    if (this.phase === 'vuelve') { this.zz = lerp(-11, home, smooth(this.t / 1.2)); if (this.t > 1.2) { this.phase = 'pausa'; this.t = .5; } }
    else this.zz = damp(this.zz, home, 3, dt);
    this.hitAir(); if (G.state !== 'play') return;
    if (this.phase === 'sube') { if (this.t > RISE) { this.bombT = 1.2; this.n = 0; this.planAir(); } return; }
    if (this.phase === 'entra') { if (this.t > 2.3) this.plan(); return; }
    if (this.phase === 'avisa') { if (this.t > this.atk.warn) this.fire(); } else if (this.phase === 'pausa' && this.t > (this.count ? .75 : 1) + (this.air ? .25 : 0)) this.plan();
    const alt = this.air ? AIR[Math.random() * 2 | 0] : 0;
    if ((this.bombT -= dt) <= 0) { addItem('bomba', pick([-1, 0, 1]), G.dist + lejos(48), alt + 1.05); this.bombT = 3.4; }
    if ((this.coinT -= dt) <= 0) { coinLine(pick([-1, 0, 1]), G.dist + lejos(45), 5, alt + .75); this.coinT = 2.4; }
  },
  draw(dt, moved) {
    this.sky(dt, moved);
    if (!this.on) return;
    const h = this.heron, t = G.t, id = this.atk && this.atk.id, warn = this.phase === 'avisa', up = warn && id !== 'tuna', flee = this.phase === 'huye', dive = this.phase === 'picada', back = this.phase === 'vuelve', base = this.air ? AIR_MID - 3.7 : .1;
    this.x = damp(this.x, back ? this.tx + 9 * Math.sin(Math.min(1, this.t / 1.2) * Math.PI) : this.tx, dive ? 12 : 5, dt);
    this.y = flee ? this.y + dt * (3 + this.t * 9) : damp(this.y, base + Math.sin(t * 2.6) * .3 + (up && id !== 'picada' ? 1 : 0) + (warn && id === 'picada' ? 2.2 : 0) + (back ? 5 : 0), this.phase === 'sube' ? 2 : dive ? 9 : 3.2, dt);
    h.root.visible = true; h.root.position.set(this.x + (flee ? this.t * this.t * 4 : 0) + (this.hurt > 0 ? Math.sin(t * 60) * .18 : 0), this.y, -this.zz - (flee ? this.t * 8 : 0));
    const spin = this.phase === 'sube' ? smooth(this.t / RISE) * TAU * 2 : flee ? this.t * 9 : 0;
    h.root.rotation.set(dive ? .5 : 0, Math.PI + spin, this.hurt > 0 ? Math.sin(t * 30) * .25 : Math.sin(t * 1.7) * .06);
    h.wings.forEach((w, i) => { w.rotation.z = damp(w.rotation.z, (i ? 1 : -1) * (dive ? 1.35 : up ? 1.1 + Math.sin(t * 26) * .12 : Math.sin(t * 9) * .65 + .15), 22, dt); });
    h.legs.forEach((l, i) => { l.rotation.x = (dive ? -1.1 : this.air ? 1.15 : .75) + Math.sin(t * 5 + i) * .15; }); h.head.rotation.x = warn ? -.35 + Math.sin(t * 22) * .12 : Math.sin(t * 3) * .1;
    // avisos
    const pulse = .5 + .5 * Math.sin(this.t * 20), tone = id === 'ola' ? C_PARTY[2] : id === 'pluma' ? C_PARTY[1] : C_WOOD[1];
    this.marks.forEach((m, i) => { m.visible = warn && !this.air && this.atk.lanes.includes(i - 1); if (m.visible) { if (m.material.color) { m.material.opacity = .12 + .38 * pulse; m.material.color.copy(tone); } } });
    const show = this.air && (warn || dive) && G.state === 'play';
    this.cells.forEach(c => { c.g.visible = show && this.atk.cells.some(a => a[0] === c.l && a[1] === c.row); if (c.g.visible) { c.mat.opacity = .95; c.fill.opacity = .1 + .2 * pulse; c.mat.color.copy(tone); c.fill.color.copy(tone); c.g.children[0].scale.setScalar(1.25 - .25 * Math.min(1, this.t / this.atk.warn) + (dive ? .25 : 0)); } });
    for (const s of this.shots) { const k = s.t; s.m.position.set(lerp(s.x, this.x, k), lerp(s.y, this.y + 4, k) + Math.sin(k * Math.PI) * 2, -(G.dist + k * this.zz)); s.m.rotation.y = t * 16; s.m.scale.setScalar(1.3); parts.emit(s.m.position.x, s.m.position.y, -k * this.zz, 0, 0, 0, pick(C_GOLD), .13, .35, 0); }
    for (const o of obs) if (o.proj) {
      if (o.row !== undefined) { const k = smooth((o.r0 - o.r) / (o.r0 * .55)), y = AIR[o.row] + (o.id === 'pluma' ? -1.5 : .3); o.m.position.set(lerp(this.x, o.lane * LANE, k), lerp(AIR_MID + .4, y, k), -(G.dist + o.r)); o.m.rotation.z = o.id === 'tuna' ? t * 5 : 0; continue; }
      const a = clamp((o.r - 8) / 9, 0, 1); o.m.position.set(o.lane * LANE, a * a * 3.4, -(G.dist + o.r)); o.m.rotation.z = 0;
      if (o.id !== 'pluma' && a === 0 && Math.random() < .4) parts.emit(o.lane * LANE + rnd(-.8, .8), .2, -o.r, rnd(-1.5, 1.5), rnd(1.5, 3), rnd(0, 4), U.uFoam.value, .1, .4);
    }
    if (this.phase === 'sube') for (let i = 0; i < 3; i++) { const a = t * 11 + i * 2.1, q = rnd(1.1, 2.4); parts.emit(P.x + Math.cos(a) * q, P.y + rnd(-2.5, 1.5), Math.sin(a) * q, -Math.sin(a) * 7, rnd(4, 8), Math.cos(a) * 7, i ? C_PARTY[3] : U.uFoam.value, rnd(.07, .15), .7, 0); }
    if (dive) parts.emit(this.x + rnd(-1, 1), this.y + rnd(3, 5), -this.zz - 1, 0, rnd(-1, 1), -6, C_PARTY[3], .12, .4, 0);
  },
  /* Nubes: aparecen al subir y se quedan atrás con la carrera */
  sky(dt, moved) {
    this.puff = damp(this.puff, this.air && !this.land ? 1 : 0, this.air ? 2 : 1.6, dt); const seen = this.puff > .03;
    for (const c of this.clouds) { c.z += moved * .8; if (c.z > 14) { c.z -= 136; c.x = Math.sign(c.x) * rnd(7.5, 24); c.y = rnd(6.5, 17); } c.m.visible = seen; if (seen) { c.m.position.set(c.x, c.y, c.z); c.m.scale.setScalar(c.s * this.puff); } }
    if (this.air && !this.land && Math.random() < .5) parts.emit(rnd(-9, 9), rnd(8.5, 17), -34, 0, 0, 34, C_PARTY[3], .05, 1.2, 0);
  }
};

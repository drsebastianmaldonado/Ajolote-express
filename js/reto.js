'use strict';
/* Desafío diario (una pista que cambia cada día) y cuatro eventos nuevos para la carrera. */

/* ---------- Desafío diario ---------- */
const GOALS = {
  meta: { name: 'Entrega urgente', text: n => 'Llega a la meta sin chocar' },
  flores: { name: 'Pedido de flores', text: n => `Llega a la meta con ${n} flores`, n: r => 50 + (r() * 5 | 0) * 10 },
  racha: { name: 'Paso perfecto', text: n => `Llega a la meta con una racha de ${n} obstáculos`, n: r => 10 + (r() * 4 | 0) * 2 }
};
const MODS = {
  nada: { name: 'Canal tranquilo', text: 'Sin sorpresas: solo tú y la pista' },
  veloz: { name: 'Corriente rápida', text: 'Corres más rápido desde el principio' },
  niebla: { name: 'Neblina', text: 'Se ve menos a lo lejos' },
  noche: { name: 'Turno de noche', text: 'Todo el reparto es de noche' }
};
const Daily = {
  active: false, in: '', won: false, ended: false, rT: null, rR: null, def: null, meta: null,
  /* azar con semilla: el mismo día da siempre la misma pista */
  rng(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  today() { const day = today(); if (this.def && this.def.day === day) return this.def; const r = this.rng('reto' + day), ids = Object.keys(GOALS), ms = Object.keys(MODS), goal = ids[r() * ids.length | 0], mod = ms[r() * ms.length | 0]; return this.def = { day, goal, mod, len: 900 + (r() * 6 | 0) * 100, n: GOALS[goal].n ? GOALS[goal].n(r) : 0 }; },
  done() { return save.daily.day === today() && save.daily.done; },
  streak() { return save.daily.last === today() || save.daily.last === today(-1) ? save.daily.streak : 0; },
  prize() { const s = Math.min(6, this.streak()); return 300 + s * 50; },
  /* cada generador usa su propia serie de azar, así el orden de los cuadros no cambia la pista */
  reseed() { Math.random = this.rT = this.rng('pista' + (Race.active ? Race.seed : this.def.day) + '/' + G.spawnD.toFixed(1)); }, // cada tramo depende solo del día y del metro
  run(key, f) { const was = this.in, real = Math.random; if (!was) this.real = real; this.in = key; Math.random = key === 'T' ? this.rT : this.rR; try { return f(); } finally { Math.random = real; this.in = was; } },
  draw() {
    const d = this.today(), g = GOALS[d.goal], m = MODS[d.mod], ok = this.done(), s = this.streak(), best = save.daily.day === d.day ? save.daily.best : 0;
    $('d-fecha').textContent = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }); $('d-nombre').textContent = g.name; $('d-meta').textContent = g.text(d.n); $('d-largo').textContent = fmt(d.len) + ' m'; $('d-mod').innerHTML = `<b>${m.name}</b><span>${m.text}</span>`;
    $('d-premio').innerHTML = ok ? `${icon('ok')}<span>Ya lo completaste. Mañana hay otro.</span>` : `${icon('flor')}<b>${this.prize()}</b>${icon('carta')}<b>1</b>${Xmas.on() ? icon(Xmas.S().icon) + '<b>10</b>' : ''}`;
    $('d-racha').textContent = s > 1 ? `Llevas ${s} días seguidos` : s === 1 ? 'Llevas 1 día. Vuelve mañana para sumar' : 'Cada día seguido suma 50 flores al premio'; $('d-best').textContent = !ok && best ? `Tu mejor intento de hoy: ${fmt(best)} m` : ''; $('d-jugar').textContent = ok ? 'Jugarlo otra vez' : 'Jugar el desafío';
  },
  play() { Race.stop(); const d = this.today(); Object.assign(this, { active: true, won: false, ended: false, rT: this.rng('pista' + d.day), rR: this.rng('mapa' + d.day) }); G.state = 'over'; startRun(); toast(GOALS[d.goal].name); hint(GOALS[d.goal].text(d.n)); },
  /* justo después de reiniciar el mundo y antes de generar la pista */
  prep() { if (!this.active) return; Boss.nextD = Events.nextD = Xmas.nextD = 1e9; this.gateMesh(); this.meta.position.z = -this.def.len; this.meta.visible = true; },
  stop() { this.active = false; if (this.meta) this.meta.visible = false; $('h-reto').hidden = true; scene.fog.near = 38; scene.fog.far = 138; },
  pace() { return this.active && this.def.mod === 'veloz' ? 1.15 : 1; },
  gateMesh() {
    if (this.meta) return; const b = new Geo(); for (const k of [-1, 1]) { b.add(cyl(.28, .36, 7.4, 12), '#fff6e4', [k * 4.6, 3.7, 0]); for (let i = 0; i < 6; i++) b.add(cyl(.3 + (5 - i) * .012, .31 + (5 - i) * .012, .5, 12), '#d81b55', [k * 4.6, .7 + i * 1.2, 0]); b.add(ball(1, 12), '#ffc42e', [k * 4.6, 7.7, 0], { s: .42, glow: .6 }); for (let i = 0; i < 5; i++) b.leaves([k * 4.6, .4 + i * 1.5, 0], [.45, .5, .45], 14, .3, ['#4f9e3c', '#7cc850', '#ff9fc4'], { min: -1, sway: .03 }); }
    for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) b.add(box(.5, .5, .16, .02), (i + j) % 2 ? '#ffffff' : '#23173f', [-4.25 + i * .5, 6.2 + j * .5, 0], { glow: .1 }); for (const y of [5.85, 7.55]) b.add(box(9.2, .18, .26, .05), '#ffc42e', [0, y, 0], { glow: .3 }); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) b.add(box(.66, .03, .5, .01), (i + j) % 2 ? '#ffffff' : '#23173f', [-3.65 + i * .663, .06, j * .5 - .25]);
    this.meta = b.mesh(true, MAT); world.add(this.meta);
  },
  step() {
    if (!this.active || this.ended || G.state !== 'play') return; const d = this.def; if (G.dist < d.len) return;
    const got = d.goal === 'flores' ? stats.coins : d.goal === 'racha' ? stats.combo || 0 : 1, need = d.n || 1; this.won = got >= need; this.ended = true; this.miss = need - got; if (this.won) { Sound.play('mission'); parts.burst(P.x, P.y + 1.5, -2, C_PARTY, 60, 9, .16, 1.2); } finish(true); show('over');
  },
  /* completa la pantalla de resultados */
  result() {
    const e = $('r-otra'); e.textContent = this.active ? 'Intentar el desafío otra vez' : 'Otra vez'; if (!this.active) return; const d = this.def, dist = Math.min(d.len, Math.floor(G.dist)); if (save.daily.day !== d.day) Object.assign(save.daily, { day: d.day, done: false, best: 0 }); save.daily.best = Math.max(save.daily.best, dist);
    if (!this.won) { $('r-title').textContent = 'Desafío sin completar'; $('r-level').textContent = this.ended ? (d.goal === 'flores' ? `Llegaste a la meta, pero te faltaron ${this.miss} flores` : `Llegaste a la meta, pero te faltaron ${this.miss} obstáculos de racha`) : `Llegaste a ${fmt(dist)} de ${fmt(d.len)} m`; return; }
    $('r-title').textContent = '¡Desafío superado!'; if (save.daily.done) { $('r-level').textContent = 'Ya cobraste el premio de hoy. Mañana hay otro desafío'; return; }
    const p = this.prize(), s = this.streak() + 1; save.tot.retos = (save.tot.retos || 0) + 1; save.coins += p; save.letters++; if (Xmas.on()) Xmas.give(10); Object.assign(save.daily, { done: true, last: d.day, streak: s }); $('r-level').textContent = `Premio: ${p} flores, 1 carta${Xmas.on() ? ' y 10 ' + Xmas.S().many : ''}. ${s > 1 ? `¡${s} días seguidos!` : 'Vuelve mañana para sumar días'}`;
  },
  frame() {
    const e = $('h-reto'), on = this.active && G.state === 'play'; if (e.hidden === on) e.hidden = !on; if (!this.active) return; const d = this.def; if (d.mod === 'niebla' && G.state !== 'menu') { scene.fog.near = 10; scene.fog.far = 62; }
    if (on) { const t = `${fmt(Math.min(d.len, G.dist))} / ${fmt(d.len)} m` + (d.goal === 'flores' ? ` · ${stats.coins}/${d.n} flores` : d.goal === 'racha' ? ` · racha ${Math.min(d.n, stats.combo || 0)}/${d.n}` : ''); if (t !== this.txt) { this.txt = t; e.firstElementChild.textContent = t; e.lastElementChild.style.transform = `scaleX(${Math.min(1, G.dist / d.len).toFixed(3)})`; } const r = d.len - G.dist; if (r < 120) for (const k of [-1, 1]) FX.add(k * 4.6, 0, -r, 1.6, 20, BEAM, YEL, .5); }
  }
};
{ const add = Route.add; Route.add = function () { if (!Daily.active) { add.call(this); return; } const w = save.world; save.world = -1; this.once = undefined; Daily.run('R', () => add.call(this)); save.world = w; this.legs[this.legs.length - 1].m = true; if (Daily.def.mod === 'noche') this.legs[this.legs.length - 1].time = 'noche'; }; }

// crear mallas gasta azar por dentro: que no toque la serie del desafío
{ const get = Pool.get; Pool.get = function (key) { if (!Daily.in) return get.call(this, key); const s = Math.random; Math.random = Daily.real; try { return get.call(this, key); } finally { Math.random = s; } }; }

/* ---------- Eventos nuevos ---------- */
Object.assign(Events.INFO, {
  iman: ['¡Imán gigante!', 'Todas las flores vuelan hacia ti', 8], gigante: ['¡Ajolote gigante!', 'Aplasta todo lo que encuentres', 8],
  patos: ['¡Estampida de patos!', '¡Cuidado, patos! Salta o cambia de carril', 13], rival: ['¡Rayo te reta!', 'Junta más flores que tu rival', 15]
});
const EV_LABEL = { turbo: 'Turbo', lluvia: 'Lluvia de flores', colibri: 'Colibrí atrapado', iman: 'Imán gigante', gigante: 'Gigante', patos: 'Estampida', rival: 'Rayo' };
OBST.pato = { kind: 'evento', y0: 0, y1: .85, make: b => {
  b.add(ball(1, 16), '#ffd02e', [0, .42, 0], { s: [.46, .38, .58], glow: .12 }); b.add(ball(1, 14), '#ffdc50', [0, .98, .3], { s: .33, glow: .12 }); b.add(ball(1, 10), '#ff8a1e', [0, .92, .64], { s: [.19, .07, .2], glow: .15 }); b.add(prism([[-.18, 0], [.18, 0], [0, .4]], .16), '#ffc21e', [0, .5, -.5], { r: [-.8, 0, 0] });
  for (const k of [-1, 1]) { b.add(ball(1, 9), '#ffffff', [k * .14, 1.06, .56], { s: [.1, .12, .06] }); b.add(ball(1, 7), '#23173f', [k * .13, 1.06, .61], { s: [.05, .07, .03] }); b.add(box(.2, .05, .06, .02), '#23173f', [k * .15, 1.2, .56], { r: [0, 0, k * .4] }); b.add(ball(1, 10), '#f5b81a', [k * .44, .48, -.04], { s: [.1, .22, .36], r: [0, 0, k * -.3] }); }
  b.add(ring(.31, .05, 16), '#e0334f', [0, .76, .24], { r: [Math.PI / 2 - .2, 0, 0] }); b.add(prism([[0, 0], [.42, .1], [.36, -.18]], .04), '#e0334f', [0, .76, -.08], { r: [0, -Math.PI / 2, 0], glow: -.06 });
  for (const k of [-1, 1]) b.add(ball(1, 7), '#ffffff', [k * .4, .06, .3], { s: [.24, .1, .34], glow: .3 }); } };
const RIVAL = { id: 'rayo', name: 'Rayo', skin: '#4a3a78', back: '#2a1f50', belly: '#cbb8f0', gill: '#ffc42e', tip: '#fff0a0', iris: '#ffd24a', scarf: '#ffc42e', bag: '#23173f', fit: 'estrellas', c1: '#ffc42e', c2: '#23173f' };

const evBase = { reset: Events.reset, start: Events.start, end: Events.end, step: Events.step, bar: Events.bar, draw: Events.draw };
Object.assign(Events, {
  hold: false, pend: '', wait: 0, size: 1, wave: 0, rival: null, rx: 0, rl: 0, think: 0, mine: 0, theirs: 0, base: 0, big: null,
  reset() { evBase.reset.call(this); Object.assign(this, { hold: false, pend: '', size: 1 }); if (!this.rival) { this.rival = simple(() => makeLotl(RIVAL)); this.rival.root.visible = false; scene.add(this.rival.root); const b = new Geo(); b.add(ring(.62, .2, 26, Math.PI), '#e8243c', [0, 0, 0], { glow: .4 }); for (const k of [-1, 1]) { b.add(cyl(.2, .2, .5, 14), '#e8243c', [k * .62, -.22, 0], { glow: .4 }); b.add(cyl(.205, .205, .26, 14), '#ffffff', [k * .62, -.58, 0], { glow: .5 }); } this.big = b.mesh(false); this.big.visible = false; scene.add(this.big); } this.rival.root.visible = this.big.visible = false; },
  /* patos y rival necesitan el canal libre: se espera a que pase lo ya generado */
  start(id) {
    if (id === 'patos' || id === 'rival') { if (!this.pend) { this.pend = id; this.hold = true; this.wait = G.spawnD; } else { this.pend = ''; this.begin(id); } return; } this.begin(id);
  },
  begin(id) {
    evBase.start.call(this, id); $('t-evento').firstElementChild.textContent = EV_LABEL[id]; this.wave = .4;
    if (id === 'iman') timers.iman = Math.max(timers.iman, durOf('iman')); if (id === 'gigante') { P.chase = 0; heronShow = 0; } if (id === 'rival') { this.rl = P.lane === 0 ? 1 : 0; this.rx = this.rl * LANE; this.rz = 9; this.mine = this.theirs = 0; this.base = stats.coins; this.think = .6; }
  },
  end() {
    const id = this.id, held = this.hold; if (id === 'gigante') { P.grace = Math.max(P.grace, 1.4); Boss.quiet = G.t + .2; }
    if (id === 'rival' && this.left <= 0) { if (this.mine > this.theirs) { stats.coins += 80; G.score += 1000 * baseMult(); toast('¡Le ganaste a Rayo! +80 flores'); Sound.play('mission'); parts.burst(P.x, P.y + 1.5, -1, C_PARTY, 50, 8, .15, 1.1); } else hint(`Rayo ganó ${this.theirs} a ${this.mine}. ¡Ya habrá revancha!`); }
    if (id === 'patos' && this.left <= 0) { stats.coins += 40; toast('¡Pasaron todos! +40 flores'); Sound.play('letter'); }
    evBase.end.call(this); this.pend = ''; if (held) { this.hold = false; if (!Boss.on) G.spawnD = G.dist + lejos(62); }
  },
  bar() { return evBase.bar.call(this); },
  step(dt) {
    if (this.pend) { if (Boss.on) { this.pend = ''; this.hold = false; this.nextD = G.dist + 500; } else if (G.dist > this.wait - 40 && !P.flying && !Mech.near()) this.start(this.pend); return; }
    evBase.step.call(this, dt); const id = this.id; if (!id) return;
    if (id === 'iman') { timers.iman = Math.max(timers.iman, .2); if (this.tick > .34) { this.tick = 0; for (const l of shuffle([-1, 0, 1]).slice(0, 2)) for (let i = 0; i < 3; i++) coins.push({ x: l * LANE, y: .75, d: G.dist + rnd(46, 70) + i * 1.8, f: 0, fall: 1 }); } }
    if (id === 'gigante') {
      P.grace = Math.max(P.grace, .3); Boss.quiet = G.t + .4;
      for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i], r = rel(o), ship = o.type === 'barge'; if (r > (ship ? 3.2 : 1.8) || r < (ship ? -o.L : -.8) || Math.abs(P.x - o.lane * LANE) > 2.1) continue; const x = o.lane * LANE; parts.burst(x, 1.4, -Math.max(0, r) - 1, C_WOOD, ship ? 46 : 18, ship ? 12 : 8, ship ? .36 : .22, 1); if (ship) FX.waves.push({ x, y: .15, z: -1, c: WHT, size: 9, life: .5, t: 0, mode: RING }); Sound.play(ship ? 'crash' : 'pop'); G.shake = Math.max(G.shake, ship ? .3 : .14); G.score += (ship ? 150 : 40) * mult(); stats.coins += ship ? 3 : 1; freeObs(o); obs.splice(i, 1); }
    }
    if (id === 'patos') {
      for (const o of obs) if (o.id === 'pato') { o.d -= 9 * dt; o.m.position.z = -o.d; o.m.position.y = Math.abs(Math.sin(G.t * 9 + o.d)) * .14; o.m.rotation.z = Math.sin(G.t * 9 + o.d) * .12; if (Math.random() < .2) parts.emit(o.lane * LANE + rnd(-.4, .4), .2, -rel(o), rnd(-1, 1), rnd(1, 2.4), rnd(1, 4), U.uFoam.value, .1, .4); }
      if ((this.wave -= dt) <= 0 && this.left > 2.6) { this.wave = rnd(1.15, 1.6); const free = pick([-1, 0, 1]), d = G.dist + lejos(78), all = Math.random() < .25; for (const l of [-1, 0, 1]) if (all || l !== free) { addObs('pato', l, d + rnd(0, 1.6)); if (Math.random() < .5) addObs('pato', l, d + 3.1); } if (!all) coinLine(free, d - lejos(34), 5); Sound.play('quack'); }
    }
    if (id === 'rival') {
      this.mine = stats.coins - this.base; this.rz = damp(this.rz, 0, 2.4, dt);
      if ((this.wave -= dt) <= 0 && this.left > 2.4) { this.wave = .82; const [a, b] = shuffle([-1, 0, 1]), d = G.dist + lejos(56); coinLine(a, d, 5); coinLine(b, d, 3); }
      if ((this.think -= dt) <= 0) { this.think = .42; const s = { '-1': 0, 0: 0, 1: 0 }; for (const c of coins) { const r = c.d - G.dist; if (r > 3 && r < 17) s[Math.round(c.x / LANE)]++; } const best = [-1, 0, 1].filter(l => l !== P.lane).sort((p, q) => s[q] - s[p])[0]; if (s[best] > 0 || this.rl === P.lane) this.rl = best; }
      const k = (12 + G.speed * .2) * dt; this.rx += clamp(this.rl * LANE - this.rx, -k, k); for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; if (!c.f && Math.abs(c.d - G.dist) < .95 && Math.abs(c.x - this.rx) < 1) { coins.splice(i, 1); this.theirs++; parts.burst(c.x, c.y, -.2, C_GOLD, 4, 2.4, .06, .4); } }
      const t = `Tú ${this.mine} · Rayo ${this.theirs}`; if (t !== this.txt) { this.txt = t; $('t-evento').firstElementChild.textContent = t; }
    }
  },
  draw(dt) {
    evBase.draw.call(this, dt); const on = G.state === 'play', r = this.rival && this.rival.root; if (!r) return;
    this.size = damp(this.size, this.id === 'gigante' && on ? 2.25 : 1, 6, dt); const root = lotl.root; if (this.size > 1.01) { const s = this.size; root.scale.set(1.12 * s, root.scale.y * s, 1.12 * s); this.grown = true; FX.add(P.x, .1, 0, 4 * s, 4 * s, FLAT, YEL, .5); if (P.ground && Math.random() < .5) for (const k of [-1, 1]) parts.emit(P.x + k * .9, .2, .3, k * rnd(2, 5), rnd(2, 5), rnd(1, 4), U.uFoam.value, rnd(.14, .3), .6); } else if (this.grown) { this.grown = false; root.scale.set(1.12, root.scale.y, 1.12); }
    this.big.visible = this.id === 'iman' && G.state !== 'menu'; if (this.big.visible) { const y = P.y + 2.7 + Math.sin(G.t * 4) * .12; this.big.position.set(P.x, y, 0); this.big.rotation.set(0, Math.sin(G.t * 2) * .5, Math.PI + Math.sin(G.t * 3) * .12); for (let i = 0; i < 3; i++) { const q = (G.t * 1.5 + i / 3) % 1; FX.add(P.x, y + .4, -.2, 7 * (1 - q), 7 * (1 - q), HALO, i % 2 ? RED : CYA, q * .8); } }
    r.visible = this.id === 'rival' && G.state !== 'menu'; if (r.visible) { r.position.set(this.rx, Math.abs(Math.sin(G.t * 12)) * .02, this.rz); r.rotation.y = -clamp(this.rl * LANE - this.rx, -1, 1) * .5; r.rotation.z = -clamp(this.rl * LANE - this.rx, -1, 1) * .2; animLotl(this.rival, 'run', G.t, dt, G.speed); if (Math.random() < .4) parts.emit(this.rx + rnd(-.3, .3), .1, this.rz + .4, rnd(-1, 1), rnd(1, 2.5), rnd(2, 5), U.uFoam.value, .1, .4); FX.glow(this.rx, 1, this.rz + .3, 2.4, YEL, .35); }
  }
});

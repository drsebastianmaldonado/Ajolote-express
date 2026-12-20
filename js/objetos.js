'use strict';
/* Objetos para tirar en las carreras: tinta (tapa la vista), cáscara (resbala quien la pisa) y burbuja (atrapa un momento).
   En las carreras online cada quien decide si a sí mismo le pegó; los demás solo ven el efecto. */
const GEAR = { tinta: { n: 'Tinta', h: 'Le tapa la vista a un rival' }, cascara: { n: 'Cáscara', h: 'Queda atrás tuyo: quien la pise resbala' }, burbuja: { n: 'Burbuja', h: 'Atrapa al que va adelante' } }, GEARS = Object.keys(GEAR);
Object.assign(PROPS, {
  cajaObjeto: { make: b => { b.add(box(1.05, 1.05, 1.05, .16), '#8a5cf0', [0, 0, 0], { glow: .35 }); for (const [x, y, z, r] of [[0, 0, .54, [0, 0, 0]], [0, 0, -.54, [0, Math.PI, 0]], [.54, 0, 0, [0, Math.PI / 2, 0]], [-.54, 0, 0, [0, -Math.PI / 2, 0]]]) { const q = new T.Euler(...r), at = (a, c) => { const v = new V3(a, c, .02).applyEuler(q); return [x + v.x, y + v.y, z + v.z]; }; b.tube([at(-.17, .12), at(-.12, .27), at(.06, .3), at(.18, .18), at(.1, .03), at(0, -.06), at(0, -.14)], .06, .06, '#ffe04a', '#ffe04a', { seg: 14, rad: 7, glow0: 1.4, glow1: 1.4 }); b.add(ball(1, 9), '#ffe04a', at(0, -.29), { s: .075, glow: 1.5 }); } for (const X of [-1, 1]) for (const Y of [-1, 1]) for (const Z of [-1, 1]) b.add(ball(1, 8), '#ffffff', [X * .48, Y * .48, Z * .48], { s: .1, glow: .7 }); } },
  cascara: { make: b => { b.add(ball(1, 12), '#ffd93a', [0, .3, 0], { s: [.16, .24, .16], glow: .3 }); b.add(cyl(.05, .07, .16, 8), '#7a5a2a', [0, .56, 0]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, c = Math.cos(a), s = Math.sin(a); b.tube([[c * .06, .42, s * .06], [c * .36, .34, s * .36], [c * .68, .05, s * .68]], .17, .05, '#ffd93a', '#ffb21e', { seg: 9, rad: 8, flat: .4, glow0: .3, glow1: .2 }); } } },
  gotaTinta: { make: b => { b.add(ball(1, 14), '#2b1a5a', [0, 0, 0], { s: .34 }); for (let i = 0; i < 7; i++) { const a = i * 2.4; b.add(ball(1, 9), '#3d2780', [Math.cos(a) * .34, Math.sin(i * 1.7) * .3, Math.sin(a) * .34], { s: .14 }); } b.add(ball(1, 8), '#c8a0ff', [-.12, .16, .24], { s: .07, glow: 1 }); } }
});
const Gear = {
  mine: '', boxes: [], peels: [], shots: [], shells: [], next: 0, ink: 0, trap: 0, slip: 0, lastHit: -9, told: false,
  clear() { for (const a of [this.boxes, this.peels, this.shots]) a.forEach(o => o.m && Pool.put(o.m)); Object.assign(this, { mine: '', boxes: [], peels: [], shots: [], ink: 0, trap: 0, slip: 0, lastHit: -9, next: 130, told: false }); this.shells.forEach(m => { m.visible = false; }); $('tinta').className = ''; this.button(); },
  /* filas de cajas con signo de pregunta, iguales para todos (se llama al generar la pista) */
  place() { const d = G.spawnD; if (!Race.active || d < this.next || d > Race.LEN - 160) return; for (const l of [-1, 0, 1]) { const m = Pool.get('o:cajaObjeto'); m.position.set(l * LANE, 1.05, -(d + 5)); this.boxes.push({ lane: l, d: d + 5, m, by: new Set() }); } this.next = d + rnd(170, 250); G.spawnD = d + 14; },
  button() { const e = $('b-item'); e.hidden = !Race.active; $('b-tabla').style.display = Race.active ? 'none' : ''; e.classList.toggle('lleno', !!this.mine); e.querySelector('use').setAttribute('href', '#i-' + (this.mine || 'duda')); e.setAttribute('aria-label', this.mine ? 'Tirar ' + GEAR[this.mine].n : 'Sin objeto'); },
  pace() { return this.trap > 0 ? .42 : this.slip > 0 ? .55 : 1; },
  give() { if (this.mine) { stats.coins += 3; return; } this.mine = pick(GEARS); this.button(); replay($('b-item'), 'pop'); Sound.play('letter'); hint(`${GEAR[this.mine].n}: ${TOUCH ? 'toca el botón' : 'aprieta la tecla B'} para ${this.mine === 'cascara' ? 'dejarla atrás' : 'tirarla'}`); },
  /* a quién le va: el que está justo adelante; si no hay, el que viene pegado atrás */
  aim(d, not) { const all = [{ d: G.dist, me: 1 }, ...Race.bots.map(b => ({ d: b.d, b }))].filter(q => (q.me ? not !== null : q.b !== not) && !(q.b && q.b.done)), up = all.filter(q => q.d >= d && q.d - d < 150).sort((a, b) => a.d - b.d)[0], q = up || all.filter(x => d - x.d < 60).sort((a, b) => b.d - a.d)[0]; return q ? q.me ? null : q.b : undefined; },
  use() { if (!this.mine || !Race.active || Race.over || Race.hold > 0 || G.state !== 'play') { if (Race.active && !this.mine) Sound.play('no'); return; } const t = this.mine, to = t === 'cascara' ? null : this.aim(G.dist, null); if (to === undefined) { hint('No hay ningún rival cerca'); Sound.play('no'); return; } this.mine = ''; this.button(); stats.tirados = (stats.tirados || 0) + 1; this.fire(t, null, to, true); },
  /* from y to: null soy yo; si no, un rival */
  fire(type, from, to, tell) {
    const d = from ? from.d : G.dist, l = from ? from.lane : P.lane; if (type === 'cascara') this.peel(l, d - 3.2, from); else this.shots.push({ type, from, to, t: 0, m: Pool.get(type === 'tinta' ? 'o:gotaTinta' : 'o:cascara'), x: from ? from.x : P.x, y: 1.4, d }); if (type === 'burbuja') this.shots[this.shots.length - 1].m.visible = false;
    if (!from || Math.abs(d - G.dist) < 40) Sound.play(type === 'cascara' ? 'land' : 'jump'); if (to === null && type !== 'cascara' && from) { toast(type === 'burbuja' ? '¡Burbuja!' : '¡Tinta!'); if (type === 'burbuja') hint('¡Salta para esquivarla!'); Sound.play('horn'); }
    if (tell && Race.online) Online.gear(type, from, to, l, d - 3.2);
  },
  peel(lane, d, owner) { if (this.peels.length > 14) { const o = this.peels.shift(); Pool.put(o.m); } const m = Pool.get('o:cascara'); m.position.set(lane * LANE, 0, -d); m.scale.setScalar(1.25); this.peels.push({ lane, d, owner, m, t: 0, by: new Set() }); },
  land(type, to) {
    if (to === null) {
      if (Race.over || G.state !== 'play') return; if (type === 'tinta') { this.ink = 3.4; replay($('tinta'), 'va'); Sound.play('pop'); } else if (!P.ground && P.y > .5) { hint('¡La esquivaste!'); G.score += 100; Sound.play('letter'); return; } else if (timers.burbuja > 0) { timers.burbuja = 0; hint('¡Tu escudo aguantó!'); Sound.play('pop'); return; } else { this.trap = 1.35; Race.boost = 0; Sound.burble(); hint('¡Te atrapó una burbuja!'); } this.lastHit = Race.t; return;
    }
    to.hurtT = type === 'tinta' ? 2.2 : 1.35; to.hurtBy = type; if (!(to instanceof Remote) || !to.live) { to.boost = 0; to.slow = Math.max(to.slow, type === 'tinta' ? 1.5 : 1.35); } if (Math.abs(to.d - G.dist) < 70) Sound.play('pop');
  },
  step(dt) {
    if (!Race.active || Race.hold > 0) return; for (const k of ['ink', 'trap', 'slip']) this[k] = Math.max(0, this[k] - dt);
    for (const o of this.boxes) if (!o.by.has(this) && Math.abs(o.d - G.dist) < 1.1 && Math.abs(P.x - o.lane * LANE) < 1.25 && P.y < 2.4) { o.by.add(this); this.give(); parts.burst(P.x, 1.1, 0, [lin('#8a5cf0'), lin('#ffe04a'), C_PARTY[3]], 20, 6, .13, .7); FX.wave(P.x, 1.1, G.dist, VIO, 5, .4, HALO); }
    for (const o of this.peels) { o.t += dt; if (o.t > .5 && !o.by.has(this) && Math.abs(o.d - G.dist) < 1 && Math.abs(P.x - o.lane * LANE) < 1.15 && P.y < .55 && P.grace <= 0) { o.by.add(this); o.gone = true; this.slip = .95; Race.boost = 0; this.lastHit = Race.t; hint('¡Resbalaste!'); Sound.play('slide'); Sound.play('bump'); } for (const b of Race.bots) if (o.t > .5 && !o.gone && !o.by.has(b) && b.lane === o.lane && Math.abs(b.d - o.d) < 1.2) { o.by.add(b); if (b instanceof Remote && b.live) { if (b.y < .4) { o.gone = true; b.hurtT = .9; b.hurtBy = 'cascara'; } } else if (b.ground && Math.random() < .6) { o.gone = true; b.slow = .95; b.boost = 0; b.hurtT = .9; b.hurtBy = 'cascara'; } } }
    for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; s.t += dt / .85; if (s.t >= 1) { Pool.put(s.m); this.shots.splice(i, 1); this.land(s.type, s.to); } }
    this.boxes = this.boxes.filter(o => o.d - G.dist > -8 || (Pool.put(o.m), false)); this.peels = this.peels.filter(o => !o.gone && o.d - G.dist > -70 || (Pool.put(o.m), false));
    // los bots también tiran, pero nunca te pegan dos veces seguidas
    for (const b of Race.bots) { if (b.hurtT > 0) b.hurtT -= dt; if (b instanceof Remote && b.live || b.done || Race.t < 7) continue; b.gearT = (b.gearT === undefined ? rnd(3, 10) : b.gearT) - dt; if (b.gearT > 0) continue; b.gearT = rnd(9, 16) * lerp(1, .62, Race.level()); let t = pick(GEARS), to = t === 'cascara' ? null : this.aim(b.d, b); if (t !== 'cascara' && (to === undefined || to === null && Race.t - this.lastHit < lerp(9, 5.5, Race.level()))) t = 'cascara'; this.fire(t, b, t === 'cascara' ? null : to, true); }
  },
  draw(dt) {
    if (!Race.active) return; const t = G.t;
    for (const o of this.boxes) { const r = o.d - G.dist, got = o.by.has(this); o.m.visible = !got && r < VIEW; if (got || r < -4 || r > 90) continue; o.m.position.y = 1.15 + Math.sin(t * 3 + o.lane) * .12; o.m.rotation.set(Math.sin(t * 1.3) * .2, t * 1.8 + o.lane, 0); FX.glow(o.lane * LANE, 1.15, -r, 3.2, VIO, .5); FX.add(o.lane * LANE, .1, -r, 2.6, 2.6, FLAT, VIO, .5); }
    for (const o of this.peels) { const r = o.d - G.dist; if (r > -4 && r < 70) { o.m.rotation.y = t * .8; FX.add(o.lane * LANE, .1, -r, 2.4, 2.4, FLAT, RED, .55 + .3 * Math.sin(t * 10)); } }
    for (const s of this.shots) { const X = s.to ? s.to.x : P.x, D = s.to ? s.to.d : G.dist, Y = (s.to ? s.to.y : P.y) + 1, k = smooth(s.t), x = lerp(s.x, X, k), y = lerp(s.y, Y, k) + Math.sin(s.t * Math.PI) * 3, z = G.dist - lerp(s.d + (s.from ? 0 : G.speed * s.t * .5), D, k); if (s.type === 'tinta') { s.m.position.set(x, y, z - G.dist); s.m.rotation.set(t * 7, t * 5, 0); FX.glow(x, y, z, 2, VIO, .6); } else { this.shell(x, y, z, .7 + Math.sin(t * 12) * .06); FX.glow(x, y, z, 2.2, CYA, .6); } if (Math.random() < .5) parts.emit(x, y, z, rnd(-1, 1), rnd(-1, 1), rnd(0, 2), s.type === 'tinta' ? lin('#3d2780') : lin('#bff8ff'), rnd(.06, .13), .5, 3); }
    if (this.trap > 0) { this.shell(P.x, P.y + 1.1, 0, 1.35); lotl.root.position.y += .25 + Math.sin(t * 5) * .12; lotl.root.rotation.z = Math.sin(t * 6) * .25; } if (this.slip > 0) { lotl.root.rotation.y += (1 - this.slip / .95) * TAU * 2; lotl.root.rotation.z = .35; }
    for (const b of Race.bots) if (b.hurtT > 0) { const r = b.d - G.dist, R = b.L.root; if (b.hurtBy === 'burbuja') { this.shell(b.x, b.y + 1.1, -r, 1.35); R.position.y += .25; } else if (b.hurtBy === 'cascara') R.rotation.y += (1 - b.hurtT / .9) * TAU * 2; else if (Math.random() < .5 && r < 60) parts.emit(b.x + rnd(-.5, .5), b.y + rnd(1, 2), -r, rnd(-1, 1), rnd(0, 2), 0, lin('#3d2780'), rnd(.08, .18), .7, 4); }
    for (let i = this.used; i < this.shells.length; i++) this.shells[i].visible = false; this.used = 0;
  },
  used: 0,
  shell(x, y, z, s) { if (!Extra.mesh) Extra.init(); let m = this.shells[this.used]; if (!m) { m = new T.Mesh(Extra.mesh.geometry, Extra.mesh.material.clone()); m.material.uniforms.uTime = U.uTime; m.frustumCulled = false; m.renderOrder = 6; scene.add(m); this.shells.push(m); } this.used++; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s); }
};

/* ---------- Competitivo: copas y rangos ---------- */
/* g = copas según el puesto (1.º a 4.º). Al principio no se pierde nada; desde Oro, llegar atrás resta */
const RANKS = [
  { n: 'Bronce', min: 0, c: '#c9783a', g: [12, 6, 2, 0], p: null }, { n: 'Plata', min: 60, c: '#b4c0d0', g: [12, 6, 0, 0], p: [100] }, { n: 'Oro', min: 150, c: '#ffc42e', g: [11, 5, -2, -5], p: [200, 0] }, { n: 'Diamante', min: 320, c: '#4de3ff', g: [10, 4, -4, -8], p: [350, 1] },
  { n: 'Mítico', min: 560, c: '#b45cff', g: [10, 3, -6, -10], p: [500, 1] }, { n: 'Leyenda', min: 900, c: '#ff4f7a', g: [9, 2, -7, -12], p: [800, 2] }, { n: 'Campeón', min: 1300, c: '#8dff6a', g: [8, 1, -8, -14], p: [1500, 2] }
];
const Rank = {
  of(c) { let i = RANKS.length - 1; while (i > 0 && c < RANKS[i].min) i--; return i; },
  /* cada rango tiene tres niveles (1, 2 y 3) que reparten sus copas en partes iguales; el último sigue de a 250 */
  steps(i) { const a = RANKS[i].min, b = RANKS[i + 1] ? RANKS[i + 1].min : a + 750; return [0, 1, 2].map(k => Math.round(a + (b - a) * k / 3)); },
  div(c) { const i = this.of(c), s = this.steps(i); let d = 2; while (d > 0 && c < s[d]) d--; return { i, d, n: `${RANKS[i].n} ${d + 1}`, at: i * 3 + d }; },
  next(c) { const q = this.div(c); if (q.d < 2) return { n: `${RANKS[q.i].n} ${q.d + 2}`, min: this.steps(q.i)[q.d + 1] }; return RANKS[q.i + 1] ? { n: `${RANKS[q.i + 1].n} 1`, min: RANKS[q.i + 1].min } : null; },
  cups() { return save.race.cups || 0; },
  badge(i, cls = '', d = 0) { return `<svg class="escudo ${cls}" viewBox="0 0 48 52" style="color:${RANKS[i].c}" aria-hidden="true"><path d="M24 2l19 6v17c0 13-8 20-19 25C13 45 5 38 5 25V8z" fill="currentColor" stroke="#23173f" stroke-width="4" stroke-linejoin="round"/><path d="M24 7l14 4.500V25c0 10-6 15.500-14 19.500z" fill="#00000026"/>${i > 4 ? '<path d="M14 13l5 5 5-8 5 8 5-5-2 10H16z" fill="#ffe98a" stroke="#23173f" stroke-width="2" stroke-linejoin="round"/>' : ''}<text x="24" y="${i > 4 ? 39 : 33}" text-anchor="middle">${d + 1}</text></svg>`; },
  /* mientras dura la carrera queda anotado el último puesto: irse a la mitad cuenta como perder */
  begin() { save.race.pend = 1; store(); },
  quit() { if (!save.race.pend) return; save.race.pend = 0; const c = this.cups(), g = Math.min(0, RANKS[this.of(c)].g[3]); save.race.cups = Math.max(0, c + g); store(); if (g) this.left = g; },
  end(place) { save.race.pend = 0; const a = this.cups(), i = this.of(a), g = RANKS[i].g[place - 1], b = Math.max(0, a + g), j = this.of(b); save.race.cups = b; const top = save.race.top || 0; let won = ''; if (j > top) { save.race.top = j; const p = RANKS[j].p; save.coins += p[0]; won = `${p[0]} flores`; if (p[1] !== undefined) { save.boxes.push(p[1]); won += ` y ${['una caja sorpresa', 'una caja rara', 'una caja dorada'][p[1]]}`; } } const D = this.div(b), A = this.div(a); if (D.at > (save.race.topd || 0)) { save.race.topd = D.at; if (!won) { const f = 25 + D.i * 15; save.coins += f; won = `${f} flores`; } } store(); return { a, b, g: b - a, i, j, won, from: A, to: D }; }, // subir de nivel por primera vez también tiene premio
  bar(c) { const q = this.div(c), s = this.steps(q.i), lo = s[q.d], n = this.next(c), hi = n ? n.min : lo + 250; return { i: q.i, d: q.d, name: q.n, next: n, k: clamp((c - lo) / (hi - lo), 0, 1) }; },
  card() { const c = this.cups(), q = this.bar(c); $('g-rango').innerHTML = `${this.badge(q.i, '', q.d)}<div><b>${q.name}</b><span>${icon('copa')}${fmt(c)} copas</span><i><u style="transform:scaleX(${q.k.toFixed(3)})"></u></i><small>${q.next ? `Faltan ${fmt(q.next.min - c)} para ${q.next.n}` : '¡Llegaste al rango más alto!'}</small></div>`; },
  list() { const q = this.div(this.cups()), me = q.i; $('g-lista').innerHTML = RANKS.map((r, i) => `<li class="${i === me ? 'yo' : ''}">${this.badge(i, '', i === me ? q.d : 0)}<div><b>${i === me ? q.n : r.n}</b><small>${this.steps(i).map((v, d) => `${d + 1}: ${fmt(v)}`).join(' · ')} copas</small></div><span>${r.g.map((v, j) => `<em class="${v < 0 ? 'mal' : ''}"><small>${j + 1}.º</small>${v > 0 ? '+' : ''}${v}</em>`).join('')}</span></li>`).join(''); },
  result(q) { const e = $('g-copas'); e.hidden = !q; if (!q) return; const up = q.to.at > q.from.at, dn = q.to.at < q.from.at; e.innerHTML = `${this.badge(q.j, up ? 'sube' : '', q.to.d)}<div><b class="${q.g < 0 ? 'mal' : ''}">${q.g > 0 ? '+' : ''}${q.g} ${Math.abs(q.g) === 1 ? 'copa' : 'copas'}</b><small>${up ? `¡Subiste a ${q.to.n}!` : dn ? `Bajaste a ${q.to.n}` : `${q.to.n} · ${fmt(q.b)} copas`}</small>${q.won ? `<small>Premio: ${q.won}</small>` : ''}</div>`; if (up) setTimeout(() => Sound.play('mission'), 500); }
};

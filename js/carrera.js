'use strict';
/* Carrera contrarreloj: 1500 metros contra tres rivales: personas (online.js) o bots. Aquí un choque no termina la partida, solo te frena.
   En el piso hay aceleradores. Los rivales son ajolotes manejados por el juego (ver Racer). */
PROPS.acelerador = { make: b => { b.add(box(2.15, .1, 5.2, .06), '#23173f', [0, .07, 0]); b.add(box(1.95, .05, 5, .03), '#0f8fa8', [0, .12, 0], { glow: .5 }); for (let i = 0; i < 4; i++) b.add(prism([[-.8, -.32], [0, .3], [.8, -.32], [.8, .02], [0, .64], [-.8, .02]], .05), i % 2 ? '#ffffff' : '#ffe04a', [0, .16, 1.75 - i * 1.2], { r: [-Math.PI / 2, 0, 0], glow: 1.5 }); for (const k of [-1, 1]) { b.add(box(.12, .22, 5.2, .04), '#ff4f9a', [k * 1.08, .14, 0], { glow: 1.2 }); b.add(ball(1, 9), '#ffe04a', [k * 1.08, .3, -2.55], { s: .13, glow: 1.6 }); } } };
const BOT_NAMES = ['Rayo', 'Burbuja', 'Tormenta', 'Coral', 'Pulga', 'Nube', 'Centella', 'Remo', 'Pimienta', 'Trompo'], PLACE = ['', '1.º', '2.º', '3.º', '4.º'], RACE_PRIZE = [0, 250, 120, 60, 25];
const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`;

class Racer {
  constructor(skin, name, i) {
    const own = Race.bots.concat(Race.making).some(b => b.skin.id === skin.id); this.L = !own && Race.looks[skin.id] || simple(() => makeLotl(skin)); Race.looks[skin.id] = this.L; Race.making.push(this); this.skin = skin; this.name = name; if (!this.L.root.parent) scene.add(this.L.root);
    Object.assign(this, { d: i === 2 ? 4.2 : 1.6, lane: [-1, 1, 0][i], y: 0, vy: 0, ground: true, slide: 0, boost: 0, slow: 0, think: rnd(0, .2), done: 0, ph: rnd(0, 9), skill: Math.min(1, [.982, .966, .95][i] + rnd(-.006, .006) + Race.level() * .025) }); /* 1 es tu velocidad: ningún bot corre más rápido que tú sin acelerador */ this.x = this.lane * LANE;
    const c = document.createElement('canvas'); c.width = 256; c.height = 72; const g = c.getContext('2d'); let px = 40; do g.font = `${px}px Chango, sans-serif`; while (g.measureText(name).width > 236 && (px -= 2) > 16); g.textAlign = 'center'; g.lineWidth = 10; g.lineJoin = 'round'; g.strokeStyle = '#23173f'; g.strokeText(name, 128, 50); g.fillStyle = skin.tip; g.fillText(name, 128, 50); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; this.tag = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); this.tag.scale.set(1.9, .53, 1); scene.add(this.tag);
  }
  free() { this.L.root.visible = false; scene.remove(this.tag); this.tag.material.map.dispose(); this.tag.material.dispose(); }
  /* altura del piso en un lugar: rampa, techo de barco (solo si ya viene por arriba) o agua */
  floor(d = this.d, l = this.lane, y = this.y) { let g = 0; for (const o of obs) if (o.type === 'barge' && o.lane === l) { if (d >= o.d - .2 && d <= o.d + o.L + .2) { if (y >= BARGE_H - .6) g = BARGE_H; } else if (o.ramp && d > o.d - RAMP && d < o.d) g = Math.max(g, BARGE_H * (1 - (o.d - d) / RAMP)); } return g; }
  /* lo que tapa el paso en un carril, entre dos metros, a una altura: un barco por abajo o un muro */
  wall(l, a, b, y = this.y) { for (const o of obs) { if (o.lane !== l) continue; const L = o.L || 0; if (o.type === 'barge' ? b > o.d - .5 && a < o.d + L + .5 && y < BARGE_H - .6 && !(o.ramp && a < o.d && this.lane === l) || o.ramp && this.lane !== l && y < 1 && b > o.d - RAMP && a < o.d : o.y1 > 2 && o.y0 < .5 && b > o.d - .9 && a < o.d + .9) return o; } return null; }
  /* Piloto: divide los próximos 66 metros en casillas de 3 y busca el mejor camino entero, no solo el paso siguiente.
     Alturas: 0 agua, 1 techo, 2 a 7 en el aire después de salir de un techo, 8 subiendo una rampa (de ahí no se puede salir para el costado). */
  plan() {
    const S = 3, N = 22, v = Math.max(14, this.v || Race.V), air = Math.min(6, Math.round(v * .62 / S)), k = Race.level(), cell = [-1, 0, 1].map(l => { const c = Array.from({ length: N }, () => ({ t: 0, c: 0 })); const put = (a, b, f) => { for (let i = Math.max(0, Math.floor((a - this.d) / S)); i <= Math.min(N - 1, Math.floor((b - this.d) / S)); i++) f(c[i]); };
      for (const o of obs) { if (o.lane !== l || o.d - this.d > 70 || o.d + (o.L || 0) < this.d - 1) continue; if (o.type === 'barge') { put(o.d - .6, o.d + o.L + .6, q => { q.t = Math.max(q.t, 1); }); if (o.ramp) put(o.d - RAMP, o.d - .1, q => { q.t = 2; }); } else if (o.y1 > 2 && o.y0 < .5) put(o.d - 1, o.d + 1, q => { q.t = 3; }); else put(o.d, o.d, q => { q.c += .7 - k * .25; }); }
      for (const p of Race.pads) if (p.lane === l && !p.by.has(this)) put(p.d, p.d, q => { q.c -= .6 + k * 1.6; }); for (const p of Gear.peels) if (p.lane === l && !p.by.has(this)) put(p.d, p.d, q => { q.c += 2 * k; }); for (const p of Gear.boxes) if (p.lane === l) put(p.d, p.d, q => { q.c -= .5; }); return c; });
    if (!this.taste || (this.mood -= .1) < 0) { this.taste = [0, 0, 0].map(() => rnd(0, .05)); this.mood = rnd(1.5, 4); }
    const high = this.y - (BARGE_H - .6), left = this.ground || high <= 0 ? 0 : Math.floor((this.vy + Math.sqrt(this.vy * this.vy + 2 * GRAV * high)) / GRAV * v / S); /* casillas que le quedan en el aire, según su caída real */
    let now = new Map([[(this.lane + 1) * 10 + (this.ground ? this.y > BARGE_H - .7 ? 1 : this.floor() > .05 ? 8 : 0 : left > 0 ? Math.max(2, air + 1 - left) : 0), { c: 0, p: [] }]]), best = null;
    for (let i = 0; i < N; i++) {
      const next = new Map(); for (const [key, s] of now) { const l = (key / 10 | 0) - 1, h = key % 10; for (const m of [0, -1, 1]) {
        const n = l + m; if (n < -1 || n > 1) continue; const q = cell[n + 1][i], side = m && i ? cell[n + 1][i - 1] : null; let H; if (q.t === 3 || side && side.t === 3) continue;
        if (h === 0) { if (q.t === 1 || q.t === 2 && m || side && side.t) continue; H = q.t === 2 ? 8 : 0; } else if (h === 8) { if (m) continue; H = q.t === 2 ? 8 : q.t; } else if (h === 1) { if (q.t === 2 && m) continue; H = q.t === 2 ? 8 : q.t ? 1 : 2; } else { H = q.t === 1 ? 1 : q.t === 2 ? 8 : h - 1 >= air ? 0 : h + 1; if (H > 7) H = 0; }
        const c = s.c + (m ? .5 + i * .03 : 0) + this.taste[n + 1] + (H === 0 || H === 8 ? q.c : H > 1 ? Math.max(0, q.c) * 1.5 : 0), id = (n + 1) * 10 + H, was = next.get(id); if (!was || c < was.c) next.set(id, { c, p: i < 8 ? [...s.p, [n, H]] : s.p });
      } }
      if (!next.size) break; now = next;
    }
    for (const s of now.values()) if (!best || s.c < best.c) best = s; this.path = best.p; return best.p.length ? best.p[best.p.length > 1 ? 1 : 0][0] : this.lane;
  }
  /* cuerpo: saltar, agacharse, subir rampas y cambiar de carril sin meterse nunca adentro de algo */
  body(dt, v) {
    const ahead = v * .28; if (this.lane !== this.was) { if (this.was !== undefined && this.wall(this.lane, this.d - .8, this.d + v * .12)) this.lane = this.was; else this.was = this.lane; }
    for (const o of obs) { if (o.lane !== this.lane && Math.abs(this.x - o.lane * LANE) > 1.3 || o.type === 'barge' || o.y1 > 2 && o.y0 < .5) continue; const r = o.d - this.d; if (r < -.7 || r > ahead) continue; if (this.y > 2) continue; if (o.y0 > .9) { this.slide = Math.max(this.slide, r > 0 ? r / Math.max(8, v) + .08 : .06); if (!this.ground) this.vy = Math.min(this.vy, -22); } else if (this.ground && r > 0 && this.floor() < .05) { this.vy = JUMP_V; this.ground = false; } }
    const f = this.floor(); if (this.ground) { if (this.y > 2 && f > 2 && this.floor(this.d + v * .07) < 2 && this.path && this.path.slice(1, 8).some(([l, h], i, a) => h === 1 && a.slice(0, i).some(q => q[1] > 1 && q[1] < 8))) { this.vy = JUMP_V; this.ground = false; } else if (this.y - f > .3) { this.ground = false; this.vy = 0; } else this.y = f; }
    if (!this.ground) { this.vy -= GRAV * dt; this.y += this.vy * dt; const g = this.floor(); if (this.y <= g && (this.vy <= 0 || g > .01 && g < BARGE_H)) { this.y = g; this.ground = true; this.vy = 0; } }
    this.x += clamp(this.lane * LANE - this.x, -23 * dt, 23 * dt);
  }
  /* si algo tapa el carril, frena antes de tocarlo y busca por dónde salir; devuelve hasta dónde puede avanzar */
  stop(d) { const o = this.wall(this.lane, this.d, d + .1); if (!o || o.d < this.d - .5 && o.type === 'barge' && this.d < o.d + o.L) { if (o) { if (this.y < BARGE_H) { this.y = BARGE_H; this.vy = 0; this.ground = true; } } return d; } const free = [-1, 1].map(m => this.lane + m).find(l => l >= -1 && l <= 1 && !this.wall(l, this.d - .8, this.d + 4)); if (free !== undefined) this.lane = free; else if (this.ground) { this.vy = SUPER_V; this.ground = false; } /* sin salida: salta al techo */ return Math.max(this.d, Math.min(d, o.d - (o.type === 'barge' ? .55 : 1))); }
  step(dt) {
    if (this.done) { this.d += Race.V * .7 * dt; return; } const gap = this.d - G.dist, k = Race.level(), rubber = gap > 25 ? lerp(.93, .97, k) : gap < -12 ? 1 + Math.min(1, (-gap - 12) / 50) * .04 : 1; /* si quedan atrás aprietan, sin pasar tu velocidad; si se escapan, aflojan */ this.boost = Math.max(0, this.boost - dt); this.slow = Math.max(0, this.slow - dt); this.slide = Math.max(0, this.slide - dt);
    const v = Race.V * Math.min(1.12, 1 + Race.t * .0022) * Math.min(1, this.skill * rubber) * (this.boost > 0 ? 1.4 : 1) * (this.slow > 0 ? .6 : 1); this.v = v;
    if ((this.think -= dt) <= 0) { this.think = .1; this.lane = this.plan(); if (Math.random() < lerp(.0056, .00125, k) && this.slow <= 0 && this.boost <= 0) { this.slow = .9; this.hurt = .5; } }
    this.body(dt, v); this.d = this.stop(this.d + v * dt);
    for (const p of Race.pads) if (!p.by.has(this) && p.lane === this.lane && Math.abs(p.d - this.d) < 2.4 && this.y < .9) { p.by.add(this); if (Math.random() < lerp(.75, .97, k)) this.boost = 1.6; }
    if (this.d >= Race.LEN) this.done = Race.now();
  }
  draw(dt) {
    const r = this.d - G.dist, R = this.L.root, on = r > -7 && r < 95 && G.state !== 'menu'; R.visible = this.tag.visible = on; if (!on) return; const near = Math.abs(r) < 1.5 && Math.abs(this.x - P.x) < 1 ? .75 * (this.x >= P.x ? 1 : -1) : 0, x = this.x + near, lean = clamp(this.lane * LANE - this.x, -1, 1);
    R.position.set(x, this.y, -r); R.rotation.set(0, -lean * .5, -lean * .22); R.scale.y = 1.12; animLotl(this.L, Race.hold > 0 ? 'idle' : this.slide > 0 ? 'slide' : this.ground ? 'run' : 'jump', G.t + this.ph, dt, this.v || 20); if (Race.hold > 0) R.rotation.y = 0;
    this.tag.position.set(x, this.y + 2.75, -r); this.tag.material.opacity = clamp((95 - r) / 30, 0, 1) * clamp((r + 7) / 4, 0, 1); if (this.boost > 0) { FX.glow(x, this.y + .7, -r + .8, 2.6, YEL, .8); for (let i = 0; i < 4; i++) FX.glow(x, this.y + .6, -r + 1.2 + i * .7, 1.5 - i * .3, ORA, .8 - i * .18); } if (this.ground && this.y < .2 && Race.hold <= 0 && Math.random() < .35) parts.emit(x + rnd(-.3, .3), .1, -r + .3, rnd(-1.4, 1.4), rnd(1, 3), rnd(1, 4), U.uFoam.value, rnd(.05, .1), .4);
  }
}
const Race = {
  active: false, V: 25, LEN: 1500, t: 0, hold: 0, said: 0, boost: 0, slow: 0, pads: [], bots: [], looks: {}, nextPad: 0, place: 1, hits: 0, gates: null, over: false, making: [], seed: '', online: false, ranked: false, showT: 0, quitT: -1e9,
  intro() {  const r = save.race; $('c-mejor').textContent = r.best ? clock(r.best) : 'Sin tiempo'; $('c-ganadas').textContent = fmt(r.wins); $('c-corridas').textContent = fmt(r.runs); },
  play({ seed = Math.random().toString(36).slice(2, 10), online = false, ranked = false, rivals = null } = {}) { this.stop(online); Daily.stop(); Object.assign(this, { active: true, seed, online, ranked, rivals }); if (ranked) Rank.begin(); Daily.rT = Daily.rng('pista' + seed); Daily.rR = Daily.rng('mapa' + seed); G.state = 'over'; startRun(); if (online) { P.lane = [-1, 0, 1, 0][Online.slot]; P.x = P.lane * LANE; G.dist = 0; } G.best0 = 0; G.letterD = G.powerD = 1e9; $('toast').classList.remove('go'); $('hint').classList.remove('go'); },
  /* después de reiniciar el mundo y antes de generar la pista */
  prep() {
    if (!this.active) return; Gear.clear(); Boss.nextD = Events.nextD = Xmas.nextD = Fork.nextD = Rocket.nextD = Rocket.fuelD = Caja.nextD = 1e9; Object.assign(this, { t: 0, hold: 2.7, said: -1, boost: 0, slow: 0, pads: [], nextPad: 60, place: 4, hits: 0, over: false, after: 0 });
    Daily.gateMesh(); if (!this.gates) this.gates = [0, 1].map(() => { const m = new T.Mesh(Daily.meta.geometry, MAT); m.frustumCulled = false; m.castShadow = true; world.add(m); return m; }); this.gates[0].position.z = -7; this.gates[1].position.z = -this.LEN; this.gates.forEach(m => { m.visible = true; }); heron.z = 13;
    if (this.online) { this.making = []; this.bots = Online.grid(); this.making = []; $('h-carrera').hidden = false; this.strip(); return; }
    this.making = []; const s = shuffle(SKINS.filter(k => k.id !== save.skin && !k.season && !k.canes && !k.shine && !k.rank && !k.pase && !k.todo && !k.admin)).slice(0, 3), n = shuffle(BOT_NAMES.slice()); this.bots = this.rivals ? this.rivals.map((q, i) => new Racer(q.skin, q.name, i)) : s.map((k, i) => new Racer(k, n[i], i)); this.making = []; P.lane = 0; $('h-carrera').hidden = false; this.strip();
  },
  stop(keep) { if (!keep) Online.leave(); this.online = false; for (const b of this.bots) b.free(); this.bots = []; this.pads.forEach(p => Pool.put(p.m)); this.pads = []; this.active = false; if (this.ranked && !this.over) Rank.quit(); this.ranked = false; Gear.clear(); this.hold = 0; this.boost = 0; if (this.gates) this.gates.forEach(m => { m.visible = false; }); this.bar(); $('h-carrera').hidden = true; $('despega').className = ''; },
  /* mientras la pestaña estuvo escondida la carrera siguió: el reloj y los bots avanzan, tú no */
  missed(s) { if (!this.active || !this.ranked || this.online || this.over || G.state !== 'play') return; const h = Math.min(Math.max(0, this.hold), s); this.hold -= h; s -= h; const v0 = this.V * Math.min(1.12, 1 + this.t * .0022), t = this.t; this.t += s; for (const b of this.bots) { if (b.done) continue; const v = v0 * b.skill, need = (this.LEN - b.d) / v; b.d += v * s; if (need <= s) b.done = t + need; } },
  /* abandonar pide dos toques y cuenta como llegar último */
  giveUp() { if (!this.active || !this.ranked || this.over || G.state !== 'play') return; const n = performance.now(); if (!(n - this.quitT < 3000)) { this.quitT = n; hint('Toca otra vez para abandonar: cuenta como llegar último', 1); return; } this.quitT = -1e9; const a = Rank.cups(); toMenu(); const lost = a - Rank.cups(); Menu.say(lost ? `Abandonaste: perdiste ${lost} copas` : 'Abandonaste la carrera'); },
  bar() { const r = this.active && this.ranked; $('b-pausa').hidden = r; $('b-rendir').hidden = !r; },
  strip() { this.bar(); const css = c => `<i style="background:${c}"></i>`; $('c-pista').innerHTML = this.bots.map(b => css(b.skin.skin)).join('') + '<i class="yo"></i>'; },
  /* el reloj sigue para los que todavía no llegaron */
  now() { return this.online ? (performance.now() - Online.go) / 1000 : this.t + (this.over ? this.after : 0); },
  /* qué tan duros son los bots, de 0 a 1: en el competitivo según tus copas, en práctica según lo que ya ganaste */
  level() { return this.ranked ? clamp(.2 + Rank.cups() / 700, 0, 1) : clamp(.3 + save.race.wins * .06, 0, 1); },
  speed() { return this.V * Math.min(1.12, 1 + this.t * .0022) * (this.boost > 0 ? 1.42 : 1) * (this.slow > 0 ? .58 : 1) * Gear.pace(); },
  /* aceleradores: siempre en un pedazo libre de la pista; a veces hay dos para elegir */
  pad() { const d = G.spawnD; if (!this.active || d < this.nextPad || d > this.LEN - 40) return; const l = shuffle([-1, 0, 1]).slice(0, Math.random() < .3 ? 2 : 1); for (const q of l) { const m = Pool.get('o:acelerador'); m.position.set(q * LANE, .02, -(d + 4)); this.pads.push({ lane: q, d: d + 4, m, by: new Set() }); } coinLine(l[0], d + 9, 5); this.nextPad = d + rnd(62, 120); G.spawnD = d + 16; },
  step(dt) {
    if (!this.active || this.over) return false;
    if (this.hold > 0) { if (this.online) this.hold = (Online.go - performance.now()) / 1000 + .6; else this.hold -= dt; const n = this.hold > 2.7 ? 0 : this.hold > 2 ? 1 : this.hold > 1.3 ? 2 : this.hold > .6 ? 3 : 4; if (n !== this.said) { this.said = n; const e = $('despega'); e.textContent = n === 4 ? '¡YA!' : n ? 4 - n : 'Prepárate'; e.classList.toggle('grande', n === 4 || !n); replay(e, 'va'); Sound.count(n); } heronShow = 0; if (n < 4) return true; }
    this.t = this.online ? Math.max(0, (performance.now() - Online.go) / 1000) : this.t + dt; this.boost = Math.max(0, this.boost - dt); this.slow = Math.max(0, this.slow - dt); P.chase = 0; heronShow = 0; Gear.step(dt); for (const b of this.bots) b.step(dt);
    for (const p of this.pads) if (!p.by.has(this) && Math.abs(p.d - G.dist) < 2.4 && Math.abs(P.x - p.lane * LANE) < 1.3 && P.y < .9) { p.by.add(this); this.boost = Math.min(2.6, this.boost + 1.6); this.slow = 0; stats.pads = (stats.pads || 0) + 1; Sound.zoom(); for (const q of [4, 7]) FX.wave(P.x, P.y + .9, G.dist, q > 5 ? YEL : PNK, q, .4, HALO); parts.burst(P.x, P.y + .4, 0, C_GOLD, 22, 6, .11, .6); }
    this.place = 1 + this.bots.filter(b => b.done || b.d > G.dist).length; if (G.dist >= this.LEN) this.end(); return false;
  },
  /* un choque solo frena: se pierde impulso y un momento de velocidad */
  bump() { this.hits++; this.boost = 0; this.slow = 1.15; P.grace = 1.5; P.chase = 0; P.stumble = 0; G.shake = .4; Combo.reset(); Sound.play('bump'); parts.burst(P.x, P.y + .6, -.2, C_PARTY, 18, 5); clearAhead(9); hint('¡Golpe! Pierdes velocidad'); },
  end() {
    this.over = true; const me = this.t, pl = this.place, r = save.race, rec = !r.best || me < r.best; this.mine = me; if (this.online && this.bots.some(b => b instanceof Remote && !b.bot && !b.gone)) save.tot.online = (save.tot.online || 0) + 1;
    r.runs++; if (pl === 1) { r.wins++; stats.carreras1 = (stats.carreras1 || 0) + 1; } if (rec) r.best = +me.toFixed(2); const p = RACE_PRIZE[pl]; stats.coins += p; if (pl === 1) save.letters++; G.score = 0; finish(true); this.gates[0].visible = false;
    $('c-titulo').textContent = pl === 1 ? '¡Ganaste la carrera!' : `Llegaste ${['', '', 'segundo', 'tercero', 'cuarto'][pl]}`; $('c-tiempo').textContent = clock(me); $('c-record').textContent = rec ? '¡Es tu mejor tiempo!' : `Tu mejor tiempo: ${clock(r.best)}`; this.table(); $('c-premio').innerHTML = `${icon('flor')}<b>+${p}</b>${pl === 1 ? `${icon('carta')}<b>+1</b>` : ''}`;
    Sound.play(pl < 3 ? 'mission' : 'letter'); if (pl === 1) parts.burst(P.x, P.y + 2, -3, C_PARTY, 80, 10, .16, 1.5); Rank.result(this.ranked ? Rank.end(pl) : null); show('llegada');
  },
  /* resultados: en las carreras online se actualizan a medida que llegan los demás */
  table() {
    const me = this.mine, rows = [{ n: 'Tú', t: me, me: 1, c: skinOf(save.skin).skin }, ...this.bots.map(b => ({ n: b.name, t: b.done || (b instanceof Remote && b.live ? 1e6 - b.d : me + Math.max(.2, (this.LEN - b.d) / (this.V * b.skill))), c: b.skin.skin, bot: b.bot || b.gone }))].sort((a, b) => a.t - b.t);
    const html = rows.map((q, i) => `<li class="${q.me ? 'yo' : ''}"><b>${PLACE[i + 1]}</b><i style="background:${q.c}"></i><span>${q.n}</span><em>${q.t > 9e5 ? 'En camino…' : clock(q.t)}</em></li>`).join(''); if (html !== this.html) { this.html = html; $('c-tabla').innerHTML = html; }
  },
  draw(dt) {
    if (!this.active) return; if (this.over && this.online && (this.showT -= dt) <= 0) { this.showT = .4; this.table(); } const t = G.t; if (this.over) { this.after += dt; for (const b of this.bots) b.step(dt); } for (const b of this.bots) b.draw(dt); Gear.draw(dt); if (G.state === 'menu') return;
    for (let i = this.pads.length - 1; i >= 0; i--) { const p = this.pads[i], r = p.d - G.dist, x = p.lane * LANE; if (r < -10 && this.bots.every(b => b.d > p.d + 3)) { Pool.put(p.m); this.pads.splice(i, 1); continue; } p.m.visible = r < VIEW; if (r < -6 || r > 80) continue; FX.add(x, .2, -r, 3.6, 7.5, FLAT, CYA, .5); for (let j = 0; j < 4; j++) { const q = (t * 2.2 + j / 4) % 1; FX.add(x, .3 + q * .4, -r + 3 - q * 7, 1.9, .9, FLAT, YEL, Math.sin(q * Math.PI) * 1.2); } FX.add(x, 0, -r, 1.7, 4.5, BEAM, CYA, .28); }
    if (this.boost > 0 && G.state === 'play') { const k = Math.min(1, this.boost * 2); for (let i = 0; i < 18; i++) { const q = (t * 2.4 + i * .37) % 1, s = i % 2 ? 1 : -1; FX.add(P.x + s * (1.6 + i * 1.7 % 5), P.y + .4 + i * 1.3 % 4, -26 + q * 30, .12, .12, GLOW, WHT, k); } FX.glow(P.x, P.y + .6, .9, 3, ORA, .8 * k); for (let i = 0; i < 6; i++) FX.glow(P.x + rnd(-.1, .1), P.y + .55, 1 + i * .55, 1.7 - i * .22, i < 2 ? YEL : ORA, (1 - i * .14) * k); }
    if (G.state === 'play' && document.body.dataset.view === 'hud') { const txt = PLACE[this.place]; if (txt !== this.txt) { const up = this.was > this.place; this.was = this.place; this.txt = txt; $('c-puesto').textContent = txt; $('c-puesto').className = 'p' + this.place; if (up && this.t > 1) { replay($('c-puesto'), 'sube'); Sound.play('letter'); } } $('c-reloj').textContent = clock(this.t); const e = $('c-pista').children, all = [...this.bots.map(b => b.d), G.dist]; all.forEach((d, i) => { e[i].style.left = clamp(d / this.LEN * 100, 0, 100).toFixed(1) + '%'; }); const left = this.LEN - G.dist; if (left < 120) for (const k of [-1, 1]) FX.add(k * 4.6, 0, -left, 1.6, 20, BEAM, YEL, .5); }
  }
};
{ const add = Route.add; Route.add = function () { if (!Race.active) { add.call(this); return; } const w = save.world; if (!this.legs.length) { save.world = -1; this.once = undefined; } Daily.run('R', () => add.call(this)); save.world = w; const l = this.legs[this.legs.length - 1]; l.m = true; l.b = Math.min(l.b, l.a + 520); }; }
Sound.zoom = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.hiss(t, .7, { f: 700, to: 4200, vol: .3, q: .7 }); this.tone(180, t, .55, { to: 980, vol: .16, type: 'sawtooth' }); };

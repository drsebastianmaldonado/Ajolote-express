'use strict';
/* Extras: eventos sorpresa, racha, cofre diario y álbum de postales. */

/* Colibrí dorado que hay que seguir de carril en carril */
function makeBird() {
  const root = new T.Group(), gold = C3('#ffc42e'), green = C3('#12b58a'), dark = C3('#24142b');
  joint(root, [0, 0, 0], b => {
    b.sculpt((x, y, z) => fuse(ell(x, y, z, 0, 0, 0, .17, .18, .3), ell(x, y, z, 0, .16, -.28, .13, .13, .14), .1), (x, y, z) => [...(z < -.2 && y < .12 ? C3('#ff3f7f') : mix3(gold, green, sstep(-.02, .12, y))), .35], [-.24, -.26, -.48], [.24, .36, .36], .022);
    b.tube([[0, .15, -.4], [0, .13, -.62], [0, .09, -.84]], .022, .006, '#24142b', '#24142b', { seg: 5, rad: 5 });
    for (const k of [-1, 1]) { b.orb([k * .09, .2, -.35], [.03, .03, .03], [0, 0, 0], () => dark, 10); b.tube([[k * .03, -.03, .24], [k * .07, -.08, .45], [k * .14, -.14, .7]], .05, .015, '#12b58a', '#ffc42e', { seg: 5, rad: 6, flat: .5, glow0: .3, glow1: .6 }); }
  });
  const wings = [-1, 1].map(k => joint(root, [k * .12, .08, -.06], b => { for (let i = 0; i < 4; i++) b.tube([[0, 0, i * .05], [k * .3, .03, i * .1 - .06], [k * (.66 - i * .09), 0, i * .15 - .08]], .04, .01, '#12b58a', '#fff0a8', { seg: 5, rad: 5, bulge: .03, glow0: .3, glow1: .7 }); }));
  root.visible = false; root.scale.setScalar(1.5); scene.add(root); return { root, wings };
}

const Events = {
  id: '', left: 0, dur: 1, nextD: 380, tick: 0, catch: 0, bird: null, x: 0, lane: 0, turn: 0, last: '',
  INFO: { turbo: ['¡Corriente turbo!', 'Vas rapidísimo y rompes todo', 6], lluvia: ['¡Lluvia de flores!', 'Recoge todas las que puedas', 8], colibri: ['¡Colibrí dorado!', 'Ponte en su carril para atraparlo', 13] },
  reset() { if (!this.bird) this.bird = makeBird(); Object.assign(this, { id: '', left: 0, nextD: rnd(260, 520), catch: 0 }); P.turbo = 0; this.bird.root.visible = false; },
  start(id) {
    const [title, text, dur] = this.INFO[id]; Object.assign(this, { id, left: dur, dur, tick: 0, catch: 0, last: id, lane: P.lane, x: P.x, turn: 1.2 });
    toast(title); hint(text, id === 'patos'); Sound.play('power'); if (id === 'turbo') { P.turbo = dur; P.chase = 0; heronShow = 0; } $('t-evento').firstElementChild.textContent = { turbo: 'Turbo', lluvia: 'Lluvia de flores', colibri: 'Colibrí atrapado' }[id];
  },
  end() { if (this.id === 'turbo') { P.turbo = 0; P.grace = Math.max(P.grace, 1.3); } this.id = ''; this.left = 0; this.nextD = G.dist + lejos(rnd(480, 720)); },
  step(dt) {
    if (!this.id) {
      if (G.dist < this.nextD || Boss.on || P.flying || Mech.near()) return;
      if (Boss.nextD - G.dist < 300 && Boss.nextD > G.dist - 400) { this.nextD = G.dist + 60; return; }
      this.start(pick(Object.keys(this.INFO).filter(k => k !== this.last))); return;
    }
    if (Boss.on || P.flying) { this.end(); return; }
    this.left -= dt; this.tick += dt;
    if (this.id === 'turbo') {
      P.grace = Math.max(P.grace, .25);
      for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i], r = rel(o); if (o.type === 'small' && r < 1.3 && r > -.6 && Math.abs(P.x - o.lane * LANE) < 1.35 && P.y < 1.5) { parts.burst(o.lane * LANE, .9, -r, C_WOOD, 16, 8, .2); Sound.play('pop'); G.shake = .16; G.score += 40 * mult(); freeObs(o); obs.splice(i, 1); } }
    } else if (this.id === 'lluvia' && this.tick > .3) {
      this.tick = 0; const l = pick([-1, 0, 1]), d = G.dist + rnd(48, 74);
      const roof = obs.some(o => o.type === 'barge' && o.lane === l && rel(o) < d - G.dist + 7 && rel(o) + o.L > d - G.dist - 2); for (let i = 0; i < 4; i++) { coins.push({ x: l * LANE, y: (roof ? BARGE_H : 0) + .75, d: d + i * 1.8, f: 0, fall: 1 }); }
    } else if (this.id === 'colibri') {
      if ((this.turn -= dt) <= 0) { this.turn = rnd(.9, 1.7); this.lane = this.lane === 0 ? pick([-1, 1]) : pick([0, 0, -this.lane]); Sound.play('lane'); }
      if (Math.abs(P.x - this.x) < 1.15) { this.catch += dt; if (Math.random() < .3) parts.emit(this.x, 2, -8, rnd(-1, 1), rnd(0, 2), 5, pick(C_GOLD), .08, .5, 2); }
      if (this.catch >= 3.2) { const n = 60; stats.coins += n; G.score += 800 * baseMult(); save.birds = (save.birds || 0) + 1; toast('¡Atrapado! +60 flores'); Sound.play('mission'); parts.burst(this.x, 2, -8, C_GOLD, 46, 8, .16, 1); this.end(); return; }
    }
    if (this.left <= 0) { if (this.id === 'colibri') hint('El colibrí se escapó, pero volverá'); this.end(); }
  },
  /* valor de la barra: tiempo restante, o cuánto llevas atrapado del colibrí */
  bar() { return this.id === 'colibri' ? Math.max(.02, this.catch / 3.2) : this.left / this.dur; },
  draw(dt) {
    const b = this.bird.root, on = this.id === 'colibri'; b.visible = on && G.state !== 'menu';
    if (on) { this.x = damp(this.x, this.lane * LANE, 7, dt); const y = 1.9 + camY * .9 + Math.sin(G.t * 5) * .22; b.position.set(this.x, y, -8 + Math.sin(G.t * 2) * .6); b.rotation.set(Math.sin(G.t * 5) * .1, (this.lane * LANE - this.x) * -.35, (this.x - this.lane * LANE) * .3); this.bird.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(G.t * 58) * .95; }); }
    if (P.turbo > 0 && G.state === 'play') for (let i = 0; i < 2; i++) { parts.emit(rnd(-5, 5), rnd(.3, 5) + P.y, -26, 0, 0, 46, C_PARTY[3], .07, .7, 0); parts.emit(P.x + rnd(-.4, .4), P.y + rnd(.1, 1.3), .4, rnd(-1, 1), rnd(0, 1.5), rnd(6, 11), pick(C_GOLD), .12, .4, 0); }
    for (const c of coins) if (c.fall > 0) c.fall = Math.max(0, c.fall - dt * 1.5);
  }
};

/* ---------- Racha: obstáculos pasados limpiamente ---------- */
const Combo = {
  n: 0,
  add() { this.n++; stats.combo = Math.max(stats.combo || 0, this.n); G.score += 10 * Math.min(this.n, 20) * mult(); const e = $('h-racha'); e.hidden = this.n < 2; e.textContent = 'Racha ' + this.n; if (this.n > 1) replay(e, 'pop'); if (this.n % 10 === 0) { stats.coins += this.n; hint(`¡Racha de ${this.n}! +${this.n} flores`); Sound.play('letter'); } },
  reset() { this.n = 0; $('h-racha').hidden = true; }
};

/* ---------- Cofre diario ---------- */
const today = (shift = 0) => { const d = new Date(); d.setDate(d.getDate() + shift); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
const PRIZES = [[100, '100 flores'], [150, '150 flores'], [200, '200 flores y 1 tabla', 'bubbles', 1], [250, '250 flores'], [300, '300 flores y 1 carta', 'letters', 1], [400, '400 flores y 1 tabla', 'bubbles', 1], [800, '800 flores y 2 cartas', 'letters', 2]];
const Chest = {
  ready: () => save.chest.day !== today(),
  /* día de la semana de premios que toca abrir: se reinicia si se pierde un día */
  slot: () => save.chest.day === today() ? (save.chest.streak - 1) % 7 : save.chest.day === today(-1) ? save.chest.streak % 7 : 0,
  draw(msg) {
    const can = this.ready(), s = this.slot();
    $('c-list').innerHTML = PRIZES.map((p, i) => `<li class="${i < s || (!can && i === s) ? 'ok' : i === s ? 'hoy' : ''}"><b>Día ${i + 1}</b>${icon(p[2] === 'letters' ? 'carta' : p[2] ? 'tabla' : 'flor')}<span>${p[0]}</span></li>`).join('');
    $('c-msg').textContent = msg || (can ? `Hoy te tocan ${PRIZES[s][1]}.` : 'Ya abriste el de hoy. Vuelve mañana por el siguiente.'); $('c-abrir').hidden = !can; $('cofre-dibujo').classList.toggle('abierto', !can);
  },
  open() {
    if (!this.ready()) return; const s = this.slot(), p = PRIZES[s]; save.chest = { day: today(), streak: s === 0 ? 1 : save.chest.streak + 1 }; save.coins += p[0]; if (p[2]) save[p[2]] += p[3]; store(); Sound.play('mission'); this.draw(`¡Ganaste ${p[1]}!`); parts.burst(0, 1.2, 0, C_PARTY, 40, 5);
  }
};

/* ---------- Álbum de postales: una por mundo; tocar una elige dónde empezar ---------- */
const Album = {
  art(z) { const p = PALS[ZONES[z].pal], css = c => '#' + c.clone().convertLinearToSRGB().getHexString(); return `radial-gradient(circle at 70% 38%,${css(p.sun)} 0 13%,transparent 14%),radial-gradient(ellipse at 25% 78%,${css(p.mount)} 0 34%,transparent 35%),radial-gradient(ellipse at 85% 82%,${css(p.mount)} 0 28%,transparent 29%),linear-gradient(${css(p.top)},${css(p.mid)} 45%,${css(p.hor)} 68%,${css(p.shal)} 69%,${css(p.deep)})`; },
  visit(z) { if (Race.active || save.cards.includes(z)) return; save.cards.push(z); if (save.cards.length > 1) { save.coins += 100; hint('Postal nueva para tu álbum: +100 flores'); Sound.play('letter'); } store(); },
  draw() {
    const css = c => '#' + c.clone().convertLinearToSRGB().getHexString();
    const card = (w, on, has, bg, name) => `<li><button data-world="${w}" ${has ? '' : 'disabled'} aria-pressed="${on}"><i style="background:${bg}"></i><span>${name}</span></button></li>`;
    $('a-list').innerHTML = card(-1, save.world < 0, true, 'conic-gradient(from 45deg,#ff5d8f,#ffc42e,#35cfc0,#1c8fd0,#7c3fa0,#ff5d8f)', 'Al azar') + ZONES.map((w, z) => {
      if (seasonal(z) || z >= LUNA) return ''; // los mundos de temporada van y vienen: no tienen postal
      const has = save.cards.includes(z) && Town.isOpen(z);
      return card(z, save.world === z, has, has ? this.art(z) : '#23173f', has ? w.name : Town.isOpen(z) ? 'Por descubrir' : 'Cerrado');
    }).join('');
    $('a-msg').textContent = `Tienes ${save.cards.length} de ${TOWN_ORDER.length} postales. Toca una para empezar ahí. Los mapas cerrados se abren construyendo en el pueblo.`;
  }
};

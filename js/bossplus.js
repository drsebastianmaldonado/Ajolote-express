'use strict';
/* Segunda capa de la pelea: jefa más grande y expresiva, ataques nuevos (rayos, ráfaga y embestida),
   esquives justos con premio, aturdimiento, avisos claros y cámara de batalla. */
Object.assign(WARN, { rayo: ['#ffe14a', 0], rafaga: ['#ff2f4b', 0] });
const AIM = { bolt: lin('#ffe14a'), shot: lin('#ff2f4b') };
const CUE = { ola: '¡Salta!', pluma: '¡Agáchate!', tuna: '¡Cambia de carril!', picada: '¡Viene hacia ti! Muévete', rayo: '¡Rayos! No te quedes quieto', rafaga: '¡Ráfaga! Sigue moviéndote' };
const CUE_AIR = { pluma: '¡Cambia de altura!', tuna: '¡Sal de la mira!' };
Sound.zap = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.hiss(t, .16, { f: 5200, to: 900, vol: .3, q: .7 }); this.tone(150, t, .28, { to: 38, vol: .26, type: 'sawtooth' }); };
Sound.punch = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.tone(170, t, .34, { to: 34, vol: .5 }); this.hiss(t, .2, { f: 1500, to: 200, vol: .34, q: .6 }); };
Sound.charge = function (d) { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.tone(130, t, d, { to: 420, vol: .07, type: 'sawtooth' }); };

const bossCore = {}; for (const k of ['init', 'reset', 'start', 'plan', 'planAir', 'fire', 'hit', 'hitAir', 'step', 'draw', 'weather', 'defeat', 'takeOff']) bossCore[k] = Boss[k];
Object.assign(Boss, {
  acts: [], left: 0, gap: 0, lunge: 0, recoil: 0, dizzy: 0, focus: 0, last: '', from: 0, fromT: -9, lane0: 0, cueNow: '', cueT: 0,
  init() {
    bossCore.init.call(this); const h = this.heron; h.root.scale.setScalar(3.15);
    h.wings.forEach(w => { w.rotation.order = 'ZXY'; w.scale.setScalar(1.32); });
    // rayos que caen sobre un carril: llegan al agua justo en el centro
    const mat = bendy(new T.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 'rayo');
    this.zaps = [0, 1, 2].map(n => { const b = new Geo(), p = []; for (let i = 0; i <= 11; i++) p.push([i === 11 ? 0 : Math.sin(i * 4.7 + n * 2.3) * .75, 24 - i * 2.2, Math.cos(i * 3.1 + n) * .3]); for (let i = 0; i < 11; i++) b.tube([p[i], p[i + 1]], .15, .12, '#ffffff', '#fff3b0', { seg: 1, rad: 5 }); for (const i of [4, 7, 9]) { const k = (i + n) % 2 ? 1 : -1, q = p[i]; b.tube([q, [q[0] + k * 1.1, q[1] - 1.2, 0], [q[0] + k * 1.5, q[1] - 2.9, 0]], .07, .01, '#ffffff', '#ffffff', { seg: 3, rad: 4 }); } const m = new T.Mesh(b.build(), mat); m.frustumCulled = false; m.visible = false; scene.add(m); return { m, t: 0 }; });
  },
  calmDown() { this.acts = []; this.left = 0; this.zaps.forEach(z => { z.m.visible = false; z.t = 0; }); },
  reset() { bossCore.reset.call(this); this.calmDown(); Object.assign(this, { lunge: 0, recoil: 0, dizzy: 0, focus: 0, last: '', fromT: -9, lane0: 0 }); this.cue(''); },
  start() { bossCore.start.call(this); this.calmDown(); this.lane0 = P.lane; this.last = ''; },
  z() { return 14.6 + Math.min(G.speed, 44) * .15; },
  /* Cartel corto con lo que hay que hacer */
  cue(s, good) { const e = $('jefe-aviso'); if (s === this.cueNow) return; this.cueNow = s; e.hidden = !s; e.classList.toggle('bien', !!good); e.textContent = s; if (s) replay(e, 'va'); },
  /* ---- Ataques nuevos ---- */
  special(list) {
    const id = pick(list.filter(q => q !== this.last)); this.last = id; this.n++;
    if (id === 'picada') { this.atk = { id, lanes: [P.lane], cells: [[P.lane, 0], [P.lane, 1]], warn: 1.05 }; this.tx = P.lane * LANE; this.phase = 'avisa'; this.t = 0; Sound.charge(1); return; }
    this.atk = { id, lanes: [], cells: [], warn: 1 }; this.phase = id; this.t = 0; this.acts = []; this.left = (id === 'rayo' ? 3 : 4) + Math.min(2, this.count); this.gap = .35; this.tx = 0; Sound.play('heron');
  },
  plan() { if (!this.air && this.n > 0 && Math.random() < .5) this.special(['rayo', 'rafaga', 'picada']); else { bossCore.plan.call(this); if (!this.air) Sound.charge(this.atk.warn); } },
  planAir() { if (this.n > 1 && Math.random() < .42) this.special(['rayo', 'rafaga']); else { bossCore.planAir.call(this); Sound.charge(this.atk.warn); } },
  fire() { if (!this.air && this.atk.id === 'picada') { this.phase = 'picada'; this.t = 0; this.lunge = 1; Sound.play('heron'); return; } bossCore.fire.call(this); this.lunge = 1; },
  hitAir() {
    if (this.air) { bossCore.hitAir.call(this); return; }
    if (this.phase === 'picada' && P.grace <= 0 && Math.abs(this.zz) < 1.5 && Math.abs(P.x - this.atk.lanes[0] * LANE) < 1.25) crash(true);
  },
  strikeLane(a) {
    const x = a.lane * LANE, z = this.zaps.find(q => q.t <= 0) || this.zaps[0]; z.t = .24; z.m.position.set(x, 0, -.6); z.m.scale.x = Math.random() < .5 ? 1 : -1; z.m.visible = true; this.flash = Math.max(this.flash, .22); G.shake = Math.max(G.shake, .22); Sound.zap();
    for (const q of [4, 8]) FX.waves.push({ x, y: .15, z: -.6, c: q > 4 ? YEL : WHT, size: q, life: .4, t: 0, mode: RING });
    for (let i = 0; i < 26; i++) parts.emit(x, this.air ? P.y : .3, -.6, rnd(-5, 5), rnd(2, 9), rnd(-4, 4), i % 3 ? U.uFoam.value : C_GOLD[0], rnd(.08, .2), .7, 10);
    if (Math.abs(P.x - x) < 1.05) { if (P.grace <= 0) crash(false); } else if (this.from === a.lane && G.t - this.fromT < .32) this.close();
  },
  throwAt(a) {
    const m = Pool.get('o:tuna'), r = this.zz - 2; m.position.set(this.x, this.y + 4, -(G.dist + r)); obs.push({ type: 'small', ...OBST.tuna, id: 'tuna', lane: a.lane, ...(this.air ? { row: a.row, r0: r } : {}), d: G.dist + r, r, proj: true, m }); this.lunge = .8; this.ringAt(MAG, 8, .3); Sound.play('slide');
  },
  /* Esquivar en el último instante da puntos y acerca la próxima flor bomba */
  close() { const n = 60 * baseMult(); G.score += n; this.bombT -= .8; this.slow = Math.max(this.slow, .1); this.cue(`¡Por poco! +${n}`, true); this.cueT = .9; FX.waves.push({ x: P.x, y: P.y + .9, z: 0, c: ICE, size: 5, life: .35, t: 0, mode: HALO }); Sound.play('pop'); },
  hit() {
    const busy = ['picada', 'vuelve', 'sube'].includes(this.phase); this.recoil = 1; Sound.punch(); bossCore.hit.call(this); if (this.phase === 'huye') { this.calmDown(); return; }
    if (this.phase === 'sube') { this.calmDown(); return; }
    coinLine(P.lane, G.dist + 24, 6, (this.air ? AIR[P.row] : 0) + .75);
    if (!busy) { this.calmDown(); this.hideMarks(); this.phase = 'pausa'; this.t = -.8; this.dizzy = 1.6; } // aturdida: un respiro para el jugador
    if (this.hp === 1) hint('¡Un golpe más!');
  },
  defeat() { this.calmDown(); this.cue(''); bossCore.defeat.call(this); Sound.punch(); },
  takeOff() { this.calmDown(); this.dizzy = 0; bossCore.takeOff.call(this); this.bar(); },
  weather(dt) { bossCore.weather.call(this, dt); const m = this.mood; if (m < .01) return; key.intensity *= lerp(1, .74, m); hemi.intensity *= lerp(1, .66, m); skyU.uMid.value.multiplyScalar(lerp(1, .72, m)); U.uHor.value.multiplyScalar(lerp(1, .8, m)); scene.fog.color.copy(U.uHor.value); },
  step(dt) {
    if (P.down > 0) P.down = Math.max(0, P.down - dt);
    if (this.on && P.lane !== this.lane0) { this.from = this.lane0; this.lane0 = P.lane; this.fromT = G.t; }
    bossCore.step.call(this, dt); if (!this.on || G.state !== 'play') return;
    if (this.phase === 'picada' && !this.air && this.zz < 5 && this.zz > -4) for (let i = 0; i < 2; i++) parts.emit(this.x + rnd(-1.6, 1.6), .2, -this.zz, rnd(-4, 4), rnd(3, 7), 3, U.uFoam.value, rnd(.12, .26), .6);
    if (this.phase === 'rayo' || this.phase === 'rafaga') {
      const bolt = this.phase === 'rayo';
      if (this.left > 0 && (this.gap -= dt) <= 0) { this.left--; this.gap = bolt ? .56 : .5; this.acts.push({ lane: P.lane, row: P.row, t: 0, w: bolt ? .8 : .5, bolt }); this.tx = P.lane * LANE * .5; }
      for (let i = this.acts.length - 1; i >= 0; i--) { const a = this.acts[i]; if ((a.t += dt) < a.w) continue; this.acts.splice(i, 1); a.bolt ? this.strikeLane(a) : this.throwAt(a); if (G.state !== 'play') return; }
      if (!this.left && !this.acts.length) { this.phase = 'pausa'; this.t = 0; }
    }
    for (const o of obs) if (o.proj && !o.near && o.r < -.5) { o.near = true; if (o.id === 'tuna' && o.row === undefined && o.lane === this.from && o.lane !== P.lane && G.t - this.fromT < .4) this.close(); }
  },
  draw(dt, moved) {
    if (G.state === 'dead' && (this.phase === 'rayo' || this.phase === 'rafaga')) { this.calmDown(); this.phase = 'pausa'; this.t = -.8; }
    bossCore.draw.call(this, dt, moved); const t = G.t, fight = this.on && this.phase !== 'huye';
    for (const z of this.zaps) if (z.t > 0) { z.t -= dt; z.m.visible = z.t > 0 && (z.t > .16 || Math.random() > .35); const p = z.m.position; FX.glow(p.x, .6, p.z, 4, YEL, z.t * 2.4); FX.add(p.x, 0, p.z, 1.5, 22, BEAM, ICE, z.t * 2.2); }
    this.focus = damp(this.focus, fight ? 1 : 0, 2.4, dt); this.lunge = Math.max(0, this.lunge - dt * 2.6); this.recoil = Math.max(0, this.recoil - dt * 1.5); this.dizzy = Math.max(0, this.dizzy - dt);
    // cartel de aviso
    const id = this.atk && this.atk.id, warn = this.phase === 'avisa', own = this.phase === 'rayo' || this.phase === 'rafaga';
    if ((this.cueT -= dt) <= 0) this.cue(fight && G.state === 'play' && (warn || own) ? (this.air && CUE_AIR[id]) || CUE[id] : '');
    if (!this.on) return;
    const h = this.heron, r = h.root, dive = this.phase === 'picada', flee = this.phase === 'huye', kick = Math.sin(Math.min(1, this.recoil) * Math.PI * .5) * this.recoil;
    // peso del cuerpo: se lanza al atacar, sale despedida al recibir un golpe y se tambalea
    if (!flee) { r.position.z += this.lunge * 1.6 - kick * 4.5; r.position.y += (this.air ? -.6 : 0) + kick * 1.3; r.rotation.x += this.lunge * .34 - kick * .75; if (this.dizzy > 0) r.rotation.z += Math.sin(t * 9) * .16 * Math.min(1, this.dizzy); }
    if (dive) r.position.y += sstep(3.5, -5, this.zz) * (this.air ? 7 : 12); // pasa por encima de la cámara
    const rage = this.air || this.hp <= this.max / 2, flap = Math.sin(t * (rage ? 10 : 7.5));
    h.wings.forEach((w, i) => { const k = i ? 1 : -1, show = warn && !dive, big = show && id !== 'tuna';
      const tilt = dive ? .25 : this.dizzy > 0 ? 1.35 : big ? -1.25 : show || own ? -1 : 1.02 + flap * .22 - this.lunge * 1.1, lift = dive ? 1.15 : this.dizzy > 0 ? -.75 : big ? .62 + Math.sin(t * 24) * .05 : show || own ? .42 + Math.sin(t * 15) * .09 : .22 + flap * .42;
      w.rotation.x = damp(w.rotation.x, tilt, 13, dt); w.rotation.z = damp(w.rotation.z, k * lift, 16, dt); w.rotation.y = damp(w.rotation.y, k * this.lunge * .7, 14, dt); });
    if (this.dizzy > 0) h.head.rotation.z = Math.sin(t * 7) * .3; else h.head.rotation.z = damp(h.head.rotation.z, Math.sin(t * 1.3) * .08, 8, dt); h.head.rotation.x += this.lunge * .5;
    const p = r.position, tops = this.y + 8.6;
    if (this.dizzy > 0) for (let i = 0; i < 5; i++) { const a = t * 5 + i * TAU / 5, X = p.x + Math.cos(a) * 2, Z = p.z + 1 + Math.sin(a) * 1.2; FX.glow(X, tops + Math.sin(a * 2) * .2, Z, 1.2, YEL, 1); FX.add(X, tops, Z, 1.3, .16, GLOW, WHT, .9); FX.add(X, tops, Z, .16, 1.3, GLOW, WHT, .9); }
    // contraluz detrás de ella para recortar la silueta
    if (!flee) { FX.add(p.x, this.y + 5, p.z - 3, 24, 24, GLOW, rage ? MAG : VIO, .34); FX.add(p.x, this.y + 5.6, p.z - 2.5, 13 + Math.sin(t * 2) * .6, 13 + Math.sin(t * 2) * .6, HALO, rage ? ORA : ICE, .16); for (let i = 0; i < 5; i++) FX.add(p.x + (i - 2) * 3.4 + Math.sin(t * .8 + i) * .7, this.y - 2, p.z - 5, 2.2, 22, BEAM, rage ? MAG : VIO, .17); }
    // el aleteo levanta agua y, con poca vida, suelta humo y chispas
    if (!this.air && !flee && this.phase !== 'entra' && !dive) { if (Math.random() < .6) { const a = rnd(0, TAU); parts.emit(p.x + Math.cos(a) * 1.6, .15, p.z + Math.sin(a) * 1.6, Math.cos(a) * rnd(3, 6), rnd(1, 3.5), Math.sin(a) * 4, U.uFoam.value, rnd(.1, .22), .6); } const q = (t * 1.6) % 1; FX.add(p.x, .12, p.z, 3 + q * 9, 3 + q * 9, RING, ICE, (1 - q) * .7); }
    if (rage && !flee && Math.random() < .3) { parts.emit(p.x + rnd(-1.2, 1.2), this.y + rnd(4, 7), p.z, rnd(-.6, .6), rnd(1.5, 3), 1, SMOKE, rnd(.18, .34), 1, -.8); parts.emit(p.x + rnd(-1.5, 1.5), this.y + rnd(3, 7), p.z + .5, rnd(-3, 3), rnd(1, 5), rnd(0, 4), pick(C_GOLD), .09, .7, 6); }
    // miras de los ataques nuevos: se cierran sobre el carril
    if (own && G.state === 'play') for (const a of this.acts) {
      const k = clamp(a.t / a.w, 0, 1), c = a.bolt ? YEL : RED, q0 = a.bolt ? AIM.bolt : AIM.shot, x = a.lane * LANE;
      if (this.air) for (const q of this.cells) if (q.l === a.lane && (a.bolt || q.row === a.row)) { q.g.visible = true; q.mat.opacity = .95; q.fill.opacity = .12 + .2 * k; q.mat.color.copy(q0); q.fill.color.copy(q0); q.g.children[0].scale.setScalar(1.35 - .35 * k); FX.add(q.g.position.x, q.g.position.y, q.g.position.z, 3.6 - k, 3.6 - k, HALO, c, .9); }
      if (!this.air) { const m = this.marks[a.lane + 1], u = m.material.uniforms; m.visible = true; u.c.value.copy(q0); u.m.value = 0; u.p.value = k; FX.add(x, .14, -.6, 6.5 - k * 3.6, 6.5 - k * 3.6, RING, c, 1); FX.add(x, .12, -.6, 3, 3, FLAT, c, .3 + k * .7); }
      if (a.bolt) { FX.add(x, 0, -.6, .3 + k * .4, 20, BEAM, c, .12 + k * .28); FX.glow(x, 15, -.6, 2 + k * 4, c, k); }
    }
  },
  /* Cámara de batalla: encuadra a la jefa sin perder de vista los carriles */
  cam(a, l) {
    this.fallCam = damp(this.fallCam || 0, Fall.active() ? 1 : 0, 4, 1 / 60); if (this.fallCam > .01) { const q = this.fallCam; a.y -= q * .9; a.z -= q * .7; a.x += calm ? 0 : q * 2.1; l.y -= q * .9; l.z += q * 3; } // de costado y cerca, para ver la caída y cómo se levanta
    const f = this.focus; a.z += f * .9; a.y += f * .25; l.y += f * 1.15; if (calm || !this.on) return;
    if (this.phase === 'entra') { const k = Math.sin(clamp((this.t - .5) / 1.7, 0, 1) * Math.PI); a.y -= k * 1.1; a.z -= k * .8; l.y += k * 1.3; }
    if (this.phase === 'huye' && this.boom > 0) { const k = Math.sin(clamp(this.boom / 1.7, 0, 1) * Math.PI) * (this.air ? .3 : .55); l.lerp(new V3(this.x, this.y + 4, -this.zz), k * .7); a.x += k * 2.6; a.z -= k * 3; }
  }
});

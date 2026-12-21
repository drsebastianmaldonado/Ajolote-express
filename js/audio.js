'use strict';
/* Sonido: música original y efectos, sintetizados en vivo con Web Audio. */
const Sound = {
  ctx: null, on: true, musicOn: true, step: 0, next: 0, rate: 1, level: 0,
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = this.ctx = new AC();
      const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
      this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0; this.master.connect(comp);
      this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(this.master);
      this.fx = c.createGain(); this.fx.gain.value = .7; this.fx.connect(this.master);
      const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.wire();
      this.next = c.currentTime + .1;
      setInterval(() => this.schedule(), 60);
    } catch (e) { this.ctx = null; }
  },
  /* al salir de la página se calla y ahorra batería; al volver se despierta con el primer toque si hace falta */
  sleep(away) { if (!this.ctx) return; const p = away ? this.ctx.suspend() : this.ctx.resume(); if (p && p.catch) p.catch(() => {}); },
  setOn(v) { this.on = v; if (this.ctx) this.master.gain.setTargetAtTime(v ? .8 : 0, this.ctx.currentTime, .05); },
  setMusic(level) { this.level = level; if (this.ctx) this.music.gain.setTargetAtTime(this.musicOn ? level : 0, this.ctx.currentTime, .25); },
  tone(f, t, dur, { type = 'sine', vol = .3, to = 0, out = this.fx, attack = .004 } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
  },
  hiss(t, dur, { f = 4000, q = 1, vol = .2, to = 0, type = 'bandpass', out = this.fx } = {}) {
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, dur + .05);
  },
  /* ---- Instrumentos ---- */
  marimba(f, t, vol, out) { this.tone(f, t, .42, { vol, out }); this.tone(f * 3.98, t, .09, { vol: vol * .4, out }); },
  /* Notas sostenidas con filtro y vibrato: trompeta, flauta, colchón */
  wind(f, t, dur, { type = 'sawtooth', vol = .1, cut = 1800, attack = .03, vib = 5.5, depth = .006, out, detune = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(), v = c.createOscillator(), d = c.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = detune; l.type = 'lowpass'; l.Q.value = .8; l.frequency.setValueAtTime(cut * .45, t); l.frequency.linearRampToValueAtTime(cut, t + attack * 1.6); l.frequency.linearRampToValueAtTime(cut * .6, t + dur);
    v.frequency.value = vib; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * depth, t + Math.min(dur, .25)); v.connect(d).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol * .85, t + Math.max(attack, dur * .65)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(l).connect(g).connect(out); o.start(t); v.start(t); o.stop(t + dur + .03); v.stop(t + dur + .03);
  },
  guitar(f, t, vol, out, dur = .5) { this.tone(f, t, dur, { type: 'triangle', vol, out, attack: .002 }); this.tone(f * 2, t, dur * .5, { type: 'sawtooth', vol: vol * .16, out, attack: .002 }); this.hiss(t, .018, { f: 2600, vol: vol * .35, out }); },
  bell(f, t, vol, out) { this.tone(f, t, 1.5, { vol, out }); this.tone(f * 2.76, t, .7, { vol: vol * .3, out }); this.tone(f * 5.4, t, .25, { vol: vol * .16, out }); },
  flute(f, t, dur, vol, out) { this.wind(f, t, dur, { type: 'triangle', vol, cut: 2600, attack: .05, vib: 5, depth: .009, out }); this.hiss(t, dur * .7, { f: f * 2, q: 5, vol: vol * .4, out }); },
  drum(f, t, vol, out, dur = .28) { this.tone(f * 1.7, t, dur, { to: f, vol, out, attack: .002 }); this.hiss(t, .035, { f: 900, vol: vol * .4, out }); },
  /* Sonidos del lugar, afinados con la canción */
  drop(f, t, vol, out) { this.tone(f, t, .11, { to: f * 2.1, vol, out, attack: .003 }); },
  frog(t, vol, out) { for (let k = 0; k < 4; k++) this.wind(k % 2 ? 196 : 165, t + k * .05, .045, { vol, cut: 900, attack: .008, depth: 0, out }); },
  cricket(t, vol, out) { for (let k = 0; k < 4; k++) this.tone(4300, t + k * .032, .022, { vol, out }); },
  strings(f, t, dur, vol, out) { for (const d of [-7, 6]) this.wind(f, t, dur, { vol, cut: 1300, attack: .35, vib: 5, depth: .004, detune: d, out }); },
  conch(f, t, dur, vol, out) { this.wind(f, t, dur, { type: 'triangle', vol, cut: 900, attack: .22, vib: 4, depth: .006, out }); this.wind(f * 2, t + .05, dur * .9, { type: 'sine', vol: vol * .4, cut: 1400, attack: .25, vib: 4, depth: .006, out }); this.hiss(t, dur * .6, { f: f * 3, q: 3, vol: vol * .25, out }); },
  /* Una salida por zona: al cambiar de etapa una orquesta se apaga mientras entra la otra */
  zone: 0, prev: -1, fade: 0, buses: null,
  MIX: [1.1, 1.15, .9, .72, .8],
  wire() {
    const c = this.ctx; this.buses = this.MIX.map((v, i) => { const g = c.createGain(); g.gain.value = i === this.zone ? v : 0; g.connect(this.music); return g; }); this.base = c.createGain(); this.base.gain.value = .62; this.base.connect(this.music);
    const d = c.createDelay(1), f = c.createGain(), w = c.createGain(); d.delayTime.value = .402; f.gain.value = .38; w.gain.value = .4; this.buses[2].connect(d); if (this.buses[5]) this.buses[5].connect(d); d.connect(f).connect(d); d.connect(w).connect(this.music);
  },
  setZone(z) {
    if (z === this.zone) return; this.prev = this.zone; this.zone = z;
    if (!this.buses) return;
    const t = this.ctx.currentTime, fast = z === 4; this.fade = t + (fast ? .8 : 3);
    this.buses.forEach((b, i) => { b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(i === z ? this.MIX[i] : 0, t, fast ? .12 : .7); });
  },

  /* Dos canciones propias en 16avos, una para el menú y otra para las partidas. Números = grados de la escala, '.' = silencio.
     Cada parte tiene 8 compases con sus acordes; voz: 1 = entra la segunda voz. Las toca la orquesta del mapa, así que cambian de instrumentos con el lugar. */
  scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21],
  SONGS: (() => {
    const calma = { c: [0, 0, 5, 5, 9, 9, 7, 7], m: ['4..5..7.5..4.2..', '3..4..5.....2.1.', '5..5.6..7.6.5...', '4.2.4..5........', '7..6..5.4..5..2.', '3.4.3..1....1.2.', '4..4..2.5..4..6.', '7..5.6..4.......'] };
    // partida: acción en tono menor. Los grados van de 0 a e por la escala menor entera; una llamada que insiste, puente tenso y estribillo épico
    const T = ['7..7.9.7..4.7...', '7..7.9.b..a.9...', '9..9.8.7..5.7...', '8..8.a.8..6.8...', '7..7.9.7..4.7...', 'b..b.a.9..7.9...'];
    const tema = { c: [0, 0, 8, 10, 0, 0, 3, 10], m: [...T, '9.b.d...b.9.6...', 'a...8...6...8.a.'] }, cierre = { c: [0, 0, 8, 10, 0, 0, 5, 0], m: [...T, 'a..a.9.7..a.c...', 'b.a.9.b.7.......'] };
    const coro = { c: [8, 10, 0, 0, 8, 10, 0, 7], m: ['c.....b.9...7...', 'a.....9.8...6...', 'b.......9.a.b...', '9..7..4.7.......', 'c...c.b.9...c...', 'd...d.c.a...d...', 'e.......b.a.9...', 'b.b.8.8.b.b.d.d.'] };
    const puente = { c: [0, 0, 8, 8, 5, 5, 7, 7], m: ['4.4.7.4.4.9.4...', '4.4.7.4.4.a.9...', '5.5.7.5.5.9.5...', '5.5.7.5.9.8.7...', '3.5.7...a...7...', 'a.9.7...5...7...', '4.6.8...b...8...', '8.b.d...b.d.....'] };
    return { menu: { bpm: 112, swing: .1, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], parts: [{ ...calma, voz: 0 }, { ...calma, voz: 1 }] }, partida: { bpm: 138, swing: 0, menor: true, scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24], parts: [{ ...tema, voz: 0 }, { ...cierre, voz: 1 }, { ...coro, voz: 1, coro: 1 }, { ...puente, voz: 0 }, { ...cierre, voz: 1 }, { ...coro, voz: 1, coro: 1 }] } };
  })(),
  song: 'menu',
  /* en pausa y al terminar sigue la de la partida; al volver al menú, la del menú */
  pickSong() { const s = typeof G === 'undefined' || G.state === 'menu' ? 'menu' : 'partida'; if (s !== this.song) { this.song = s; this.step = 0; this.scale = this.SONGS[s].scale; } },
  restart() { this.song = 'partida'; this.step = 0; this.scale = this.SONGS.partida.scale; },
  /* lleva cualquier nota a la escala menor: así los acordes de todas las orquestas se vuelven serios sin reescribirlas */
  menor: s => Math.floor(s / 12) * 12 + [0, 0, 2, 3, 3, 5, 7, 7, 8, 8, 10, 10][(s % 12 + 12) % 12],
  /* motor de las partidas, igual en todos los mapas: bajo que galopa, bombo, caja y tambores grandes; por encima toca la orquesta del lugar */
  motor({ i, bar, t, root, hz, coro }, out) {
    const own = [4, 11, 14].includes(this.zone), arena = this.zone === 10, f = hz((arena && root === 3 ? 0 : root) - 12); // el desierto tiene su propia escala: ahí el motor evita la tercera
    if (this.zone !== 4 && i % 4 !== 1) { const o = i === 14 ? 2 : 1; this.wind(f * o, t, .1, { vol: i % 4 ? .13 : .2, cut: coro ? 1500 : 1000, attack: .005, depth: 0, out }); if (i % 4 === 0) this.tone(f, t, .16, { type: 'triangle', vol: .24, out }); }
    if (!own) { if (i % 4 === 0 || i === 10) this.tone(155, t, .16, { to: 44, vol: i % 8 ? .5 : .66, out }); if (i % 8 === 4) { this.hiss(t, .15, { f: 1900, vol: .3, out }); this.tone(205, t, .09, { to: 120, vol: .16, out }); } }
    if (i % 2 === 0) this.hiss(t, .03, { f: 8600, type: 'highpass', vol: i % 4 ? .1 : .05, out });
    if ([0, 3, 6].includes(i)) this.drum(i ? 84 : 58, t, i ? .3 : .48, out, .3); if (bar % 4 === 3 && i > 11) this.drum(200 - (i - 12) * 30, t, .42, out, .17);
    if (coro && [0, 3, 6, 11].includes(i)) for (const s of arena ? [0, 7, 12] : [0, 4, 7]) this.wind(hz(root + s), t, i ? .11 : .24, { vol: .05, cut: 2600, attack: .01, out }); if (coro && bar % 4 === 0 && i === 0) this.hiss(t, 1.3, { f: 6500, to: 2400, vol: .2, q: .5, out });
  },
  schedule() {
    if (!this.ctx) return;
    this.pickSong(); const c = this.ctx, now = c.currentTime, s = this.SONGS[this.song], n = s.parts.length * 128;
    if (this.next < now - .3) this.next = now + .05;
    while (this.next < now + .22) {
      if (this.level > 0 && this.musicOn && this.on) this.beat(this.step, this.next);
      this.step = (this.step + 1) % n;
      this.next += 60 / (s.bpm * this.rate) / 4 * (this.step % 2 ? 1 + s.swing : 1 - s.swing);
    }
  },
  beat(n, t) {
    const b = this.buses, S = this.SONGS[this.song], p = S.parts[n / 128 | 0], i = n % 16, bar = (n / 16 | 0) % 8, line = p.m[bar], ch = line[i];
    let len = 1; while (i + len < 16 && line[i + len] === '.') len++; // duración hasta la nota siguiente
    const at = { i, bar, t, second: !!p.voz, root: p.c[bar], coro: !!p.coro, raw: s => 165 * 2 ** (s / 12), hz: S.menor ? s => 164.8 * 2 ** (this.menor(s) / 12) : s => 220 * 2 ** (s / 12), note: ch === '.' ? -1 : parseInt(ch, 36), dur: Math.min(len, 6) * 60 / (S.bpm * this.rate) / 4 };
    if (S.menor) this.motor(at, this.base); this.ORQ[this.zone].call(this, at, b[this.zone]);
    if (this.prev >= 0 && t < this.fade) this.ORQ[this.prev].call(this, at, b[this.prev]);
  },
  /* Arreglos del mismo tema, cada uno con lo que se ve en su mapa:
     0 chinampas: marimba de madera, gotas, tambor de agua y ranas
     1 mercado: trompetas, guitarra, guitarrón y palmas de fiesta
     2 faroles: campanitas, cuerdas suaves y grillos de noche
     3 templos: flautas de barro, caracol marino, tambores de piel y sonajas
     4 pelea: bajo insistente, metales y tambores */
  ORQ: [
    function ({ i, bar, t, second, root, hz, note }, out) {
      if ([2, 7, 13].includes(i)) this.drop(hz(root + [12, 19, 16][i % 3]), t, .13, out); if (i === 10) this.drum(88, t, .34, out, .34); if (this.song === 'menu' && (bar % 4 === 1 && i === 12 || bar === 6 && i === 4)) this.frog(t, .075, out);
      if (note >= 0) { this.marimba(hz(this.scale[note] + 12), t, .3, out); if (second) this.marimba(hz(this.scale[Math.max(0, note - 2)] + 12), t, .14, out); }
      const k = [0, 3, 6, 8, 11, 14].indexOf(i); if (k >= 0) this.tone(hz(root + [0, 7, 12, 0, 7, 9][k] - 24), t, .24, { type: 'triangle', vol: .42, out });
      if (i % 4 === 2) for (const s of [0, 4, 7]) this.tone(hz(root + s), t, .11, { type: 'triangle', vol: .075, out });
      if (i % 8 === 0) this.tone(130, t, .16, { to: 45, vol: .6, out }); if (i % 8 === 4) this.hiss(t, .1, { f: 1900, vol: .22, out });
      this.hiss(t, i % 4 === 2 ? .07 : .03, { f: 7500, type: 'highpass', vol: i % 2 ? .045 : .07, out });
      if (second && [1, 3, 4, 7, 9, 12, 15].includes(i)) this.tone(i % 3 ? 420 : 310, t, .08, { vol: .12, out });
    },
    function ({ i, t, second, root, hz, note, dur }, out) { // dos trompetas, guitarra rasgueada, guitarrón y palmas
      if (note >= 0) { const f = hz(this.scale[note] + 12); this.wind(f, t, dur * .92, { vol: .13, cut: 2600, out }); if (second) this.wind(hz(this.scale[Math.max(0, note - 2)] + 12), t, dur * .92, { vol: .085, cut: 2100, out, detune: 6 }); }
      if (i % 8 === 0 || i % 8 === 4) this.guitar(hz(root + (i % 8 ? 7 : 0) - 24), t, .5, out, .42);
      if ([2, 3, 6, 10, 11, 14].includes(i)) [0, 4, 7, 12].forEach((s, k) => this.guitar(hz(root + s - 5), t + k * .011, i % 4 === 3 ? .07 : .12, out, .2));
      if (i % 8 === 4) for (const d of [0, .012, .024]) this.hiss(t + d, .07, { f: 1500, q: 1.4, vol: .2, out });
      if ([0, 3, 6, 10, 12].includes(i)) this.tone(1850, t, .045, { vol: .09, out }); if (i % 8 === 0) this.tone(120, t, .15, { to: 48, vol: .5, out });
    },
    function ({ i, bar, t, second, root, hz, note }, out) { // campanitas con eco, colchón suave y pulso tranquilo
      if (note >= 0 && (second || i % 4 === 0 || i % 8 === 6)) this.bell(hz(this.scale[note] + 24), t, .15, out);
      if (i === 0) for (const s of [0, 4, 7]) this.strings(hz(root + s - 12), t, 2.3, .034, out);
      if (bar % 2 === 1 && (i === 6 || i === 14)) this.cricket(t, .028, out);
      if (i % 8 === 0) this.tone(hz(root - 24), t, .9, { vol: .42, out, attack: .02 }); if (i % 4 === 2) this.tone(hz(root + [12, 16, 19, 16][(i >> 2) % 4]), t, .35, { vol: .06, out });
      if (i % 8 === 0) this.tone(95, t, .18, { to: 45, vol: .35, out }); if (i % 8 === 4) this.hiss(t, .05, { f: 5200, vol: .07, out }); if (bar % 4 === 3 && i === 12) this.bell(hz(root + 36), t, .06, out);
    },
    function ({ i, bar, t, second, root, hz, note, dur }, out) { // flautas, tambores de piel, sonajas y arpa
      if (note >= 0) { this.flute(hz(this.scale[note] + 12), t, dur * 1.02, .24, out); if (second) this.flute(hz(this.scale[Math.max(0, note - 2)]), t, dur, .12, out); }
      if (i === 0 && bar % 2 === 0) this.conch(hz(root - 12), t, 1.9, .2, out);
      if ([0, 6, 8].includes(i)) this.drum(62, t, i ? .5 : .75, out, .36); if ([3, 4, 11, 12, 14].includes(i)) this.drum(i % 2 ? 150 : 115, t, .3, out, .2); if (bar % 4 === 3 && i > 11) this.drum(180 - i * 5, t, .34, out, .16);
      if (i % 2 === 0) this.hiss(t, i % 4 ? .045 : .09, { f: 6200, q: .8, vol: i % 4 ? .06 : .1, out }); if (i % 2 === 0) this.guitar(hz(root + [0, 7, 12, 16, 12, 7, 4, 7][i / 2] - 12), t, .13, out, .5);
      if (i % 8 === 0) this.tone(hz(root - 24), t, .5, { type: 'triangle', vol: .34, out });
    },
    function ({ i, bar, t, root, hz, note, dur }, out) { // pelea: bajo insistente, metales cortos y tambores; tono menor
      const r = this.song === 'partida' ? root : [0, 0, 3, 3, 5, 5, 7, 6][bar], minor = this.song === 'partida' ? this.scale : [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
      this.wind(hz(r - 24 + (i % 4 === 3 ? 12 : 0)), t, .1, { vol: .26, cut: 1100, attack: .006, depth: 0, out });
      if ([0, 3, 6, 10].includes(i)) for (const s of [0, 3, 7]) this.wind(hz(r + s), t, .13, { vol: .07, cut: 2800, attack: .012, out });
      if (note >= 0) this.wind(hz(minor[note] + 12), t, dur * .8, { type: 'square', vol: .06, cut: 2400, attack: .01, out });
      if (i % 4 === 0) this.tone(150, t, .16, { to: 42, vol: .8, out }); if (i % 8 === 4) this.hiss(t, .15, { f: 1700, vol: .36, out }); if (i % 2) this.hiss(t, .03, { f: 8000, type: 'highpass', vol: .09, out }); if (bar % 2 && i > 11) this.drum(210 - (i - 12) * 28, t, .42, out, .18);
    }
  ],
  chain: 0, last: 0,
  play(name) {
    if (BUZZ[name] && G.state !== 'menu') Buzz.do(BUZZ[name]);
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime, S = this;
    ({
      coin() { S.chain = t - S.last < .5 ? Math.min(S.chain + 1, 14) : 0; S.last = t; const f = 660 * 2 ** (S.scale[S.chain % 5] / 12 + (S.chain / 5 | 0) * .5); S.tone(f, t, .13, { vol: .16 }); S.tone(f * 2, t + .03, .12, { vol: .09 }); },
      jump() { S.tone(260, t, .2, { to: 620, vol: .2, type: 'triangle' }); S.hiss(t, .16, { f: 1200, to: 3200, vol: .12 }); },
      slide() { S.hiss(t, .4, { f: 2600, to: 600, vol: .26, q: .7 }); },
      lane() { S.hiss(t, .09, { f: 1700, to: 2600, vol: .1 }); },
      land() { S.hiss(t, .14, { f: 900, to: 400, vol: .18 }); },
      roof() { S.tone(190, t, .08, { vol: .2, type: 'triangle', to: 110 }); },
      bump() { S.tone(150, t, .22, { to: 60, vol: .5, type: 'square' }); S.hiss(t, .2, { f: 700, vol: .3 }); },
      quack() { for (const d of [0, .13]) { S.tone(620, t + d, .09, { to: 380, vol: .12, type: 'sawtooth' }); } },
      heron() { S.tone(520, t, .22, { to: 300, vol: .16, type: 'sawtooth' }); S.tone(560, t + .24, .3, { to: 260, vol: .16, type: 'sawtooth' }); },
      crash() { S.tone(200, t, .5, { to: 38, vol: .6, type: 'square' }); S.hiss(t, .8, { f: 1500, to: 250, vol: .55, q: .5 }); [0, 1, 2].forEach(i => S.tone(400 - i * 90, t + .25 + i * .14, .16, { vol: .2, type: 'triangle' })); },
      power() { [0, 4, 7, 12, 16].forEach((s, i) => S.tone(440 * 2 ** (s / 12), t + i * .055, .22, { vol: .18, type: 'triangle' })); },
      pop() { S.tone(500, t, .12, { to: 1500, vol: .3 }); S.hiss(t, .18, { f: 3000, vol: .25 }); },
      letter() { [0, 7, 12].forEach((s, i) => S.tone(587 * 2 ** (s / 12), t + i * .09, .35, { vol: .18 })); },
      horn() { S.tone(146, t, .5, { vol: .13, type: 'sawtooth' }); S.tone(185, t, .5, { vol: .1, type: 'sawtooth' }); },
      mission() { [0, 4, 7, 12, 7, 12].forEach((s, i) => S.tone(523 * 2 ** (s / 12), t + i * .09, .28, { vol: .16, type: 'triangle' })); },
      click() { S.tone(700, t, .06, { vol: .14, type: 'triangle' }); },
      buy() { [0, 5, 9, 12].forEach((s, i) => S.tone(523 * 2 ** (s / 12), t + i * .07, .2, { vol: .17 })); },
      no() { S.tone(200, t, .16, { vol: .2, type: 'triangle' }); S.tone(160, t + .12, .2, { vol: .2, type: 'triangle' }); }
    })[name]?.();
  }
};

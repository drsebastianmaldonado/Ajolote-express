'use strict';
/* Carreras online sin servidor propio. Los celulares se pasan mensajes por servidores públicos MQTT:
   se conectan a todos los que puedan a la vez, así alcanza con que dos jugadores tengan uno en común.
   Solo viaja: un nombre corto que pasó el filtro de nombre.js, el ajolote elegido y la posición
   en la pista. Si no hay gente o no hay conexión, se corre contra bots.
   Todo lo que llega de afuera se revisa (num, quien) antes de usarlo. */
const NET = 6; // subir este número si cambia la forma de armar la pista o los mensajes: así no se mezclan versiones
// usuario y clave son los públicos que cada servidor anuncia; shiftr usa la puerta 443, la de cualquier página web
const BROKERS = [['wss://broker.emqx.io:8084/mqtt'], ['wss://broker.hivemq.com:8884/mqtt'], ['wss://test.mosquitto.org:8091/mqtt', 'rw', 'readwrite'], ['wss://public.cloud.shiftr.io/mqtt', 'public', 'public']];
const JUEGO = 'https://drsebastianmaldonado.github.io/Ajolote-express/';
const NICK_A = ['Ajolote', 'Rana', 'Carpa', 'Nutria', 'Pato', 'Tortuga', 'Colibrí', 'Libélula', 'Tucán', 'Cangrejo', 'Pulpo', 'Delfín', 'Mapache', 'Conejo', 'Camello', 'Robot'], NICK_B = ['Veloz', 'Valiente', 'Feliz', 'Genial', 'Audaz', 'Brillante', 'Elegante', 'Gigante', 'Salvaje', 'Ágil', 'Radiante', 'Imparable', 'Fugaz', 'Invencible', 'Tropical', 'Espacial'];
const nickText = n => `${NICK_A[n[0]]} ${NICK_B[n[1]]} ${n[2]}`, num = (v, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : null;

/* Cliente MQTT 3.1.1 mínimo: conectar, suscribirse, publicar y latido */
class Mqtt {
  constructor([url, user, pass], id, on) {
    const E = new TextEncoder(), D = new TextDecoder(); this.str = s => { const b = E.encode(s); return [b.length >> 8, b.length & 255, ...b]; }; this.E = E; this.pid = 1; this.up = false; this.last = performance.now(); let buf = new Uint8Array(0);
    this.ws = new WebSocket(url, 'mqtt'); this.ws.binaryType = 'arraybuffer'; this.ws.onopen = () => this.send(0x10, [...this.str('MQTT'), 4, user ? 0xC2 : 2, 0, 40, ...this.str(id), ...(user ? [...this.str(user), ...this.str(pass)] : [])]);
    this.ws.onclose = this.ws.onerror = () => { if (this.end) return; this.end = true; this.up = false; clearInterval(this.beat); on.close(); };
    this.ws.onmessage = e => {
      this.last = performance.now(); const a = new Uint8Array(e.data), j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j; if (buf.length > 65536) { this.close(); return; }
      for (;;) { // un mensaje puede llegar partido o varios juntos
        let n = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128 && i < 5); if (buf.length < i + n) return; const k = buf[0] >> 4, body = buf.subarray(i, i + n); buf = buf.slice(i + n);
        if (k === 2) { if (body[1]) { this.ws.close(); return; } this.up = true; this.beat = setInterval(() => this.send(0xC0, []), 25000); on.open(); } else if (k === 3) { const L = body[0] << 8 | body[1]; if (n - L - 2 > 1500) continue; try { on.msg(D.decode(body.subarray(2, 2 + L)), JSON.parse(D.decode(body.subarray(2 + L)))); } catch (err) { /* mensaje ajeno o roto */ } }
      }
    };
  }
  send(h, b) { if (this.ws.readyState !== 1) return; const L = []; let n = b.length; do { L.push(n % 128 | (n > 127 ? 128 : 0)); n = n / 128 | 0; } while (n); this.ws.send(new Uint8Array([h, ...L, ...b])); }
  sub(t) { this.send(0x82, [0, this.pid++ & 255 || 1, ...this.str(t), 0]); }
  pub(t, o) { this.send(0x30, [...this.str(t), ...this.E.encode(JSON.stringify(o))]); }
  close() { if (this.end) return; this.end = true; clearInterval(this.beat); try { this.send(0xE0, []); this.ws.close(); } catch (e) { /* ya cerrado */ } }
}

/* Rival de otro celular: se mueve según lo que llega; si deja de llegar, sigue como bot */
class Remote extends Racer {
  constructor(skin, name, i, id) { super(skin, name, i); this.id = id; this.in = null; this.gone = false; }
  get live() { return !this.gone && (!this.in || performance.now() - this.in.t < 4500); }
  get(a, q) { if (!(q > (this.q || 0))) return; this.q = q; const d = num(a[1], -10, Race.LEN + 200), x = num(a[2], -3, 3), y = num(a[3], 0, 12), v = num(a[4], 0, 60), f = num(a[5], 0, 15), done = num(a[6], 0, 900), l = num(a[7], -1, 1); if ([d, x, y, v, f, done, l].includes(null)) return; this.in = { d, x, y, v, f, l: Math.round(l), t: performance.now() }; if (done > 15 && !this.done) this.done = done; }
  step(dt) {
    if (!this.live) { if (!this.gone) { this.gone = true; this.boost = this.slow = 0; } super.step(dt); return; } const L = this.in; if (!L) return; if (this.done) { this.d += Race.V * .7 * dt; return; }
    const est = L.d + L.v * Math.min(.7, (performance.now() - L.t) / 1000 + .12), q = est - this.d; this.d += Math.abs(q) > 40 ? q : L.v * dt + q * Math.min(1, dt * 4); this.v = L.v; this.boost = L.f & 4 ? .3 : 0; this.slide = Math.max(L.f & 1 ? .2 : 0, this.slide - dt);
    if (L.v > 1) { if (this.bot) { if ((this.think -= dt) <= 0) { this.think = .1; this.lane = this.plan(); } } else { if (L.y > 2 && this.y < 2 && this.wall(L.l, this.d, this.d)) { this.lane = L.l; this.was = L.l; this.y = BARGE_H; this.ground = true; this.vy = 0; } this.lane = L.l; if (L.f & 2 && L.y > this.y + .25 && this.ground && this.y < 1) { this.vy = JUMP_V; this.ground = false; } if (this.y < 2 && this.wall(L.l, this.d, this.d + L.v * .16)) { const s = [L.l - 1, L.l + 1].filter(l => Math.abs(l) < 2 && !this.wall(l, this.d - .8, this.d + 5)); if (s.length) this.lane = s.sort((a, b) => Math.abs(a * LANE - this.x) - Math.abs(b * LANE - this.x))[0]; } } }
    const at = this.d; this.body(dt, Math.max(8, L.v)); this.d = at; if (this.y < BARGE_H - .6) { const o = this.wall(this.lane, this.d, this.d); if (o && o.type === 'barge') { const n = [-1, 0, 1].filter(l => !this.wall(l, this.d - .5, this.d + 1)).sort((a, b) => Math.abs(a - this.lane) - Math.abs(b - this.lane))[0]; if (n !== undefined) { this.lane = this.was = n; } } }
  }
}

const Online = {
  state: '', other: 0, links: [], use: 15, q: 0, id: '', code: '', host: false, seen: new Map(), timer: 0, t0: 0, ready: 0, go: 0, room: '', slots: [], slot: 0, mode: '', note: '',
  topic(x) { return `ajolote-expres/n${NET}/${x}`; },
  nick() { const n = save.nick; if (!Array.isArray(n) || !NICK_A[n[0]] || !NICK_B[n[1]] || !(n[2] > 0 && n[2] < 100)) { save.nick = [Math.random() * NICK_A.length | 0, Math.random() * NICK_B.length | 0, 1 + (Math.random() * 99 | 0)]; store(); } return save.nick; },
  card() { $('o-cara').innerHTML = fig('s:' + save.skin, skinOf(save.skin).skin); $('o-nombre').textContent = nameOf({ t: Names.mine(), n: this.nick() }); },
  /* revisa a una persona que llega en un mensaje; devuelve algo seguro o null */
  quien(p) { if (!p || typeof p !== 'object') return null; const n = p.n, ok = Array.isArray(n) && Number.isInteger(n[0]) && NICK_A[n[0]] && Number.isInteger(n[1]) && NICK_B[n[1]] && Number.isInteger(n[2]) && n[2] > 0 && n[2] < 100; if (!ok || typeof p.i !== 'string' || !/^[a-z0-9]{6,14}$/.test(p.i)) return null; return { i: p.i, n: [n[0], n[1], n[2]], t: Names.ok(p.t) ? p.t : '', s: SKINS.some(k => k.id === p.s) ? p.s : 'lotl', h: p.h === 1, b: p.b === 1, c: Number.isInteger(p.c) ? p.c & 15 : 15, r: Number.isInteger(p.r) ? clamp(p.r, 0, RANKS.length - 1) : 0, d: Number.isInteger(p.d) ? clamp(p.d, 0, 2) : 0 }; },
  me() { return { i: this.id, n: this.nick(), t: Names.mine(), s: save.skin, h: this.host ? 1 : 0, c: this.mask(), r: Rank.of(Rank.cups()), d: Rank.div(Rank.cups()).d }; },

  /* ---- enlaces: uno por servidor; cada uno se reconecta solo mientras haga falta ---- */
  alive() { return ['conecta', 'busca', 'falla', 'corre'].includes(this.state); },
  mask() { return this.links.reduce((a, l, i) => a | (l && l.up ? 1 << i : 0), 0); },
  pub(t, m, only = 15) { this.links.forEach((l, i) => { if (l && l.up && only & 1 << i) l.pub(t, m); }); },
  here() { return this.state === 'corre' ? this.topic('r/' + this.room) : this.lobby(); },
  connect(i, wait = 900) {
    const mark = this.id, again = () => { if (this.id !== mark || !this.alive()) return; this.links[i] = null; setTimeout(() => { if (this.id === mark && this.alive() && !this.links[i]) this.connect(i, Math.min(8000, wait * 1.7)); }, wait); }; let l = null;
    try { l = new Mqtt(BROKERS[i], 'ajo' + this.id + (Math.random() * 1e4 | 0), { open: () => { if (this.links[i] !== l) { l.close(); return; } wait = 900; if (this.state === 'conecta' || this.state === 'falla') { this.state = 'busca'; this.t0 = performance.now(); } l.sub(this.here()); l.sub(this.hail()); if (this.state === 'busca') this.tick(); }, close: () => { if (this.links[i] === l) again(); }, msg: (t, m) => { if (this.links[i] === l) this.hear(t, m); } }); } catch (e) { again(); return; } this.links[i] = l;
  },
  /* un enlace mudo está muerto (pasa al volver de otra aplicación): se tira y se hace de nuevo */
  check() { const now = performance.now(); this.links.forEach((l, i) => { if (l && now - l.last > (l.up ? 7000 : 12000)) { this.links[i] = null; l.close(); this.connect(i); } }); },

  /* ---- sala de espera: pública (code vacío) o con código de amigos ---- */
  find(code = '', host = false) {
    this.other = 0; Update.latest().then(v => { if (v > VER && ['conecta', 'busca', 'falla'].includes(this.state)) { try { sessionStorage.setItem('ajolote-sala', JSON.stringify([code, host])); } catch (e) { /* nada */ } Update.reload(v); } });
    this.leave(); Race.stop(); if (G.state !== 'menu') toMenu(); Object.assign(this, { code, host, mode: code ? 'amigos' : 'publica', state: 'conecta', id: Math.random().toString(36).slice(2, 12).padEnd(8, '0'), t0: performance.now(), ready: 0, note: '', patience: rnd(6500, 10000) }); this.seen.clear(); show('sala'); this.paint(); this.q = 0; BROKERS.forEach((_, i) => this.connect(i)); this.timer = setInterval(() => this.tick(), 450);
  },
  /* canal común a todas las versiones: solo sirve para darse cuenta de que alguien tiene otra */
  hail() { return 'ajolote-expres/version/' + (this.code || 'sala'); },
  lobby() { return this.topic(this.code ? 'amigos/' + this.code : 'sala'); },
  /* quiénes están esperando ahora, siempre en el mismo orden para todos */
  people() { const now = performance.now(); for (const [k, p] of this.seen) if (now - p.at > (this.code ? 6000 : 2800)) this.seen.delete(k); return [this.me(), ...this.seen.values()].sort((a, b) => a.i < b.i ? -1 : 1); },
  tick() {
    this.check(); if (this.state === 'conecta' && performance.now() - this.t0 > (this.code ? 14000 : 7500)) { if (!this.code) { this.alone(); return; } this.state = 'falla'; } if (this.state !== 'busca') { this.paint(); return; } this.pub(this.lobby(), { k: 'h', ...this.me() }); this.pub(this.hail(), { k: 'v', i: this.id, v: VER }); const all = this.people(), now = performance.now(), wait = now - this.t0;
    if (!this.code) { // sala pública: arma la carrera quien tiene el primer lugar de la lista
      if (all.length < 2) { this.ready = 0; if (wait > this.patience) { this.alone(); return; } } else if (all[0].i === this.id) { if (!this.ready) this.ready = now + 5500; if (all.length >= 4 && now > this.ready - 4000 || now > this.ready) { this.launch(all); return; } }
    } this.paint();
  },
  /* un rival del juego para un lugar libre, con apodo y rango parecidos a los de cualquiera */
  extra() { return { b: 1, i: 'bot' + Math.random().toString(36).slice(2, 8).padEnd(6, '0'), r: clamp(Rank.of(Rank.cups()) + pick([-1, 0, 0, 1]), 0, 6), d: Math.random() * 3 | 0, n: [Math.random() * 16 | 0, Math.random() * 16 | 0, 1 + (Math.random() * 99 | 0)], s: pick(SKINS.filter(k => !k.canes && !k.shine && !k.rank && !k.pase && !k.todo && !k.admin)).id }; },
  launch(all) {
    const four = all.slice(0, 4), p = four.map(q => ({ i: q.i, n: q.n, t: q.t, s: q.s, r: q.r, d: q.d })); let c = four.reduce((a, q) => a & q.c, 15), two = 0, k = 0; for (let i = 0; i < 4 && k < 2; i++) if (c & 1 << i) { two |= 1 << i; k++; } /* la carrera viaja por dos servidores que todos tengan */ if (!p.some(q => q.i === this.id)) return; while (p.length < 4) p.push(this.extra());
    const m = { k: 'g', i: this.id, r: Math.random().toString(36).slice(2, 12).padEnd(8, '0'), z: Math.random().toString(36).slice(2, 10).padEnd(6, '0'), p, c: two || 15 }; for (let j = 0; j < 2; j++) this.pub(this.lobby(), m); this.begin(m);
  },
  start() { const all = this.people(); if (this.state === 'busca' && this.host && all.length > 1) this.launch([this.me(), ...all.filter(p => p.i !== this.id)]); },
  hear(t, m) {
    if (!m || typeof m !== 'object') return; if (m.k === 'v') { const v = num(m.v, 1, 9999); if (this.state === 'busca' && m.i !== this.id && v !== null && v !== VER) this.other = { v, t: performance.now() }; return; }
    if (this.state === 'busca') { if (m.k === 'h') { const p = this.quien(m); if (p && p.i !== this.id && this.seen.size < 40) this.seen.set(p.i, { ...p, at: performance.now() }); } else if (m.k === 'b') this.seen.delete(m.i); else if (m.k === 'g') this.begin(m); return; }
    if (this.state !== 'corre' || t !== this.topic('r/' + this.room)) return;
    if (m.k === 's' && Array.isArray(m.a)) { for (const a of m.a.slice(0, 4)) { const b = Array.isArray(a) && Race.bots.find(q => q.slot === a[0]); if (b instanceof Remote && (b.id === m.i || b.bot && m.i === this.slots[this.boss].i)) b.get(a, m.q); } } else if (m.k === 'o' && GEARS.includes(m.o)) { // alguien tiró un objeto
      const at = s => s === this.slot ? null : Race.bots.find(q => q.slot === s), from = at(m.f), solo = m.o === 'cascara' || m.o === 'rayo' || GEAR[m.o].yo, to = solo ? null : at(m.t), l = num(m.l, -1, 1), d = num(m.d, -10, Race.LEN); if (!from || to === undefined || l === null || d === null || !(from.id === m.i || from.bot && m.i === this.slots[this.boss].i)) return; const id = m.i + m.q; if (this.gearSeen.has(id)) return; this.gearSeen.add(id); if (m.o === 'cascara') Gear.peel(Math.round(l), d, from); else Gear.fire(m.o, from, to, false);
    } else if (m.k === 'x') { const b = Race.bots.find(q => q.id === m.i); if (b instanceof Remote && !b.done) b.gone = true; }
  },
  /* todos reciben la misma lista, la misma semilla de pista y largan juntos */
  begin(m) {
    if (this.state !== 'busca' || typeof m.r !== 'string' || !/^[a-z0-9]{6,14}$/.test(m.r) || typeof m.z !== 'string' || !/^[a-z0-9]{4,14}$/.test(m.z) || !Array.isArray(m.p) || m.p.length !== 4) return; const p = m.p.map(q => this.quien(q)), me = p.findIndex(q => q && q.i === this.id), boss = p.findIndex(q => q && q.i === m.i); if (p.includes(null) || me < 0 || boss < 0 || p[boss].b || new Set(p.map(q => q.i)).size < 4) return;
    clearInterval(this.timer); Object.assign(this, { state: 'corre', gearSeen: new Set(), gq: 0, room: m.r, slots: p, slot: me, boss, go: performance.now() + 6800, use: Number.isInteger(m.c) && m.c & 15 || 15 }); for (const l of this.links) if (l && l.up) l.sub(this.topic('r/' + m.r)); this.paint(); Sound.play('mission'); const r = m.r; setTimeout(() => { if (this.room !== r || this.state !== 'corre') return; Race.play({ seed: m.z, online: true, ranked: !this.code }); this.timer = setInterval(() => this.tell(), 125); }, 2300);
  },
  /* no apareció nadie: los lugares se completan de a uno y se larga sin preguntar */
  alone() {
    clearInterval(this.timer); this.drop(); this.state = 'solo'; this.slots = [this.me()]; this.paint(); const mark = this.id, ok = () => this.state === 'solo' && this.id === mark;
    const add = () => { if (!ok()) return; this.slots.push(this.extra()); this.paint(); if (this.slots.length < 4) { setTimeout(add, rnd(350, 1500)); return; } Sound.play('mission'); const rivals = this.slots.slice(1).map(q => ({ skin: skinOf(q.s), name: nameOf(q) })); setTimeout(() => { if (ok()) { this.state = ''; Race.play({ ranked: true, rivals }); } }, 2000); }; setTimeout(add, rnd(300, 1200));
  },
  /* cuenta a los demás dónde estoy; quien armó la sala también informa de los bots */
  tell() {
    if (this.state !== 'corre' || !Race.active) return; this.check(); const r2 = v => Math.round(v * 100) / 100, a = [[this.slot, r2(G.dist), r2(P.x), r2(P.y), r2(G.state === 'play' && Race.hold <= 0 ? G.speed : 0), (P.slide > 0 ? 1 : 0) | (P.ground ? 0 : 2) | (Race.boost > 0 ? 4 : 0), r2(Race.over ? Race.t : 0), P.lane]];
    if (this.slot === this.boss) for (const b of Race.bots) if (b.bot && !(b instanceof Remote)) a.push([b.slot, r2(b.d), r2(b.x), r2(b.y), r2(b.done ? 0 : b.v || 0), (b.slide > 0 ? 1 : 0) | (b.ground ? 0 : 2) | (b.boost > 0 ? 4 : 0), r2(b.done || 0), b.lane]); this.pub(this.topic('r/' + this.room), { k: 's', i: this.id, q: ++this.q, a }, this.use);
  },
  gear(o, from, to, l, d) { if (this.state !== 'corre') return; this.pub(this.topic('r/' + this.room), { k: 'o', i: this.id, q: ++this.gq, o, f: from ? from.slot : this.slot, t: to ? to.slot : o === 'cascara' || o === 'rayo' || GEAR[o].yo ? -1 : this.slot, l, d: Math.round(d * 100) / 100 }, this.use); },
  /* la parrilla de rivales para Race.prep */
  grid() { const lane = [-1, 0, 1, 0]; return this.slots.map((p, j) => ({ p, j })).filter(q => q.j !== this.slot).map((q, i) => { const local = q.p.b && this.slot === this.boss, sk = skinOf(q.p.s), name = nameOf(q.p), b = local ? new Racer(sk, name, i) : new Remote(sk, name, i, q.p.i); b.slot = q.j; b.bot = q.p.b; b.lane = lane[q.j]; b.x = b.lane * LANE; b.d = q.j === 3 ? -2.6 : 0; return b; }); },
  drop() { const a = this.links; this.links = []; setTimeout(() => a.forEach(l => l && l.close()), 250); },
  leave() { clearInterval(this.timer); if (this.mask()) { if (this.state === 'busca') this.pub(this.lobby(), { k: 'b', i: this.id }); else if (this.state === 'corre' && !Race.over) this.pub(this.topic('r/' + this.room), { k: 'x', i: this.id }); } this.drop(); this.state = ''; },

  /* ---- pantalla de la sala ---- */
  paint() {
    if (document.body.dataset.view !== 'sala') return; const s = this.state, all = s === 'corre' || s === 'solo' ? this.slots : s === 'busca' ? this.people() : [this.me()], n = all.length, frd = !!this.code;
    $('o-titulo').textContent = s === 'corre' || s === 'solo' && n > 3 ? '¡Rivales listos!' : frd ? 'Sala de amigos' : 'Buscando rivales'; $('o-estado').textContent = { conecta: 'Conectando…', busca: frd ? this.host ? n > 1 ? 'Cuando estén todos, toca Empezar' : 'Pásales este código a tus amigos' : n > 1 ? 'Esperando a que empiece quien creó la sala' : performance.now() - this.t0 > 9000 ? 'Todavía no veo esa sala. Revisa el código y que tu amigo tenga el juego abierto en la sala' : 'Buscando esa sala…' : n > 1 ? '¡Ya hay rivales! Esperando a más…' : 'Buscando rivales…', corre: 'La carrera empieza enseguida', solo: n < 4 ? '¡Ya hay rivales! Esperando a más…' : 'La carrera empieza enseguida', falla: /github\.io$|^localhost$/.test(location.hostname) ? 'No logro conectarme. Sigo intentando; prueba con otro wifi o con datos' : 'Desde esta página no se puede jugar online. Abre el juego en drsebastianmaldonado.github.io/Ajolote-express' }[s] || '';
    const dif = this.other && performance.now() - this.other.t < 6000 ? this.other.v : 0, av = $('o-aviso'); av.hidden = !dif || !frd; if (dif) av.textContent = dif < VER ? 'Tu amigo tiene una versión vieja del juego. Dile que lo cierre y lo abra de nuevo' : 'Tu juego quedó viejo: ciérralo y ábrelo de nuevo'; const li = p => p ? `<li class="${p.i === this.id ? 'yo' : ''}">${fig('s:' + p.s, skinOf(p.s).skin)}<b>${p.i === this.id ? 'Tú' : nameOf(p)}</b>${Rank.badge(p.r || 0, 'mini', p.d || 0)}</li>` : `<li class="vacio"><i class="fig"></i><b>Esperando</b></li>`, html = [0, 1, 2, 3].map(i => li(all[i])).join(''); if (html !== this.html) { this.html = html; $('o-lista').innerHTML = html; }
    $('o-codigo').hidden = !frd || s === 'corre'; $('o-codigo').querySelector('b').textContent = this.code; const b = $('o-empezar'); b.hidden = !(frd && this.host && s === 'busca'); b.disabled = n < 2; $('o-rueda').hidden = !(['conecta', 'busca', 'falla'].includes(s) || s === 'solo' && n < 4); $('o-compartir').hidden = !(frd && this.host && s === 'busca');
  },
  press() { this.start(); },
  join() { const e = $('o-entrada'), c = e.value.replace(/\D/g, ''); if (c.length !== 4) { $('o-error').textContent = 'El código tiene 4 números'; Sound.play('no'); return; } $('o-error').textContent = ''; e.value = ''; this.find(c, false); },
  create() { this.find(String(1000 + (Math.random() * 9000 | 0)), true); },
  /* manda el link con el código adentro: quien lo abre entra directo a la sala */
  async share() { const url = `${JUEGO}?sala=${this.code}`, text = `¡Corre conmigo en Ajolote Exprés! Sala ${this.code}`, b = $('o-compartir'); try { if (navigator.share && TOUCH) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text}: ${url}`); b.lastChild.textContent = '¡Link copiado!'; setTimeout(() => { b.lastChild.textContent = 'Enviar a mis amigos'; }, 1800); } } catch (e) { /* canceló */ } },
  invite() { try { const g = JSON.parse(sessionStorage.getItem('ajolote-sala')); sessionStorage.removeItem('ajolote-sala'); if (Array.isArray(g) && /^(\d{4})?$/.test(g[0])) { this.find(g[0], g[1] === true); return; } } catch (e) { /* nada */ } const m = /[?&]sala=(\d{4})(?!\d)/.exec(location.search); if (!m) return; history.replaceState(null, '', location.pathname); this.find(m[1], false); },
  again() { const { code, host } = this; this.find(code, host); }
};

/* ---------- La carrera usa la misma pista para todos ---------- */
{ const w = Town.worlds; Town.worlds = function () { return Race.active ? TOWN_ORDER.slice() : w.call(this); }; }
for (const n of ['visibilitychange', 'online']) addEventListener(n, () => { if (document.hidden || !Online.alive()) return; Online.links.forEach((l, i) => { if (!l || !l.up) { if (l) { Online.links[i] = null; l.close(); } Online.connect(i); } }); });

'use strict';
/* Amigos: cada jugador tiene un código propio. Con ese código se mandan solicitudes, se sabe quién está en línea y se invita a una sala.
   Va por los mismos servidores públicos que las carreras, pero cifrado: el canal y la clave salen del código,
   así que solo lo puede leer quien lo tiene. Nunca hay chat: solo mensajes fijos. */
const ABC = 'BCDFGHJKMNPQRSTVWXZ23456789', CODE = /^[BCDFGHJKMNPQRSTVWXZ2-9]{8}$/, FRIENDS = 30;
const Amigos = {
  links: [], on: false, code: '', near: new Map(), box: new Map(), seen: new Set(), timer: 0, ask: null, from: 'menu', told: new Map(), sent: new Map(), no: new Set(), sure: '', html: '', h2: '',
  can: () => typeof crypto !== 'undefined' && !!crypto.subtle,
  mine() { if (!CODE.test(save.fid || '')) { save.fid = Array.from(crypto.getRandomValues(new Uint32Array(8)), n => ABC[n % ABC.length]).join(''); store(); } return save.fid; },
  nice: c => c.slice(0, 4) + '-' + c.slice(4),
  clean: s => { const m = /AMIGO=([^&\s]+)/i.exec(s); return (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); },
  bag(k) { if (!Array.isArray(save[k])) save[k] = []; return save[k]; },
  list() { return this.bag('friends'); }, asks() { return this.bag('asks'); }, reqs() { return this.bag('reqs'); },
  get(c) { return this.list().find(f => f.c === c); },
  live(c) { const q = this.near.get(c); return q && performance.now() - q.t < 65000 ? q : null; },

  /* ---- cifrado ---- */
  key(c) {
    if (!this.box.has(c)) this.box.set(c, (async () => {
      const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`ajolote-expres/${s}/${c}`))), t = await h('canal');
      return { topic: 'ajolote-expres/a1/' + Array.from(t.subarray(0, 12), b => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', await h('clave'), 'AES-GCM', false, ['encrypt', 'decrypt']) };
    })());
    return this.box.get(c);
  },
  async send(c, k, more = {}) {
    if (!this.on) return; const links = this.links, m = { k, f: this.code, u: Math.random().toString(36).slice(2, 10), n: Online.nick(), t: Names.mine(), s: save.skin, r: Rank.of(Rank.cups()), d: Rank.div(Rank.cups()).d, ...more };
    const q = await this.key(c), iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, q.key, new TextEncoder().encode(JSON.stringify(m)))), o = { v: btoa(String.fromCharCode(...iv, ...d)) };
    for (const l of links) if (l && l.up) l.pub(q.topic, o);
  },
  async hear(m) {
    try {
      if (!m || typeof m.v !== 'string' || m.v.length > 1200) return; const a = Uint8Array.from(atob(m.v), c => c.charCodeAt(0)), q = await this.key(this.code), d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12) }, q.key, a.subarray(12))));
      if (typeof d.f !== 'string' || !CODE.test(d.f) || d.f === this.code || typeof d.u !== 'string' || d.u.length > 12 || this.seen.has(d.f + d.u)) return; this.seen.add(d.f + d.u); if (this.seen.size > 400) this.seen.delete(this.seen.values().next().value); this.take(d);
    } catch (e) { /* mensaje roto o ajeno */ }
  },
  /* p pide, s sí, n no o ya no, a estoy aquí, c chau, v ven a mi sala, z no puedo */
  take(d) {
    const w = Online.quien({ ...d, i: 'amigo0' }), c = d.f; if (!w) return; const who = { c, n: w.n, t: w.t, s: w.s, r: w.r }; let f = this.get(c);
    if (d.k === 'n') { if (f || this.asks().includes(c) || this.reqs().some(q => q.c === c)) { this.forget(c); this.draw(); } return; }
    if (!f && this.asks().includes(c) && ['p', 's', 'a'].includes(d.k)) { if (!this.join(who)) return; f = this.get(c); this.note(who, 'ya es tu amigo'); } // aceptó, o los dos se agregaron
    if (!f) {
      if (d.k === 'p') { const r = this.reqs(), o = r.find(q => q.c === c); if (o) Object.assign(o, who); else if (r.length < 10) { r.push(who); Sound.play('mission'); this.note(who, 'quiere ser tu amigo', 'ver'); } store(); this.draw(); } else if (d.k === 'a') this.send(c, 'n');
      return;
    }
    Object.assign(f, who); if (d.k === 'p') this.send(c, 's');
    if (d.k === 'c') { this.near.delete(c); if (this.ask && this.ask.c === c) this.hide(); this.draw(); return; }
    const was = this.live(c); this.near.set(c, { t: performance.now(), st: d.k === 'a' ? (d.st === 1 || d.st === 2 ? d.st : 0) : was ? was.st : 0 }); if (d.k === 'a' && d.e === 1) this.send(c, 'a', { st: this.state() });
    if (d.k === 'v' && typeof d.c === 'string' && /^\d{4}$/.test(d.c)) this.ask = { ...who, kind: 'sala', room: d.c, end: performance.now() + 60000, shown: false };
    else if (d.k === 'z') { this.no.add(c); this.note(who, 'no puede jugar ahora'); }
    else if (!was && d.k === 'a' && !(performance.now() - (this.told.has(c) ? this.told.get(c) : -1e9) < 600000)) { this.told.set(c, performance.now()); this.note(who, 'está en línea', 'invita'); }
    this.draw();
  },
  forget(c) { save.friends = this.list().filter(q => q.c !== c); save.asks = this.asks().filter(q => q !== c); save.reqs = this.reqs().filter(q => q.c !== c); this.near.delete(c); store(); },
  join(w) { save.asks = this.asks().filter(q => q !== w.c); save.reqs = this.reqs().filter(q => q.c !== w.c); if (!this.get(w.c)) { if (this.list().length >= FRIENDS) { store(); return false; } this.list().push(w); } store(); Sound.play('buy'); $('f-error').textContent = ''; this.draw(); return true; },

  /* ---- conexión: solo para quien ya abrió esta pantalla alguna vez ---- */
  start() { if (this.on || !this.can() || document.hidden) return; this.code = this.mine(); this.links = []; this.on = true; BROKERS.forEach((_, i) => this.connect(i, 1200)); this.timer = setInterval(() => this.beat(), 24000); },
  stop(bye) { if (!this.on) return; const a = this.links; if (bye) for (const f of this.list()) if (this.live(f.c)) this.send(f.c, 'c'); this.on = false; this.links = []; clearInterval(this.timer); this.near.clear(); setTimeout(() => a.forEach(l => l && l.close()), 400); },
  async connect(i, wait) {
    const set = this.links, mine = () => this.on && this.links === set, again = () => { if (!mine()) return; set[i] = null; setTimeout(() => { if (mine() && !set[i]) this.connect(i, Math.min(60000, wait * 2)); }, wait); }, q = await this.key(this.code); if (!mine() || set[i]) return; let l = null;
    try {
      l = new Mqtt(BROKERS[i], 'ajf' + Math.random().toString(36).slice(2, 14), {
        open: () => { if (set[i] !== l || !mine()) { l.close(); return; } wait = 1200; l.sub(q.topic); setTimeout(() => this.beat(true), 400); },
        close: () => { if (set[i] === l) again(); }, msg: (t, m) => { if (set[i] === l && mine() && t === q.topic) this.hear(m); }
      });
    } catch (e) { again(); return; }
    set[i] = l;
  },
  up() { return this.links.some(l => l && l.up); },
  state() { return ['busca', 'conecta'].includes(Online.state) && Online.code ? 2 : G.state === 'menu' && !['corre', 'solo'].includes(Online.state) ? 0 : 1; },
  /* "estoy aquí" a cada amigo, y repite las solicitudes que faltan responder */
  beat(echo) {
    if (!this.on) return; if (save.fid !== this.code) { this.stop(); if (save.fid) this.start(); return; } const now = performance.now(); this.links.forEach((l, i) => { if (l && now - l.last > 60000) { this.links[i] = null; l.close(); this.connect(i, 1200); } });
    if (!this.up()) return; const st = this.state(); for (const f of this.list()) this.send(f.c, 'a', { st, e: echo || !this.live(f.c) ? 1 : 0 }); for (const c of this.asks()) this.send(c, 'p'); this.draw();
  },
  hello() { if (this.on) this.beat(); },

  /* ---- acciones ---- */
  add() {
    const e = $('f-entrada'), c = this.clean(e.value), say = (t, ok) => { $('f-error').textContent = t; $('f-error').className = ok ? 'bien' : ''; if (!ok) Sound.play('no'); };
    if (!this.can()) return say('Para agregar amigos abre el juego en su página'); if (!CODE.test(c)) return say('El código tiene 8 letras o números'); if (c === this.mine()) return say('Ese es tu propio código'); if (this.get(c)) return say('Ya son amigos'); if (this.list().length >= FRIENDS) return say(`Puedes tener hasta ${FRIENDS} amigos`);
    if (this.reqs().some(q => q.c === c)) { e.value = ''; this.yes(c); return; } if (!this.asks().includes(c)) { if (this.asks().length >= 10) return say('Tienes muchas solicitudes sin responder'); this.asks().push(c); store(); }
    e.value = ''; this.start(); this.send(c, 'p'); Sound.play('mission'); say('Solicitud enviada. Le llega cuando tenga el juego abierto', true); this.draw();
  },
  yes(c) { const r = this.reqs().find(q => q.c === c); if (r && this.join(r)) { this.send(c, 's'); this.send(c, 'a', { st: this.state(), e: 1 }); } },
  nope(c) { this.forget(c); this.send(c, 'n'); this.draw(); },
  drop(c) { if (this.sure !== c) { this.sure = c; this.draw(); setTimeout(() => { if (this.sure === c) { this.sure = ''; this.draw(); } }, 3000); return; } this.sure = ''; this.nope(c); },
  /* invitar: si no hay sala abierta la crea, y manda el código */
  invite(c) {
    if (!this.live(c)) return; if (!(Online.code && Online.host && ['busca', 'conecta', 'falla'].includes(Online.state))) { this.sent.clear(); this.no.clear(); Online.create(); }
    this.no.delete(c); this.sent.set(c, performance.now()); this.send(c, 'v', { c: Online.code }); Sound.play('mission'); this.draw();
  },
  async share() {
    const url = `${JUEGO}?amigo=${this.mine()}`, text = `Agrégame en Ajolote Exprés. Mi código es ${this.nice(this.mine())}`, b = $('f-mandar');
    try { if (navigator.share && TOUCH) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text}: ${url}`); b.textContent = '¡Copiado!'; setTimeout(() => { b.textContent = 'Enviar'; }, 1800); } } catch (e) { /* canceló */ }
  },
  open() { const v = document.body.dataset.view; if (v === 'menu' || v === 'carrera') this.from = v; $('f-error').textContent = ''; if (this.can()) { this.mine(); this.start(); } show('amigos'); },
  close() { show(this.from); },

  /* ---- cartel de arriba: invitaciones, solicitudes y avisos ---- */
  note(w, text, kind = '') { if (this.ask && this.ask.kind === 'sala') return; this.ask = { ...w, kind, text, end: performance.now() + (kind ? 9000 : 4500), shown: false }; },
  hide() { this.ask = null; $('convite').classList.remove('va'); },
  tick() {
    const a = this.ask; if (!a) return; if (performance.now() > a.end || a.kind === 'sala' && Online.state && Online.code === a.room) { this.hide(); return; }
    if (this.state() === 1 || Caja.show) { $('convite').classList.remove('va'); a.shown = false; return; } if (a.shown) return; a.shown = true; // nunca tapa la carrera
    const bt = a.kind === 'sala' ? '<button class="main" data-fr="ir">Jugar</button><button data-fr="no">Ahora no</button>' : a.kind === 'ver' ? '<button class="main" data-fr="ver">Ver</button>' : a.kind === 'invita' ? `<button class="main" data-fr="inv" data-c="${a.c}">Invitar</button>` : '';
    $('convite').innerHTML = `${fig('s:' + a.s, skinOf(a.s).skin)}<p><b>${nameOf(a)}</b> ${a.kind === 'sala' ? 'te invita a una carrera' : a.text}</p>${bt ? `<div>${bt}</div>` : ''}`; $('convite').classList.add('va'); if (a.kind === 'sala') { Sound.play('mission'); Buzz.do(60); }
  },
  click(b) {
    const k = b.dataset.fr, c = b.dataset.c, a = this.ask; Sound.init(); Sound.play('click');
    if (k === 'ir' && a) { this.hide(); Online.find(a.room, false); } else if (k === 'no' && a) { this.send(a.c, 'z'); this.hide(); } else if (k === 'ver') { this.hide(); this.open(); } else if (k === 'inv') { if (b.closest('#convite')) this.hide(); this.invite(c); } else if (k === 'si') this.yes(c); else if (k === 'nop') this.nope(c); else if (k === 'fuera') this.drop(c);
  },

  /* ---- pantallas ---- */
  draw() {
    const v = document.body.dataset.view, n = this.reqs().length, on = this.list().filter(f => this.live(f.c)), B = $('b-amigos'), p = B.querySelector('.punto'), g = B.querySelector('.verde'); p.hidden = !n; p.textContent = n; B.classList.toggle('aviso', n > 0); g.hidden = !on.length; g.textContent = on.length;
    if (v === 'amigos') {
      $('f-codigo').textContent = this.can() ? this.nice(this.mine()) : 'No disponible'; $('f-cara').innerHTML = fig('s:' + save.skin, skinOf(save.skin).skin); $('f-nombre').textContent = nameOf({ t: Names.mine(), n: Online.nick() });
      const x = (c, name) => `<button class="quita" data-fr="fuera" data-c="${c}" aria-label="Quitar ${name}">${this.sure === c ? '¿Quitar?' : '×'}</button>`, row = (f, cls, sub, bt) => `<li class="${cls}">${fig('s:' + f.s, skinOf(f.s).skin)}<div><b>${nameOf(f)}</b><small>${sub}</small></div>${bt}</li>`;
      const l = this.list().slice().sort((a, b) => !!this.live(b.c) - !!this.live(a.c) || nameOf(a).localeCompare(nameOf(b)));
      const html = this.reqs().map(f => row(f, 'pide', 'Quiere ser tu amigo', `<button class="main" data-fr="si" data-c="${f.c}">Aceptar</button><button class="quita" data-fr="nop" data-c="${f.c}" aria-label="Rechazar">×</button>`)).join('')
        + l.map(f => { const q = this.live(f.c); return row(f, q ? 'en' : '', q ? ['En línea', 'Jugando', 'En una sala'][q.st] : 'Desconectado', (q ? `<button class="main" data-fr="inv" data-c="${f.c}">Invitar</button>` : '') + x(f.c, nameOf(f))); }).join('')
        + this.asks().map(c => `<li><div><b>${this.nice(c)}</b><small>Esperando que acepte</small></div>${x(c, 'solicitud')}</li>`).join('') || '<li class="nadie">Todavía no tienes amigos aquí. Envíale tu código a alguien que conozcas.</li>';
      if (html !== this.html) { this.html = html; $('f-lista').innerHTML = html; }
    }
    const e = $('o-amigos'), l = v === 'sala' && Online.host && Online.code && ['busca', 'conecta'].includes(Online.state) ? on : []; e.hidden = !l.length;
    const h = l.map(f => { const no = this.no.has(f.c), s = !no && performance.now() - (this.sent.has(f.c) ? this.sent.get(f.c) : -1e9) < 15000; return `<button data-fr="inv" data-c="${f.c}" ${s ? 'disabled' : ''}>${nameOf(f)}<small>${s ? 'Invitado' : no ? 'No puede ahora' : 'Invitar'}</small></button>`; }).join(''); if (h !== this.h2) { this.h2 = h; e.innerHTML = h; }
  },
  /* link de amigo: deja el código escrito, la persona decide si lo envía */
  link() { const m = /[?&]amigo=([^&]+)/.exec(location.search); if (!m) return; const c = this.clean(m[1]); history.replaceState(null, '', location.pathname); if (!CODE.test(c)) return; this.from = 'menu'; this.open(); this.from = 'menu'; $('f-entrada').value = this.nice(c); $('f-error').className = 'bien'; $('f-error').textContent = 'Toca Agregar para enviarle la solicitud'; }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-fr]'); if (b) Amigos.click(b); });
document.addEventListener('visibilitychange', () => { try { if (!save.fid) return; } catch (e) { return; } /* todavía cargando */ if (document.hidden) Amigos.stop(true); else Amigos.start(); });
addEventListener('pagehide', () => Amigos.stop(true));
addEventListener('load', () => {
  if (save.fid) Amigos.start(); Amigos.link(); setInterval(() => Amigos.tick(), 400); setInterval(() => { if (['amigos', 'sala', 'menu'].includes(document.body.dataset.view)) Amigos.draw(); }, 2000);
  document.getElementById('n-entrada').addEventListener('input', () => Names.look());
  for (const [i, f] of [['n-entrada', () => Names.save()], ['f-entrada', () => Amigos.add()], ['o-entrada', () => Online.join()]]) document.getElementById(i).addEventListener('keydown', k => { if (k.key === 'Enter') { k.preventDefault(); f(); } });
});

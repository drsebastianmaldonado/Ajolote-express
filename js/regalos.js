'use strict';
/* Regalos del administrador: flores o un ajolote para otro jugador.
   Cada regalo va firmado. La llave que firma está cifrada con el código secreto, así que solo quien lo sabe puede crear regalos;
   el juego de cada persona revisa la firma, para quién es, la fecha y que no se haya usado antes.
   Llega solo si la persona tiene el juego abierto; si no, se guarda y se vuelve a mandar. También puede ir en un enlace. */
const Regalos = {
  PUB: 'BF7fKmBk5ZftihcWs23VlcmVRauIn0kxURQV0ybTWUKUcC7uVLBZ7QSq6I1TL4xxzMkyy02EbybV/zu9raRm6c4=', LLAVE: 'OaLgzaWt/edJEaWlPJwVumhdpM7NlxBz8bs6V8i6SVISnaIOB7xyI1GRQb8EeKbV+rq2K/iv16Ljq3kF57muVjV+WHAPWYyLSbE4QpCqaO95Ca4529O6/Wn4v53666mkv/1kTlyMLBDai6Zdr9QpGFoB/C6WmJtrlgrOgvm8PMwg13maU9B6aYrTZ2b+agIGQ4s1E8Z0vjbutiPvDVYrjQ==', USED: 'ajolote-expres-regalos', MAX: 1000000,
  to: '', kind: 'f', n: 5000, skin: '', token: '', last: null, busy: false, queue: [],
  b64: a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  raw: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
  today: () => Math.floor(Date.now() / 864e5), can: () => Amigos.can(),
  what(g) { return g.k === 'f' ? `${fmt(g.v)} ${g.v === 1 ? 'flor' : 'flores'}` : `el ajolote ${skinOf(g.v).name}`; },

  /* ---- crear (solo con el código secreto) ---- */
  async signer() {
    const k = Admin.read(Admin.KEY); if (!await Admin.good(k)) throw Error('sin código'); const e = this.raw(this.LLAVE), h = new Uint8Array([...Admin.bytes(k), ...new TextEncoder().encode('regalos')]);
    const a = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', h), 'AES-CBC', false, ['decrypt']);
    return crypto.subtle.importKey('pkcs8', await crypto.subtle.decrypt({ name: 'AES-CBC', iv: e.subarray(0, 16) }, a, e.subarray(16)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  },
  async make(to, k, v) {
    const g = { i: this.b64(crypto.getRandomValues(new Uint8Array(9))), t: to, k, v, d: this.today() + (to ? 30 : 7) }, b = new TextEncoder().encode(JSON.stringify([1, g.i, g.t, g.k, g.v, g.d]));
    return { ...g, token: this.b64(b) + '.' + this.b64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await this.signer(), b))) };
  },

  /* ---- revisar: devuelve el regalo, o el motivo por el que no sirve ---- */
  async check(s) {
    if (typeof s !== 'string' || !/^[\w-]{20,300}\.[\w-]{86}$/.test(s)) return 'malo';
    try {
      const [a, f] = s.split('.').map(q => this.raw(q)), key = await crypto.subtle.importKey('raw', this.raw(this.PUB), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, f, a)) return 'malo';
      const [ver, i, t, k, v, d] = JSON.parse(new TextDecoder().decode(a)); if (ver !== 1) return 'viejo'; const g = { i, t, k, v, d };
      if (t && t !== save.fid) return 'ajeno'; if (this.used().includes(i)) return 'usado'; if (d < this.today()) return 'vencido';
      if (k === 'f') return Number.isInteger(v) && v > 0 && v <= this.MAX ? g : 'malo'; if (k !== 's') return 'malo'; return SKINS.some(q => q.id === v) ? g : 'viejo';
    } catch (e) { return 'malo'; }
  },
  used() { try { const a = JSON.parse(localStorage.getItem(this.USED)); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  async take(s) { // cobra el regalo una sola vez
    const g = await this.check(s); if (typeof g === 'string') return g; try { localStorage.setItem(this.USED, JSON.stringify([...this.used(), g.i].slice(-400))); } catch (e) { return 'malo'; }
    g.had = g.k === 's' && save.skins.includes(g.v); if (g.k === 'f') save.coins += g.v; else if (!g.had) save.skins.push(g.v); store(); this.queue.push(g); this.tick(); return g;
  },

  /* ---- llegada por los servidores de amigos ---- */
  async get(d) { const g = await this.take(d.g), id = typeof d.g === 'string' && (() => { try { return JSON.parse(new TextDecoder().decode(this.raw(d.g.split('.')[0])))[1]; } catch (e) { return ''; } })(); if (id && (typeof g !== 'string' || g === 'usado')) Amigos.send(d.f, 'k', { g: id }); },
  sent() { if (!Array.isArray(save.envios)) save.envios = []; return save.envios; },
  ack(d) { const q = this.sent().find(e => e.i === d.g && e.c === d.f); if (!q || q.ok) return; q.ok = 1; delete q.g; store(); if (this.last && this.last.i === q.i) Admin.msg(`¡${q.n} ya recibió ${q.w}!`); this.draw(); },
  retry(c) { if (!Admin.open_ && !this.sent().length) return; for (const e of this.sent()) if (!e.ok && (!c || e.c === c)) { if (e.d < this.today()) { e.ok = 2; delete e.g; store(); } else Amigos.send(e.c, 'g', { g: e.g }); } },

  /* ---- ventana con el regalo: espera a que la persona esté en el menú ---- */
  tick() {
    if (!this.queue.length || G.state !== 'menu' || document.body.dataset.view !== 'menu' || Caja.show) return; const g = this.queue.shift();
    $('rg-dibujo').innerHTML = g.k === 'f' ? icon('flor') : fig('s:' + g.v, skinOf(g.v).skin); $('rg-que').textContent = g.k === 'f' ? `+${fmt(g.v)} flores` : skinOf(g.v).name;
    $('rg-nota').textContent = g.k === 'f' ? 'Ya las tienes para gastar en la tienda.' : g.had ? 'Este ajolote ya lo tenías.' : '¡Ya es tuyo!'; $('rg-usar').hidden = g.k === 'f' || g.had; this.now = g; show('regalo'); Sound.play('mission'); Buzz.do(60); parts.burst(0, 1.5, 0, C_PARTY, 40, 6);
  },
  close(use) { const g = this.now; if (use && g) { save.skin = g.v; wear(g.v); store(); Sound.play('buy'); } this.now = null; show('menu'); },
  async link() {
    const m = /[?&]regalo=([\w.-]+)/.exec(location.search); if (!m) return; history.replaceState(null, '', location.pathname);
    const g = this.can() ? await this.take(m[1]) : 'malo'; if (typeof g !== 'string') return; const t = { usado: 'Ese regalo ya lo abriste', vencido: 'Ese regalo ya venció', ajeno: 'Ese regalo es para otro jugador', viejo: 'Cierra y vuelve a abrir el juego para recibir este regalo', malo: 'Ese enlace de regalo no funciona' }[g];
    Amigos.ask = { n: Online.nick(), t: 'Regalo:', s: save.skin, kind: '', text: t.charAt(0).toLowerCase() + t.slice(1), end: performance.now() + 7000, shown: false };
  },

  /* ---- parte del menú de administrador ---- */
  who(c) { const f = Amigos.get(c); return f ? nameOf(f) : Amigos.nice(c); },
  pick() { return this.kind === 'f' ? this.n >= 1 && this.n <= this.MAX : !!this.skin; },
  html() {
    if (!this.can()) return '<h3>Regalar a otro jugador</h3><p>Para regalar, abre el juego desde su página con https.</p>'; const b = (k, t, on, cls = '') => `<button data-rg="${k}" class="${cls}" aria-pressed="${on}">${t}</button>`, fr = Amigos.list(), other = this.to && this.to !== '*' && !Amigos.get(this.to);
    const g = { k: this.kind, v: this.kind === 'f' ? this.n : this.skin }, go = this.to && this.pick();
    return `<h3>Regalar a otro jugador</h3><p class="rg-paso">1. ¿Para quién?</p><div class="ad-g">${fr.map(f => b('p:' + f.c, `${Amigos.live(f.c) ? '<i class="rg-on"></i>' : ''}<span>${nameOf(f)}</span>`, this.to === f.c)).join('')}${b('p:*', '<span>Cualquiera con el enlace</span>', this.to === '*')}</div>
      <input id="rg-codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="O escribe su código de amigo" aria-label="Código de amigo" value="${other ? Amigos.nice(this.to) : ''}">
      <p class="rg-paso">2. ¿Qué le regalas?</p><div class="ad-g">${b('k:f', icon('flor') + '<span>Flores</span>', this.kind === 'f')}${b('k:s', icon('lotl') + '<span>Un ajolote</span>', this.kind === 's')}</div>
      ${this.kind === 'f' ? `<div class="ad-g cuatro">${[1000, 5000, 20000, 100000].map(n => b('n:' + n, `<span>${fmt(n)}</span>`, this.n === n)).join('')}</div><input id="rg-n" type="number" inputmode="numeric" min="1" max="${this.MAX}" value="${this.n || ''}" aria-label="Cantidad de flores">` : `<div id="rg-skins">${[...SKINS].sort((x, y) => (y.admin || 0) - (x.admin || 0)).map(s => b('v:' + s.id, fig('s:' + s.id, s.skin) + `<span>${s.name}</span>`, this.skin === s.id)).join('')}</div>`}
      <button class="main" data-rg="dar" id="rg-dar" ${go && !this.busy ? '' : 'disabled'}>${go ? `Regalar ${this.what(g)}` : 'Elige para quién y qué'}</button>
      ${this.last ? `<button data-rg="enlace" id="rg-enlace">${this.last.t ? 'Mandarle también el enlace' : 'Enviar el enlace del regalo'}</button>` : ''}
      ${this.sent().length ? `<ul id="rg-lista">${this.sent().slice(-6).reverse().map(e => `<li><span>${e.w} para <b>${e.n}</b></span><i class="${e.ok === 1 ? 'si' : ''}">${e.ok === 1 ? 'Recibido' : e.ok === 2 ? 'Vencido' : 'Esperando'}</i></li>`).join('')}</ul>` : ''}`;
  },
  draw() {
    const L = $('ad-lista'); if (!Admin.open_ || L.hidden) return; let e = $('rg'); if (!e) { e = document.createElement('div'); e.id = 'rg'; const s = $('ad-saldo'); if (!s) return; s.after(e); } if (e.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return this.ready();
    const s = $('rg-skins'), at = s ? s.scrollTop : 0; e.innerHTML = this.html(); if ($('rg-skins')) $('rg-skins').scrollTop = at;
  },
  ready() { const go = this.to && this.pick(), b = $('rg-dar'); if (!b) return; b.disabled = !go || this.busy; b.textContent = go ? `Regalar ${this.what({ k: this.kind, v: this.kind === 'f' ? this.n : this.skin })}` : 'Elige para quién y qué'; $('rg').querySelectorAll('[data-rg^="p:"]').forEach(q => q.setAttribute('aria-pressed', q.dataset.rg === 'p:' + this.to)); $('rg').querySelectorAll('[data-rg^="n:"]').forEach(q => q.setAttribute('aria-pressed', q.dataset.rg === 'n:' + this.n)); },
  type(e) { if (e.id === 'rg-n') this.n = Math.floor(+e.value) || 0; else { const c = Amigos.clean(e.value); this.to = CODE.test(c) && c !== Amigos.mine() ? c : ''; } this.ready(); },
  async tap(q) {
    const [a, k] = q.split(':'); if (!Admin.open_ || this.busy) return; Sound.play('click');
    if (a === 'p') { this.to = k; const c = $('rg-codigo'); if (c) c.value = ''; } else if (a === 'k') this.kind = k; else if (a === 'n') this.n = +k; else if (a === 'v') this.skin = k; else if (a === 'enlace') { this.share(); return; }
    else if (a === 'dar') {
      if (!this.to || !this.pick()) return; const to = this.to === '*' ? '' : this.to; this.busy = true; this.ready(); let g = null; try { g = await this.make(to, this.kind, this.kind === 'f' ? this.n : this.skin); } catch (e) { /* sin permiso */ } this.busy = false;
      if (!g) { Sound.play('no'); Admin.msg('No se pudo crear el regalo. Cierra el menú, vuelve a poner tu código y prueba otra vez', true); this.draw(); return; }
      this.last = g; Sound.play('buy');
      if (to) { const e = { i: g.i, c: to, n: this.who(to), w: this.what(g), g: g.token, d: g.d }, l = this.sent(); l.push(e); while (l.length > 20) l.splice(Math.max(0, l.findIndex(q => q.ok)), 1); store(); Amigos.start(); Amigos.send(to, 'g', { g: g.token }); Admin.msg(Amigos.live(to) ? `Enviando ${e.w} a ${e.n}…` : `Listo. ${e.n} recibirá ${e.w} cuando los dos tengan el juego abierto. También puedes mandarle el enlace`); }
      else Admin.msg(`Enlace listo: ${this.what(g)}. Sirve 7 días, una vez por aparato, y lo puede abrir cualquiera que lo tenga`);
      this.draw(); $('admin').querySelector('.card').scrollTop = 0; return;
    }
    this.draw();
  },
  async share() {
    const g = this.last; if (!g) return; const url = `${JUEGO}?regalo=${g.token}`, text = `¡Tienes un regalo en Ajolote Exprés: ${this.what(g)}! Ábrelo aquí`;
    try { if (navigator.share && TOUCH) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text}: ${url}`); Admin.msg('Enlace copiado. Pégalo en un mensaje'); } } catch (e) { if (e.name !== 'AbortError') Admin.msg('No se pudo copiar el enlace', true); }
  }
};
{ const t = Amigos.take, b = Amigos.beat, d = Admin.draw;
  Amigos.take = function (m) { if (m.k === 'g') { Regalos.get(m); return; } if (m.k === 'k') { Regalos.ack(m); return; } const was = this.live(m.f); t.call(this, m); if (!was && this.live(m.f)) Regalos.retry(m.f); };
  Amigos.beat = function (echo) { b.call(this, echo); if (this.on && this.up()) Regalos.retry(); };
  Admin.draw = function () { d.call(this); Regalos.draw(); }; }
document.addEventListener('click', e => { const b = e.target.closest('[data-rg]'); if (!b) return; Sound.init(); if (b.dataset.rg === 'usar') Regalos.close(true); else if (b.dataset.rg === 'cerrar') Regalos.close(); else Regalos.tap(b.dataset.rg); });
document.getElementById('ad-lista').addEventListener('input', e => { if (e.target.closest('#rg')) Regalos.type(e.target); });
document.getElementById('ad-lista').addEventListener('keydown', e => { if (e.target.closest('#rg input')) e.stopPropagation(); });
addEventListener('load', () => { VIEWS.push('regalo'); Regalos.link(); setInterval(() => Regalos.tick(), 700); });

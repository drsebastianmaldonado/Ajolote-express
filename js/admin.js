'use strict';
/* Menú de administrador. Se abre con un código secreto que no está escrito aquí: solo está su huella, y de la huella no se puede sacar el código.
   Los trucos valen en partidas normales. En las carreras y en el desafío diario no hacen nada, y las partidas con trucos no cuentan para récords ni logros. */

/* ---------- El ajolote exclusivo: Comando ---------- */
FITS.mando = { sleeve: 1, pants: true, wears: (x, y) => y < .55, cloth: (x, y, z, c, ax, fr) => {
  const r = Math.hypot(x, y - .31), on = [...c.c2, 1.3], rosa = [...c.tip, 1.1];
  if (fr && r < .112) { if (Math.abs(r - .06) < .012 && !(y > .31 && ax < .026) || ax < .011 && y > .31 && y < .392) return on; return r > .1 ? on : mix3(c.c1, INK, .75); } // botón de encendido
  if (y > .075 && y < .115) return rosa; if (y > .5) return on; if (y <= .075) return mix3(c.c1, INK, .45);
  if (Math.abs(ax - .17) < .008 && y > .115) return on; if (!fr && Math.abs(((y * 9) % 1) - .5) < .06 && ax < .15) return rosa;
  return mix3(mix3(c.c1, INK, .35), c.c1, sstep(.05, .45, y)); } };
/* piel con circuitos encendidos; la cara queda limpia */
COAT.circuito = (p, x, y, z, c, col) => {
  if (p === 'head' && z < -.1 && y > .06 && y < .47 && Math.abs(x) < .38) return c;
  const u = p === 'tail' ? z * 8 + 40 : Math.atan2(x, z) * (p === 'limb' ? 1.3 : 2.4) + 40, v = y * (p === 'limb' ? 13 : 8) + 20, i = Math.floor(u), j = Math.floor(v), fx = u - i - .5, fy = v - j - .5, s = Math.sin(i * 12.9 + j * 78.2) * 43758.5, h = s - Math.floor(s), w = [...(h * 7 % 1 < .6 ? col.c2 : col.tip), 1];
  if (h < .3 && Math.hypot(fx, fy) < .17) return w; return h < .55 && Math.abs(fx) < .055 && (h > .3 || fy > 0) || h > .45 && h < .85 && Math.abs(fy) < .055 ? w : c;
};
PACK.terminal = b => { // capa oscura con ribete de luz y una pantalla con renglones de código
  cape(b, '#1b1450', '#ff3fa4', 1.05, '#36f0ff');
  b.add(box(.4, .3, .05, .02), '#0c0a26', [0, .3, .37], { r: [-.2, 0, 0] }); for (const [x, y, w, h] of [[0, .152, .42, .018], [0, -.152, .42, .018], [.2, 0, .018, .3], [-.2, 0, .018, .3]]) b.add(slab(w, h, .06), '#36f0ff', [x, .3 + y * .98, .37 - y * .2], { r: [-.2, 0, 0], glow: 1 });
  [[-.13, .2, 0], [-.09, .24, 1], [-.09, .13, 2], [-.05, .2, 0], [-.13, .1, 1]].forEach(([x, w, k], i) => { const y = .1 - i * .05; b.add(slab(w, .02, .02), ['#36f0ff', '#ff3fa4', '#8dff9a'][k], [-(x + w / 2), .3 + y, .4 - y * .2], { r: [-.2, 0, 0], glow: 1.1 }); });
};
HATS.nucleo = b => { // auriculares y corona de cubos que flota
  b.tube([[-.45, .34, .02], [-.4, .6, .02], [0, .7, .02], [.4, .6, .02], [.45, .34, .02]], .035, .035, '#1b1450', '#1b1450', { seg: 22, rad: 9 }); b.tube([[-.4, .635, .02], [0, .738, .02], [.4, .635, .02]], .011, .011, '#36f0ff', '#ff3fa4', { seg: 16, rad: 6, glow0: 1.2, glow1: 1.2 });
  for (const k of [-1, 1]) { b.add(cyl(.12, .13, .09, 24), '#2a2070', [k * .48, .31, 0], { r: [0, 0, Math.PI / 2] }); b.add(ring(.09, .017, 26), k > 0 ? '#ff3fa4' : '#36f0ff', [k * .53, .31, 0], { r: [0, Math.PI / 2, 0], glow: 1.3 }); }
  b.tube([[.46, .24, -.08], [.4, .1, -.3], [.24, .06, -.44]], .013, .013, '#2a2070', '#2a2070', { seg: 12, rad: 7 }); b.add(ball(1, 12), '#ff3fa4', [.23, .06, -.45], { s: .032, glow: 1 });
  b.add(ring(1, .045, 44), '#ffd24a', [0, .88, .02], { r: [Math.PI / 2, 0, 0], s: [.29, .27, .29], glow: .5 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, n = i === 0 ? 3 : i % 2 ? 1 : 2; for (let q = 0; q < n; q++) b.add(slab(.062, .062, .062), q === n - 1 ? (i % 2 ? '#ff3fa4' : '#36f0ff') : '#ffd24a', [Math.sin(a) * .29, .935 + q * .07, .02 - Math.cos(a) * .27], { r: [0, -a, 0], glow: q === n - 1 ? 1.2 : .5 }); }
};
SKINS.push({ id: 'admin', name: 'Comando', note: 'Exclusivo: no se compra, solo te lo pueden regalar', cost: 0, admin: 1, skin: '#4a3aa8', back: '#221a63', belly: '#8f7df0', gill: '#ff3fa4', tip: '#ff3fa4', iris: '#36f0ff', scarf: '#36f0ff', bag: '#1b1450', fit: 'mando', hat: 'nucleo', coat: 'circuito', pack: 'terminal', c1: '#241a66', c2: '#36f0ff', gillGlow: .9, free: 1, teclas: 1 });
{ const make = makeLotl, anim = animLotl;
  makeLotl = function (s) { const L = make(s); if (!s.teclas) return L; L.teclas = [0, 1, 2, 3].map(i => joint(L.root, [0, 0, 0], b => { b.add(box(.2, .2, .08, .035), '#f4f0ff', [0, 0, 0], { glow: .25 }); b.add(box(.22, .22, .035, .01), '#2a2070', [0, 0, 0]); for (const k of [-1, 1]) b.add(prism([[0, .065], [.06, -.005], [.022, -.005], [.022, -.065], [-.022, -.065], [-.022, -.005], [-.06, -.005]], .012), i % 2 ? '#ff3fa4' : '#0fb8d8', [0, 0, k * .044], { r: [0, 0, i * Math.PI / 2], glow: .9 }); })); return L; };
  animLotl = function (L, mode, t, dt, speed) { anim(L, mode, t, dt, speed); if (!L.teclas) return; L.teclas.forEach((m, i) => { const a = t * 1.2 + i / 4 * TAU; m.position.set(Math.sin(a) * .92, 1 + Math.sin(t * 2 + i * 1.6) * .22, Math.cos(a) * .78 + .1); m.rotation.set(Math.sin(t * 2.4 + i) * .2, Math.sin(t * 1.3 + i) * .6, 0); m.visible = mode !== 'slide'; }); };
  const one = (R, t, run) => { const { x, y, z } = R.position; FX.glow(x, y + 1.1, z + .5, 2.7, Math.sin(t * 1.4) > 0 ? CYA : PNK, .3); FX.add(x, y + .05, z, 2.3 + Math.sin(t * 3) * .15, 2.3, RING, CYA, .5); for (let i = 0; i < 12; i++) { const q = (t * .55 + i / 12) % 1, a = i * 2.4; FX.glow(x + Math.sin(a) * .85, y + q * 2.3, z + Math.cos(a) * .7, .2, i % 3 ? CYA : PNK, Math.sin(q * Math.PI) * .9); } if (run) for (const k of [-1, 0, 1]) FX.glow(x + k * .22, y + .4, z + .95, .55, k ? CYA : PNK, .65); };
  const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); if (lotl.teclas && lotl.root.visible && !Town.open) one(lotl.root, G.t, G.state === 'play'); for (const b of Race.bots) if (b.L.teclas && b.L.root.visible) one(b.L.root, G.t + b.ph, true); }; }

/* ---------- Código y comandos ---------- */
const Admin = {
  HASH: '56c1a5160dc1b043ecd392ee10389c6abf1b8bf9531b199c001608b9ffb0aef0', KEY: 'ajolote-expres-admin', COPY: 'ajolote-expres-antes-admin',
  open_: false, busy: false, sure: '', run: false, force: false, was: null, set: { inmune: false, poderes: false, ritmo: 1 },
  KEEP: ['best', 'bestDist', 'tot', 'logros', 'done', 'level', 'pase', 'birds', 'cards', 'logroNuevo'], // lo que una partida con trucos no puede cambiar
  hex: b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join(''),
  bytes: h => Uint8Array.from(h.match(/../g) || [], v => parseInt(v, 16)),
  async good(k) { return /^[0-9a-f]{64}$/.test(k || '') && this.hex(await crypto.subtle.digest('SHA-256', this.bytes(k))) === this.HASH; },
  async key(code) { const e = new TextEncoder(), m = await crypto.subtle.importKey('raw', e.encode(code.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']); return this.hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('ajolote-expres-admin'), iterations: 250000 }, m, 256)); },
  read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  write(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } },
  msg(t, bad) { const e = $('ad-msg'); e.textContent = t; e.classList.toggle('mal', !!bad); if (t) replay(e, 'pop'); },
  async open() { show('admin'); this.sure = ''; this.msg(''); $('ad-codigo').value = ''; if (!this.open_) { try { this.open_ = await this.good(this.read(this.KEY)); } catch (e) { this.open_ = false; } } this.draw(); },
  async enter() {
    if (this.busy) return; const v = $('ad-codigo').value; if (v.replace(/[^a-z0-9]/gi, '').length < 6) { this.msg('Escribe el código completo', true); return; }
    if (!window.crypto || !crypto.subtle) { this.msg('Este navegador no puede revisar el código. Abre el juego desde su página con https', true); return; }
    this.busy = true; this.msg('Revisando…'); let k = '', ok = false; try { k = await this.key(v); ok = await this.good(k); } catch (e) { /* código no válido */ } this.busy = false;
    if (!ok) { this.msg('Ese código no es', true); Sound.play('no'); return; }
    if (!this.read(this.COPY)) this.write(this.COPY, JSON.stringify(save)); // copia de la partida antes del primer truco
    this.write(this.KEY, k); this.open_ = true; if (!save.skins.includes('admin')) save.skins.push('admin'); store(); Sound.play('mission'); this.draw(); this.msg('¡Listo! Ya tienes a Comando');
  },
  /* ---- partidas con trucos ---- */
  begin() { const s = this.set; this.run = this.open_ && !Race.active && !Daily.active && (this.force || s.inmune || s.poderes || s.ritmo !== 1); this.force = false; if (!this.run) return; this.was = {}; for (const k of this.KEEP) this.was[k] = save[k] === undefined ? undefined : JSON.parse(JSON.stringify(save[k])); G.best0 = 0; },
  live() { return this.run && !Race.active && !Daily.active; },
  guard() { if (!this.live() || !this.set.inmune) return false; P.grace = 1.1; P.chase = 0; P.stumble = 0; clearAhead(12); return true; },
  before() { if (this.live()) save.best = 1e15; },
  after() { this.fest = ''; if (!this.run) return; this.run = false; for (const k in this.was) if (this.was[k] === undefined) delete save[k]; else save[k] = this.was[k]; this.was = null; $('r-best').textContent = fmt(save.best); $('r-title').textContent = 'Partida de administrador'; $('r-level').textContent = 'No cuenta para tu récord ni para los logros'; for (const id of ['r-logros', 'r-pase']) $(id).hidden = true; missionList('r-missions'); },
  /* fest: Villa Navidad y la Feria no son un tramo normal; se entra por su portal, aunque no sea su mes */
  fest: '',
  go(z) { if (G.state !== 'menu') DO.menu(); this.force = true; this.fest = z === XMAS ? 'navidad' : z === FERIA ? 'feria' : ''; if (this.fest) resetWorld(); else if (z !== undefined) { Route.once = z; resetWorld(); } startRun(); if (this.fest) Xmas.going = .36; },
  /* ---- lista de comandos ---- */
  CMD: {
    f1: ['flor', '+1.000', () => { save.coins += 1000; return 'Sumaste 1.000 flores'; }], f2: ['flor', '+10.000', () => { save.coins += 10000; return 'Sumaste 10.000 flores'; }], f3: ['flor', '+100.000', () => { save.coins += 100000; return 'Sumaste 100.000 flores'; }],
    cartas: ['carta', '+10 cartas', () => { save.letters += 10; return 'Sumaste 10 cartas'; }], tablas: ['tabla', '+10 tablas', () => { save.bubbles += 10; return 'Sumaste 10 tablas de repuesto'; }], cajas: ['caja', '3 cajas doradas', () => { save.boxes.push(2, 2, 2); return 'Tienes 3 cajas doradas para abrir en el menú'; }],
    temp: ['baston', '+500 de temporada', () => { save.canes = (save.canes || 0) + 500; save.chispas = (save.chispas || 0) + 500; return 'Sumaste 500 bastones y 500 chispitas'; }], dia: ['ruleta', 'Premios del día', () => { save.wheel = ''; save.chest.day = ''; return 'La ruleta y el cofre están listos otra vez'; }],
    skins: ['lotl', 'Todos los ajolotes', () => { save.skins = SKINS.map(s => s.id); return `Tienes los ${save.skins.length} ajolotes`; }], boards: ['tabla', 'Todas las tablas', () => { save.boards = BOARDS.map(b => b.id); return `Tienes las ${save.boards.length} tablas`; }],
    up: ['mejora', 'Poderes al máximo', () => { for (const k in save.up) save.up[k] = 5; return 'Todos los poderes están al máximo'; }], mundos: ['mundo', 'Todos los mundos', () => { save.open = SPECIAL.slice(); Town.migrate(); return 'Todos los mundos están abiertos'; }]
  },
  SETS: [['inmune', 'Invencible', 'Nada te hace perder'], ['poderes', 'Poderes sin fin', 'Imán, doble y ranas siempre encendidos']],
  PACE: [[.6, 'Lento'], [1, 'Normal'], [1.5, 'Rápido'], [2, 'Locura']],
  btn: (k, ic, t, on) => `<button data-ad="${k}"${on === undefined ? '' : ` aria-pressed="${on}"`}>${ic ? icon(ic) : ''}<span>${t}</span></button>`,
  draw() {
    $('ad-puerta').hidden = this.open_; const L = $('ad-lista'); L.hidden = !this.open_; if (!this.open_) { L.innerHTML = ''; return; } const c = ks => ks.map(k => this.btn('c:' + k, this.CMD[k][0], this.CMD[k][1])).join(''), s = this.set, w = [...TOWN_ORDER, XMAS, FERIA];
    L.innerHTML = `<p id="ad-saldo">${icon('flor')}<b>${fmt(save.coins)}</b>${icon('carta')}<b>${fmt(save.letters)}</b>${icon('tabla')}<b>${fmt(save.bubbles)}</b></p>
      <h3>Darte cosas</h3><div class="ad-g tres">${c(['f1', 'f2', 'f3'])}</div><div class="ad-g">${c(['cartas', 'tablas', 'cajas', 'temp', 'dia'])}</div>
      <h3>Desbloquear</h3><div class="ad-g">${c(['skins', 'boards', 'up', 'mundos'])}</div>
      <h3>Trucos</h3>${this.SETS.map(([k, n, t]) => `<button class="ad-si" data-ad="s:${k}" aria-pressed="${s[k]}"><span><b>${n}</b><small>${t}</small></span><i>${s[k] ? 'Sí' : 'No'}</i></button>`).join('')}<div class="ad-g cuatro">${this.PACE.map(([v, n]) => this.btn('r:' + v, '', n, s.ritmo === v)).join('')}</div>
      <h3>Pelear ya con un jefe</h3><div class="ad-g">${this.btn('j:garza', '', 'Doña Zancuda')}${this.btn('j:carpa', '', 'Don Bigotes')}</div>
      <h3>Ir a un mundo</h3><div class="ad-g">${w.map(z => this.btn('m:' + z, '', ZONES[z].name)).join('')}</div>
      <p class="chica">Las partidas con trucos no cuentan para tu récord, tus misiones ni tus logros; las flores sí se quedan. En las carreras y en el desafío diario los trucos se apagan.</p>
      <div class="ad-g">${this.btn('x:volver', '', this.sure === 'volver' ? '¿Seguro? Toca otra vez' : 'Volver a como estaba antes')}${this.btn('x:salir', '', 'Cerrar en este aparato')}</div>`;
  },
  tap(q) {
    if (!this.open_) return; const [a, k] = q.split(':'), top = $('admin').querySelector('.card').scrollTop; let m = '';
    if (a === 'c') { m = this.CMD[k][2](); store(); Logros.check(); Sound.play('buy'); parts.burst(0, 1.4, 0, C_PARTY, 24, 5); }
    else if (a === 's') { this.set[k] = !this.set[k]; Sound.play('click'); } else if (a === 'r') { this.set.ritmo = +k; Sound.play('click'); }
    else if (a === 'j') { this.go(); Boss.next = k; Boss.nextD = 60; return; } else if (a === 'm') { this.go(+k); return; }
    else if (k === 'salir') { this.write(this.KEY, null); this.open_ = false; this.set = { inmune: false, poderes: false, ritmo: 1 }; m = 'Menú cerrado. Para volver a entrar necesitas el código'; }
    else if (k === 'volver') { if (this.sure !== 'volver') { this.sure = 'volver'; this.draw(); return; } this.sure = ''; const c = this.read(this.COPY); if (!c) { m = 'No hay ninguna copia guardada'; } else { if (G.state !== 'menu') DO.menu(); this.set = { inmune: false, poderes: false, ritmo: 1 }; loadGame(c); if (!save.skins.includes('admin')) save.skins.push('admin'); store(); wear(save.skin); show('admin'); m = 'Tu partida volvió a como estaba antes de usar el código'; } }
    if (k !== 'volver') this.sure = ''; this.draw(); this.msg(m); $('admin').querySelector('.card').scrollTop = m ? 0 : top;
  }
};
{ const pace = Daily.pace, step = Daily.step, check = Logros.check;
  Daily.pace = function () { return pace.call(this) * (Admin.live() ? Admin.set.ritmo : 1); };
  Daily.step = function () { if (Admin.live() && Admin.set.poderes) for (const k of ['iman', 'doble', 'ranas']) timers[k] = Math.max(timers[k], durOf(k) * .98); step.call(this); };
  Logros.check = function () { if (!Admin.run) check.call(this); }; }
{ const s = Xmas.season; Xmas.season = function () { return Admin.fest ? SEASONS[Admin.fest] : s.call(this); }; }
{ const L = Shop.list; Shop.list = function (t) { return L.call(this, t).filter(o => !o.d.admin || o.own); }; } // los demás ni lo ven en la tienda
document.getElementById('ad-lista').addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; Sound.init(); Admin.tap(b.dataset.ad); });
document.getElementById('ad-codigo').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') Admin.enter(); });
{ const b = document.createElement('button'); b.className = 'cerrar'; b.dataset.do = 'help'; b.setAttribute('aria-label', 'Cerrar'); b.innerHTML = document.querySelector('#ayuda .cerrar').innerHTML; document.querySelector('#admin .card').prepend(b); }

'use strict';
/* Menú principal tipo sala de juego, tienda con fotos y detalles comunes de todas las ventanas.
   Las fotos (img/figuras.webp e img/mundos.jpg) se sacaron con los modelos del propio juego. */
const FIG = 's:lotl s:jade s:piloto s:ambar s:noche s:copito s:brasa s:nochebuena s:duende s:jengibre s:gala s:confeti s:cohete s:duna s:neon s:cosmo s:chef s:gol s:ninja s:tigre s:panda s:abeja s:heroe s:pirata s:mago s:dragon s:robot s:rey s:dorado s:muneco s:reno s:arbolito s:vaquero s:dj s:conde s:unicornio s:real s:fenix b:ola b:nenufar b:totopo b:pluma b:cocuyo b:glaciar b:magma b:trineo b:caramelo b:cohetazo b:disco b:sandia b:patineta b:guitarra b:manta b:alebrije b:tiburon b:ovni b:aurea b:avioncito p:iman p:doble p:papalote p:ranas p:reloj p:burbuja p:carta p:combustible s:prisma s:admin'.split(' ');
const fig = (key, c = '#fff') => { const i = FIG.indexOf(key); return i < 0 ? `<i class="fig" style="background:radial-gradient(circle,${c} 45%,transparent 47%)"></i>` : `<i class="fig" style="background-position:${(i % 8 / 7 * 100).toFixed(2)}% ${((i / 8 | 0) / 8 * 100).toFixed(2)}%"></i>`; };
const worldPic = z => { const i = TOWN_ORDER.indexOf(z); return i < 0 ? '' : `url(img/mundos.jpg) ${i % 3 * 50}% ${(i / 3 | 0) * 50}%/300% 300%`; };
{ const art = Album.art; Album.art = function (z) { return worldPic(z) || art.call(this, z); }; }

const Menu = {
  party: 0, sayT: 1.2, i: 0, x: 0,
  /* lo que dice el ajolote: primero lo que conviene saber, después saludos */
  lines() {
    const a = [], n = save.boxes.length; if (n) a.push(n === 1 ? '¡Tienes una caja sin abrir!' : `¡Tienes ${n} cajas sin abrir!`); if (Wheel.ready()) a.push('¡Tienes un giro gratis en la ruleta!'); if (Chest.ready()) a.push('¡Hay un cofre esperándote!'); if (!Daily.done()) a.push('¡Hoy hay desafío nuevo!'); if (Town.canBuy()) a.push('¡Ya puedes construir en el pueblo!'); if (save.fuel >= TANK) a.push('¡El cohete está listo para despegar!');
    return [...a, '¿Salimos a repartir?', 'Tócame, que sé bailar', save.best ? `Tu récord es ${fmt(save.best)}. ¡A superarlo!` : '¡Vamos por tu primer récord!', '¿Echamos una carrera?'];
  },
  draw() {
    const set = (id, n) => { const e = $(id), on = !!n; e.classList.toggle('aviso', on); const p = e.querySelector('.punto'); if (p) { p.hidden = !on; p.textContent = n === true ? '!' : n; } };
    $('m-best').textContent = fmt(save.best); $('m-coins').textContent = fmt(save.coins); $('m-letters').textContent = save.letters; $('m-mult').textContent = 'x' + baseMult(); $('b-cajas').hidden = !save.boxes.length;
    set('b-cajas', save.boxes.length); set('b-pueblo', Town.canBuy()); set('b-cofre', Chest.ready()); set('b-ruleta', Wheel.ready()); set('b-desafio', !Daily.done()); set('b-misiones', Pase.pending()); set('b-logros', !!save.logroNuevo || Logros.pending() > 0); const s = Xmas.season(); $('b-temporada').hidden = !s; if (s) { $('b-temporada').querySelector('b').textContent = s.tab; $('b-temporada').querySelector('use').setAttribute('href', '#i-' + s.icon); $('b-temporada').style.setProperty('--c', s.color); }
    const own = this.own(); $('m-nombre').textContent = skinOf(save.skin).name; document.querySelectorAll('.quien [data-do]').forEach(b => { b.style.visibility = own.length > 1 ? '' : 'hidden'; }); const w = save.world >= 0 ? ZONES[save.world].name : 'Al azar'; $('m-mundo').querySelector('b').textContent = w; $('m-mundo').querySelector('i').style.background = save.world >= 0 ? worldPic(save.world) : 'conic-gradient(#ff5d8f,#ffc42e,#35cfc0,#1c8fd0,#7c3fa0,#ff5d8f)';
  },
  own() { return SKINS.filter(s => save.skins.includes(s.id)); },
  swap(k) { const a = this.own(), i = a.findIndex(s => s.id === save.skin), s = a[(i + k + a.length) % a.length]; save.skin = s.id; wear(s.id); store(); this.draw(); this.dance(.9); Sound.play('lane'); parts.burst(0, 1, 0, [lin(s.gill), lin(s.tip), C_PARTY[3]], 26, 4); },
  dance(t = 1.8) { this.party = t; },
  /* ¿el toque cayó sobre el ajolote? */
  onMe(x, y) { const p = h => { const v = new T.Vector3(P.x, h, 0).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = p(0), b = p(2.1), h = a[1] - b[1]; return Math.abs(x - (a[0] + b[0]) / 2) < h * .48 && y > b[1] - h * .08 && y < a[1] + h * .08; },
  tickle() { const n = save.tot.toques = (save.tot.toques || 0) + 1, m = { 25: '¡Jaja, me haces cosquillas!', 50: '¡Ya vas 50! ¿No te cansas?', 75: '¡Jajaja! ¡No puedo más!', 90: '¡Falta poquito!' }[n]; store(); if (n === 100) Logros.check(); return m; },
  tap(x, y) { if (G.state !== 'menu' || document.body.dataset.view !== 'menu') return; Sound.init(); this.dance(); Sound.yay(); const m = this.onMe(x, y) && this.tickle(); this.say(m); for (let i = 0; i < 16; i++) parts.emit(rnd(-.8, .8), rnd(.6, 1.8), -.4, rnd(-2, 2), rnd(2, 5), rnd(-2, 0), pick(C_PARTY), rnd(.06, .12), 1.1, 7); },
  say(m) { const a = this.lines(), e = $('m-globo'); e.textContent = m || a[this.i++ % a.length]; e.hidden = false; replay(e, 'va'); this.sayT = 5.5; },
  /* se llama en cada cuadro del menú */
  mode(dt) {
    const home = document.body.dataset.view === 'menu'; if (home && (this.sayT -= dt) <= 0) this.say(); if (this.party > 0) this.party -= dt;
    if (!Town.open) { const t = G.t; FX.add(0, .06, 0, 3.4 + Math.sin(t * 2) * .2, 3.4, RING, YEL, .35); FX.glow(0, 1.2, 1.6, 6.5, ICE, .16); for (let i = 0; i < 12; i++) { const q = (t * .11 + i / 12) % 1, a = i * 2.4 + t * .25; FX.glow(Math.cos(a) * (1.4 + i % 3 * .5), .2 + q * 3.4, Math.sin(a) * 1.5 + .4, i % 3 ? .2 : .34, i % 2 ? YEL : PNK, Math.sin(q * Math.PI) * .9); } }
    return showBoard() ? 'surf' : this.party > 0 ? 'fiesta' : 'idle';
  }
};

/* ---------- Tienda: tarjetas con foto; tocar una la prueba y el botón de abajo la compra ---------- */
const Shop = {
  sel: { ajolotes: '', tablas: '', navidad: '' },
  list(t) { const own = k => save[k === 's' ? 'skins' : 'boards'], s = Xmas.S(), mine = d => d.canes && (d.season || 'navidad') === s.id, it = (k, d) => ({ k, d, key: k + ':' + d.id, own: own(k).includes(d.id), on: (k === 's' ? save.skin : save.board) === d.id }); return t === 'ajolotes' ? SKINS.filter(d => !d.canes || save.skins.includes(d.id)).map(d => it('s', d)) : t === 'tablas' ? BOARDS.filter(d => !d.canes || save.boards.includes(d.id)).map(d => it('b', d)) : [...SKINS.filter(mine).map(d => it('s', d)), ...BOARDS.filter(mine).map(d => it('b', d))]; },
  /* cosas que no se compran: se ganan por rango o en el pase */
  lock(d) { return d.rank ? `Se gana al llegar a ${RANKS[d.rank].n} 1 en el competitivo` : d.pase ? `Se gana gratis en el nivel ${d.pase} del pase` : d.todo ? 'Se gana al completar todos los logros' : ''; },
  price(o) { if (o.d.todo) return icon('medalla') + 'Logros'; return o.d.rank ? icon('copa') + RANKS[o.d.rank].n : o.d.pase ? icon('pase') + 'Nivel ' + o.d.pase : o.d.canes ? icon(Xmas.S().icon) + o.d.canes : o.d.cost ? icon('flor') + fmt(o.d.cost) : 'Gratis'; },
  draw(t, row) {
    const a = this.list(t), cur = a.find(o => o.key === this.sel[t]) || a.find(o => o.on) || a[0]; this.sel[t] = cur.key; const s = Xmas.S(), have = save[s.key], left = Xmas.days();
    const top = t === 'tablas' ? `<li class="tira">${icon('tabla')}<div><b>Una tabla más</b><small>Te salva de un choque. Tienes ${save.bubbles}</small></div><button data-bub class="${save.coins < 300 ? 'poor' : ''}">${icon('flor')}300</button></li>` : t === 'navidad' ? `<li class="tira">${icon(s.icon)}<div><b>Tienes ${fmt(have)} ${have === 1 ? s.one : s.many}</b><small>Se juntan en ${s.place}: entra por el portal de la carrera. ${left === 1 ? 'Hoy es el último día.' : `Quedan ${left} días.`}</small></div></li>` : '';
    return top + a.map(o => `<li class="pieza"><button data-ver="${o.key}" aria-pressed="${o === cur}" class="${o.own ? 'mia' : ''}">${o.on ? `<u>${icon('ok')}</u>` : ''}${fig(o.key, o.d.skin || o.d.c1)}<b>${o.d.name}</b><small>${o.on ? 'En uso' : o.own ? 'Tuya' : this.price(o)}</small></button></li>`).join('');
  },
  card(t) { const o = this.list(t).find(q => q.key === this.sel[t]); if (!o) return ''; const d = o.d, kind = o.k === 's' ? 'skin' : 'board', poor = !o.own && (this.lock(d) ? true : d.canes ? save[Xmas.S().key] < d.canes : save.coins < d.cost); return `<div><b>${d.name}</b><small>${d.note}${o.k === 's' ? giftNote(d.id) : `. Dura ${d.dur}\u00a0s`}</small></div><button class="main ${poor ? 'poor' : ''}" data-${kind}="${d.id}" ${o.on ? 'disabled' : ''}>${o.on ? 'En uso' : o.own ? 'Usar' : this.price(o)}</button>`; },
  /* probar sin comprar */
  look(key) { const [k, id] = key.split(':'); this.sel[tab] = key; if (k === 's') { Xmas.look = 'skin'; if (!lotlCache[id]) $('s-msg').textContent = ''; wear(id); } else { Xmas.look = 'board'; Board.pick(id); } Sound.play('lane'); parts.burst(0, .9, 0, C_PARTY, 12, 3); }
};

/* ---------- Cada ventana con botón de cerrar y color propio ---------- */
for (const id of ['misiones', 'ayuda', 'cofre', 'album', 'logros', 'desafio', 'carrera', 'amigos', 'sala', 'ruleta', 'rangos', 'shop', 'pueblo', 'nombre', 'pase']) { const b = document.createElement('button'); b.className = 'cerrar'; b.dataset.do = id === 'sala' ? 'salasale' : id === 'amigos' ? 'amigosale' : id === 'nombre' ? 'nombresale' : id === 'rangos' ? 'race' : 'back'; b.setAttribute('aria-label', 'Cerrar'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>'; document.querySelector(`#${id} .card`).prepend(b); }
{ let d = null; canvas.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); canvas.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 14) Menu.tap(e.clientX, e.clientY); d = null; }); }

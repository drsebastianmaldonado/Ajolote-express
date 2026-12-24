'use strict';
/* Menú principal tipo sala de juego, tienda con fotos y detalles comunes de todas las ventanas.
   Las fotos (img/figuras.webp e img/mundos.jpg) se sacaron con los modelos del propio juego. */
const FIG = 's:lotl s:jade s:piloto s:ambar s:noche s:copito s:brasa s:nochebuena s:duende s:jengibre s:gala s:confeti s:cohete s:duna s:neon s:cosmo s:chef s:gol s:ninja s:tigre s:panda s:abeja s:heroe s:pirata s:mago s:dragon s:robot s:rey s:dorado s:muneco s:reno s:arbolito s:vaquero s:dj s:conde s:unicornio s:real s:fenix b:ola b:nenufar b:totopo b:pluma b:cocuyo b:glaciar b:magma b:trineo b:caramelo b:cohetazo b:disco b:sandia b:patineta b:guitarra b:manta b:alebrije b:tiburon b:ovni b:aurea b:avioncito p:iman p:doble p:papalote p:ranas p:reloj p:burbuja p:carta p:combustible s:prisma s:admin s:galaxia s:surfi s:faraon s:medusa s:trueno s:helado s:calaca s:vapor s:kabuto s:kitsune s:champi s:tiburcio s:fiordo s:pavo s:xolotl'.split(' ');
const fig = (key, c = '#fff') => { if (key === 's:pixel') return `<i class="fig cuadritos" style="background-image:url(${PIXEL.pic})"></i>`; const i = FIG.indexOf(key); return i < 0 ? `<i class="fig" style="background:radial-gradient(circle,${c} 45%,transparent 47%)"></i>` : `<i class="fig" style="background-position:${(i % 8 / 7 * 100).toFixed(2)}% ${((i / 8 | 0) / 10 * 100).toFixed(2)}%"></i>`; };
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
    return this.party > 0 ? 'fiesta' : 'idle';
  }
};

/* ---------- Tienda: el puesto del canal, con cartas de madera en fila que se deslizan de lado ---------- */
const Shop = {
  tab: '', TITLE: { ajolotes: 'de <em>ajolotes</em>', tablas: 'de <em>tablas</em>', mejoras: 'de <em>poderes</em>', premium: '<em>premium</em>' },
  list(t) { const own = k => save[k === 's' ? 'skins' : 'boards'], s = Xmas.S(), mine = d => d.canes && (d.season || 'navidad') === s.id, it = (k, d) => ({ k, d, key: k + ':' + d.id, own: own(k).includes(d.id), on: (k === 's' ? save.skin : save.board) === d.id }); return t === 'ajolotes' ? SKINS.filter(d => !d.canes || save.skins.includes(d.id)).map(d => it('s', d)) : t === 'tablas' ? BOARDS.filter(d => !d.canes || save.boards.includes(d.id)).map(d => it('b', d)) : [...SKINS.filter(mine).map(d => it('s', d)), ...BOARDS.filter(mine).map(d => it('b', d))]; },
  /* cosas que no se compran: se ganan por rango o en el pase */
  lock(d) { return d.rank ? `Se gana al llegar a ${RANKS[d.rank].n} 1 en el competitivo` : d.pase ? `Se gana gratis en el nivel ${d.pase} del pase` : d.todo ? 'Se gana al completar todos los logros' : ''; },
  price(o) { if (o.d.todo) return icon('medalla') + 'Logros'; if (o.d.ruleta) return icon('ruleta') + 'Ruleta'; return o.d.rank ? icon('copa') + RANKS[o.d.rank].n : o.d.pase ? icon('pase') + 'Nivel ' + o.d.pase : o.d.canes ? icon(Xmas.S().icon) + o.d.canes : o.d.letters ? icon('carta') + fmt(o.d.letters) + ' cartas' : o.d.cost ? icon('flor') + fmt(o.d.cost) : 'Gratis'; },
  /* una carta: nombre, foto, estado o precio, y su botón */
  plank(c) { return `<li class="carta ${c.cls || ''}"><b>${c.name}</b><div class="foto">${c.pic}</div><small>${c.note}</small>${c.tag ? `<span class="lazo">${c.tag}</span>` : `<strong>${c.price || ''}</strong>`}<button class="${c.btn}" ${c.attr} ${c.off ? 'disabled' : ''}>${c.label}</button></li>`; },
  item(o) {
    const d = o.d, lock = !o.own && this.lock(d), poor = !o.own && !d.ruleta && (d.canes ? save[Xmas.S().key] < d.canes : d.letters ? save.letters < d.letters : save.coins < d.cost);
    return this.plank({ cls: o.on ? 'puesta' : '', name: d.name, pic: fig(o.key, d.skin || d.c1), note: d.note + (d.letters && !o.own ? `. Tienes ${fmt(save.letters)} ${save.letters === 1 ? 'carta' : 'cartas'}` : o.k === 's' ? giftNote(d.id) : `. Dura ${d.dur}\u00a0s`), tag: o.on ? 'Equipado' : o.own ? 'Desbloqueado' : '', price: this.price(o), attr: `data-${o.k === 's' ? 'skin' : 'board'}="${d.id}"`, btn: o.own ? 'verde' : lock || poor ? 'gris' : 'dorado', off: o.on, label: o.on ? 'En uso' : o.own ? 'Seleccionar' : d.ruleta ? 'Ir a girar' : lock ? 'Cómo se gana' : 'Comprar' });
  },
  power(k) { const n = save.up[k], max = n > 4, c = upCost(k); return this.plank({ name: POWERS[k].name, pic: fig('p:' + k, POWERS[k].color) + `<i class="niveles">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</i>`, note: `${POWERS[k].desc}. Dura ${fmt1(durOf(k))}\u00a0s`, tag: max ? 'Al máximo' : '', price: icon('flor') + fmt(c), attr: `data-up="${k}"`, btn: max ? 'verde' : c > save.coins ? 'gris' : 'dorado', off: max, label: max ? 'Completo' : 'Mejorar' }); },
  draw(t) {
    if (t === 'mejoras') return Object.keys(save.up).map(k => this.power(k)).join('');
    if (t === 'premium') return PREMIUM.map(p => this.plank({ name: p.name, pic: `<span class="chip" style="background:${p.c1};border-color:${p.c2}"></span>`, note: p.note, price: p.price, attr: 'data-pronto', btn: 'gris', off: true, label: 'Pronto' })).join('');
    const one = t === 'tablas' ? this.plank({ name: 'Una tabla más', pic: icon('tabla'), note: `Te salva de un choque. Tienes ${save.bubbles}`, price: icon('flor') + 300, attr: 'data-bub', btn: save.coins < 300 ? 'gris' : 'dorado', label: 'Comprar' }) : '';
    return one + this.list(t).map(o => this.item(o)).join('');
  },
  note(t) { if (t === 'premium') return 'Próximamente. Es una muestra: no se puede comprar, no se cobra nada y los precios son de ejemplo.'; if (t !== 'navidad') return ''; const s = Xmas.S(), left = Xmas.days(); return `Los ${s.many} se juntan en ${s.place}: entra por el portal de la carrera. ${left === 1 ? 'Hoy es el último día.' : `Quedan ${left} días.`}`; },
  count(t) { if (t === 'premium') return ''; if (t === 'mejoras') { const a = Object.values(save.up); return `${a.filter(n => n > 4).length}/${a.length} poderes al máximo`; } const a = this.list(t); return `${a.filter(o => o.own).length}/${a.length} ${t === 'ajolotes' ? 'ajolotes desbloqueados' : t === 'tablas' ? 'tablas desbloqueadas' : 'desbloqueados'}`; },
  /* llevar una carta al centro */
  cards() { return [...$('s-list').children]; },
  mid() { const L = $('s-list'), m = L.scrollLeft + L.clientWidth / 2; let n = 0, d = 1e9; this.cards().forEach((c, i) => { const q = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (q < d) { d = q; n = i; } }); return n; },
  go(n, now) { const L = $('s-list'), a = this.cards(), c = a[clamp(n, 0, a.length - 1)]; if (c) L.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - L.clientWidth / 2, behavior: now || calm ? 'auto' : 'smooth' }); },
  ends() { const L = $('s-list'), b = document.querySelectorAll('#s-fila>button'); b[0].disabled = L.scrollLeft < 8; b[1].disabled = L.scrollLeft > L.scrollWidth - L.clientWidth - 8; }
};
/* el dedo desliza solo; esto suma arrastrar con el ratón, la rueda, los botones y las flechas del teclado */
{
  const row = document.getElementById('s-fila'), L = document.getElementById('s-list'); let d = null, moved = false, w = 0;
  L.addEventListener('scroll', () => Shop.ends(), { passive: true });
  L.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) d = { x: e.clientX, s: L.scrollLeft, n: Shop.mid() }; });
  addEventListener('pointermove', e => { if (!d) return; const q = e.clientX - d.x; if (!moved && Math.abs(q) < 7) return; moved = true; L.classList.add('suelta'); L.scrollLeft = d.s - q; });
  const up = e => { if (!d) return; const q = e.clientX - d.x, n = Shop.mid(); if (moved) { Shop.go(n === d.n && Math.abs(q) > 40 ? n - Math.sign(q) : n); setTimeout(() => { if (!d) L.classList.remove('suelta'); }, 420); } d = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  L.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true); L.addEventListener('dragstart', e => e.preventDefault());
  L.addEventListener('wheel', e => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); if (e.timeStamp - w > 170) { w = e.timeStamp; Shop.go(Shop.mid() + Math.sign(e.deltaY)); } }, { passive: false });
  row.addEventListener('click', e => { const b = e.target.closest('[data-paso]'); if (!b) return; e.stopPropagation(); Sound.init(); Sound.play('lane'); Shop.go(Shop.mid() + +b.dataset.paso); });
  addEventListener('keydown', e => { const k = document.body.dataset.view !== 'shop' ? 0 : e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); Shop.go(Shop.mid() + k); } });
  addEventListener('resize', () => { if (document.body.dataset.view === 'shop') Shop.go(Shop.mid(), true); });
}

/* ---------- Cada ventana con botón de cerrar y color propio ---------- */
for (const id of ['misiones', 'ayuda', 'cofre', 'album', 'logros', 'desafio', 'carrera', 'amigos', 'sala', 'ruleta', 'rangos', 'pueblo', 'nombre', 'pase']) { const b = document.createElement('button'); b.className = 'cerrar'; b.dataset.do = id === 'sala' ? 'salasale' : id === 'amigos' ? 'amigosale' : id === 'nombre' ? 'nombresale' : id === 'rangos' ? 'race' : 'back'; b.setAttribute('aria-label', 'Cerrar'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>'; document.querySelector(`#${id} .card`).prepend(b); }
{ let d = null; canvas.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); canvas.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 14) Menu.tap(e.clientX, e.clientY); d = null; }); }

'use strict';
/* Logros: medallas de bronce, plata y oro, y hazañas únicas. El premio se reclama con un botón en la pantalla de Logros.
   save.logros guarda el nivel ganado de cada uno, save.cobrados cuántos niveles ya se cobraron y save.tot los totales de todas las carreras. */
const tot = k => (save.tot[k] || 0) + (Logros.live ? stats[k] || 0 : 0);
const LOGROS = [
  { id: 'dist', name: 'Cartero incansable', text: n => `Recorre ${fmt(n)} metros en total`, lv: [5000, 25000, 100000], val: () => tot('dist') },
  { id: 'record', name: 'Leyenda del canal', text: n => `Consigue ${fmt(n)} puntos en una carrera`, lv: [5000, 25000, 100000], val: () => Math.max(save.best, Logros.live ? G.score : 0) },
  { id: 'flores', name: 'Ramo enorme', text: n => `Junta ${fmt(n)} flores corriendo`, lv: [500, 5000, 25000], val: () => tot('coins') },
  { id: 'saltos', name: 'Patas de resorte', text: n => `Salta ${fmt(n)} veces`, lv: [100, 1000, 3000], val: () => tot('jumps') },
  { id: 'agachadas', name: 'Panza al agua', text: n => `Deslízate ${fmt(n)} veces`, lv: [50, 500, 2500], val: () => tot('slides') },
  { id: 'poderes', name: 'Bien equipado', text: n => `Usa ${fmt(n)} potenciadores`, lv: [10, 75, 150], val: () => tot('powers') },
  { id: 'carreras', name: 'Otra vuelta más', text: n => `Juega ${fmt(n)} carreras`, lv: [10, 50, 200], val: () => save.runs },
  { id: 'jefes', name: 'Domador de jefes', text: n => n === 1 ? 'Gana una pelea contra un jefe' : `Gana ${n} peleas contra jefes`, lv: [1, 10, 40], val: () => tot('bosses') },
  { id: 'pueblo', name: 'Arquitecto', text: n => n === 1 ? 'Termina una construcción del pueblo' : `Termina ${n} construcciones del pueblo`, lv: [1, 3, 9], val: () => Town.finished() },
  { id: 'amigos', name: 'Gran familia', text: n => `Ten ${n} ajolotes`, lv: [3, 6, 10], val: () => save.skins.length },
  { id: 'caminos', name: 'Por el lado difícil', text: n => n === 1 ? 'Termina un camino difícil' : `Termina ${n} caminos difíciles`, lv: [1, 10, 40], val: () => tot('dificil') },
  // hazañas
  { id: 'vecinos', name: 'Querido por todos', text: () => 'Haz que los vecinos te tiren flores', lv: [1], val: () => tot('vecinos') },
  { id: 'garza', name: 'Plumas al viento', text: () => 'Véncele a Doña Zancuda', lv: [1], val: () => tot('garza') },
  { id: 'carpa', name: 'Pez fuera del agua', text: () => 'Véncele a Don Bigotes', lv: [1], val: () => tot('carpa') },
  { id: 'impecable', name: 'Intocable', text: () => 'Gana una pelea sin que te toquen', lv: [1], pay: 500, val: () => tot('limpia') },
  { id: 'porpoco', name: 'Por un pelito', text: n => `Logra ${n} esquives justos en una pelea`, lv: [4], val: () => Logros.near },
  { id: 'racha', name: 'Paso de bailarín', text: n => `Llega a una racha de ${n} obstáculos`, lv: [25], val: () => Logros.live ? stats.combo || 0 : 0 },
  { id: 'lejos', name: 'Hasta el horizonte', text: n => `Recorre ${fmt(n)} metros en una sola carrera`, lv: [3000], val: () => Math.max(save.bestDist, Logros.live ? stats.dist : 0) },
  { id: 'dieta', name: 'Alergia a las flores', text: n => `Corre ${n} metros sin tocar una flor`, lv: [350], val: () => Logros.live && !stats.coins ? stats.dist : 0 },
  { id: 'trucos', name: 'Rey de la nieve', text: n => `Haz ${n} trucos en una bajada de snowboard`, lv: [6], val: () => Mech.tricks || 0 },
  { id: 'colibri', name: 'Dedos de oro', text: () => 'Atrapa al colibrí dorado', lv: [1], val: () => save.birds || 0 },
  { id: 'rayo', name: 'Más rápido que el rayo', text: () => 'Gánale la carrera a Rayo', lv: [1], val: () => tot('rayo') },
  { id: 'patos', name: 'Cuidado con los patos', text: () => 'Sobrevive a una estampida', lv: [1], val: () => tot('patos') },
  { id: 'album', name: 'Viajero', text: n => `Consigue las ${n} postales del álbum`, lv: [9], pay: 400, val: () => save.cards.filter(z => TOWN_ORDER.includes(z)).length },
  { id: 'tormenta', name: 'Ojos de arena', text: () => 'Cruza una tormenta de arena sin perder el rastro', lv: [1], val: () => tot('tormenta') },
  { id: 'melodia', name: 'Pianista de luz', text: () => 'Toca la melodía completa en la ciudad del futuro', lv: [1], val: () => tot('melodia') },
  { id: 'terrazas', name: 'Amo de las terrazas', text: () => 'Cruza los techos de la ciudad del futuro sin caerte', lv: [1], val: () => tot('terrazas') },
  { id: 'luna', name: 'Un pequeño paso', text: n => n === 1 ? 'Llega a la Luna en el cohete' : `Viaja ${n} veces en el cohete`, lv: [1, 5, 20], val: () => tot('luna') },
  { id: 'constela', name: 'Une las estrellas', text: n => n === 1 ? 'Completa una constelación' : `Completa ${n} constelaciones`, lv: [1, 10, 30], val: () => tot('constela') },
  { id: 'agujero', name: 'Nada me atrapa', text: n => `Escapa de ${n} agujeros negros`, lv: [5], val: () => tot('agujero') },
  { id: 'cajas', name: 'Manos curiosas', text: n => n === 1 ? 'Abre una caja sorpresa' : `Abre ${n} cajas sorpresa`, lv: [1, 10, 50], val: () => save.tot.cajas || 0 },
  { id: 'podio', name: 'Rey de la pista', text: n => n === 1 ? 'Gana una carrera contrarreloj' : `Gana ${n} carreras contrarreloj`, lv: [1, 10, 40], val: () => save.race.wins },
  { id: 'rango', name: 'Camino a la cima', text: n => `Llega al rango ${RANKS[n].n} en el competitivo`, lv: [1, 2, 4], val: () => save.race.top || 0 },
  { id: 'mina', name: 'Minero veloz', text: n => n === 1 ? 'Termina un viaje en carrito de mina' : `Termina ${n} viajes en carrito de mina`, lv: [1, 5, 10], val: () => tot('mina') },
  { id: 'online', name: 'Cartero del mundo', text: n => n === 1 ? 'Corre una carrera online contra otra persona' : `Corre ${n} carreras online`, lv: [1, 10, 50], val: () => save.tot.online || 0 },
  { id: 'cosquillas', name: 'Ataque de cosquillas', text: n => `Toca ${n} veces a tu ajolote en el menú`, lv: [100], pay: 300, secret: 'A alguien del menú le gustan las cosquillas…', val: () => save.tot.toques || 0 },
  { id: 'navidad', name: 'Espíritu navideño', text: () => 'Cruza el portal a Villa Navidad (en diciembre)', lv: [1], val: () => tot('villa') },
  { id: 'feria', name: 'Año nuevo, canal nuevo', text: () => 'Cruza el portal a la Feria de Año Nuevo (en enero)', lv: [1], cuando: () => (Xmas.season() || {}).id === 'feria', val: () => tot('feria') }
];
const MEDAL = ['bronce', 'plata', 'oro'];
const Logros = {
  live: false, near: 0, clean: true, tick: 0, news: [], queue: [], busy: 0,
  pay(l, i) { return l.pay || (l.lv.length > 1 ? [50, 150, 400][i] : 200); },
  medal(l, n) { return n <= 0 ? 'nada' : l.lv.length > 1 ? MEDAL[n - 1] : 'oro'; },
  count() { return LOGROS.reduce((a, l) => a + Math.min(l.lv.length, save.logros[l.id] || 0), 0); },
  /* los que se muestran: uno con fecha aparece recién cuando su mundo está abierto, y se queda si ya lo ganaste */
  list: () => LOGROS.filter(l => !l.cuando || l.cuando() || save.logros[l.id] > 0),
  get all() { return this.list().reduce((a, l) => a + l.lv.length, 0); },
  init() { if (!save.tot.dist && save.runs > 0) save.tot.dist = save.bestDist; if (!save.cobrados) { save.cobrados = { ...save.logros }; store(); } { const n = save.logros.retos || 0, c = save.cobrados.retos || 0; if (n > c) { save.coins += [50, 150, 400].slice(c, n).reduce((a, b) => a + b, 0); save.cobrados.retos = n; store(); } } /* el logro de los desafíos ya no existe: si quedaba un premio sin cobrar, se paga */ this.check(); }, // lo ganado antes de esta versión ya se había cobrado solo
  /* premio que espera en un logro: los niveles ganados que todavía no se reclamaron */
  owed(l) { const has = Math.min(l.lv.length, save.logros[l.id] || 0); let p = 0; for (let i = (save.cobrados || {})[l.id] || 0; i < has; i++) p += this.pay(l, i); return p; },
  pending() { return LOGROS.reduce((a, l) => a + (this.owed(l) ? 1 : 0), this.canFinal() ? 1 : 0); },
  /* premio final por completarlos todos: no cuentan los de temporada, que solo se pueden hacer en su fecha */
  FINAL: { coins: 30000, skin: 'prisma' },
  goals: () => LOGROS.filter(l => !['navidad', 'feria'].includes(l.id)),
  done() { return this.goals().filter(l => (save.logros[l.id] || 0) >= l.lv.length).length; },
  canFinal() { return !save.logroFinal && this.done() >= this.goals().length; },
  claimFinal() { if (!this.canFinal()) return; const f = this.FINAL; save.logroFinal = true; save.coins += f.coins; if (!save.skins.includes(f.skin)) save.skins.push(f.skin); save.skin = f.skin; wear(f.skin); store(); Sound.play('mission'); Sound.play('power'); parts.burst(0, 1.4, 0, C_PARTY, 90, 8); this.draw(); const m = $('l-msg'); m.textContent = `¡Completaste todos los logros! Ganaste ${fmt(f.coins)} flores y a ${skinOf(f.skin).name}`; replay(m, 'pop'); },
  drawFinal() { const n = this.done(), t = this.goals().length, got = !!save.logroFinal, can = this.canFinal(), f = this.FINAL; $('l-final').className = got ? 'ok' : can ? 'listo' : ''; $('l-final').innerHTML = `${fig('s:' + f.skin, skinOf(f.skin).skin)}<div><b>${got ? '¡Todo completo!' : 'Completa todos los logros'}</b><small>${skinOf(f.skin).name} y ${icon('flor')}${fmt(f.coins)}</small>${got || can ? '' : `<i><u style="transform:scaleX(${(n / t).toFixed(3)})"></u></i>`}</div>${got ? icon('ok') : can ? '<button class="main" data-final>Reclamar</button>' : `<span>${n}/${t}</span>`}`; },
  claim(id) { const list = id ? LOGROS.filter(l => l.id === id) : LOGROS; let p = 0; save.cobrados = save.cobrados || {}; for (const l of list) { const n = this.owed(l); if (!n) continue; p += n; save.cobrados[l.id] = Math.min(l.lv.length, save.logros[l.id] || 0); } if (!p) return; save.coins += p; store(); Sound.play('buy'); Sound.play('coin'); this.draw(); const m = $('l-msg'); m.innerHTML = `¡Cobraste ${icon('flor')}${fmt(p)}! Ahora tienes ${fmt(save.coins)} flores`; replay(m, 'pop'); }, // quien ya jugaba conserva lo que se puede saber
  start() { this.live = true; this.near = 0; this.news = []; },
  /* al terminar la carrera, sus números pasan a los totales una sola vez */
  finish() { this.check(); if (this.live) { this.live = false; for (const k of ['dist', 'coins', 'jumps', 'slides', 'powers', 'bosses', 'garza', 'carpa', 'limpia', 'rayo', 'patos', 'villa', 'feria', 'dificil', 'vecinos', 'tormenta', 'melodia', 'terrazas', 'mina', 'luna', 'constela', 'agujero']) save.tot[k] = Math.floor((save.tot[k] || 0) + (stats[k] || 0)); } const e = $('r-logros'); e.hidden = !this.news.length; e.textContent = this.news.length ? (this.news.length > 1 ? 'Logros nuevos: ' : 'Logro nuevo: ') + this.news.join(', ') + '. Reclama el premio en Logros' : ''; },
  check() {
    let won = 0, got = 0;
    for (const l of LOGROS) { let n = save.logros[l.id] || 0; const v = l.val(); while (n < l.lv.length && v >= l.lv[n]) { const p = this.pay(l, n); n++; save.logros[l.id] = n; got += p; won++; this.news.push(l.name); this.queue.push([l.name, l.text(l.lv[n - 1]), p, this.medal(l, n)]); } }
    if (!won) return; save.logroNuevo = true; store(); if (this.queue.length > 3) { const p = this.queue.reduce((a, q) => a + q[2], 0); this.queue = [[`${this.queue.length} logros nuevos`, 'Reclama sus premios en Logros', p, 'oro']]; }
    if (document.body.dataset.view === 'menu') show('menu');
  },
  frame(dt) {
    if ((this.tick -= dt) <= 0) { this.tick = .5; this.check(); }
    if (this.busy > 0) { if ((this.busy -= dt) <= 0) $('medalla').classList.remove('va'); return; }
    if (!this.queue.length || Boss.on || this.live && G.state !== 'play') return; // en plena pelea espera, para no tapar nada
    const [name, text, p, m] = this.queue.shift(), e = $('medalla'); e.innerHTML = `<svg class="${m}" aria-hidden="true"><use href="#i-medalla"/></svg><div><b>${name}</b><span>${text}</span></div><em>${icon('flor')}${p}<small>Reclámalo en Logros</small></em>`; replay(e, 'va'); this.busy = 3.2; Sound.play('mission');
  },
  draw() {
    this.queue = []; this.busy = 0; $('medalla').classList.remove('va'); // aquí ya se ven todos
    const n = this.count(), w = LOGROS.reduce((a, l) => a + (this.owed(l) ? 1 : 0), 0), tot = LOGROS.reduce((a, l) => a + this.owed(l), 0); $('l-num').textContent = `${n} de ${this.all} medallas`; $('l-todo').hidden = w < 2; $('l-todo').innerHTML = `Reclamar todo ${icon('flor')}${fmt(tot)}`; $('l-msg').textContent = w ? 'Toca Reclamar para cobrar tus flores' : ''; $('l-barra').style.transform = `scaleX(${n / this.all})`; save.logroNuevo = false; store(); this.drawFinal();
    $('l-list').innerHTML = this.list().map(l => { const has = Math.min(l.lv.length, save.logros[l.id] || 0), full = has >= l.lv.length, goal = l.lv[Math.min(has, l.lv.length - 1)], v = full ? goal : Math.min(goal, Math.floor(l.val())); const due = this.owed(l); return `<li class="${full && !due ? 'ok' : ''}${due ? ' cobrar' : ''}"><svg class="${this.medal(l, has)}" aria-hidden="true"><use href="#i-medalla"/></svg><div><b>${l.secret && !full ? 'Logro secreto' : l.name}</b><small>${l.secret && !full ? l.secret : l.text(goal)}</small>${full ? '' : `<i><u style="transform:scaleX(${(v / goal).toFixed(3)})"></u></i>`}</div>${due ? `<button class="main reclamar" data-claim="${l.id}">Reclamar ${icon('flor')}${fmt(due)}</button>` : `<span>${full ? 'Completo' : `${icon('flor')}${this.pay(l, has)}${goal > 1 ? `<small>${fmt(v)}/${fmt(goal)}</small>` : ''}`}</span>`}</li>`; }).join('');
  }
};

document.getElementById('l-list').addEventListener('click', e => { const b = e.target.closest('[data-claim]'); if (!b) return; Sound.init(); Logros.claim(b.dataset.claim); });
document.getElementById('l-todo').addEventListener('click', () => { Sound.init(); Logros.claim(); });

/* ---------- Lo que hay que mirar en el resto del juego ---------- */
{ const { start, defeat, close } = Boss;
  Boss.start = function () { Logros.clean = true; Logros.near = 0; start.call(this); };
  Boss.defeat = function () { const k = this.kind; defeat.call(this); stats[k] = (stats[k] || 0) + 1; if (Logros.clean) stats.limpia = (stats.limpia || 0) + 1; };
  Boss.close = function () { Logros.near++; close.call(this); }; }
{ const end = Events.end; Events.end = function () { const id = this.id, over = this.left <= 0; if (over && (id === 'patos' || id === 'rival' && this.mine > this.theirs)) { const k = id === 'rival' ? 'rayo' : id; stats[k] = (stats[k] || 0) + 1; } end.call(this); }; }
{ const enter = Xmas.enter; Xmas.enter = function () { const k = this.S().id === 'feria' ? 'feria' : 'villa'; stats[k] = (stats[k] || 0) + 1; enter.call(this); }; }
document.addEventListener('click', e => { if (e.target.closest('[data-final]')) { Sound.init(); Logros.claimFinal(); } });

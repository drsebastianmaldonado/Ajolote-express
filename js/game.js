'use strict';
/* Juego: generación de la pista, física, choques, potenciadores, misiones, tienda e interfaz. */
const LANE = 2.5, START_V = 17, MAX_V = 38, RAMP_TIME = 150; // de 17 a 38 en 2 minutos y medio; las partidas normales siguen acelerando sin límite, el desafío diario se queda en 38
const GRAV = 36, JUMP_V = 12, SUPER_V = 17.8, FLY_H = 11, VIEW = 135;
const $ = id => document.getElementById(id);
const fmt = n => Math.floor(n).toLocaleString('es');
const fmt1 = n => n.toLocaleString('es', { maximumFractionDigits: 1 });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Progreso guardado en este navegador ---------- */
const SAVE_KEY = 'ajolote-expres-1';
const save = { coins: 0, letters: 2, bubbles: 3, best: 0, bestDist: 0, runs: 0, skins: ['lotl'], skin: 'lotl', boards: ['ola'], board: 'ola', up: { iman: 0, doble: 0, papalote: 0, ranas: 0, reloj: 0, burbuja: 0 }, chest: { day: '', streak: 0 }, cards: [], canes: 0, chispas: 0, fuel: 0, boxes: [], pops: 0, wheel: '', race: { best: 0, wins: 0, runs: 0, cups: 0, top: 0, pend: 0 }, nick: null, daily: { day: '', done: false, best: 0, last: '', streak: 0 }, tot: {}, logros: {}, world: -1, town: {}, open: null, level: 1, done: [false, false, false], sound: true, music: true };
const FRESH = JSON.stringify(save), BACKUP_KEY = SAVE_KEY + '-respaldo'; // partida nueva y copia de la anterior
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) Object.assign(save, s, { up: { ...save.up, ...s.up }, race: { ...save.race, ...s.race } }); } catch (e) { /* sin almacenamiento */ }
const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* sin almacenamiento */ } };
Sound.on = save.sound; Sound.musicOn = save.music;

/* ---------- Misiones: tres por nivel, cada nivel suma 1 al multiplicador ---------- */
const MISSIONS = [
  ['coins', l => 40 + l * 30, n => `Recoge ${fmt(n)} flores en una carrera`],
  ['jumps', l => 8 + l * 4, n => `Salta ${n} veces en una carrera`],
  ['dist', l => 400 + l * 250, n => `Recorre ${fmt(n)} metros`],
  ['slides', l => 5 + l * 3, n => `Deslízate ${n} veces en una carrera`],
  ['roof', l => 60 + l * 40, n => `Corre ${n} metros sobre techos`],
  ['powers', l => 1 + Math.ceil(l / 2), n => `Usa ${n} potenciadores en una carrera`],
  ['score', l => 3000 * l * l + 2000, n => `Consigue ${fmt(n)} puntos`],
  ['bosses', () => 1, () => 'Espanta a doña Zancuda en una pelea']
];
const missions = () => [0, 1, 2].map(i => { const m = MISSIONS[((save.level - 1) * 3 + i) % MISSIONS.length], n = m[1](Math.min(save.level, 20)); return { key: m[0], goal: n, text: m[2](n) }; });

/* ---------- Estado ---------- */
const G = { state: 'menu', t: 0, dist: 0, speed: START_V, time: 0, score: 0, cam: 0, shake: 0, over: 0, spawnD: 0, powerD: 0, letterD: 0, revives: 0, zone: 0 };

const P = { lane: 0, x: 0, y: 0, vy: 0, ground: true, slide: 0, grace: 0, chase: 0, stumble: 0, flying: false, air: false, row: 0, shield: 0, hits: 0, turbo: 0, queued: 0, flip: false, land: 0, down: 0 };
const stats = { coins: 0, jumps: 0, slides: 0, dist: 0, roof: 0, powers: 0, score: 0, letters: 0, bosses: 0 };
const timers = { iman: 0, doble: 0, papalote: 0, ranas: 0, reloj: 0, burbuja: 0 };
const boardHas = p => [].concat(Board.def.perk || []).includes(p), boardOn = p => P.shield > 0 && boardHas(p);
const mult = () => baseMult() * (timers.doble > 0 ? 2 : 1) * (boardOn('doble') ? 2 : 1);
const durOf = k => k === 'tabla' ? Board.def.dur : k === 'papalote' ? 6 + save.up[k] : k === 'reloj' ? 4 + save.up[k] * .8 : k === 'burbuja' ? 14 + save.up[k] * 4 : 9 + save.up[k] * 2;
let obs = [], coins = [], items = [], scn = [], banks = [], hints = [];

let lotl, mode = 'idle';
const skinOf = id => SKINS.find(s => s.id === id) || SKINS[0];
const lotlCache = {};
function wear(id) {
  if (lotl) lotl.root.visible = false;
  lotl = lotlCache[id] || (lotlCache[id] = makeLotl(skinOf(id)));
  if (!lotl.root.parent) scene.add(lotl.root);
  lotl.root.visible = true;
}
const heron = makeHeron(); scene.add(heron.root);
const parts = new Particles(280), ripples = new Ripples(22);

const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, 'rgba(10,20,50,.55)'); g.addColorStop(1, 'rgba(10,20,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
})();
const blob = new T.Mesh(new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
scene.add(blob);

const COIN_MAX = 260;
const coinMesh = new T.InstancedMesh(marigoldGeo(), SOFT, COIN_MAX); coinMesh.frustumCulled = false; coinMesh.count = 0; scene.add(coinMesh);
const C_GOLD = [lin('#ffd02e'), lin('#ff9a12'), lin('#fff0a8')], C_PARTY = [lin('#ff5d8f'), lin('#ffc42e'), lin('#14b1a8'), lin('#ffffff')], C_WOOD = [lin('#a8703f'), lin('#e0334f'), lin('#ffc42e')];

/* ---------- Generador de la pista ---------- */
const addObs = (id, lane, d) => { const m = Pool.get('o:' + id); m.position.set(lane * LANE, 0, -d); obs.push({ type: 'small', ...OBST[id], id, lane, d, m }); };
const zoned = k => Object.keys(OBST).some(i => OBST[i].kind === k && OBST[i].z === zoneAt(G.spawnD));
const ofKind = k => { const a = Object.keys(OBST).filter(i => OBST[i].kind === k && (OBST[i].z === undefined ? !zoned(k) || Math.random() < .35 : OBST[i].z === zoneAt(G.spawnD))); return pick(a.length ? a : Object.keys(OBST).filter(i => OBST[i].kind === k && OBST[i].z === undefined)); };
const anySmall = () => ofKind(pick(['low', 'low', 'high', 'mid']));
function addBarge(lane, d, L, { ramp = false, moving = false } = {}) {
  if (Race.active) moving = false; // en las carreras los barcos están quietos: así todos ven lo mismo en el mismo lugar
  const v = Math.random() * BOATS | 0, m = Pool.get(`barge:${L}:${v}${moving ? ':m' : ''}`), o = { type: 'barge', lane, d, L, m, ramp: null, moving, smoke: moving && v % 2 === 1, in: false, ph: rnd(0, TAU) };
  m.position.set(lane * LANE, 0, -d);
  if (ramp) { o.ramp = Pool.get('ramp:' + v % 4); o.ramp.position.set(lane * LANE, 0, -d); }
  obs.push(o);
}
// en los mundos de temporada, una de cada tres flores es un bastoncito o una chispita
const coin = (lane, d, y = .75) => coins.push({ x: lane * LANE, y, d, f: 0, k: Xmas.at(d) && ++Xmas.n % 3 === 0 ? 1 : 0 });
const coinLine = (lane, d, n, y, gap = 1.7) => { for (let i = 0; i < n; i++) coin(lane, d + i * gap, y); };
// Arco de flores que coincide con la parábola real del salto a la velocidad actual
function coinArc(lane, d, v, base = 0) {
  for (let i = -2; i <= 2; i++) { const t = JUMP_V / GRAV + i * .115; coin(lane, d + i * .115 * v, base + .75 + JUMP_V * t - GRAV * t * t / 2); }
}
const ACC = (MAX_V - START_V) / RAMP_TIME;
/* sin límite: velocidad que habrá al llegar al metro d. En juego sale de la velocidad de ahora, así la pista siempre está armada a medida */
const freeAt = d => G.state === 'play' ? Math.sqrt(G.speed ** 2 + 2 * ACC * Math.max(0, d - G.dist)) : Math.sqrt(START_V ** 2 + 2 * ACC * Math.max(0, d));
const noCap = () => !Race.active && !Daily.active;
/* a más de 38, las distancias fijas (jefes, eventos, mundos) crecen igual que la velocidad: el tiempo para reaccionar no cambia */
const lejos = (m, v = G.speed) => noCap() ? m * Math.max(1, v / MAX_V) : m;
const speedAt = d => noCap() ? freeAt(d) : Race.active ? Race.V * 1.12 : START_V + ACC * clamp((-START_V + Math.sqrt(START_V ** 2 + 2 * ACC * d)) / ACC, 0, RAMP_TIME);
const COMING = .7; // los barcos que vienen de frente avanzan al 70 % de tu velocidad
const L3 = () => shuffle([-1, 0, 1]);
const LEN = [9, 14, 20];

/* Cada patrón deja siempre un camino posible y devuelve cuántos metros ocupa.
   w = probabilidad según la dificultad (0 a 1), d = metro inicial, v = velocidad prevista. */
const PATTERNS = [
  // dos carriles bloqueados y uno con flores
  { w: () => 3, f(d) { const [a, b, c] = L3(); addObs(anySmall(), a, d); addObs(anySmall(), b, d); coinLine(c, d - 5, 7); return 2; } },
  // los tres bloqueados: hay que saltar o deslizarse
  { w: h => 1 + h * 3, f(d, v) {
    const k = shuffle(['low', pick(['high', 'mid']), pick(['low', 'high', 'mid'])]);
    [-1, 0, 1].forEach((l, i) => addObs(ofKind(k[i]), l, d)); coinArc(k.indexOf('low') - 1, d, v); return 2;
  } },
  // pasillo entre barcazas
  { w: () => 2.4, f(d, v) {
    const [a, b, c] = L3(), L = pick(LEN); addBarge(a, d, L); addBarge(b, d + rnd(0, 4), L);
    if (L > 13) { const id = anySmall(); addObs(id, c, d + L / 2); if (OBST[id].kind === 'low') coinArc(c, d + L / 2, v); else coinLine(c, d + L / 2 - 4, 5, .55); } else coinLine(c, d, 5);
    return L + 4;
  } },
  // rampa al techo, a veces con salto a otra barcaza
  { w: () => 2.6, f(d, v) {
    const [a, b, c] = L3(), L = pick([14, 20]); d += RAMP;
    addBarge(a, d, L, { ramp: true }); coinLine(a, d + 1.5, Math.floor(L / 1.9) - 1, BARGE_H + .75);
    addBarge(b, d + 2, 14); addObs(anySmall(), c, d + 3 + v * .35); coinLine(c, d - 4, 4);
    if (Math.random() < .5) { const g = v * .38; addBarge(a, d + L + g, 14); coinArc(a, d + L + g / 2, v, BARGE_H); coinLine(a, d + L + g + 3, 5, BARGE_H + .75); return L + g + 14 + RAMP; }
    return L + RAMP;
  } },
  // barcazas que vienen de frente
  { w: h => h > .02 ? 2.8 + h * 2 : 0, f(d, v) {
    const [a, b, c] = L3(), L = pick([9, 14]); addBarge(a, d, L, { moving: true });
    if (Math.random() < .35 + v / 90) addBarge(b, d + 5, L, { moving: true }); else addObs(anySmall(), b, d + 4);
    coinLine(c, d - 3, 8); const e = d + L + v * .9; addObs(anySmall(), c, e); coinLine(b, e + 8, 6); return L + COMING * 60 + 2;
  } },
  // convoy: un barco tras otro, cada uno por un carril distinto
  { w: h => h > .05 ? 1.8 + h * 2 : 0, f(d, v) {
    const [a, b, c] = L3(), g = 9 + v * 1.05; addBarge(a, d, 9, { moving: true }); addBarge(b, d + g, 9, { moving: true }); coinLine(c, d - 4, 6); addObs(anySmall(), c, d + g + 2);
    return g + 9 + COMING * 60 + 2;
  } },
  // zigzag entre barcazas cortas
  { w: h => h > .04 ? 1.8 + h : 0, f(d, v) {
    let free = pick([-1, 0, 1]), e = d; const n = v > 20 ? 3 : 2;
    for (let i = 0; i < n; i++) { [-1, 0, 1].filter(l => l !== free).forEach(l => addBarge(l, e, 9)); coinLine(free, e, 5); free = free === 0 ? pick([-1, 1]) : 0; e += 9 + v * .62; }
    return e - d - v * .5;
  } },
  // respiro con flores en zigzag
  { w: () => 1.1, f(d, v) {
    const gap = Math.max(9, v * .58); let l = pick([-1, 0, 1]);
    for (let i = 0; i < 3; i++) { coinLine(l, d + i * gap, 5); const n = l === 0 ? pick([-1, 1]) : 0; if (i < 2) addObs(anySmall(), l === 0 ? -n : -l, d + i * gap + 3); l = n; }
    return gap * 3;
  } },
  // muro de tres barcazas: solo se pasa por la rampa
  { w: h => h > .08 ? 1.4 + h : 0, f(d, v) {
    d += RAMP; const r = pick([-1, 0, 1]), s = r === 0 ? pick([-1, 1]) : 0, g = v * .36;
    [-1, 0, 1].forEach(l => addBarge(l, d, 20, { ramp: l === r })); coinLine(r, d + 2, 5, BARGE_H + .75); coinLine(s, d + 12, 4, BARGE_H + .75);
    // en la segunda fila siempre queda un hueco abajo por si fallas el salto
    const open = pick([-1, 0, 1].filter(l => l !== s)); [-1, 0, 1].forEach(l => { if (l !== open) addBarge(l, d + 20 + g, 14); });
    coinArc(s, d + 20 + g / 2, v, BARGE_H); coinLine(s, d + 22 + g, 6, BARGE_H + .75); return 34 + g + RAMP;
  } }
];
function spawnTrack() {
  if (Events.hold || Rocket.busy()) return; if ((Daily.active || Race.active) && Daily.in !== 'T') { Daily.run('T', spawnTrack); return; }
  while (!Boss.on && G.spawnD < Boss.nextD && G.spawnD < G.dist + VIEW) {
    if (Daily.active || Race.active) Daily.reseed(); if (Space.track()) continue; Race.pad(); Gear.place(); Rocket.place(); Caja.place(); Fork.place(); Xmas.place(); // a veces, un portal en un solo carril
    // reserva, una vez por etapa, el tramo de la mecánica especial de ese mundo
    const leg = Route.at(G.spawnD);
    if (!leg.m && !(leg.k && Mech.cur) && G.spawnD >= leg.a + 130) {
      const mv = speedAt(G.spawnD), L = Mech.len(leg.z, mv, leg), a = G.spawnD + 18, b = a + L; leg.m = !Mech.twice(leg.z) || !!leg.k; // la ciudad y la cueva tienen dos tramos
      if (b + 30 <= leg.b && !Mech.cur && a > G.dist + 60) { if (Boss.nextD < b + 80) Boss.nextD = b + rnd(90, 420); Mech.build(leg.z, a, L, mv); G.spawnD = Math.max(b, Mech.cur.b) + 46; G.powerD = Math.max(G.powerD, G.spawnD); continue; }
    }
    const v = speedAt(G.spawnD), h = clamp(G.spawnD / 4000, 0, 1), ws = PATTERNS.map(p => p.w(h));
    let r = Math.random() * ws.reduce((a, b) => a + b), i = 0; while ((r -= ws[i]) > 0 && i < ws.length - 1) i++;
    const end = G.spawnD + PATTERNS[i].f(G.spawnD, v), gap = v * lerp(1.02, .74, h);
    if (end > G.powerD) { addItem(pick(['iman', 'doble', 'papalote', 'ranas', 'reloj', 'burbuja', 'iman', 'doble', 'reloj', 'burbuja']), pick([-1, 0, 1]), end + gap * .45); G.powerD = end + lejos(rnd(210, 340)); }
    else if (end > G.letterD) { addItem('carta', pick([-1, 0, 1]), end + gap * .45); G.letterD = end + lejos(rnd(650, 1000)); }
    G.spawnD = end + gap;
  }
}
function addItem(id, lane, d, y = 1.15) { const m = Pool.get('i:' + id); items.push({ id, lane, x: lane * LANE, y, d, m }); }

/* Orillas: cuatro hileras de decorado más los arcos que cruzan el canal */
const zoneAt = d => Route.at(d).z;
let sides = [], bankD = 0;
const NEAR_D = 44; // a menos de estos metros, cada pieza usa su versión completa
function spawnScenery() {
  for (const s of sides) while (s.d < G.dist + VIEW + 10) {
    const z = ZONES[zoneAt(s.d)], list = s.over ? z.over : s.hill ? [z.hill] : s.far ? z.far : z.near;
    const id = list[s.i++ % list.length], def = SCN[id], m = Pool.get('l:' + id);
    if (s.over && (Route.at(s.d).z === 6 && s.d > Route.at(s.d).a + 90 || Mech.high() && s.d > Mech.cur.a - 8 && s.d < Mech.cur.b + 8)) { Pool.put(m); s.d += 30; continue; } // la pista de nieve necesita el cielo libre
    if (s.over) { m.position.set(0, 0, -s.d); scn.push({ m, d: s.d, at: s.d, id }); s.d += rnd(...(z.gap || [38, 56])); continue; }
    const size = s.hill ? rnd(.9, 1.25) : s.far ? 1.2 : rnd(.95, 1.08), len = def.len * (s.hill ? .85 : size);
    m.position.set(s.k * (def.x + (s.hill ? rnd(0, 6) : s.far ? 8.5 + rnd(0, 3) : rnd(0, .4))), ['canoa', 'muelle'].includes(id) ? 0 : s.hill ? -1 : .3, -(s.d + len / 2));
    m.rotation.y = s.k < 0 ? Math.PI : 0; m.scale.setScalar(size);
    scn.push({ m, d: s.d + len, at: s.d + len / 2, id, keep: s.far || s.hill }); s.d += len + (s.hill ? rnd(0, 6) : s.far ? rnd(.4, 2) : rnd(.2, 1));
  }
  // cambia a la versión detallada al acercarse
  for (const o of scn) if (!o.keep && !o.hi && Math.abs(o.at - G.dist) < NEAR_D) { const h = Pool.get('s:' + o.id); h.position.copy(o.m.position); h.rotation.copy(o.m.rotation); h.scale.copy(o.m.scale); Pool.put(o.m); o.m = h; o.hi = true; }
  while (bankD < G.dist + VIEW + 20) { const z = zoneAt(bankD), m = Pool.get('bankl:' + z); m.position.z = -(bankD + 20); banks.push({ m, z, d: bankD + 40 }); bankD += 40; }
  for (const o of banks) if (!o.hi && Math.abs(o.d - 20 - G.dist) < 62) { const h = Pool.get('bank:' + o.z); h.position.copy(o.m.position); Pool.put(o.m); o.m = h; o.hi = true; }
}
const freeObs = o => { Pool.put(o.m); if (o.ramp) Pool.put(o.ramp); };
function resetWorld(fresh = true) {
  if (fresh) Route.reset(); Mech.clear();
  obs.forEach(freeObs); [items, scn, banks].forEach(a => a.forEach(o => Pool.put(o.m)));
  obs = []; coins = []; items = []; scn = []; banks = []; hints = [];
  Boss.reset(); Events.reset(); Combo.reset(); Xmas.reset(); Rocket.reset(); Space.reset(); Caja.reset(); Eclipse.reset(); Fork.reset(); Folks.reset();
  G.dist = 0; G.zone = zoneAt(0); G.spawnD = 52; G.powerD = 190; G.letterD = 420; bankD = -120;
  sides = [{ k: 1, d: -70, i: 0 }, { k: -1, d: -68, i: 4 }, { k: 1, d: -80, i: 0, far: 1 }, { k: -1, d: -80, i: 2, far: 1 }, { k: 1, d: -110, i: 0, hill: 1 }, { k: -1, d: -100, i: 0, hill: 1 }, { over: 1, d: 26, i: 0 }];
  spawnScenery();
}

/* ---------- Comienzo, choque, final ---------- */
let reviveTimer = 0, heronShow = 0, missionDone = [false, false, false];
function startRun() {
  Sound.init(); Sound.play('click'); if (Town.open) Town.leave(); resetWorld(G.state !== 'menu'); Daily.prep(); Race.prep(); // desde el menú se empieza en el mundo que se está viendo
  Object.assign(G, { podium: false, best0: save.best, rec: false, state: 'play', time: 0, speed: START_V, score: 0, revives: 0, over: 0 });
  Object.assign(P, { lane: 0, x: 0, y: 0, vy: 0, ground: true, slide: 0, grace: 0, chase: 0, stumble: 0, flying: false, shield: 0, queued: 0 });
  for (const k in stats) stats[k] = 0; Logros.start(); Admin.begin(); for (const k in timers) timers[k] = 0;
  missionDone = save.done.slice(); heronShow = 2.6; Sound.play('heron');
  if (save.runs < 2 && !Daily.active && !Race.active) { // las dos primeras carreras enseñan los controles
    addObs('low0', -1, 44); addObs('low1', 0, 44); addObs('low0', 1, 44); coinArc(0, 44, 14);
    [-1, 0, 1].forEach(l => addObs('high0', l, 74)); coinLine(0, 70, 5, .5);
    addBarge(-1, 100, 9); addBarge(0, 100, 9); coinLine(1, 98, 7); G.spawnD = 128;
    const t = matchMedia('(pointer: coarse)').matches;
    hints = [[16, t ? 'Desliza hacia arriba para saltar' : 'Salta con ↑ o espacio'], [50, t ? 'Desliza hacia abajo para agacharte' : 'Agáchate con ↓'], [79, t ? 'Desliza a los lados para cambiar de carril' : 'Cambia de carril con ← y →'], [122, t ? 'Doble toque: súbete a tu tabla' : 'Tecla B: súbete a tu tabla']];
  }
  save.runs++; store(); spawnTrack(); show('hud'); Sound.restart(); Sound.setMusic(.5); hud(true); Album.visit(G.zone);
}
function crash(caught) {
  if (G.state !== 'play') return;
  if (Admin.guard() || Extra.save()) return; if (Race.active) { Race.bump(); return; }
  Logros.clean = false; if (Fork.cur) Fork.cur.clean = false; Combo.reset();
  if (P.shield > 0 && P.hits > 0) { P.hits--; Sound.play('pop'); hint('¡La tabla aguantó! Le queda un choque'); clearAhead(16); P.grace = 1.4; P.chase = 0; G.shake = .35; return; }
  if (P.shield > 0) { P.shield = 0; Sound.play('pop'); toast('¡Te salvó la tabla!'); parts.burst(P.x, P.y + .3, 0, [lin(Board.def.c1), lin(Board.def.c2)], 34, 6, .17, .9); clearAhead(16); P.grace = 1.4; P.chase = 0; G.shake = .35; return; }
  if (P.air) { P.air = P.flying = false; }
  G.state = 'dead'; G.over = 1.15; G.shake = .7; P.vy = 5; P.ground = false; mode = 'dead';
  Sound.play('crash'); Sound.setMusic(0); if (caught) Sound.play('heron');
  parts.burst(P.x, P.y + .7, -.4, C_PARTY, 30, 6, .13, .9); toast(caught ? (Boss.on ? Boss.kind === 'carpa' ? '¡Te venció Don Bigotes!' : '¡Te venció la garza!' : '¡La garza te alcanzó!') : '¡Splash!', 1);
}
function stumble() {
  if (P.stumble > 0 || P.grace > 0) return;
  Combo.reset(); Sound.play('bump'); G.shake = .3; P.stumble = .5;
  if (P.chase > 0) { crash(true); return; }
  P.chase = 5; Sound.play('heron'); parts.burst(P.x, P.y + .6, -.2, C_PARTY, 10, 4);
}
function clearAhead(m) {
  const keep = [];
  for (const o of obs) {
    const r = rel(o);
    if (o.type === 'barge' || r < -1 || r > m) { keep.push(o); continue; }
    parts.burst(o.lane * LANE, .8, -r, C_WOOD, 8, 5, .16); freeObs(o);
  }
  obs = keep;
}
function revive() {
  const c = 2 ** G.revives; if (save.letters < c) return;
  save.letters -= c; G.revives++; store(); Sound.play('power');
  obs = obs.filter(o => { if (rel(o) > 45) return true; freeObs(o); return false; });
  Object.assign(P, { y: 3, vy: 2, ground: false, slide: 0, grace: 2, chase: 0, stumble: 0, flying: false }); timers.papalote = 0;
  P.x = P.lane * LANE; heronShow = 0; if (Boss.on && Boss.air) { Boss.fly(); P.y = 7; Boss.atk = null; Boss.phase = 'pausa'; Boss.t = -.6; } G.state = 'play'; show('hud'); Sound.setMusic(.5); hud(true);
}
function offerRevive() {
  const c = 2 ** G.revives;
  if (Daily.active || save.letters < c || G.revives > 4) { finish(); return; }
  G.state = 'revive'; show('revive'); $('v-cost').textContent = c; $('v-have').textContent = fmt(save.letters); $('v-left').textContent = save.letters === c ? 'Te quedarás sin cartas' : `Te ${save.letters - c === 1 ? 'quedará 1 carta' : `quedarán ${fmt(save.letters - c)} cartas`}`;
  let n = 5; $('v-count').textContent = n; clearInterval(reviveTimer);
  reviveTimer = setInterval(() => { if (document.hidden) return; $('v-count').textContent = --n; if (n <= 0) finish(); }, 1000);
}
function goalLine() { const g = Town.goal(); $('r-pueblo').textContent = !g ? '' : save.coins >= g.cost ? `Ya puedes construir: ${TOWN[g.z].parts[g.i][0]}` : `Te faltan ${fmt(g.cost - save.coins)} flores para ${TOWN[g.z].parts[g.i][0].toLowerCase()}`; }
function finish(quiet) {
  G.state = 'over'; clearInterval(reviveTimer); Admin.before();
  const s = Math.floor(G.score), old = save.best, record = s > old;
  save.best = Math.max(save.best, s); save.bestDist = Math.max(save.bestDist, Math.floor(stats.dist)); save.coins += stats.coins; save.done = missionDone.slice();
  $('r-title').textContent = record ? '¡Nuevo récord!' : 'Fin del reparto';
  $('r-score').textContent = fmt(s); $('r-dist').textContent = fmt(stats.dist) + ' m'; $('r-coins').textContent = fmt(stats.coins); $('r-best').textContent = fmt(save.best);
  missionList('r-missions'); goalLine();
  const up = save.done.every(Boolean); if (up) { save.level++; save.done = [false, false, false]; Sound.play('mission'); }
  $('r-level').textContent = up ? `¡Misiones completas! Tu multiplicador sube a x${baseMult()}` : '';
  { const n = stats.canes || 0; $('r-bastones').hidden = !n; $('r-canes').textContent = fmt(n); } Daily.result(); Logros.finish(); Admin.after();
  store(); const next = () => { goalLine(); if (record && s > 0 && quiet !== true && !Daily.active) Party.start(old, s); else show('over'); }; if (quiet !== true && save.boxes.length) Caja.open(next); else next();
}

/* ---------- Controles ---------- */
function act(a) {
  if (G.state !== 'play' || P.down > 0 || Rocket.busy() || Mech.doTrick(a)) return;
  if (a === 'left' || a === 'right') { const n = clamp(P.lane + (a === 'left' ? -1 : 1), -1, 1); if (n === 0 && Fork.wall()) { Sound.play('no'); return; } if (n !== P.lane) { P.lane = n; Sound.play('lane'); } }
  else if (P.air && (a === 'up' || a === 'down')) { const r = a === 'up' ? 1 : 0; if (r !== P.row && !Boss.land) { P.row = r; Sound.play('lane'); } }
  else if (a === 'up') { if (P.ground) jump(); else P.queued = .16; }
  else if (a === 'down' && !P.flying) { if (!P.ground) P.vy = -26; P.slide = .68; P.queued = 0; stats.slides++; Sound.play('slide'); }
  else if (a === 'board') useBoard();
}
function jump() {
  if (P.y < .2) splash(8);
  const lift = P.y > .05 && P.y < BARGE_H - .02 && !Mech.high() ? Math.min(G.speed, MAX_V + 2) * BARGE_H / RAMP * .55 : 0; // impulso extra si saltas desde la rampa
  P.vy = (timers.ranas > 0 ? SUPER_V : JUMP_V + (boardOn('salto') ? 3 : 0)) * Space.j() + lift; P.ground = false; P.slide = 0; P.queued = 0; P.flip = Stunts.onJump(P.vy / Space.j()); stats.jumps++; Sound.play('jump'); Mech.hop();
}
function useBoard() {
  if (Race.active) { Gear.use(); return; } if (G.state !== 'play' || P.shield > 0 || Rocket.busy()) return;
  if (save.bubbles < 1) { Sound.play('no'); return; }
  save.bubbles--; P.shield = Board.def.dur; P.hits = boardHas('doblevida') ? 1 : 0; Sound.play('power'); toast(Board.def.name); splash(16); store();
}
function splash(n, wave = true) {
  if (Mech.flip > .3 || Mech.snow()) return;
  for (let i = 0; i < n; i++) parts.emit(P.x + rnd(-.25, .25), P.y + .08, rnd(-.1, .3), rnd(-1.8, 1.8), rnd(1.5, 3.6), rnd(0, 3), U.uFoam.value, rnd(.04, .09), .45);
  if (wave) ripples.emit(P.x, .1, 1.1);
}
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down', KeyB: 'board', ShiftLeft: 'board' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.code !== 'Escape') return; // escribiendo un nombre o un código
  if (e.code === 'Escape' || e.code === 'KeyP') { if (G.state === 'play') { if (Race.ranked) hint('En el competitivo no se puede pausar', 1); pause(); } else if (G.state === 'pause') resume(); else if (G.state === 'menu') DO.back(); return; }
  const a = KEYS[e.code];
  if (a && G.state === 'play') { e.preventDefault(); if (!e.repeat) act(a); }
});
let touch = null, lastTap = 0; // un dedo manda; se pueden encadenar deslizamientos sin levantarlo
canvas.addEventListener('pointerdown', e => { if (touch && e.pointerType === 'touch' && !e.isPrimary) return; touch = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false, dir: '' }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* puntero no capturable */ } });
canvas.addEventListener('pointermove', e => {
  if (!touch || e.pointerId !== touch.id) return;
  const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < (touch.used ? 44 : 24)) return;
  const a = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); touch.x = e.clientX; touch.y = e.clientY; if (touch.used && a === touch.dir) return; // repetir la misma dirección pide otro gesto
  touch.used = true; touch.dir = a; act(a);
});
canvas.addEventListener('pointerup', e => { if (touch && e.pointerId !== touch.id) return; Sound.init(); if (touch && !touch.used) { const n = performance.now(); if (n - lastTap < 320) { act('board'); lastTap = 0; } else lastTap = n; } touch = null; });
canvas.addEventListener('pointercancel', () => { touch = null; });

/* ---------- Física y choques ---------- */
const rel = o => { if (o.proj) return o.r; const g = o.d - G.dist; return o.moving ? g + COMING * clamp(g, -60, 60) : g; };
function groundAt(y) {
  let g = Mech.ground();
  for (const o of obs) {
    const ox = Math.abs(P.x - o.lane * LANE); if (o.type !== 'barge' || ox > 1.45) continue;
    const r = rel(o); if (ox > 1.3 && !(o.ramp && r > 0)) continue;
    if (r <= .1 && r + o.L >= -.1) { if (y >= BARGE_H - .6) g = Math.max(g, BARGE_H); }
    else if (o.ramp && r > 0 && r < RAMP) g = Math.max(g, BARGE_H * (1 - r / RAMP));
  }
  return g;
}
function step(dt) {
  if (Rocket.step(dt) || Race.step(dt) || G.state !== 'play') return; // durante el despegue el mundo espera
  G.time += dt; G.speed = Race.active ? Race.speed() : (START_V + ACC * (noCap() ? G.time : Math.min(RAMP_TIME, G.time))) * Daily.pace();
  const move = G.speed * (P.stumble > 0 ? .8 : 1) * (P.flying && !P.air ? 1.25 : 1) * (P.turbo > 0 ? 1.4 : 1) * (Mech.snow() ? 1.12 : Mina.on() ? 1.15 : 1) * Fall.pace() * dt;
  G.dist += move; stats.dist = G.dist; G.score += move * 2 * mult();
  Boss.step(dt); Events.step(dt); Mech.step(dt); Xmas.step(dt); Space.step(dt); Eclipse.step(dt); Fork.step(); Folks.step(dt); Daily.step(); if (G.state !== 'play') return;
  const mx = (15 + G.speed * .25) * dt; P.x += clamp(P.lane * LANE - P.x, -mx, mx);
  for (const k of ['grace', 'chase', 'stumble', 'queued', 'shield', 'slide']) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt);
  for (const k in timers) if (timers[k] > 0 && (timers[k] -= dt) <= 0) { timers[k] = 0; if (k === 'papalote') { P.flying = false; P.vy = 0; P.ground = false; P.grace = 2.4; } }

  if (P.air) { P.ground = false; Boss.height(dt); return; }
  if (P.flying) { P.y = damp(P.y, FLY_H + Math.sin(G.t * 2.4) * .25, 3.2, dt); P.ground = false; return; }
  if (P.grace > 0 && P.y < BARGE_H) for (const o of obs) if (o.type === 'barge' && Math.abs(P.x - o.lane * LANE) < 1.3 && rel(o) <= .5 && rel(o) + o.L > 0) { P.y = BARGE_H; P.vy = 0; }
  if (Mech.swinging(dt)) return;
  const g = groundAt(P.y);
  if (P.ground) {
    if (P.y - g > .3) { P.ground = false; P.vy = 0; } else P.y = g;
    if (P.y > 1 && !Mech.snow()) stats.roof += move;
    if (P.ground && P.queued > 0) jump();
  }
  if (!P.ground) {
    P.vy -= GRAV * Space.g() * (P.vy < 0 && P.vy > -20 && boardOn('planea') && !Mech.active() ? .5 : 1) * dt; P.y += P.vy * dt; // la mantarraya planea al caer, salvo que bajes de golpe
    // sobre una rampa se aterriza también subiendo: la rampa te recoge en vez de dejarte atravesarla
    const onRamp = g > .01 && g < BARGE_H || P.y < g - .05;
    if (P.y <= g && (P.vy <= 0 || onRamp)) { P.y = g; P.ground = true; P.vy = 0; P.land = .12; if (g < .2) { splash(9); Sound.play('land'); } else Sound.play('roof'); if (P.queued > 0) jump(); }
  }
  collide();
}
function collide() {
  const h = P.slide > 0 ? .72 : 1.45;
  for (let i = obs.length - 1; i >= 0; i--) {
    const o = obs[i], r = rel(o), ox = Math.abs(P.x - o.lane * LANE), py = P.y - (o.base || 0);
    if (o.type === 'barge') {
      const inside = r <= .35 && r + o.L >= .1;
      if (inside && ox < 1.42 && P.y < BARGE_H - .6 && P.grace <= 0) {
        if (o.in || ox > .95) { // golpe de costado: rebota al carril de donde venía
          const s = Math.sign(P.x - o.lane * LANE) || 1; P.lane = clamp(o.lane + s, -1, 1); P.x = o.lane * LANE + s * 1.45; stumble();
        } else crash(false);
        o.in = inside; return;
      }
      o.in = inside;
    } else if (r < -.6 && !o.done) { o.done = true; if (ox < 1.2 && !P.flying && P.grace <= 0) Combo.add(); }
    else if (r < .55 && r > -.6 && ox < 1.2 && py < o.y1 - .06 && py + h > o.y0 && P.grace <= 0) {
      parts.burst(o.lane * LANE, .8, -r, C_WOOD, 14, 5, .16); freeObs(o); obs.splice(i, 1);
      if (o.y1 < 3.3 && !o.proj && boardOn('rompe')) { G.score += 50 * mult(); G.shake = .16; Sound.play('pop'); Combo.add(); return; } // el tiburón se lo come
      if (ox > .8) stumble(); else crash(false);
      return;
    }
  }
}
function takePower(id) {
  if (id === 'bomba') { Boss.bomb(); return; } if (id === 'combustible') { Rocket.take(); return; } if (id === 'caja') { Caja.take(); return; }
  Sound.play(id === 'carta' ? 'letter' : 'power'); parts.burst(P.x, P.y + 1, -.3, lin(POWERS[id].color), 16, 4.5, .12, .7);
  if (id === 'carta') { save.letters++; stats.letters++; store(); toast('¡Carta encontrada!'); return; }
  stats.powers++; timers[id] = durOf(id); toast(POWERS[id].name); if (id === 'reloj') Sound.tick(); else if (id === 'burbuja') Sound.burble();
  if (id === 'papalote') {
    P.flying = true; P.slide = 0; P.chase = 0;
    const v = G.speed * 1.25, end = G.dist + v * (timers.papalote - .5); let l = P.lane, k = 0;
    for (let d = G.dist + v * 1.1; d < end; d += 2.1) { coin(l, d, FLY_H + .75); if (++k % 8 === 0) l = l === 0 ? pick([-1, 1]) : 0; }
  }
}
function collect(dt) {
  const py = P.y + .75, mag = timers.iman > 0;
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i], z = c.d - G.dist;
    if (z < -4) { coins.splice(i, 1); continue; }
    if (z > 22 || c.arc > .12) continue;
    if (Math.abs(c.y - py) < 5 && (mag && z < 17 || z < 7 && boardOn('iman') || z < 15 && boardOn('superiman'))) c.f = 1;
    if (c.f) { const k = 1 - Math.exp(-13 * dt); c.x += (P.x - c.x) * k; c.y += (py - c.y) * k; c.d += (G.dist - c.d) * k; }
    if (Math.abs(c.d - G.dist) < .95 && Math.abs(c.x - P.x) < 1 && Math.abs(c.y - py) < 1.15) {
      coins.splice(i, 1); if (c.k) { Xmas.take(c); continue; } stats.coins += boardOn('flores') ? 2 : 1; G.score += (boardOn('rock') ? 30 : 5) * mult(); Sound.play('coin'); parts.burst(c.x, c.y, -.2, C_GOLD, 5, 2.6, .07, .4); replay($('h-coins'), 'pop');
    }
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i], z = o.d - G.dist;
    if (z < -6) { Pool.put(o.m); items.splice(i, 1); continue; }
    if (Math.abs(z) < 1 && Math.abs(o.x - P.x) < 1.15 && Math.abs(o.y - py) < 1.5) { Pool.put(o.m); items.splice(i, 1); takePower(o.id); }
  }
}

/* ---------- Bucle principal ---------- */
let stepT = 0;
const seenMoving = new WeakSet();
let hinted = false, airT = 0, smokeT = 0;
const PETALS = [['#ffffff', '#ffb3cf', '#ffe08a'], ['#ff9a12', '#ffd24a', '#ff5d8f'], ['#fff07a', '#ffe14a', '#d8ff7a'], ['#c48cf0', '#ffc6e0', '#ffffff'], ['#4de3ff', '#b98cff', '#9ffcff'], ['#ff5a1c', '#ffb03a', '#ffe07a'], ['#ffffff', '#ffffff', '#dcefff'], ['#ffffff', '#ffffff', '#ffe9a8'], ['#ffd24a', '#ff4f9a', '#4de3ff'], ['#ffe0a0', '#f0c070', '#fff2cc'], ['#4de3ff', '#ff4fa8', '#b98cff'], ['#ffffff', '#cfd8ff', '#ffe9b0'], ['#ffffff', '#ff9ff0', '#8fd8ff']].map(a => a.map(lin));
PETALS[13] = ['#ff5d8f', '#ffc42e', '#8ff0e4', '#ffffff'].map(lin); PETALS[14] = ['#ffb03a', '#8ff0ff', '#ff7ad9'].map(lin);
const SMOKE = lin('#f3eef5');
/* Vida en el aire: pétalos de día, luciérnagas de noche, humo y espuma de los barcos */
function ambience(dt) {
  if ((airT += dt) > ([6, XMAS].includes(zoneAt(G.dist)) ? .03 : .09)) { airT = 0; const z = zoneAt(G.dist), fire = z === 2 || z === 4 || z === 5 || z === FERIA || z > 9 || z < 6 && Route.at(G.dist).time === 'noche'; parts.emit(rnd(-9, 9), rnd(.8, 7) + P.y * .6, rnd(-42, -12), rnd(-1, 1), z === 5 ? rnd(.8, 2.4) : fire ? rnd(-.2, .5) : rnd(-.9, -.2), 0, pick(PETALS[fire && z < 4 ? 2 : z]), fire ? .06 : .1, 2.4, 0); }
  if ((smokeT += dt) > .07) {
    smokeT = 0;
    for (const o of obs) { const r = rel(o); if (!o.moving || r > 75 || r < -4) continue;
      const x = o.lane * LANE, k = Math.random() < .5 ? -1 : 1;
      parts.emit(x + k * rnd(.2, .7), .25, -r - rnd(0, 1), k * rnd(1.2, 2.8), rnd(1.2, 2.8), rnd(2, 6), U.uFoam.value, rnd(.07, .15), .5);
      if (o.smoke) parts.emit(x + k * .84, 3.6, -(r + o.L - 1.3), rnd(-.2, .2), rnd(1.2, 2), -2, SMOKE, rnd(.22, .4), 1.1, -1); }
  }
}
// gaviotas a lo lejos
const gulls = [0, 1, 2, 3, 4].map(i => { const g = new T.Group(), w = [-1, 1].map(k => { const b = new Geo(); b.add(ball(1, 8), '#ffffff', [k * .55, 0, 0], { s: [.6, .04, .17], glow: .2 }); const m = b.mesh(false); g.add(m); return m; }); const b = new Geo(); b.add(ball(1, 8), '#ffffff', [0, 0, 0], { s: [.13, .12, .42], glow: .2 }); g.add(b.mesh(false)); scene.add(g); return { g, w, i }; });
function flyGulls() { for (const { g, w, i } of gulls) { const t = G.t * .22 + i * .35; g.position.set(Math.sin(t) * 20 + i * 2, 17 + Math.sin(t * 2.3 + i) * 1.5 + i * .6, -52 - Math.cos(t) * 12 - i * 3); g.rotation.y = Math.cos(t) * -1.2; w.forEach((m, k) => { m.rotation.z = (k ? 1 : -1) * Math.sin(G.t * 7 + i * 2) * .5; }); } }
function update(dt) {
  dt = Extra.pace(Boss.pace(dt)); G.t += dt; U.uTime.value = G.t % 600;
  const before = G.dist;
  if (G.state === 'play') {
    let left = dt; while (left > 1e-5 && G.state === 'play') { const s = Math.min(left, 1 / 120, .5 / G.speed); step(s); collect(s); left -= s; }
    spawnTrack(); checkMissions();
    if (!G.rec && G.best0 > 0 && G.score > G.best0) { G.rec = true; toast('¡Récord superado!'); Sound.play('mission'); parts.burst(P.x, P.y + 1.5, -1, C_PARTY, 46, 8, .15, 1.1); replay($('h-score').parentElement, 'oro'); }
    const z = zoneAt(G.dist); if (z !== G.zone) { G.zone = z; toast(ZONES[z].name + (seasonal(z) || inSpace(z) ? '' : ' ' + TIME_NAME[Route.at(G.dist).time])); if (TOWN_ORDER.includes(z)) Album.visit(z); }
    while (hints.length && G.dist > hints[0][0]) hint(hints.shift()[1], 1);
    if (P.ground && !(P.down > 0) && P.slide <= 0 && P.shield <= 0 && P.y < .2 && (stepT += dt) > .13) { stepT = 0; splash(2); }
    if (P.ground && (P.slide > 0 || P.shield > 0) && P.y < .2) { splash(2, false); if ((stepT += dt) > .1) { stepT = 0; ripples.emit(P.x, .9, .8); } }
    for (const o of obs) if (o.moving && !seenMoving.has(o) && rel(o) < 70) { seenMoving.add(o); Sound.play('horn'); if (save.runs < 6 && !hinted) { hinted = true; hint('¡Barco a la vista! Viene hacia ti', 1); } }
    ambience(dt);
    Sound.rate = 1 + Math.min(1.6, (G.speed - START_V) / (MAX_V - START_V)) * .22 + (Boss.on ? .1 : 0); Sound.rate *= 1 - .3 * Extra.k;
    if (G.state === 'play') mode = Race.hold > .6 ? 'idle' : P.down > 0 ? 'run' : P.flying ? Boss.under ? 'nada' : (Boss.land ? (P.y < 1.5 ? 'run' : 'glide') : 'fly') : P.slide > 0 ? 'slide' : Mech.swing ? 'fly' : Mina.on() ? Mina.mode() : Mech.snow() ? 'surf' : !P.ground ? 'jump' : P.shield > 0 ? 'surf' : 'run';
  } else if (G.state === 'dead') {
    P.vy -= GRAV * .6 * dt; P.y = Math.max(groundAt(P.y), P.y + P.vy * dt); if ((G.over -= dt) <= 0) offerRevive();
  } else if (G.podium) { mode = 'fiesta'; if (G.state === 'record') Party.step(dt); }
  else if (G.state === 'menu') mode = Menu.mode(dt);
  Sound.setZone(Boss.on ? 4 : ZONES[zoneAt(G.dist)].music);
  spawnScenery(); recycle(); draw(dt, G.dist - before); hud();
}
function recycle() {
  const back = G.cam > .98 ? 12 : 125;
  const sweep = a => { let j = 0; for (const o of a) { if (o.d - G.dist < -back) Pool.put(o.m); else a[j++] = o; } a.length = j; };
  sweep(scn); sweep(banks);
  let j = 0; for (const o of obs) { if (o.d + (o.L || 0) - G.dist < -10) freeObs(o); else obs[j++] = o; } obs.length = j;
}
const look = new V3(), camA = new V3(), camB = new V3(), lookA = new V3(), lookB = new V3();
let kiteFold = 0, camY = 0, camX = 0, airCam = 0, camRoll = 0, turboFov = 0, tiltCam = 0, snowCam = 0;
function draw(dt, moved) {
  world.position.z = G.dist; U.uDist.value = G.dist;
  for (const o of obs) if (o.type === 'barge') { // vaivén sobre el agua
    if (o.moving) o.m.position.z = -(G.dist + rel(o));
    const a = o.moving ? 1.6 : 1; o.m.position.y = Math.sin(G.t * 1.7 + o.ph) * .03 * a - .02; if (!o.ramp) o.m.rotation.z = Math.sin(G.t * 1.2 + o.ph) * .012 * a;
  }
  flyGulls();
  // luz y color según la zona, con transición suave
  const leg = Route.at(G.dist), nx = Route.next(G.dist), tz = smooth((G.dist - leg.b + 110) / 110);
  applyPalette(palFor(leg.z, leg.time), palFor(nx.z, nx.time), tz); Glow.set(leg, nx, tz); Boss.weather(dt);
  U.uBend.value.x = damp(U.uBend.value.x, G.cam > .5 && !calm ? Math.sin(G.dist * .0042) * .00052 : 0, 2, dt);

  const caveUp = Caja.show ? 0 : Mech.flip; // al abrir cajas no importa si la carrera terminó por el techo de la cueva
  fill.intensity = caveUp > .05 ? .8 * caveUp : Boss.on ? .75 : .62 * (1 - G.cam); fill.position.set(Boss.on ? 1 : 3, caveUp > .05 ? -2 : 4, Boss.on || caveUp > .05 ? 9 : -8);

  // personaje
  const face = G.state === 'menu' || G.podium, up = Mech.flip;
  Stunts.restore();
  const root = lotl.root, lean = G.state === 'play' ? clamp(P.lane * LANE - P.x, -1, 1) : 0;
  const surf = !(P.down > 0) && !Mech.snow() && !G.podium && P.shield > 0 && !P.flying && G.state !== 'menu';
  root.position.set(P.x, lerp(P.y, CEIL - P.y, up) + (surf ? .17 * (1 - 2 * up) : Mech.snow() ? .16 : 0), 0);
  root.rotation.z = damp(root.rotation.z, -lean * .22, 14, dt); root.rotation.y = damp(root.rotation.y, face ? (surf ? -.75 : -.28) : mode === 'surf' ? -.95 - lean * .4 : -lean * .5, 12, dt);
  root.rotation.x = 0;
  P.land = Math.max(0, P.land - dt); root.scale.y = 1.12 * (1 - P.land * 1.6);
  root.visible = !(P.grace > 0 && P.turbo <= 0 && G.state === 'play' && G.t > Boss.quiet && Math.sin(G.t * 34) > .55);
  kiteFold = P.flying && !Boss.land && Boss.kind !== 'carpa' ? 1 : Math.max(0, kiteFold - dt * 3.2); lotl.kite.visible = kiteFold > .02; lotl.kite.scale.setScalar((P.air || kiteFold < 1 ? .52 : .8) * kiteFold); lotl.kite.position.y = P.air ? 1.95 : 2.15; animLotl(lotl, mode, G.t, dt, Math.min(G.speed, 60)); Fall.anim(lotl, dt);
  Board.draw(surf, P.x, P.y, lean, P.ground ? 0 : P.vy, dt, G.state === 'menu' ? 99 : P.shield);
  const gy = groundAt(P.y); blob.position.set(P.x, gy + .07, .05); blob.material.opacity = clamp(1 - (P.y - gy) / 6, .15, 1);

  // garza
  heronShow = Math.max(0, heronShow - dt);
  const ended = ['dead', 'revive', 'over'].includes(G.state), near = P.chase > 0 || heronShow > 0;
  heron.z = damp(heron.z, ended ? 1.5 : near ? 2.7 : 13, near || ended ? 4 : 1.4, dt);
  if (G.state === 'menu') heron.z = 12;
  heron.root.visible = heron.z < 9 && !P.flying && !Boss.on;
  if (heron.root.visible) {
    const w = G.t * 13, run = G.state === 'play';
    heron.root.position.set(damp(heron.root.position.x, P.x + (P.x > 1 ? -1.35 : 1.35), 5, dt), gy + (run ? Math.abs(Math.sin(w)) * .14 : 0), heron.z);
    heron.legs.forEach((l, i) => { l.rotation.x = run ? Math.sin(w + i * Math.PI) * .8 : 0; });
    heron.wings.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * (.35 + Math.sin(w * 1.1) * .45); });
    heron.head.rotation.x = run ? -.1 + Math.sin(w) * .1 : -.45 + Math.sin(G.t * 12) * .2;
  }

  if (up > .01) { root.rotation.z = Math.PI * up - root.rotation.z * 0; blob.visible = up < .4; } else blob.visible = true;
  Mech.draw(dt); Party.draw(); Town.draw(dt); if (G.podium) heron.root.visible = false;
  Boss.draw(dt, moved); Events.draw(dt); Xmas.draw(dt); Space.draw(dt); Rocket.draw(dt); Extra.draw(dt); Race.draw(dt); Caja.draw(dt); Fork.draw(); Folks.draw(dt); Glow.draw(dt); Daily.frame(); Logros.frame(dt);

  // flores y objetos
  let n = 0;
  for (const c of coins) {
    if (c.k) continue; // los bastoncitos se dibujan aparte
    const z = G.dist - c.d; if (z < -VIEW || n >= COIN_MAX) continue;
    const k = c.arc > 0 ? Math.min(1, c.arc) : 0; // las que tiran los vecinos llegan en arco
    dummy.position.set(c.x + (c.ox || 0) * k, c.y + Math.sin(G.t * 3 + c.d) * .06 + (c.fall ? c.fall * c.fall * 9 : 0) + Math.sin(k * Math.PI) * 2.4 + k * .9, z - (c.oz || 0) * k); if (c.up) dummy.position.y = CEIL - dummy.position.y; dummy.rotation.set(0, G.t * 3.2 + c.d * .22, 0); dummy.scale.setScalar(1.12); dummy.updateMatrix(); coinMesh.setMatrixAt(n++, dummy.matrix);
  }
  coinMesh.count = n; coinMesh.instanceMatrix.needsUpdate = true;
  for (const o of items) { o.m.position.set(o.x, o.y + Math.sin(G.t * 3) * .14, -o.d); o.m.rotation.y = G.t * 2.4; o.m.scale.setScalar(1.15); o.m.visible = o.d - G.dist > -1.2; }
  Marker.draw();
  parts.update(dt, moved); ripples.update(dt, moved);

  // cámara: del retrato del menú a la vista de carrera
  const asp = camera.aspect;
  G.cam = clamp(G.cam + (!face ? dt / 1.05 : -dt * 2), 0, 1); const k = smooth(G.cam);
  const sky = P.air && !Boss.land, mg = Mech.snow() ? Mech.H(G.dist + 5) - Mech.H(G.dist - 3) : 0; tiltCam = damp(tiltCam, clamp(mg, -1.5, 1.5), 3, dt); airCam = damp(airCam, sky ? 1 : 0, 2.4, dt); camRoll = damp(camRoll, sky && !calm ? lean * .07 : 0, 6, dt);
  camY = damp(camY, sky ? AIR_MID + (P.y - AIR_MID) * .45 : Hoyos.at(G.dist) ? Math.max(P.y, -.5) : P.y, Boss.land ? 16 : P.flying ? 3 : 6, dt); camX = damp(camX, P.x, 9, dt);
  const shop = document.body.dataset.view === 'shop', wide = asp > 1.05, far = wide ? 0 : clamp((1.05 - asp) * 3.4, 0, 2.1);
  camA.set(.9, 1.25, -4.1 - far); lookA.set(wide && shop ? 1.05 : 0, wide ? shop ? .92 : .72 : shop ? -.15 : .78, 0); if (!shop) { camA.x = .55; camA.y = 1.45; camA.z -= wide ? .9 : 1.35; }
  if (G.podium) { camA.set(1, 2.3, -7.4 - far * 1.5); lookA.set(wide ? 1.75 : 0, wide ? 1.75 : 2.35, 0); } // plano abierto para la fiesta
  if (Town.open) Town.cam(camA, lookA, wide, far); else Lobby.cam(camA, lookA);
  camB.set(camX * .74, 4.35 + camY * .82 + airCam * 2, 7.3 + airCam * 1.4); lookB.set(camX * .82, 1.35 + camY * .9 + airCam * .6 + tiltCam * .7, -7.5);
  Boss.cam(camB, lookB); Rocket.cam(camB, lookB); Caja.cam(camB, lookB);
  // nieve: cámara más alta y atrás, que sube lo mismo que la pista; cueva: vista en espejo desde abajo
  snowCam = damp(snowCam, Mech.snow() ? 1 : 0, 2.6, dt); camB.y += snowCam * (camY * .18 + 2.3); camB.z += snowCam * 1.3; lookB.y += snowCam * (camY * .1 - .9); lookB.z -= snowCam * 5;
  camB.y = lerp(camB.y, CEIL - 4.5 - camY * .7, caveUp); lookB.y = lerp(lookB.y, CEIL - 1.5 - camY * .8, caveUp);
  camera.position.lerpVectors(camA, camB, k); camera.position.x += Math.sin(k * Math.PI) * 3.4; look.lerpVectors(lookA, lookB, k);
  G.shake = Math.max(0, G.shake - dt); if (!calm && G.shake > 0) { camera.position.x += rnd(-1, 1) * G.shake * .3; camera.position.y += rnd(-1, 1) * G.shake * .3; }
  turboFov = damp(turboFov, !calm && (P.turbo > 0 || Race.boost > 0 || Mech.snow()) ? 11 : 0, 4, dt);
  const base = clamp(2 * Math.atan(Math.tan(.47) / asp) * 180 / Math.PI, 58, 80), fov = lerp(46, base + (calm ? 0 : Math.min(18, (G.speed - START_V) * .42) + turboFov), k);
  if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.lookAt(look); camera.rotateZ(camRoll); camera.updateMatrixWorld();
  skyU.uInv.value.copy(camera.projectionMatrixInverse); skyU.uCam.value.copy(camera.matrixWorld);
  if (document.body.dataset.view !== 'shop') Post.render(); // la tienda tapa toda la pantalla
}

/* ---------- Interfaz ---------- */
const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const VIEWS = ['menu', 'hud', 'pausa', 'over', 'revive', 'shop', 'misiones', 'ayuda', 'cofre', 'album', 'record', 'pueblo', 'abierto', 'reinicio', 'desafio', 'logros', 'cajas', 'carrera', 'llegada', 'sala', 'amigos', 'ruleta', 'rangos', 'nombre', 'pase', 'admin'];
function show(v) {
  document.body.dataset.view = v; VIEWS.forEach(n => { $(n).hidden = n !== v; });
  if (v === 'menu') { Menu.draw(); }
  if (v !== 'pueblo' && v !== 'abierto' && Town.open) Town.leave();
  if (v === 'ayuda') $('o-version').textContent = 'Versión ' + VER;
  if (v === 'ayuda') $('b-recuperar').hidden = !backup();
  if (v === 'logros') Logros.draw();
  if (v === 'desafio') Daily.draw(); if (v === 'carrera') { Race.intro(); Online.card(); Rank.card(); } if (v === 'ruleta') Wheel.draw(); if (v === 'rangos') Rank.list(); if (v === 'sala') Online.html = ''; Amigos.draw();
  if (v === 'cofre') Chest.draw(); if (v === 'album') Album.draw();
  if (v === 'shop') shopDraw();
  if (v === 'misiones') { missionList('q-list'); $('q-mult').textContent = `Tu multiplicador es x${baseMult()}. Completa las tres para subirlo a x${baseMult() + 1}.`; }
  const b = document.querySelector(`#${v} .main`); if (b) b.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur();
}
const shown = {};
const put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
const BARS = [...Object.keys(timers), 'tabla', 'evento'];
$('timers').innerHTML = BARS.map(k => `<div id="t-${k}" hidden style="--c:${k === 'tabla' ? '#8ff0e4' : k === 'evento' ? '#ffc42e' : POWERS[k].color}"><span>${k === 'tabla' ? 'Tabla' : k === 'evento' ? 'Evento' : POWERS[k].name}</span><i><b></b></i></div>`).join('');
function hud(force) {
  if (document.body.dataset.view !== 'hud') return;
  if (force) for (const k in shown) delete shown[k];
  put('h-score', fmt(G.score)); put('h-mult', 'x' + mult()); put('h-coins', fmt(stats.coins)); put('h-bub', String(save.bubbles)); Rocket.hud(); { const n = stats.canes || 0, on = n > 0 || Xmas.at(G.dist), e = $('h-canes').parentElement; if (e.hidden === on) e.hidden = !on; put('h-canes', fmt(n)); }
  for (const k of BARS) {
    const t = k === 'evento' ? (Events.id ? Events.bar() : Mech.bar()) : k === 'tabla' ? P.shield : timers[k], el = $('t-' + k), on = t > 0;
    if (shown['t' + k] !== on) { shown['t' + k] = on; el.hidden = !on; }
    if (on) el.querySelector('b').style.transform = `scaleX(${(k === 'evento' ? t : t / durOf(k)).toFixed(3)})`;
  }
}
function replay(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
/* Mensajes en plena carrera: tapaban el camino, así que solo salen los marcados con ok
   (peligro, primeras instrucciones, fin de la carrera y respuestas a un botón). El resto queda en silencio. */
function toast(s, ok) { if (!ok) return; $('toast').textContent = s; replay($('toast'), 'go'); }
function hint(s, ok) { if (!ok) return; $('hint').textContent = s; replay($('hint'), 'go'); }
function checkMissions() {
  stats.score = G.score;
  missions().forEach((m, i) => { if (!missionDone[i] && stats[m.key] >= m.goal) { missionDone[i] = true; Sound.play('mission'); hint('Misión cumplida: ' + m.text); } });
}
function missionList(id) {
  $(id).innerHTML = missions().map((m, i) => {
    const ok = save.done[i], p = ok ? 1 : id === 'r-missions' ? clamp(stats[m.key] / m.goal, 0, 1) : 0;
    return `<li>${icon(ok ? 'ok' : 'carta')}<div>${m.text}<i><b style="transform:scaleX(${p})"></b></i></div></li>`;
  }).join('');
}
const upCost = k => 250 * 2 ** save.up[k];
let tab = 'ajolotes';
function shopDraw() {
  const s = Xmas.on() ? Xmas.S() : null; if (tab === 'navidad' && !s) tab = 'ajolotes';
  $('s-coins').textContent = fmt(save.coins); $('s-dulces').hidden = $('s-nueva').hidden = $('s-navidad').hidden = !s;
  if (s) { $('s-dulces').innerHTML = icon(s.icon) + `<b>${fmt(save[s.key])}</b>`; $('s-nueva').textContent = `¡${s.tab}!`; }
  document.querySelectorAll('#shop .pestanas [data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  $('s-titulo').innerHTML = 'Tienda ' + (Shop.TITLE[tab] || `de <em>${s.tab}</em>`); $('s-nota').textContent = Shop.note(tab); $('s-cuenta').textContent = Shop.count(tab);
  const L = $('s-list'), same = Shop.tab === tab, keep = L.scrollLeft; L.innerHTML = Shop.draw(tab); Shop.tab = tab;
  if (same) L.scrollLeft = keep; else Shop.go(Math.max(0, Shop.cards().findIndex(c => c.classList.contains('puesta'))), true); // se abre en lo que llevas puesto
  Shop.ends();
}
function shopSay(m) { $('s-msg').textContent = m; replay($('s-msg'), 'pop'); }
function pay(n) {
  if (save.coins < n) { Sound.play('no'); shopSay(`Te faltan ${fmt(n - save.coins)} flores`); return false; }
  save.coins -= n; Sound.play('buy'); $('s-msg').textContent = ''; return true;
}
function payLetters(n) { // algunos ajolotes se compran con cartas en vez de flores
  const f = n - save.letters; if (f > 0) { Sound.play('no'); shopSay(f === 1 ? 'Te falta 1 carta' : `Te faltan ${fmt(f)} cartas`); return false; }
  save.letters -= n; Sound.play('buy'); $('s-msg').textContent = ''; return true;
}
$('shop').addEventListener('click', e => {
  const b = e.target.closest('#s-list button'); if (!b || b.disabled) return; Sound.init();
  const s = b.dataset.skin, w = b.dataset.board, u = b.dataset.up, at = Shop.cards().indexOf(b.closest('li')); $('s-msg').textContent = '';
  if (s || w) {
    const d = s ? skinOf(s) : boardOf(w), own = s ? save.skins : save.boards, fresh = !own.includes(d.id);
    if (fresh) { if (d.ruleta) { DO.estelar(); return; } if (Shop.lock(d)) { shopSay(Shop.lock(d)); Sound.play('no'); return; } if (d.canes ? !Xmas.pay(d.canes) : d.letters ? !payLetters(d.letters) : !pay(d.cost)) return; own.push(d.id); }
    if (s) { save.skin = d.id; wear(d.id); } else { save.board = d.id; Board.pick(d.id); }
    if (fresh) Sound.play('mission'); else Sound.play('lane');
  } else if (u) { if (!pay(upCost(u))) return; save.up[u]++; } else if ('bub' in b.dataset) { if (!pay(300)) return; save.bubbles++; } else return;
  store(); shopDraw(); const c = Shop.cards()[at]; if (c) { Shop.go(at); replay(c, 'lista'); }
});
function pause() { if (G.state !== 'play' || Race.ranked) return; /* el competitivo no se pausa, ni al cambiar de pestaña */ G.state = 'pause'; Sound.setMusic(.2); show('pausa'); Pause.start(); }
function resume() { if (G.state !== 'pause' || Upright.sideways() || Pause.count > 0) return; Pause.leave(); }
function goOn() { G.state = 'play'; show('hud'); hud(true); Sound.setMusic(.5); }
function toMenu() {
  Admin.after(); Daily.stop(); Race.stop();
  resetWorld(); Object.assign(P, { x: 0, y: 0, lane: 0, shield: 0, grace: 0, flying: false, slide: 0, ground: true, chase: 0 });
  G.podium = false; G.state = 'menu'; G.cam = 0; G.speed = START_V; wear(save.skin); show('menu'); Sound.setMusic(.28);
}
const perilla = (b, on) => { b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); };
function labels() {
  touchHelp();
  document.querySelectorAll('[data-do=buzz]').forEach(b => { b.hidden = !Buzz.can; const on = save.buzz !== false; b.innerHTML = icon('vib') + '<span>Vibración</span>'; perilla(b, on); }); $('b-full').hidden = !Full.can; $('b-full').innerHTML = icon('pantalla') + '<span>Pantalla completa</span>'; perilla($('b-full'), Full.on());
  document.querySelectorAll('[data-do=sound]').forEach(b => { b.innerHTML = icon(save.sound ? 'son' : 'mudo') + '<span>Sonido</span>'; perilla(b, save.sound); });
  document.querySelectorAll('[data-do=music]').forEach(b => { b.innerHTML = icon('nota') + '<span>Música</span>'; perilla(b, save.music); });
}
const backup = () => { try { return localStorage.getItem(BACKUP_KEY); } catch (e) { return null; } };
/* Cambia toda la partida por otra; el sonido y la música se quedan como estaban */
function loadGame(text) {
  const { sound, music } = save, next = { ...JSON.parse(FRESH), ...JSON.parse(text), sound, music }; next.race = { ...JSON.parse(FRESH).race, ...next.race }; next.up = { ...JSON.parse(FRESH).up, ...next.up }; for (const k in save) delete save[k]; Object.assign(save, next);
  store(); Town.migrate(); Logros.live = false; Logros.queue = []; Logros.init(); BOARDS.forEach(b => Board.pick(b.id)); Board.pick(save.board); tab = 'ajolotes'; toMenu();
}
const DO = {
  foto() { Pause.photo(); }, ruleta() { Wheel.open(false); }, estelar() { Wheel.open(true); }, ruletausar() { Wheel.wearIt(); }, ruletaseguir() { $('w-premio').hidden = true; }, girar() { Wheel.spin(); }, rangos() { show('rangos'); }, tirar() { Gear.use(); }, rendir() { Race.giveUp(); }, skins() { tab = 'ajolotes'; DO.shop(); }, boards() { tab = 'tablas'; DO.shop(); }, season() { tab = 'navidad'; DO.shop(); }, skinprev() { Menu.swap(-1); }, skinnext() { Menu.swap(1); }, openbox() { Caja.tap(); }, boxes() { if (G.state !== 'menu') toMenu(); Caja.open(() => toMenu()); }, rerun() { if (G.state !== 'pause') return; Pause.stop(); finish(true); DO.again(); },
  admin() { Admin.open(); }, adminok() { Admin.enter(); }, askreset() { show('reinicio'); },
  reset() { try { localStorage.setItem(BACKUP_KEY, JSON.stringify(save)); } catch (e) { /* sin almacenamiento */ } loadGame(FRESH); },
  restore() { const old = backup(); if (!old) return; try { localStorage.removeItem(BACKUP_KEY); } catch (e) { /* sin almacenamiento */ } loadGame(old); },
  race() { show('carrera'); }, racego() { Race.online || Race.ranked ? Online.again() : Race.play(); }, bots() { Race.stop(); Race.play(); }, online() { Online.find(); }, nick() { Names.open(); }, nombreok() { Names.save(); }, nombreazar() { Names.random(); }, nombresale() { show(Names.from); }, amigos() { Amigos.open(); }, amigosale() { Amigos.close(); }, agregar() { Amigos.add(); }, micodigo() { Amigos.share(); }, crear() { Online.create(); }, entrar() { Online.join(); }, empezar() { Online.press(); }, compartir() { Online.share(); }, salasale() { Online.leave(); show('carrera'); }, play() { Daily.stop(); Race.stop(); startRun(); }, again() { Race.active ? Race.online || Race.ranked ? Online.again() : Race.play() : Daily.active ? Daily.play() : startRun(); }, daily() { show('desafio'); }, dailygo() { Daily.play(); }, pause, resume, skip: finish, board: useBoard,
  revive() { clearInterval(reviveTimer); revive(); },
  menu() { if (G.state === 'pause') { Pause.stop(); finish(true); } toMenu(); }, party() { G.state = 'over'; show('over'); },
  town() { if (G.state !== 'menu') toMenu(); Town.enter((Town.goal() || { z: 0 }).z); show('pueblo'); Town.ui(); }, townnext() { Town.go(1); }, townprev() { Town.go(-1); }, townbuy() { Town.buy(); }, giftwear() { save.skin = GIFT[Town.gift]; wear(save.skin); Town.guest = null; store(); Sound.play('buy'); $('n-usar').hidden = true; parts.burst(-3, 1.5, -3.5, C_PARTY, 30, 5); }, townback() { show('pueblo'); Town.ui(); }, towngo() { const z = Town.gift; Route.once = z; show('menu'); startRun(); },
  shop() { if (G.state !== 'menu') toMenu(); Shop.tab = ''; show('shop'); },
  missions() { show('misiones'); }, pase() { Pase.open(); }, pasetodo() { Pase.take(0); }, logros() { show('logros'); }, chest() { show('cofre'); }, openchest() { Chest.open(); }, album() { show('album'); }, help() { show('ayuda'); },
  back() { $('s-msg').textContent = ''; wear(save.skin); Board.pick(save.board); show('menu'); },
  buzz() { save.buzz = save.buzz === false; store(); labels(); Buzz.do(30); }, full() { Full.flip(); },
  sound() { save.sound = !save.sound; Sound.setOn(save.sound); store(); labels(); },
  music() { save.music = !save.music; Sound.musicOn = save.music; Sound.setMusic(Sound.level); store(); labels(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do],[data-tab]'); if (!b) return; Sound.init();
  if (!['play', 'again', 'dailygo', 'racego', 'bots'].includes(b.dataset.do)) Sound.play('click');
  if (G.state === 'menu' && !Sound.level) Sound.setMusic(.28);
  if (b.dataset.tab) { tab = b.dataset.tab; $('s-msg').textContent = ''; wear(save.skin); Board.pick(save.board); shopDraw(); } else { DO[b.dataset.do](); if (['board', 'tirar', 'rendir'].includes(b.dataset.do)) b.blur(); }
});
$('a-list').addEventListener('click', e => { const b = e.target.closest('[data-world]'); if (!b || b.disabled) return; save.world = +b.dataset.world; store(); Sound.play('click'); resetWorld(); Album.draw(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); Sound.sleep(document.hidden); });
addEventListener('blur', pause);

/* ---------- Tamaño, calidad adaptable y arranque ---------- */
let ratio = Math.min(devicePixelRatio || 1, 2);
function size() { const w = innerWidth || 1, h = innerHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); Post.size(); camera.aspect = w / h; camera.updateProjectionMatrix(); }
// al cambiar de tamaño el lienzo se borra: se redibuja al instante, también en pausa
const refit = () => { size(); draw(0, 0); };
let refitT = 0; // al girar, iPhone avisa antes de tener la medida final: se repasa un momento después
addEventListener('resize', () => { refit(); clearTimeout(refitT); refitT = setTimeout(() => { if (canvas.width !== Math.floor(innerWidth * ratio) || canvas.height !== Math.floor(innerHeight * ratio)) refit(); }, 350); }); document.addEventListener('fullscreenchange', () => { refit(); labels(); });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); });
canvas.addEventListener('webglcontextrestored', () => setTimeout(refit, 50));
let last = 0;
/* Calidad adaptable. Mide tandas de cuadros, sin contar los tirones sueltos, y baja un escalón (dos si va muy lento): algo de nitidez, el resplandor, las sombras y, solo si sigue lento, más nitidez.
   En celulares el tope de abajo es más alto, para que no se vea pixelado; en computadoras baja más, porque la pantalla es grande y pesa mucho.
   Si el equipo está limitado a 30 cuadros (ahorro de batería), bajar no sirve: vuelve a lo más nítido. Si fue algo pasajero, en el menú vuelve a subir. */
const Quality = {
  max: ratio, i: 0, list: [], mid: 0, base: 0, times: [], sum: 0, wait: 4, good: 0, tries: 0, up: false, locked: false, capped: false,
  init(phone = matchMedia('(pointer: coarse)').matches) {
    const m = this.max, a = Math.min(m, phone ? 1.6 : 1.25); this.list = [[m, 1, 1, 4], [m, 1, 1, 2], ...(a < m ? [[a, 1, 1, 2]] : []), [a, 0, 0, 2]]; this.mid = this.list.length - 1;
    for (const r of phone ? [1.4, 1.2] : [1.05, .85]) if (r < a) this.list.push([r, 0, 0, 2]);
  },
  set(i) {
    const [r, glow, shade, aa] = this.list[this.i = i]; this.times = []; this.sum = 0; this.wait = .5; this.good = 0; Post.on = !!glow && Post.ok; this.shade(!!shade); if (r !== ratio || aa !== Post.aa) { ratio = r; Post.aa = aa; refit(); } try { localStorage.setItem('ajolote-calidad', i); } catch (e) { /* sin almacenamiento */ }
  },
  /* Empieza con la calidad que le sirvió la última vez, para no ir lento al abrir */
  recall() { let i = 0; try { i = +localStorage.getItem('ajolote-calidad') || 0; } catch (e) { /* sin almacenamiento */ } if (i > 0 && i < this.list.length) { this.set(i); this.wait = 4; } },
  /* Sin sombras: se deja de calcular el mapa y queda en blanco. Apagar la luz obligaría a preparar otra vez todos los materiales, y eso congela el juego */
  shade(on) {
    const M = renderer.shadowMap; if (M.autoUpdate === on) return; M.autoUpdate = on; if (on || !key.shadow.map) return;
    const c = renderer.getClearColor(new T.Color()), a = renderer.getClearAlpha(); renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(key.shadow.map); renderer.clear(); renderer.setRenderTarget(null); renderer.setClearColor(c, a);
  },
  tick(real) {
    if (this.locked || G.state === 'pause') return; if (this.wait > 0) { this.wait -= real; return; }
    this.sum += real; const n = this.times.push(real); if (n < 100 && (this.sum < 1.5 || n < 8)) return;
    const s = this.times.sort((a, b) => a - b).slice(0, Math.floor(n * .85)), m = s.reduce((a, b) => a + b, 0) / s.length, end = this.list.length - 1, is30 = v => Math.abs(v - 1 / 30) < .0015; this.times = []; this.sum = 0;
    if (this.capped) { this.locked = true; if (!is30(m)) this.set(end); return; } // no era un límite de 30: se queda en lo más liviano
    if (m > .0215) {
      if (this.i === 0 || !this.base) this.base = m; if (this.up) { this.up = false; this.tries++; } this.good = 0;
      if (this.i >= this.mid && is30(m) && is30(this.base)) { this.capped = true; this.set(0); }
      else if (this.i < this.mid) this.set(Math.min(this.mid, this.i + (m > .04 ? 2 : 1)));
      else if (this.i < end && m > .025) this.set(Math.min(end, this.i + (m > .04 ? 2 : 1)));
      return;
    }
    if (this.i > 0 && this.tries < 2 && ++this.good >= 3 && G.state === 'menu') { this.up = true; this.set(this.i - 1); }
  }
};
Quality.init();
function frame(t) {
  requestAnimationFrame(frame);
  const real = (t - last) / 1000; last = t; if (real > .5 || real <= 0) { if (real > .5) Race.missed(real); return; }
  if (G.state !== 'pause') update(Math.min(real, .05)); else Pause.draw(Math.min(real, .05));
  Quality.tick(real);
}
function boot() {
  Town.migrate(); Rank.quit(); Rank.grant(); Logros.init(); size(); wear(save.skin); BOARDS.forEach(b => Board.pick(b.id)); Board.pick(save.board); labels(); resetWorld();
  // prepara todas las mallas antes de jugar para que no haya tirones
  const warm = [];
  for (const k in OBST) warm.push('o:' + k);
  for (const k in POWERS) warm.push('i:' + k);
  Mech.ready(); for (const k in PROPS) warm.push('o:' + k);
  for (const k in SCN) { if (!k.startsWith('cerro')) warm.push('s:' + k); warm.push('l:' + k); }
  ZONES.forEach((_, i) => warm.push('bank:' + i, 'bankl:' + i));
  for (let v = 0; v < BOATS; v++) { LEN.forEach(l => warm.push(`barge:${l}:${v}`)); [9, 14].forEach(l => warm.push(`barge:${l}:${v}:m`)); if (v < 4) warm.push('ramp:' + v); }
  const ms = warm.map(k => Pool.get(k)); draw(.016, 0); Fluid.warm(); ms.forEach(m => Pool.put(m)); Quality.recall();
  show('menu'); document.body.classList.add('ready'); Upright.check(); requestAnimationFrame(frame); Online.invite();
}
boot();

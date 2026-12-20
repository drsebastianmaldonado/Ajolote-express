'use strict';
/* El menú por dentro: escenario con flores y luces, vecinos que bailan, barquitos que pasan,
   cámara que entra volando y sigue tu dedo, y un cartel con lo próximo que puedes conseguir. */
const Lobby = {
  grp: null, pals: [], boats: [], fly: 1, px: 0, py: 0, tx: 0, ty: 0, i: 0, newsT: 0, html: '',
  init() {
    const g = this.grp = new T.Group(), b = new Geo(); scene.add(g);
    b.add(cyl(1.95, 2.1, .34, 36), '#8a5430', [0, -.2, 0], { shade: .6 }); b.add(cyl(1.9, 1.9, .05, 36), '#c98f55', [0, -.02, 0]); for (let i = 0; i < 11; i++) b.add(slab(.32, .02, 2 * Math.sqrt(Math.max(.1, 3.4 - ((i - 5) * .34) ** 2))), i % 2 ? '#d9a468' : '#c08648', [(i - 5) * .34, .012, 0]); b.add(ring(1.93, .08, 44), '#ffc42e', [0, -.02, 0], { r: [Math.PI / 2, 0, 0], glow: .35 }); b.add(ring(.95, .035, 36), '#fff6e4', [0, .03, 0], { r: [Math.PI / 2, 0, 0], glow: .3 }); b.add(prism(star5(.62, .27), .03), '#ffc42e', [0, .03, 0], { r: [-Math.PI / 2, 0, Math.PI], glow: .25 });
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; bulb(b, [Math.cos(a) * 2.02, .02, Math.sin(a) * 2.02], NC[i % 5], .085); }
    // arco de flores y banderines por detrás (la cámara mira hacia +Z)
    b.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [Math.cos(a) * 1.95, Math.sin(a) * 3.15, .75]; }), .07, .07, '#fff6e4', '#fff6e4', { seg: 30, rad: 7 }); for (let i = 0; i < 25; i++) { const a = (i + .5) / 25 * Math.PI, x = Math.cos(a) * 1.95, y = Math.sin(a) * 3.15; b.leaves([x, y, .75], [.2, .2, .18], 9, .22, GREEN, { sway: .02 }); if (i % 2 === 0) flower(b, [x * 1.02, y * 1.02, .56], .19, ['#ff5d8f', '#ffc42e', '#c86bff', '#ffffff', '#ff8a4a'][i / 2 % 5], '#ffe08a', [0, Math.PI, 0], .2); else bulb(b, [x, y, .55], NC[i % 5], .07); }
    for (const k of [-1, 1]) { b.add(cyl(.24, .18, .36, 12), '#b5532f', [k * 1.5, .18, -.35]); b.leaves([k * 1.5, .5, -.35], [.28, .24, .28], 34, .24, [...GREEN, k > 0 ? '#ff5d8f' : '#ffc42e'], { sway: .02 }); } b.add(box(.5, .42, .5, .04), '#c98f55', [1.2, .22, .7]); b.add(box(.52, .1, .12, .02), '#e0334f', [1.2, .3, .7]); b.add(box(.34, .3, .36, .03), '#4dabff', [1.25, .58, .7]); b.add(box(.08, .31, .37, .01), '#ffc42e', [1.25, .58, .7]);
    b.add(cyl(.06, .07, 1, 8), '#8a5430', [-1.25, .5, .7]); b.add(box(.46, .4, .62, .16), '#e0334f', [-1.25, 1.1, .7]); b.add(box(.3, .05, .03, .01), '#23173f', [-1.25, 1.18, .385]); b.add(prism([[0, 0], [.22, .07], [0, .14]], .03), '#ffc42e', [-1.49, 1.2, .7], { r: [0, 0, 1.3], glow: .3 });
    const m = new T.Mesh(b.build(), MAT); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    if (!Folks.geos) Folks.geos = ANIMALS.map(f => { const q = new Geo(); f(q); return q.build(); }); const animal = i => { const q = new T.Mesh(Folks.geos[i % Folks.geos.length], SOFT); q.castShadow = true; q.frustumCulled = false; return q; };
    this.pals = [[-1.75, 2.7, 0], [1.8, 2.8, 2]].map(([x, z, i]) => { const r = new Geo(); r.add(cyl(.78, .7, .16, 20), '#4fae57', [0, 0, 0]); r.add(cyl(.66, .66, .03, 20), '#8fd860', [0, .09, 0]); const f = r.mesh(true, MAT), a = animal(i); f.position.set(x, .06, z); a.position.set(x, .12, z); a.rotation.y = Math.PI; a.scale.setScalar(1.15); g.add(f, a); return { a, f, x, z, ph: i * 2 }; });
    this.boats = [0, 1].map(i => { const q = new T.Group(), c = new T.Mesh(Pool.def('l:canoa'), MAT), B = new Geo(); SCN.canoa.make(B, false); c.geometry = B.build(); c.frustumCulled = false; c.castShadow = true; const a = animal(i + 3); a.position.set(0, .42, .9); a.scale.setScalar(1.05); q.add(c, a); g.add(q); return { q, a, i }; });
  },
  /* lo próximo que se puede conseguir; tocar el cartel lleva ahí */
  news() {
    const a = [], t = Town.goal(), c = Rank.cups(), q = Rank.bar(c), done = save.done.filter(Boolean).length, s = Xmas.season(); if (Wheel.ready()) a.push(['ruleta', 'ruleta', 'Ruleta diaria', 'Tienes un giro gratis', 1]); if (t) { const k = Math.min(1, save.coins / t.cost); a.push(['town', 'pueblo', TOWN[t.z].parts[t.i][0], k >= 1 ? '¡Ya puedes construirlo!' : `${fmt(save.coins)} de ${fmt(t.cost)} flores`, k]); }
    a.push(['race', 'copa', `Competitivo: ${RANKS[q.i].n}`, q.next ? `Te faltan ${fmt(q.next.min - c)} copas para ${q.next.n}` : 'Estás en lo más alto', q.k]); a.push(['missions', 'lista', 'Misiones', `${done} de 3 completas`, done / 3]); a.push(['play', 'cohete', 'Viaje a la Luna', save.fuel >= TANK ? '¡Tanque lleno! Busca el cohete' : `Combustible: ${save.fuel} de ${TANK}`, save.fuel / TANK]); if (s) a.push(['season', s.icon, s.place[0].toUpperCase() + s.place.slice(1), Xmas.days() === 1 ? 'Hoy es el último día' : `Quedan ${Xmas.days()} días`, 1 - Xmas.days() / 31]); return a;
  },
  show() { const a = this.news(), n = a[this.i % a.length], e = $('m-nueva'); e.dataset.do = n[0]; e.innerHTML = `${icon(n[1])}<div><b>${n[2]}</b><small>${n[3]}</small><i><u style="transform:scaleX(${clamp(n[4], 0, 1).toFixed(3)})"></u></i></div><span>${a.map((_, j) => `<s class="${j === this.i % a.length ? 'on' : ''}"></s>`).join('')}</span>`; },
  home() { return G.state === 'menu' && !Town.open && !Caja.show; },
  draw(dt) {
    const on = this.home(), v = document.body.dataset.view; if (on && !this.grp) this.init(); if (!this.grp) return; this.grp.visible = on; if (!on) { this.fly = 1; return; } const t = G.t, party = Menu.party > 0;
    this.pals.forEach(p => { const w = Math.abs(Math.sin(t * (party ? 7 : 3) + p.ph)); p.f.position.y = .05 + Math.sin(t * 1.4 + p.ph) * .03; p.a.position.y = .14 + p.f.position.y + w * (party ? .35 : .06); p.a.rotation.set(0, Math.PI + Math.sin(t * .8 + p.ph) * .25 - Math.sign(p.x) * .25, Math.sin(t * (party ? 8 : 3.4) + p.ph) * .12); });
    this.boats.forEach(({ q, a, i }) => { const u = (t * .034 + i * .5) % 1, s = i ? 1 : -1; q.position.set(lerp(-15, 15, u) * s, .05 + Math.sin(t * 1.5 + i) * .05, 8 + i * 4.5); q.rotation.set(Math.sin(t * 1.3 + i) * .03, s * Math.PI / 2, Math.sin(t * 1.1 + i) * .04); a.rotation.set(0, -s * Math.PI / 2 + Math.PI, Math.sin(t * 5) * .14); });
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, k = .55 + .45 * Math.sin(t * 4 - i * 1.6); FX.glow(Math.cos(a) * 2.02, .04, Math.sin(a) * 2.02, .55, [YEL, PNK, CYA, GRN, VIO][i % 5], k * .9); } for (const k of [-1, 1]) FX.add(k * 1.1, 0, 1.6, 1.8, 9, BEAM, k > 0 ? PNK : CYA, .1 + .04 * Math.sin(t * 1.5 + k)); if (party && Math.random() < .5) parts.emit(rnd(-2, 2), 3.2, rnd(0, 1), rnd(-.4, .4), -.6, 0, pick(C_PARTY), rnd(.05, .09), 2, .8);
    this.tx = damp(this.tx, this.px, 3, dt); this.ty = damp(this.ty, this.py, 3, dt); this.fly = Math.max(0, this.fly - dt * .62); if (v === 'menu' && (this.newsT -= dt) <= 0) { this.newsT = 4.2; this.i++; this.show(); replay($('m-nueva'), 'cambia'); }
  },
  /* la cámara llega desde arriba y después acompaña suavemente */
  cam(a, l) { if (!this.home() || !this.grp) return; const v = document.body.dataset.view, k = calm ? 0 : this.fly ** 2 * (3 - 2 * this.fly); a.x += Math.sin(G.t * .35) * .18 + this.tx * .75; a.y += this.ty * .3 + k * 5.5; a.z -= k * 7; a.x += k * 5; l.y += k * .8; if (v === 'menu') { a.y += .25; a.z -= .75; l.y += .06; } }
};
{ const d = Glow.draw; Glow.draw = function (dt) { d.call(this, dt); Lobby.draw(dt); }; }
addEventListener('pointermove', e => { Lobby.px = e.clientX / innerWidth * 2 - 1; Lobby.py = e.clientY / innerHeight * 2 - 1; });
{ const d = Menu.draw; Menu.draw = function () { d.call(this); Lobby.show(); }; }

'use strict';
/* Verde = agárralo: ningún ataque usa ese color.
   La flor bomba usa el mismo rastreador que los ataques, pero en verde: en el canal, la franja pintada
   en su carril (con círculos en vez de cruces); en el aire y bajo el agua, la mira redonda.
   Además, la flor lleva contorno y aro para reconocerla de lejos. */
const Marker = {
  pool: [], seen: new WeakSet(), RANGE: 58,
  make() {
    const add = (g, m) => { const q = new T.Mesh(g, m); q.frustumCulled = false; q.visible = false; scene.add(q); return q; }, wide = { value: .05 };
    // los tres se dibujan con la profundidad acercada: se tapan bien entre ellos, pero nada del mundo los tapa
    const front = (s, back = 0) => { s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>\n  { vec4 q = projectionMatrix * (mvPosition - vec4(0.0, 0.0, ${back.toFixed(1)}, 0.0)); gl_Position.z = (q.z / q.w * 0.04 - 0.95) * gl_Position.w; }`); };
    const mat = (o, name, extra) => bendy(new T.MeshBasicMaterial({ fog: false, ...o }), name, extra), geo = Pool.def('i:bomba');
    const flor = add(geo, mat({ vertexColors: true }, 'florViva', s => front(s)));
    // contorno: la misma flor, un poco más gorda y por detrás, así que solo asoma la silueta
    const edge = add(geo, mat({ color: lin('#1fff4a') }, 'contorno', s => { s.uniforms.wide = wide; s.vertexShader = 'uniform float wide;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * wide;'); front(s, 2.5); }));
    const hoop = add(new T.TorusGeometry(1, .07, 10, 64), mat({ color: lin('#3dff62') }, 'aro', s => front(s)));
    // franja del carril y mira, iguales a las de los ataques
    const lane = add(new T.PlaneGeometry(2.1, 17, 1, 8).rotateX(-Math.PI / 2).translate(0, 0, -8.5), warnMat()); lane.renderOrder = 3; lane.material.uniforms.c.value.set('#1fff4a'); lane.material.uniforms.m.value = 3;
    const see = o => bendy(new T.MeshBasicMaterial({ color: lin('#1fff4a'), transparent: true, depthWrite: false, side: T.DoubleSide, ...o }), 'mark'), rim = see({ opacity: .95 }), fill = see({ opacity: .2 }), aim = new T.Group();
    aim.add(new T.Mesh(new T.TorusGeometry(1.02, .075, 8, 34), rim), new T.Mesh(new T.CircleGeometry(1, 28), fill), new T.Mesh(new T.PlaneGeometry(1.5, 12, 1, 6).rotateX(-Math.PI / 2).translate(0, -.9, -6), fill)); aim.children.forEach(q => { q.frustumCulled = false; }); aim.visible = false; scene.add(aim);
    return { flor, edge, hoop, wide, lane, aim, rim, fill };
  },
  /* si el jefe ataca ese mismo carril, manda el aviso rojo y el verde espera */
  track(m, o, r, t) {
    const k = clamp(1 - r / 48, 0, 1), fade = clamp((r - 1.5) / 3, 0, 1), l = Math.round(o.x / LANE), high = Boss.air || Boss.under;
    m.lane.visible = !high && r > 2 && !Boss.marks[l + 1].visible; if (m.lane.visible) { m.lane.position.set(o.x, .09, -1); m.lane.scale.z = Math.min(1, Math.max(.1, (r - 1) / 17)); m.lane.material.uniforms.p.value = k; }
    m.aim.visible = high && r > 2 && !Boss.cells.some(c => c.g.visible && c.l === l && Math.abs(c.g.position.y - o.y) < 1.5); if (!m.aim.visible) return;
    m.aim.position.set(o.x, o.y, -2.2); m.aim.children[0].scale.setScalar(1.25 - .25 * k); m.aim.children[0].rotation.z = t * 2; m.rim.opacity = .95 * fade; m.fill.opacity = (.12 + .12 * (.5 + .5 * Math.sin(t * 9))) * fade;
    FX.add(o.x, o.y, -2.2, 3.5 - k * .8, 3.5 - k * .8, HALO, GRN, .8 * fade); FX.add(o.x, o.y, -2.15, 1.5, .16, GLOW, WHT, .7 * fade); FX.add(o.x, o.y, -2.15, .16, 1.5, GLOW, WHT, .7 * fade);
  },
  draw() {
    let n = 0; const t = G.t;
    if (Boss.on && G.state === 'play' && Boss.phase !== 'huye') for (const o of items) {
      if (o.id !== 'bomba') continue; const r = o.d - G.dist; if (r > this.RANGE || r < -1) continue;
      if (!this.seen.has(o)) { this.seen.add(o); Sound.play('letter'); } // avisa con un sonido cuando aparece
      const m = this.pool[n] || (this.pool[n] = this.make()); n++;
      // la flor crece con la distancia para que se distinga igual de lejos que de cerca
      const far = camera.position.z + r, size = Math.max(1.5, far * .076) * (1 + .06 * Math.sin(t * 7)), y = o.m.position.y; o.m.scale.setScalar(size);
      for (const q of [m.flor, m.edge, m.hoop]) { q.visible = true; q.position.set(o.x, y, -r); q.scale.setScalar(size); } m.flor.rotation.copy(o.m.rotation); m.edge.rotation.copy(o.m.rotation); m.wide.value = (.05 + far * .006) / size;
      m.hoop.rotation.set(0, 0, t * 2); m.hoop.scale.setScalar(size * 1.02); this.track(m, o, r, t);
      FX.glow(o.x, y, -r, size * 3.1, GRN, .35 + .1 * Math.sin(t * 7));
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].lane.visible = this.pool[i].aim.visible = this.pool[i].flor.visible = this.pool[i].edge.visible = this.pool[i].hoop.visible = false;
  }
};

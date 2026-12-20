'use strict';
/* Verde = agárralo: ningún ataque usa ese color.
   Marcador de la flor bomba: un contorno que sigue la forma de la propia flor y un aro de verdad,
   en 3D, que gira a su alrededor (pasa por delante y por detrás). Sin carteles ni flechas. */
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
    return { flor, edge, hoop, wide };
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
      m.hoop.rotation.set(1.15 + Math.sin(t * 1.9) * .28, Math.sin(t * 1.4) * .45, t * 2); m.hoop.scale.setScalar(size * .95);
      FX.glow(o.x, y, -r, size * 3.1, GRN, .35 + .1 * Math.sin(t * 7));
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].flor.visible = this.pool[i].edge.visible = this.pool[i].hoop.visible = false;
  }
};

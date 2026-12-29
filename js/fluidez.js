'use strict';
/* Fluidez: que el juego trabaje menos sin que se note en la pantalla.
   1. El mundo se curva hacia abajo, así que lo lejano queda detrás del horizonte: eso no se dibuja.
   2. Las monedas, chispas y demás cosas que se mueven se mandan a la gráfica sin que tenga que esperar.
   3. Las sombras solo se calculan para lo que está dentro de su zona, y los ajolotes usan una silueta más simple.
   4. Todos los efectos se preparan en la pantalla de carga, y no la primera vez que aparecen en plena carrera.
   5. Lo que está oculto no se vuelve a ubicar en cada cuadro. */
const Fluid = {
  hidden: false, slope: 0, run: false, fwd: new V3(), ball: new T.Sphere(), shades: new WeakMap(),
  /* Inclinación del horizonte: el punto del suelo curvo que se ve más alto. Se calcula igual que en la gráfica, desde la cámara ya inclinada */
  look() {
    camera.getWorldDirection(this.fwd); this.c = -U.uBend.value.y; this.H = camera.position.y; const y = this.fwd.y, z = -this.fwd.z;
    this.run = G.cam > .98 && G.state !== 'pause' && G.state !== 'menu' && !G.podium && !Town.open && !Caja.show && z > .75 && this.c > 0 && this.H > .5; if (!this.run) return;
    this.s = y; this.k = Math.sqrt(1 - y * y); this.slope = -9; this.v = 0; for (let d = 12; d < 170; d += 4) { const q = this.tilt(d, 0); if (q > this.slope) { this.slope = q; this.v = d; } }
  },
  tilt(d, y) { const h = y - this.H, v = Math.max(1, d * this.k + h * this.s), b = Math.max(0, v - 6); return (h * this.k - d * this.s - this.c * b * b) / v; },
  /* ¿asoma por encima del horizonte? Se calcula con holgura, así que ante la duda se dibuja */
  sees(m) {
    if (!this.run || m.parent !== world) return true; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, s = m.scale;
    const r = Math.hypot(Math.max(-b.min.x, b.max.x) * s.x, Math.max(-b.min.z, b.max.z) * s.z), long = m.rotation.y % Math.PI ? r : Math.max(-b.min.z, b.max.z) * s.z, e = camera.position.z - world.position.z - m.position.z, d = e - long; if (e + r < -3) return false; if (d < this.v + 4) return true;
    return this.tilt(d, m.position.y + b.max.y * s.y * (m.rotation.x || m.rotation.z ? 1.5 : 1) + .4) > this.slope - .003;
  },
  shadeSees(m) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); this.ball.copy(g.boundingSphere).applyMatrix4(m.matrixWorld); this.ball.radius += 3; return key.shadow.getFrustum().intersectsSphere(this.ball); },
  /* Copia liviana de una pieza, solo para su sombra: junta los puntos que caen en la misma celda */
  light(g) {
    if (this.shades.has(g)) return this.shades.get(g); const p = g.attributes.position, ix = g.index; g.computeBoundingBox(); const b = g.boundingBox, d = b.getSize(new V3()), q = Math.max(d.x, d.y, d.z) / 26, cell = new Map(), id = new Uint32Array(p.count), pos = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.round((x - b.min.x) / q) * 4096 + Math.round((y - b.min.y) / q) * 64 + Math.round((z - b.min.z) / q); let n = cell.get(k); if (n === undefined) { n = pos.length / 3; cell.set(k, n); pos.push(x, y, z); } id[i] = n; }
    const out = [], seen = new Set(); for (let i = 0; i < ix.count; i += 3) { const a = id[ix.getX(i)], c = id[ix.getX(i + 1)], e = id[ix.getX(i + 2)]; if (a === c || c === e || a === e) continue; const k = [a, c, e].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); out.push(a, c, e); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(out); this.shades.set(g, o); return o;
  },
  /* Marca lo que hace sombra para que pase por las pruebas de arriba */
  mark(root) {
    const big = []; root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.castShadow || m.userData.fl) return; m.userData.fl = 1; m.frustumCulled = true; if (m.geometry.index && m.geometry.index.count > 9000 && m.parent !== world) big.push(m); });
    for (const m of big) { const s = new T.Mesh(this.light(m.geometry), MAT); s.castShadow = true; s.frustumCulled = true; s.userData.fl = 2; m.castShadow = false; m.frustumCulled = false; m.add(s); }
  },
  /* En la pantalla de carga: arma lo que se armaba tarde y dibuja todo una vez, para que la gráfica lo tenga listo */
  warm() {
    Sea.init(); Fork.build(); Fork.sign.visible = false; Daily.gateMesh(); Daily.meta.visible = false; if (!Caja.parts) Caja.init(); if (!Marker.pool[0]) Marker.pool[0] = Marker.make(); if (!Extra.mesh) Extra.init(); Mech.draw(0); Folks.free.push(Folks.mesh()); Folks.free[Folks.free.length - 1].visible = false;
    this.mark(scene); const off = []; scene.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } }); this.hidden = true; try { Post.render(); } finally { this.hidden = false; off.forEach(o => { o.visible = false; }); }
  }
};
{
  /* Las dos pruebas de "¿se ve?" de three.js pasan por aquí: la de la cámara y la de las sombras */
  const base = T.Frustum.prototype.intersectsObject;
  T.Frustum.prototype.intersectsObject = function (m) {
    const k = m.userData.fl; if (!k) return base.call(this, m); if (Fluid.hidden) return true; if (this === key.shadow.getFrustum()) return Fluid.shadeSees(m); return k === 2 ? false : Fluid.sees(m);
  };
  /* Pisar datos que la gráfica todavía está usando la obliga a esperar. three.js los manda enteros, así que se le da un espacio nuevo cada vez */
  const gl = renderer.getContext(), sub = gl.bufferSubData; gl.bufferSubData = function (t, o, d) { if (o === 0 && arguments.length === 3) this.bufferData(t, d, this.DYNAMIC_DRAW); else sub.apply(this, arguments); };
  const get = Pool.get; Pool.get = function (k) { const m = get.call(this, k); if (!m.userData.fl) { m.userData.fl = 1; m.frustumCulled = true; } return m; };
  const make = makeLotl; makeLotl = function (s) { const L = make(s); Fluid.mark(L.root); return L; };
  /* Al ubicar todo antes de dibujar, se saltean las piezas ocultas con todo lo que llevan adentro */
  let drawing = false; const move = T.Object3D.prototype.updateMatrixWorld;
  T.Object3D.prototype.updateMatrixWorld = function (f) { if (drawing && !this.visible) return; move.call(this, f); };
  scene.updateMatrixWorld = function (f) { drawing = true; try { move.call(this, f); } finally { drawing = false; } };
  const render = Post.render; Post.render = function () { Fluid.look(); render.call(this); };
}

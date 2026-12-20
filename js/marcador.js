'use strict';
/* Verde = agárralo: ningún ataque usa ese color.
   Marcador de la flor bomba: aro con borde oscuro y flecha que ningún detalle tapa, flor más grande
   y un camino de flechas por su carril. No quita nada de la escena: solo destaca lo que hay que agarrar. */
const Marker = {
  pool: [], seen: new WeakSet(), RANGE: 58,
  make() {
    const add = m => { m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
    // cartel que mira a la cámara; crece con la distancia para verse igual de lejos que de cerca
    const tag = add(new T.Mesh(new T.PlaneGeometry(2, 3).translate(0, .5, 0), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uBend: U.uBend, uTime: U.uTime, size: { value: 1 }, k: { value: 1 } },
      vertexShader: 'uniform vec2 uBend; uniform float size; varying vec2 p; void main(){ p = position.xy; vec4 v = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b + position.xy * size; gl_Position = projectionMatrix * v; }',
      fragmentShader: `uniform float uTime, k; varying vec2 p;
        void main(){ float r = length(p), a = atan(p.y, p.x), beat = 0.5 + 0.5 * sin(uTime * 7.0); vec4 c = vec4(0.0);
          float R = 0.80 + beat * 0.05, d = abs(r - R); float dark = smoothstep(0.155, 0.125, d), gold = smoothstep(0.085, 0.060, d); float dash = step(0.0, sin(a * 6.0 + uTime * 3.0));
          c = mix(c, vec4(0.07, 0.03, 0.15, 0.86), smoothstep(0.82, 0.78, r)); // fondo oscuro con la flor dibujada encima
          float pe = 0.40 + 0.15 * cos(a * 8.0 + uTime * 1.2), pi = 0.25 + 0.09 * cos(a * 8.0 + 3.14 + uTime * 1.2); c = mix(c, vec4(1.0, 0.36, 0.10, 1.0), smoothstep(pe, pe - 0.035, r)); c = mix(c, vec4(1.0, 0.82, 0.16, 1.0), smoothstep(pi, pi - 0.03, r)); c = mix(c, vec4(1.0, 1.0, 0.88, 1.0), smoothstep(0.14, 0.11, r));
          c = mix(c, vec4(0.07, 0.03, 0.15, 1.0), dark); c = mix(c, vec4(mix(vec3(0.16, 1.0, 0.26), vec3(0.86, 1.0, 0.86), dash), 1.0), gold);
          vec2 q = p - vec2(0.0, 1.22 + beat * 0.16); float t = max(abs(q.x) * 1.15 - (q.y + 0.34) * 0.95, q.y - 0.36); // flecha hacia abajo
          c = mix(c, vec4(0.09, 0.04, 0.17, 0.95), smoothstep(0.03, 0.0, t)); c = mix(c, vec4(0.16, 1.0, 0.26, 1.0), smoothstep(-0.10, -0.13, t)); c = mix(c, vec4(0.80, 1.0, 0.80, 1.0), smoothstep(-0.10, -0.13, t) * smoothstep(0.05, 0.2, q.y) * 0.7);
          if (c.a < 0.02) discard; gl_FragColor = vec4(c.rgb, c.a * k); }` }))); tag.renderOrder = 9;
    // camino de flechas desde el jugador hasta la flor
    const road = add(new T.Mesh(new T.PlaneGeometry(1.8, 1, 1, 26).rotateX(-Math.PI / 2).translate(0, 0, -.5), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uBend: U.uBend, uTime: U.uTime, len: { value: 1 }, k: { value: 1 } },
      vertexShader: 'uniform vec2 uBend; varying vec2 u; void main(){ u = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); float b = max(0.0, -v.z - 6.0); v.xy += uBend * b * b; gl_Position = projectionMatrix * v; }',
      fragmentShader: `uniform float uTime, len, k; varying vec2 u;
        void main(){ float x = abs(u.x * 2.0 - 1.0), y = fract(u.y * len / 2.6 - uTime * 1.7), s = y - (1.0 - x) * 0.34; float dark = smoothstep(0.02, 0.06, s) * smoothstep(0.50, 0.46, s) * smoothstep(1.0, 0.96, x), gold = smoothstep(0.10, 0.14, s) * smoothstep(0.42, 0.38, s) * smoothstep(0.88, 0.84, x);
          float a = smoothstep(0.0, 0.10, u.y) * smoothstep(1.0, 0.90, u.y) * k; gl_FragColor = vec4(mix(vec3(0.09, 0.04, 0.17), vec3(0.16, 1.0, 0.28), gold), max(dark * 0.7, gold) * a); }` }))); road.renderOrder = 4;
    return { tag, road };
  },
  draw() {
    let n = 0; const t = G.t;
    if (Boss.on && G.state === 'play' && Boss.phase !== 'huye') for (const o of items) {
      if (o.id !== 'bomba') continue; const r = o.d - G.dist; if (r > this.RANGE || r < .4) continue;
      if (!this.seen.has(o)) { this.seen.add(o); Sound.play('letter'); } // avisa con un sonido cuando aparece
      const m = this.pool[n] || (this.pool[n] = this.make()); n++;
      const far = camera.position.z + r, size = Math.max(1.2, far * .084), y = o.m.position.y, fade = clamp((r - .4) / 3.5, 0, 1) * clamp((this.RANGE - r) / 6, 0, 1);
      m.tag.visible = m.road.visible = true; m.tag.position.set(o.x, y, -r); m.tag.material.uniforms.size.value = size; m.tag.material.uniforms.k.value = fade;
      o.m.scale.setScalar(Math.max(1.5, size * .9) * (1 + .06 * Math.sin(t * 7)));
      const a = 2.2, L = Math.max(.1, r - a - .8); m.road.visible = r > a + 3; m.road.position.set(o.x, Boss.air ? o.y - 1.15 : .1, -a); m.road.scale.set(1, 1, L); m.road.material.uniforms.len.value = L; m.road.material.uniforms.k.value = fade * .85;
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].tag.visible = this.pool[i].road.visible = false;
  }
};

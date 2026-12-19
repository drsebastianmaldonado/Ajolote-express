'use strict';
/* Acabado final: resplandor de las luces, color y viñeta. Se apaga solo si el equipo va lento. */
const Post = {
  on: renderer.capabilities.isWebGL2, cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new T.Scene(),
  init() {
    const mat = (uniforms, frag) => new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 u; ' + frag });
    this.bright = mat({ t: { value: null }, px: { value: new T.Vector2() } }, `uniform sampler2D t; uniform vec2 px;
      vec3 b(vec2 o){ vec3 c = texture2D(t, u + o * px).rgb; float m = max(c.r, max(c.g, c.b)), l = dot(c, vec3(0.3, 0.55, 0.15)), sat = m - min(c.r, min(c.g, c.b)); return c * smoothstep(0.86, 1.0, l + sat * 0.22) ; }
      void main(){ gl_FragColor = vec4((b(vec2(-1.0)) + b(vec2(1.0, -1.0)) + b(vec2(-1.0, 1.0)) + b(vec2(1.0))) * 0.25, 1.0); }`);
    this.blur = mat({ t: { value: null }, d: { value: new T.Vector2() } }, `uniform sampler2D t; uniform vec2 d;
      void main(){ vec3 c = texture2D(t, u).rgb * 0.227; c += (texture2D(t, u + d * 1.385).rgb + texture2D(t, u - d * 1.385).rgb) * 0.316; c += (texture2D(t, u + d * 3.231).rgb + texture2D(t, u - d * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }`);
    this.final = mat({ t: { value: null }, a: { value: null }, b: { value: null }, k: { value: .5 }, sea: U.uSea, tm: U.uTime, fury: { value: 0 } }, `uniform sampler2D t, a, b; uniform float k, sea, tm, fury;
      void main(){ vec2 w = u; if (sea > 0.0) w += vec2(sin(u.y * 17.0 + tm * 1.7) + sin(u.y * 41.0 - tm * 2.3) * 0.4, cos(u.x * 15.0 + tm * 1.4)) * 0.0016 * sea * (0.4 + 2.4 * dot(u - 0.5, u - 0.5)); vec3 c = texture2D(t, w).rgb; if (sea > 0.0) { vec2 e = (u - 0.5) * 0.006 * sea; c.r = texture2D(t, w + e).r; c.b = texture2D(t, w - e).b; } vec3 g = texture2D(a, u).rgb * 0.5 + texture2D(b, u).rgb * 0.85; c = 1.0 - (1.0 - c) * (1.0 - clamp(g * k, 0.0, 1.0));
        c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.1); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        vec2 q = u - 0.5; c *= 1.0 - dot(q, q) * (0.42 + 0.25 * sea); c = mix(c, c * vec3(1.18, 0.80, 0.98), fury * dot(q, q) * 2.4); gl_FragColor = vec4(c, 1.0); }`);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.blur); this.quad.frustumCulled = false; this.scene.add(this.quad);
  },
  size() {
    if (!this.on) return;
    if (!this.quad) this.init();
    const s = renderer.getDrawingBufferSize(new T.Vector2()), w = Math.max(8, s.x), h = Math.max(8, s.y), o = { format: T.RGBAFormat };
    ['rt', 'a', 'a2', 'b', 'b2'].forEach(n => this[n] && this[n].dispose());
    this.rt = new T.WebGLMultisampleRenderTarget(w, h, { ...o, encoding: T.sRGBEncoding }); this.rt.samples = 4;
    const t = k => new T.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { ...o, depthBuffer: false });
    this.a = t(4); this.a2 = t(4); this.b = t(10); this.b2 = t(10);
  },
  pass(mat, target) { this.quad.material = mat; renderer.setRenderTarget(target); renderer.render(this.scene, this.cam); },
  soften(src, dst, tmp) {
    const u = this.blur.uniforms;
    u.t.value = src.texture; u.d.value.set(1 / dst.width, 0); this.pass(this.blur, tmp);
    u.t.value = tmp.texture; u.d.value.set(0, 1 / dst.height); this.pass(this.blur, dst);
  },
  render() {
    if (!this.on) { renderer.render(scene, camera); return; }
    renderer.setRenderTarget(this.rt); renderer.render(scene, camera);
    const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    this.bright.uniforms.t.value = this.rt.texture; this.bright.uniforms.px.value.set(1.5 / this.rt.width, 1.5 / this.rt.height);
    this.pass(this.bright, this.a); this.soften(this.a, this.a, this.a2); this.soften(this.a, this.b, this.b2); this.soften(this.b, this.b, this.b2);
    const f = this.final.uniforms; f.t.value = this.rt.texture; f.a.value = this.a.texture; f.b.value = this.b.texture; f.k.value = lerp(.5, 1.15, skyU.uNight.value);
    this.pass(this.final, null); renderer.shadowMap.autoUpdate = auto;
  },
  off() { this.on = false; ['rt', 'a', 'a2', 'b', 'b2'].forEach(n => this[n] && this[n].dispose()); renderer.setRenderTarget(null); }
};

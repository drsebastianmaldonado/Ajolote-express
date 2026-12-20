'use strict';
/* Dos poderes más: el reloj pone todo en cámara lenta y el escudo burbuja aguanta un golpe. */
POWERS.reloj = { name: 'Reloj lento', color: '#8fb4ff', desc: 'Pone todo en cámara lenta', make: b => {
  b.add(cyl(.5, .5, .2, 32), '#ffc42e', [0, 0, 0], { r: [Math.PI / 2, 0, 0], glow: .35 }); for (const k of [-1, 1]) { b.add(cyl(.41, .41, .03, 32), '#fff6e4', [0, 0, k * .1], { r: [Math.PI / 2, 0, 0], glow: .6 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(box(.035, i % 3 ? .06 : .12, .02, .005), '#23173f', [Math.sin(a) * .33, Math.cos(a) * .33, k * .125], { r: [0, 0, -a] }); } b.add(box(.05, .27, .03, .01), '#d81b55', [0, .11, k * .13], { glow: .4 }); b.add(box(.05, .2, .03, .01), '#23173f', [k * .08, -.04, k * .13], { r: [0, 0, k * -1.9] }); b.add(ball(1, 8), '#d81b55', [0, 0, k * .14], { s: .05, glow: .5 }); }
  b.add(cyl(.07, .07, .14, 10), '#ffc42e', [0, .56, 0], { glow: .35 }); b.add(ring(.12, .035, 16), '#ffc42e', [0, .7, 0], { glow: .4 }); for (const k of [-1, 1]) b.add(cyl(.05, .05, .12, 8), '#ffc42e', [k * .38, .42, 0], { r: [0, 0, k * -.72], glow: .35 }); } };
POWERS.burbuja = { name: 'Escudo burbuja', color: '#7ff0ff', desc: 'Aguanta un golpe', make: b => {
  b.add(prism([[0, .5], [.4, .34], [.36, -.14], [0, -.52], [-.36, -.14], [-.4, .34]], .18), '#2fb8e8', [0, 0, 0], { glow: .5 }); b.add(prism([[0, .38], [.29, .26], [.26, -.1], [0, -.38], [-.26, -.1], [-.29, .26]], .24), '#d8fbff', [0, 0, 0], { glow: .6 }); for (const k of [-1, 1]) { b.add(ball(1, 14), '#7ff0ff', [0, .02, k * .13], { s: [.17, .17, .07], glow: .9 }); b.add(ball(1, 7), '#ffffff', [-.06 * k, .08, k * .19], { s: .04, glow: 1.4 }); } for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4; b.add(ball(1, 10), '#bff8ff', [Math.cos(a) * .56, Math.sin(a) * .56, 0], { s: .07 + (i % 2) * .03, glow: .9 }); } } };

const Extra = {
  k: 0, mesh: null, pulse: 0, size: 0,
  /* 1 = normal; baja suave a poco más de la mitad mientras dura el reloj */
  slow() { return 1 - .46 * this.k; },
  pace(dt) { const on = G.state === 'play' && timers.reloj > 0; this.k = G.state === 'play' ? damp(this.k, on ? 1 : 0, on ? 7 : 4, dt) : 0; return dt * this.slow(); },
  /* la burbuja recibe el golpe en lugar del ajolote */
  save() {
    if (!(timers.burbuja > 0)) return false; timers.burbuja = 0; this.pulse = 1; Sound.play('pop'); Sound.burble(); toast('¡Te salvó la burbuja!'); parts.burst(P.x, P.y + .9, 0, [lin('#bff8ff'), lin('#7ff0ff'), C_PARTY[3]], 40, 7, .13, .9); for (const q of [4, 7, 10]) FX.wave(P.x, P.y + 1, G.dist, q > 5 ? CYA : WHT, q, .3 + q * .04, HALO);
    clearAhead(16); P.grace = 1.5; P.chase = 0; P.stumble = 0; G.shake = .3; return true;
  },
  init() {
    this.mesh = new T.Mesh(new T.SphereGeometry(1, 36, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, k: { value: 1 } }, vertexShader: 'uniform float uTime; varying vec3 n, v, o; void main(){ o = position; vec3 p = position * (1.0 + 0.025 * sin(position.y * 5.0 + uTime * 5.0) + 0.02 * sin(position.x * 6.0 - uTime * 4.0)); vec4 q = modelViewMatrix * vec4(p, 1.0); n = normalize(normalMatrix * normal); v = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
      fragmentShader: 'uniform float uTime, k; varying vec3 n, v, o; void main(){ float f = 1.0 - abs(dot(n, v)), e = pow(f, 2.2); vec3 c = 0.5 + 0.5 * cos(6.2832 * (f * 1.3 + o.y * 0.35 + uTime * 0.12 + vec3(0.0, 0.33, 0.6))); c = mix(vec3(0.45, 0.92, 1.0), c, 0.4); float s = smoothstep(0.955, 0.985, dot(n, normalize(vec3(-0.45, 0.62, 0.64)))); gl_FragColor = vec4(mix(c, vec3(1.0), s), (0.07 + e * 0.8 + s * 0.85) * k); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; scene.add(this.mesh);
  },
  draw(dt) {
    if (!this.mesh) this.init(); const play = G.state === 'play' && !Rocket.busy(), b = play ? timers.burbuja : 0, t = G.t; this.size = damp(this.size, b > 0 ? 1 : 0, 9, dt); this.mesh.visible = play && b > 0; if (this.mesh.visible) { const up = Mech.flip, y = lerp(P.y + .95, CEIL - P.y - .95, up), s = 1.35 * this.size * (1 + .03 * Math.sin(t * 4)); this.mesh.position.set(P.x, y, 0); this.mesh.scale.set(s, s * 1.04, s); this.mesh.rotation.y = t * .4; this.mesh.material.uniforms.k.value = b < 2.5 ? .55 + .45 * Math.sin(t * 16) : 1; }
    const k = this.k; $('lento').style.opacity = play ? (k * .9).toFixed(2) : 0; if (!play || k < .05) return;
    for (let i = 0; i < 2; i++) { const q = (t * .7 + i / 2) % 1; FX.add(P.x, .12 + P.y, 0, 2 + q * 9, 2 + q * 9, RING, i ? CYA : VIO, (1 - q) * .8 * k); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - t * 1.2; FX.glow(P.x + Math.cos(a) * 1.5, P.y + .2, Math.sin(a) * 1.5, i % 3 ? .3 : .55, i % 3 ? ICE : YEL, k); }
  }
};
Sound.burble = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; for (let i = 0; i < 5; i++) this.drop(300 + i * 130, t + i * .05, .16, this.fx); };
Sound.tick = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) { this.tone(i % 2 ? 900 : 1250, t + i * .24, .05, { vol: .14, type: 'square' }); } this.tone(700, t, .9, { to: 180, vol: .12, type: 'triangle' }); };

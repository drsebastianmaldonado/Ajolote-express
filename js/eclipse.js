'use strict';
/* Eclipse: la luna tapa el sol y se hace de noche un ratito. Solo cambia el cielo y la luz. */
const Eclipse = {
  t: -1, nextD: 1e9, LEN: 17, k: 0,
  reset() { this.t = -1; this.k = 0; this.nextD = 500 + Math.random() * 1100; U.uEcl.value.set(0, 0, 0); },
  /* solo de día y en mundos a cielo abierto con sol */
  can() { const l = Route.at(G.dist); return l.time !== 'noche' && [0, 1, 2, 3, 6, OASIS].includes(l.z) && l.b - G.dist > 150 && !Boss.on && Storm.k < .1 && !Rocket.busy(); },
  step(dt) {
    if (this.t < 0) { if (G.dist > this.nextD) { if (this.can()) { this.t = 0; toast('¡Eclipse!'); Sound.eclipse(); } else this.nextD = G.dist + 120; } return; }
    this.t += dt; const z = zoneAt(G.dist); if (this.t > this.LEN || Boss.on || z === CAVE || z === NEON || inSpace(z)) { if (this.t < this.LEN - 2.4) this.t = this.LEN - 2.4; if (this.t > this.LEN) { this.t = -1; this.nextD = G.dist + 1100 + Math.random() * 1500; } }
  },
  sky() {
    const t = this.t, E = U.uEcl.value; this.k = t < 0 ? 0 : Math.min(smooth((t - 1.6) / 2.4), smooth((this.LEN - 1 - t) / 2.4)); if (t < 0) { E.set(0, 0, 0); return; } const x = t < 8 ? -.34 * (1 - smooth(t / 4)) : .34 * smooth((t - this.LEN + 4) / 4); E.set(x, this.k, 1); const k = this.k; if (k <= 0) return;
    const p = PALS.noche, to = (c, n) => c.lerp(p[n], k), mv = (a, b) => lerp(a, b, k); to(skyU.uTop.value, 'top'); to(skyU.uMid.value, 'mid'); to(U.uHor.value, 'hor'); to(skyU.uMount.value, 'mount'); to(U.uDeep.value, 'deep'); to(U.uShal.value, 'shal'); to(U.uFoam.value, 'foam'); U.uRim.value.copy(U.uHor.value); to(key.color, 'key'); to(hemi.color, 'hemi'); to(hemi.groundColor, 'gnd'); scene.fog.color.copy(U.uHor.value); key.intensity = mv(key.intensity, p.keyI); hemi.intensity = mv(hemi.intensity, p.hemiI); U.uGlow.value = mv(U.uGlow.value, p.glow); skyU.uNight.value = mv(skyU.uNight.value, 1);
    if (G.state === 'play') for (let i = 0; i < 14; i++) { const q = (G.t * .06 + i / 14) % 1, z = (i * 4.3 + G.dist) % 42 - 40; FX.glow(Math.sin(i * 6.1 + G.t * .4) * 8, .7 + q * 4, z, .34, i % 3 ? YEL : GRN, Math.sin(q * Math.PI) * k); }
  }
};
{ const w = Boss.weather; Boss.weather = function (dt) { w.call(this, dt); if (!Town.open && !Caja.show) Eclipse.sky(); }; }
Sound.eclipse = function () { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; for (const [f, d] of [[110, 0], [165, .25], [220, .5], [330, .9]]) this.wind(f, t + d, 2.6, { type: 'triangle', vol: .1, cut: 900, attack: .6, vib: 3, depth: .006, out: this.fx }); this.bell(880, t + 1.6, .07, this.fx); };

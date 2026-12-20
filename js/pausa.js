'use strict';
/* Pausa: el ajolote baila mientras el mundo queda quieto, la cámara gira a su alrededor,
   hay burbujas para reventar, chistes y un modo foto. Al seguir, cuenta 3, 2, 1. */
const CHISTES = ['¿Qué hace un ajolote en la computadora? ¡Nada!', '¿Cómo se despide un pez? «Hasta el agua siguiente».', 'Doña Zancuda también está descansando… o eso dice.', 'Un ajolote puede volver a hacer crecer sus patitas. ¡Las tareas, no!', '¿Por qué el cartero corre? Porque las cartas no tienen piernas.', 'Dato real: los ajolotes tienen branquias fuera del cuerpo, como plumitas.', '¿Qué le dijo una flor a otra? «Hola, cáscara de maceta».', 'Don Bigotes pide que le devuelvas su peine.', 'Dato real: los ajolotes de verdad viven en los canales de Xochimilco.', '¿Cuál es el colmo de un cohete? Tener la cabeza en la Luna.', 'Estira los dedos: el canal te espera.', '¿Qué pesa más, mil flores o mil flores? Tu bolsa, en los dos casos.', 'Dato real: un ajolote puede vivir más de diez años.', '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!', 'La marmota del canal dice que hoy llueven flores.', '¿Qué le dijo el 3 al 2 y al 1? «Ustedes salen después de mí».'];
const Pause = {
  yaw: 0, pitch: .25, zoom: 1, t: 0, count: 0, said: 0, drag: null, spin: 0, pops: 0, pos: new V3(), quat: new T.Quaternion(), eye: new V3(), tmp: new T.Object3D(), i: -1, shot: false,
  start() {
    this.t = 0; this.count = 0; this.pops = 0; this.spin = 0; this.drag = null; this.zoom = 1; this.yaw = Math.PI + .5; this.pos.copy(camera.position); this.quat.copy(camera.quaternion); this.fov = camera.fov;
    const z = -G.dist, big = obs.some(o => o.type === 'barge' && rel(o) < 7 && rel(o) + o.L > -5); this.pitch = big ? .72 : .24; this.photo(false); this.joke();
    $('u-puntos').textContent = fmt(G.score); $('u-metros').textContent = fmt(stats.dist); $('u-flores').textContent = fmt(stats.coins); $('u-pops').textContent = '0';
    $('u-mis').innerHTML = missions().map((m, i) => { const ok = missionDone[i], p = ok ? 1 : clamp(stats[m.key] / m.goal, 0, 1); return `<li>${icon(ok ? 'ok' : 'carta')}<div>${m.text}<i><b style="transform:scaleX(${p})"></b></i></div></li>`; }).join(''); this.bubbles();
  },
  joke() { let i; do i = Math.random() * CHISTES.length | 0; while (i === this.i); this.i = i; $('u-chiste').textContent = CHISTES[i]; replay($('u-chiste'), 'pop'); },
  bubbles() {
    const box = $('u-globos'); box.innerHTML = ''; for (let i = 0; i < 9; i++) { const e = document.createElement('i'), s = rnd(44, 84); e.style.cssText = `width:${s}px;height:${s}px;left:${4 + i * 10.4 + rnd(-3, 3)}%;animation-duration:${rnd(6, 11)}s;animation-delay:${-rnd(0, 10)}s;--x:${rnd(-34, 34)}px`; box.append(e); }
  },
  pop(e) { if (e.classList.contains('plop')) return; e.classList.add('plop'); this.pops++; save.pops = (save.pops || 0) + 1; $('u-pops').textContent = this.pops; Sound.drop && Sound.ctx && Sound.on && Sound.drop(380 + (this.pops % 8) * 70, Sound.ctx.currentTime, .22, Sound.fx); Sound.play('pop'); if (this.pops % 5 === 0) this.joke(); setTimeout(() => { e.classList.remove('plop'); e.style.animationName = 'none'; void e.offsetWidth; e.style.animationName = ''; e.style.animationDelay = '0s'; }, 320); },
  photo(v) { this.shot = v === undefined ? !this.shot : v; $('pausa').classList.toggle('foto', this.shot); $('u-volver').hidden = $('u-guia').hidden = !this.shot; if (!this.shot) this.zoom = 1; },
  leave() { this.photo(false); this.count = 1.65; this.said = 0; this.eye.copy(camera.position); this.from = camera.quaternion.clone(); $('u-globos').innerHTML = ''; $('toast').classList.remove('go'); $('hint').classList.remove('go'); show('hud'); hud(true); },
  stop() { this.count = 0; this.photo(false); $('u-globos').innerHTML = ''; $('despega').className = ''; },
  draw(dt) {
    this.t += dt; G.t += dt; U.uTime.value = G.t % 600; const L = lotl, r = L.root, back = this.count > 0;
    if (back) {
      this.count -= dt; const k = smooth(1 - this.count / 1.65), n = this.count > 1.1 ? 1 : this.count > .55 ? 2 : 3; if (n !== this.said) { this.said = n; const e = $('despega'); e.classList.remove('grande'); e.textContent = 4 - n; replay(e, 'va'); Sound.count(1); }
      camera.position.lerpVectors(this.eye, this.pos, k); camera.quaternion.copy(this.from).slerp(this.quat, k); if (this.count <= 0) { this.count = 0; Sound.count(4); goOn(); return; }
    } else {
      if (!this.drag) { this.spin *= Math.exp(-2.5 * dt); this.yaw += (this.spin + (calm || this.shot ? 0 : Math.sin(this.t * .35) * .14)) * dt; } const busy = Rocket.busy(), up = Mech.flip > .5 ? -1 : 1, asp = camera.aspect, tall = asp < 1, R = (tall ? 6.6 : 4.8) * this.zoom + (busy ? 5 : 0), c = busy ? new V3(Rocket.gate.lane * LANE, 3 + Rocket.y(), -Rocket.r) : new V3(r.position.x, r.position.y + up * 1, r.position.z);
      const h = Math.sin(this.pitch) * R, w = Math.cos(this.pitch) * R, k = 1 - Math.exp(-7 * dt), to = new V3(c.x + Math.sin(this.yaw) * w, Math.max(.5, c.y + h), c.z + Math.cos(this.yaw) * w); camera.position.lerp(to, this.t < .05 ? .4 : k);
      const side = this.shot || tall ? 0 : 1.5, down = this.shot ? 0 : tall ? 1.9 : .1; this.tmp.position.copy(camera.position); const q = new V3(c.x, c.y - down, c.z).add(new V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).multiplyScalar(side)); const m = new T.Matrix4().lookAt(camera.position, q, camera.up); camera.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(m), this.t < .05 ? .4 : k);
      if (!P.flying && !busy && !Mech.swing) { animLotl(L, 'fiesta', G.t, dt, 14); r.visible = true; r.rotation.y = damp(r.rotation.y, this.yaw - Math.PI + Math.round((r.rotation.y - this.yaw + Math.PI) / TAU) * TAU, 5, dt); }
    }
    camera.updateMatrixWorld(); skyU.uInv.value.copy(camera.projectionMatrixInverse); skyU.uCam.value.copy(camera.matrixWorld); Post.render();
  }
};
document.getElementById('u-globos').addEventListener('pointerdown', e => { if (e.target.tagName === 'I') Pause.pop(e.target); });
canvas.addEventListener('pointerdown', e => { if (G.state === 'pause') Pause.drag = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointermove', e => { const d = Pause.drag; if (!d || G.state !== 'pause') return; const k = (e.clientX - d.x) * -.009; Pause.yaw += k; Pause.spin = k * 26; Pause.pitch = clamp(Pause.pitch + (e.clientY - d.y) * .006, -.06, 1.25); d.x = e.clientX; d.y = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { Pause.drag = null; });
canvas.addEventListener('wheel', e => { if (G.state === 'pause') Pause.zoom = clamp(Pause.zoom * (1 + Math.sign(e.deltaY) * .08), .6, 2); }, { passive: true });

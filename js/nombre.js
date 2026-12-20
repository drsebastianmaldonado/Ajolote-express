'use strict';
/* Tu nombre en las carreras. Solo letras, números y espacios, hasta 14, y con un filtro de malas palabras.
   El filtro se usa dos veces: al guardar el tuyo y al recibir el de otra persona; si el de otro no pasa, se ve su apodo de siempre.
   Las listas van codificadas (base64) para no dejar palabrotas a la vista. */
const Names = {
  part: 'bWllcmQgcGVsb3R1ZCBib2x1ZCBlc3R1cGlkIGlkaW90IGltYmVjaWwgdGFyYWQgY29uY2h1ZCBjb25jaGF0dSBjb25jaGFkZSBjaHVwYXAgY2h1cGFtIGNodXBhbCBwZW5kZWogY2Ficm9uIGdpbGlwb2wgbWFscGFyaWQgaGlqb2RlcCBoaWphZGVwIGhpanVlcCBjYXJham8gbWFyaWNvbiBwdXRpdCBwdXRvbiBwdXRheiBwdXRpc2ltIHB1dGFtYWQgcHJvc3RpdHV0IGN1bGlhZCBjdWxlYWQgcGFqZXIgcGFqaWxsIG1vbmdvbGljIG1vZ29saWMgcmV0cmFzYWQgc3Vibm9ybWFsIGhpdGxlciBzdWljaWQgbWF0YXRlIG11ZXJldGUgcG9ybm8gcG9ybmh1YiBvbmx5ZmFuIHh4eCBzZXhpIHNleHkgc2V4dWFsIGZ1Y2sgYml0Y2ggbmlnZ2VyIG5pZ2dhIGZhZ290IGZhZ2dvdCBjdW50IGFzc2hvbGUgd2hvcmUgcGVuaXMgcHVzc3kgY29jYWluIG1hcmlodWFuIGJvcnJhY2ggdGVycm9yaXMgY2/DsW8gcG9yb25nYSBwaWNodWxhIHNvcmV0ZSB2aW9sYWRvciB2aW9sYWMgc29wbGFwIGNvbWVtaWVyIGxhbWVjdWxvIHJvbXBlY3VsIHRyYWdhbGVjaCBtYXN0dXJiIG1vdGhlcmYgcGVkb2ZpbCBmb2xsYXJ0ZQ==',
  whole: 'cHV0YSBwdXRvIHB1dGFzIHB1dG9zIHB0YSBwdG8gcHRtIGhkcCBscG0gbGNkdG0gbGN0bSBjdG0gY3NtIGN1bG8gY3Vsb3MgY3VsaXRvIGN1bGVybyBjdWxlcmEgb3J0byBwaWphIHBpamFzIHBpdG8gdmVyZ2EgdmVyZ2FzIHBlbmUgcGVuZXMgY2hvdG8gY2hvdGEgdGV0YSB0ZXRhcyB0ZXRvbmEgYW5vIGFuYWwgY2FjYSBrayBra2sgcGVkbyBwb3BvIHNleG8gc2V4IHNlbWVuIHBhamEgcGFqYXMgem9ycmEgem9ycmFzIHBlcnJhIGdpbCB0b250byB0b250YSB0b250b3MgYm9ibyBib2JhIGNvbmNoYSBjb25jaGFzIGZvcnJvIGZvcnJhIGdhcmNhIHRyb2xvIHRyb2xhIHRyb2xhcyBtYXJpY2EgbWFyaWNvIG1hcmljYXMgY29nZXIgY29qZXIgY29naWRhIGNvamlkYSBmb2xsYXIgam9kZXIgZHJvZ2EgZHJvZ2FzIG1hbGRpdG8gbWFsZGl0YSBtYW1vbiBtYW1vbmEgbWFtYWRhIHBvbGxhIHBvbGxhcyBuYXppIG5hemlzIGFzcyBkaWNrIGNvY2sgZnVrIGZjayB3dGYgc3RmdSBreXMgc2hpdCByYXBlIHNsdXQgc2x1dHMgdGl0IHRpdHMgYm9vYiBib29icyBjdW0gaG9lIG51ZGUgbnVkZXMgcG9ybiB3ZWVkIHBpcyBtZW8gbW9jbyBmZXRvIGNhY2hvbmRhIGNhY2hvbmRvIGJhc3VyYSBhc2NvIG1hdG8=',
  MAX: 14, from: 'carrera',
  init() {
    const list = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))).trim().split(/\s+/), rx = w => w.replace(/(.)\1*/gu, r => r.length > 1 ? `${r[0]}{${r.length},}` : r + '+'); // repetir letras no engaña al filtro
    this.P = new RegExp(list(this.part).map(rx).join('|'), 'u'); this.W = new RegExp(`^(?:${list(this.whole).map(rx).join('|')})$`, 'u');
  },
  /* minúsculas, sin acentos (la ñ se queda) y con los números que se usan como letras */
  flat(s, leet) { s = s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ'); return leet ? s.replace(/[0134578]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' })[c]) : s.replace(/\d/g, ''); },
  bad(raw) {
    if (!this.P) this.init(); const cut = raw.replace(/([a-zñáéíóúü])([A-ZÑÁÉÍÓÚÜ])/g, '$1 $2');
    for (const base of [raw, cut]) for (const leet of [true, false]) {
      const w = this.flat(base, leet).split(/\s+/).filter(Boolean), all = w.join(''); if (this.P.test(all) || this.W.test(all) || w.some(x => this.W.test(x))) return true;
      let run = ''; for (const x of [...w, '   ']) { if (x.length < 3) { run += x; continue; } if (run.length > 2 && this.W.test(run)) return true; run = ''; } // letras sueltas con espacios
    }
    return false;
  },
  form(s) { return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ]+$/.test(s) && s === s.trim() && s.length >= 2 && s.length <= this.MAX && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2}/.test(s) && (s.match(/\d/g) || []).length <= 3; },
  ok(s) { return typeof s === 'string' && s.length <= this.MAX && this.form(s) && !this.bad(s); },
  mine() { return this.ok(save.name) ? save.name : ''; },
  /* tapa con asteriscos lo que no se puede usar */
  mask(s) { const a = s.split(' ').map(w => w && this.bad(w) ? '*'.repeat(w.length) : w).join(' '); return a === s || this.bad(a.replace(/\*/g, '')) ? '*'.repeat(s.length) : a; },
  open() { this.from = document.body.dataset.view === 'amigos' ? 'amigos' : 'carrera'; const e = document.getElementById('n-entrada'); show('nombre'); e.value = this.mine(); this.look(); if (!TOUCH) e.focus(); },
  look() { const e = document.getElementById('n-entrada'), v = e.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ]/g, '').replace(/\s+/g, ' ').slice(0, this.MAX); if (v !== e.value) e.value = v; document.getElementById('n-error').textContent = ''; },
  save() {
    const e = document.getElementById('n-entrada'), s = e.value.trim(), no = t => { document.getElementById('n-error').textContent = t; Sound.play('no'); };
    if ((s.match(/\d/g) || []).length > 3) return no('Usa 3 números como mucho'); if (!this.form(s)) return no('Escribe al menos 2 letras'); if (this.bad(s)) { e.value = this.mask(s); return no('Esa palabra no se puede usar. Prueba con otra'); }
    save.name = s; store(); Sound.play('buy'); show(this.from); Amigos.hello();
  },
  random() { save.name = ''; save.nick = null; Online.nick(); Sound.play('lane'); show(this.from); Amigos.hello(); }
};
const nameOf = p => p.t || nickText(p.n);

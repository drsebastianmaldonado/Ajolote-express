'use strict';
/* Tu nombre en las carreras. Solo letras, números y espacios, hasta 14, y con un filtro de malas palabras.
   El filtro se usa dos veces: al guardar el tuyo y al recibir el de otra persona; si el de otro no pasa, se ve su apodo de siempre.
   Las listas van codificadas (base64) para no dejar palabrotas a la vista. */
const Names = {
  mid: 'Y3VsbyBwdXRhIHB1dG8gcHV0ZSBwaWphIHZlcmdhIHBlbmUgdGV0YSBjYWNhIHNleG8gc2VtZW4gY29uY2hhIGZvcnJvIHRyb2xvIHRyb2xhIHRvbnRvIHRvbnRhIGJvYm8gYm9iYSBtYW1hZGEgbWFtb24gcG9sbGEgem9ycmEgcGVycmEgbmF6aSBjb2dlciBjb2plciBmb2xsYXIgam9kZXIgZHJvZ2EgbWFsZGl0IHBlZG8gbmFsZ2EgY2FnYXIga2FnYXIgbWFyaWNhIG1hcmljbyBuYXJjbw==',
  hard: 'Y3VsbyBwdXRhIHB1dG8gcGlqYSB2ZXJnYSBzZXhvIG1pZXJkYSBjb25jaGE=',
  safe: /(?:cal|arti|vehi|cir|mus|ridi|ora|vin|cubi|obsta|especta|minus|mayus|mas|curri|tuber|fasci|monti|cena|pina|habita|tenta|recepta|ba|hercu|verte?bra)culos?|(?:com|dis|re|im|am|di)put\w*|pijam\w*|vergar\w*|(?:con|di|en)verga\w*|penelop\w*|penetr\w*|esteta\w*|caca(?:o|hu|tu)\w*|macaca\w*|maricar\w*|sement\w*|\w*control[oa]\w*|\w*(?:am|em)poll\w*|pollad\w*|perra(?:ul|zo)\w*|ignazi\w*|nazir\w*|nazion\w*|(?:en|es|re|a|sobre)coger\w*|torped\w*|velociped\w*|aforro|conchab\w*|boba(?:l|d)\w*|mamonc\w*|narcis\w*|cadillac\w*/g,
  part: 'bWllcmQgcGVsb3R1ZCBib2x1ZCBlc3R1cGlkIHN0dXBpZCBpZGlvdCBpbWJlY2lsIHRhcmFkIGNvbmNodWQgY29uY2hhdHUgY29uY2hhZGUgY29uY2hlc3UgY2h1cGFwIGNodXBhbSBjaHVwYWwgY2h1cGF2ZXJnIHBlbmRlaiBwbmRlaiBjYWJyb24gZ2lsaXBvbCBtYWxwYXJpZCBtYWxuYWNpZCBoaWpvZGVwIGhpamFkZXAgaGlqdWVwIGhpam9kZW1pbCBoaWpvZGV0dSBoaWpvZXB1dCBoZHB1dCBsYXJlcHV0IGxhcHV0IGxhY29uY2ggdHVtYWRyZSB0dXZpZWphIGNhcmFqbyBtYXJpY29uIG1hcmlxdWl0IHB1dGl0IHB1dG9uIHB1dGF6IHB1dGlzaW0gcHV0YW1hZCBwdXRlYWQgcHJvc3RpdHV0IGN1bGlhZCBjdWxpYW8gY3VsZWFkIGN1bGl0byBwYWplciBwYWppbGwgcGFqZWFyIG1vbmdvbGljIG1vZ29saWMgcmV0cmFzYWQgcmV0YXJkIHN1Ym5vcm1hbCBoaXRsZXIgc3VpY2lkIG1hdGF0ZSB0ZW1hdGFyIHRlbWF0byB0ZXZveWFtYXQgbXVlcmV0ZSB0ZW9kaW8gZXJlc2ZlbyBzb3NmZW8gcG9ybm8gcG9ybmh1YiBvbmx5ZmFuIHh4eCBzZXhpIHNleHkgc2V4dWFsIGZ1Y2sgYml0Y2ggbmlnZ2VyIG5pZ2dhIGZhZ290IGZhZ2dvdCBjdW50IGFzc2hvbGUgd2hvcmUgcGVuaXMgcHVzc3kgZGlsZG8gaGVudGFpIGdhbmdiYW5nIGJsb3dqb2IgaGFuZGpvYiBiYXN0YXJkIHR3YXQgZGFtbiBraWxseW91IGtpbGxteSBraWxsdXIgY29jYWluIG1hcmlodWFuIGNhbm5hYmlzIG1ldGFuZmV0IGJvcnJhY2ggdGVycm9yaXMgbmFyY290ciBnb25vcnJlIGNvw7FvIHBvcm9uZ2EgcGljaHVsYSBwaXNodWxhIHNvcmV0ZSB2aW9sYWRvciB2aW9sYWMgdmlvbGFydCBzb3BsYXAgY29tZW1pZXIgbGFtZWN1bCBsYW1lYm90IHJvbXBlY3VsIHRyYWdhbGVjaCBtYXN0dXJiIG1vdGhlcmYgcGVkb2ZpbCB6b29maWwgaW5jZXN0IGZvbGxhcnRlIG1lY2FnbyBjYWdhcnQgY2FnYWQgY2Fnb24gY2FnYXN0IGNhZ3XDqSBtZWN1bGkgb2pldGUgaHVldm9uIGd1ZXZvbiB3ZW9uIG1hbWFndWV2IG1hbWFodWV2IG1hbWFiaWNoIG1hbWFtZSBtYW1hbGEgdmVyZ2F6IHZlcmdvbiBjb2pvbiBjb2p1ZCBjb2dlbSBjb2dlcnRlIGNvamVydCB0ZWNvam8gbWVjb2ogY29qaWVuZCBjb2dpZW5kIGRlc251ZCBlbmN1ZXJhZCBleWFjdWwgb3JnYXNtIGVyZWNjaW9uIGNsaXRvciB0ZXN0aWN1bCBlc2Nyb3RvIHByZXB1Y2kgdmFnaW4gdnVsdmEgY29uZG9uIGZldGljaCBzb2RvbSBrYW1hc3V0ciBkZXN2aXJnIHZpb2xhbSBwdcOxZXQgY2hpbmdhZCBjaGluZ2F0IGNoaW5nYSBjYXJhbGggYnVjZXRhIGZvZGVyIG1lcmRhIHNpZG9zbyBzaWZpbGlzIHRldG9uYSB0ZXRvdGFzIGN1bG9uIGN1bGF6IGVscWxvIHR1cWxvIG1pcWxvIHN1cWxvIHZlcmdvdCBwb3JyZXIgZnVtYXBvcnIgZnVtb3BvcnIgbGFwaWphIG1pcGlqYQ==',
  whole: 'cHV0YSBwdXRvIHB1dGFzIHB1dG9zIHB0YSBwdG8gcHRtIHB0bXIgaGRwIGhkcnAgbHBtIGxjZHRtIGxjZGxsIGxjdG0gY3RtIGNzbSBjc21yIGN0bXIgbXJkIG1yZGEgdnJnYSB2cmcgcGxjIHFsbyBxbGlhbyBjdWxvIGN1bG9zIG9ydG8gb2p0IG9ndCBwaWphIHBpamFzIHBpdG8gcGl0b3MgcGl0dWxpbiB2ZXJnYSB2ZXJnYXMgcGVuZSBwZW5lcyBjaG90byBjaG90YSB0ZXRhIHRldGFzIGFubyBhbmFsIGFudXMgY2FjYSBrayBra2sgcGVkbyBwb3BvIHBpcyBwaWNoaSBzZXhvIHNleCBzZW1lbiBwYWphIHBhamFzIHpvcnJhIHpvcnJhcyBwZXJyYSBnaWwgZ2lsYSB0b250byB0b250YSB0b250b3MgdG9udGFzIGJvYm8gYm9iYSBjb25jaGEgY29uY2hhcyBmb3JybyBmb3JyYSBnYXJjYSB0cm9sbyB0cm9sYSB0cm9sYXMgbWFyaWNhIG1hcmljbyBtYXJpY2FzIGNvZ2VyIGNvamVyIGNvam8gY29naWRhIGNvamlkYSBmb2xsYXIgam9kZXIgZHJvZ2EgZHJvZ2FzIHBvcnJvIHBvcnJvcyBmYXNvIG1lcmNhIG1hbGRpdG8gbWFsZGl0YSBtYW1vbiBtYW1vbmEgbWFtYWRhIHBvbGxhIHBvbGxhcyBuYXppIG5hemlzIGFzcyBkaWNrIGNvY2sgZnVrIGZjayBmdXEgd3RmIHN0ZnUga3lzIHNoaXQgY3JhcCBqZXJrIGR1bWIgbG9zZXIgcmFwZSBzbHV0IHNsdXRzIHRpdCB0aXRzIGJvb2IgYm9vYnMgY3VtIGhvZSBudWRlIG51ZGVzIHBvcm4gd2VlZCBtaWxmIHRob3Qgd2FuayBob3JueSBib25lciBtZW8gbW9jbyBmZXRvIGNhY2hvbmRhIGNhY2hvbmRvIGJhc3VyYSBhc2NvIG1hdG8gb3JnaWEgY29pdG8gaGltZW4gdHJhc2VybyBjdWxldGUgcG90byBqb3RvIGNlcm90ZSBjaXBvdGUgbGVmYSBwZXpvbiBwZXpvbmVzIHBvcnJhIHZpYWRvIGJvc3RhIGZvZGEgY2FnbyBjYWd1ZSBtZWFyIGNhZ2FyIHBpbmNoZSBpbnV0aWwgaG9ycmlibGUgYXNxdWVyb3NvIGFzcXVlcm9zYSBjZXJkbyBjZXJkYQ==',
  MAX: 14, from: 'carrera',
  init() {
    const list = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))).trim().split(/\s+/), rx = w => w.replace(/(.)\1*/gu, r => r.length > 1 ? `${r[0]}{${r.length},}` : r + '+'); // repetir letras no engaña al filtro
    const any = k => new RegExp(list(this[k]).map(rx).join('|'), 'u'); this.P = any('part'); this.M = any('mid'); this.H = any('hard'); this.W = new RegExp(`^(?:${list(this.whole).map(rx).join('|')})$`, 'u');
  },
  /* minúsculas, sin acentos (la ñ se queda) y con los números que se usan como letras */
  flat(s, leet) { s = s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ'); return leet ? s.replace(/[0134578]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' })[c]) : s.replace(/\d/g, ''); },
  bad(raw) {
    if (!this.P) this.init(); const cut = raw.replace(/([a-zñáéíóúü])([A-ZÑÁÉÍÓÚÜ])/g, '$1 $2');
    const vis = [[raw, 1], [raw, 0], [cut, 1], [cut, 0]].flatMap(([s, l]) => { const f = this.flat(s, l); return [f, f.replace(/[kq]/g, 'c'), f.replace(/v/g, 'u')]; }); // también con k, q o v en lugar de c o u
    for (const f of new Set(vis)) {
      const w = f.split(/\s+/).filter(Boolean), all = w.join(''), bare = w.map(x => x.replace(this.safe, '-')); if (bare.some(x => this.M.test(x)) || this.H.test(bare.join(''))) return true; // escondidas dentro de otra palabra, menos en las inocentes
       if (this.P.test(all) || this.W.test(all) || w.some(x => this.W.test(x))) return true;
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

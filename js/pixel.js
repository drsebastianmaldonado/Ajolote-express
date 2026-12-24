'use strict';
/* Píxel: un ajolote en dos dimensiones, hecho de cuadritos. Es una figura plana de 64 × 64 que siempre mira a la cámara.
   Los dos dibujos (frente y espalda) van comprimidos: letra = color, número = cuántas veces se repite, / = fila nueva. */
const PIXEL = {
  colors: '273c48 fdebde f5bf55 5fa6ab d35e6e f6a7af 5e7f6e 83442a ef8f9b a4c0c5 d98f40 e2b463 fdc9cd 8c384a 3a6e79 d6b998 6f7d8d 5c2c25 bc8253 aa673d'.split(' '),
  front: '////.30a6/.27a2d3o3da2/.25a2doh7od2a/.24ado3hb5ho3da/.23do5hsb3sho5d/.22do6hbsbsbho6d.6n/.14n.6do7hb2sb2ho7a.4nen/.13nin.4ao8h7o7a.4nin/.13ni2n.2ao7kc9ko5a.2n2in2/.13n2ifn.ao3kc4a9c4k2.3inien/.13neifen.ak2ca5q2o5a5k2.2i3e2n/.14e2ifen.a2ka4oq3o5a5.2i4en/.14ne2ife2na6o2q3o4a5n2ei2e2/.15e3i3m3ia12i4m2ni2e2n.4n2/.9n2.5ne2if2m4i12m6ne2n.2n3in/.9ni2ni.3n3em23n3.n2efin/.10ei2ne2n4fm3a3m12a3m3n2e2fi2en/.10nei2f2e2fim3a3bam10aba3m2nf2i3en/.10n2e2i6m3a3bam10aba3m2ne5n/.12ne6im3a5m10a5m2n2e2n3/.13n2e2n2im3aod2am3fm2fm3ad2oam2n4/.15n3efm4odom12odom3nin4/.14n2efifmf3m3rm11rmf3mni2fein3/.11n3e2fi2ef4m4r2n7r2m2f4ne3ifien/.10nei2fie3nfm8rn2i3n2rm6fnene3n2/.11n3e3nen2m9rni3nrm7n.2n4/.13n4.4fm9r5m7fn/.22nf3m13f3n.7n/.23n2f5m6f4nh.5n2mn2/.23hk2nf11k3h.5nm4n/.23hk2c7k2c4k2h.4nm2emn2/.23hkc2k2c10k2an3m7n/.22nek2c5k3c5k2am8n/.21nm2k17am6in/.20nm4artsro5hc3ka2im4in/.7n6.6nm5alrtsro4hc3kaoi5n/.6nf6n2.4m5alo2rtsro3hc3kaoain2/.6nf2e3f3m.2nm4ialo3rtsro2hc3kahah/.8f4mef2mnm4ialo5rtsrohc3ka3hr/.9f3m2ef2nm3inao7rtsrhc3kr8/.9nfem3n2m4nmao5lo2rtshc3rts4t3h/.10f2em2nm6a2o3l2o4rthchcrt8h/.10nfeim2nm4na2ol2o6artsrart8h/.10nf2em2n5fa2o9aortsahrt6hr/.11nfeim6f2ao9ao4arhr2p3r2h/.11ni2eifm4fnial8al4art2hp2ht2h/.12ni5f4nfi2a7ma5rt7hr/.13i3ei6nim2i2fafm3fmi2frt5hr/.14i3e2i4nim12i2f2r6/.15ni3e4nfm3f3mf4e2im3n/.16n2i5nfm4in6i3m3n/.19n5fm3in.5ni2fif2n/.23nif4.7nif2in/.23nif3n.7nf3mn/.22nm4fn.7nfm4n/.22n2emn3.8nmn3/.24n.2n///',
  back: '////.28a6/.26a2do3d3a2/.24ad2od7oda2/.23ado3d7o3da/.22do17d/.14n.6do19d/.13nen.4o23.6n/.13nin.3ao22a2.4nin/.13n2in2.2ao23a.2ni2n/.13neini.2ac20ao2a.nfin2/.13ne2i3.a2k18a2ka.nefien/.14nei4.a22.nefie2/.15e2i2eni20n2e2fie2n/.9n2.4ne2inm22ni3e3/.9nin3.2ne2nm21f3ie2n.5n2/.10nifen2.n3m21f2en3.3ini2n/.10nei2fe2n2m22f3n4e2ni2e/.11nei3f2nm22f2mife2f2i2en/.12ne5nm22f2mi6e2n2/.12n3e2n2m22f2mie6n/.15n4m22f2min2e2n2/.13n4inm22f2mfen3/.10n3iefi2nm22f2mfifen2/.10neifie3nfm21f3ei2fe2n3/.11n2e3nenfmf23ne3ifi2en/.13n4.2nm2f20mn2ene3n3/.19nfmf4m11f6.4n4/.13n.7nf2i16fn/.12n2mn2.5hnf4m6f5n2/.11nm4n.5hk18/.11n2mem2n.4hk2c12k2h2/.11nm7n3ak2c12k2h2/.13nm8ak2c12k2h2n/.14nim6ak17hmn/.15nim4ia2o10rstrao2m2n/.16ni5oao9rstrlao2m3n.6n6/.18n2iaoao8rstro2laom4.4n2f6n/.20hahao7rstro3laim4n.2mf3e3f2n/.19rha3o6rstro5laim4nmf2emf4/.16r7o3ao2rstrao6anim3nf2em2f3/.15ht3s4troaorstroao6amnm4n2m3efn/.15ht8rcarstro2ao6a2m6nm2ef2/.15ht8rarstro3ao6a2nm4nm2iefn/.15rht6rhrstro4ao6a2fn5m2ef2n/.15hr2p3r2hra2o6ao6af2m6iefn/.15ht2hp2ht2ra2l12ainfm4fiei2n/.15rht7ra13i2fnf4i5n/.16rht5rfi2mfm3fafi2m2ini6ei3/.17r6f2i2m12ini4e2i3/.21nm3ie2f4mf3m3fne4i3n/.21nm3i3n6im4fni5n2/.21nf2ifi2n.5nim3fn5/.22nif2in.7f4in/.22nmf3n.7nf3in/.21nm4fn.7nfm4n/.22n3mn.8n3men2/.36n.2n///',
  N: 64, sets: null,
  open(t) { return Array.from({ length: 64 }, (_, y) => { const r = []; (t.split('/')[y] || '').replace(/([a-z.])(\d*)/g, (m, c, n) => { for (let i = 0; i < (n || 1); i++) r.push(c); }); while (r.length < 64) r.push('.'); return r; }); },
  canvas(g) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); g.forEach((r, j) => r.forEach((k, i) => { if (k !== '.') { x.fillStyle = '#' + this.colors[k.charCodeAt(0) - 97]; x.fillRect(i, j, 1, 1); } })); return c; },
  texture(g) { const t = new T.CanvasTexture(this.canvas(g)); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.encoding = T.sRGBEncoding; return t; },
  /* poses: se arman moviendo filas de los dos dibujos */
  poses(base, face) {
    const copy = () => base.map(r => [...r]), empty = () => Array(64).fill('.'), down = g => { g.unshift(g.pop()); return g; };
    const lift = (g, a, b, n) => { const old = g.map(r => [...r]); for (let y = 54; y < 62; y++) for (let x = a; x <= b; x++) g[y][x] = y + n < 62 ? old[y + n][x] : '.'; return g; };
    const L = [21, 30], R = [33, 42], hand = copy(), blink = copy(); // la mano que saluda se corre un cuadrito
    for (let y = 29; y < 34; y++) { const r = hand[y], a = face ? 44 : 9, s = r.slice(a, a + 11); for (let i = 0; i < 11; i++) r[a + i] = '.'; for (let i = 0; i < 11; i++) if (s[i] !== '.') r[a + i + (face ? 1 : -1)] = s[i]; }
    if (face) for (const x0 of [23, 38]) for (let y = 20; y < 26; y++) for (let x = 0; x < 5; x++) blink[y][x0 + x] = y === 23 ? 'a' : y === 22 && (x === 0 || x === 4) ? 'a' : 'm';
    // agachado: se quitan filas de la cabeza, del chaleco y de las piernas, y todo baja hasta el piso
    const cut = [10, 18, 19, 26, ...(face ? [] : [21, 22, 23]), 35, 36, 38, 39, 40, 41, 42, 43, 44, 46, 47, 48, 51, 52, 53, 54, 55], low = base.filter((_, y) => !cut.includes(y)).map(r => [...r]); while (low.length < 64) low.unshift(empty());
    const all = { idle: copy(), hand, blink, run0: lift(copy(), ...L, 3), run1: down(copy()), run2: lift(copy(), ...R, 3), run3: down(copy()), jump: lift(lift(copy(), ...L, 2), ...R, 4), low }, out = {}; for (const k in all) out[k] = this.texture(all[k]); return out;
  },
  ready() { if (!this.sets) { const f = this.open(this.front); this.sets = [this.poses(f, true), this.poses(this.open(this.back), false)]; } return this.sets; },
  /* foto para la tienda y las listas */
  get pic() { return this.url || (this.url = this.canvas(this.open(this.front)).toDataURL()); },
  /* cuadro según lo que esté haciendo */
  pose(L, mode, t) {
    const step = Math.floor(L.ph / (Math.PI / 2)) % 4;
    if (mode === 'run') return ['run' + step, 0, 0]; if (mode === 'slide' || mode === 'nada') return ['low', 0, mode === 'nada' ? Math.sin(t * 5) * .08 : 0];
    if (mode === 'jump' || mode === 'fly' || mode === 'glide') return ['jump', 0, mode === 'jump' ? 0 : Math.sin(t * 2.2) * .1]; if (mode === 'surf') return ['idle', Math.abs(Math.sin(t * 2.5)) * .03, Math.sin(t * 2.3) * .09];
    if (mode === 'fiesta') return [Math.sin(t * 5.2) > 0 ? 'run0' : 'run2', Math.abs(Math.sin(t * 5.2)) * .2, Math.sin(t * 5.2) * .12]; if (mode === 'dead' || mode === 'hit') return ['blink', 0, mode === 'dead' ? 1.35 : .2];
    return [L.blink < 0 ? 'blink' : Math.sin(t * .9) > 0 && Math.sin(t * 9) > 0 ? 'hand' : 'idle', 0, 0];
  },
  /* las mismas articulaciones que los demás, pero vacías: así funcionan igual los poderes, las carreras y las pistas */
  build() {
    const sets = this.ready(), group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; }, root = group(), body = group(root, 0, .405, 0), head = group(body, 0, .6, -.02), eyes = group(head);
    const limb = (x, y) => { const a = group(body, x, y, 0); a.userData.bend = group(a, 0, -.15, 0); return a; }, tail = []; let p = body; for (let i = 0; i < 3; i++) tail.push(p = group(p, 0, .05, .2));
    const L = { root, body, head, eyes, gills: [-1, 1].map(k => { const g = group(head, k * .41, .34, .06); g.userData.twigs = []; return g; }), arms: [-1, 1].map(k => limb(k * .235, .42)), legs: [-1, 1].map(k => limb(k * .14, .02)), tail, tails: [group(body), group(body)], kite: makeKite(root), ph: 0, flip: 0, blink: 2 };
    const S = 2.12, Q = new T.Quaternion(), U = new V3(), C = new V3(), W = new V3(), Z = new V3(), M = new T.Matrix4(), size = new V3(), X = new V3(); root.scale.setScalar(1.12); L.roll = L.hop = 0;
    L.pix = [0, 1].map(i => {
      const m = new T.Mesh(PIXEL.plane || (PIXEL.plane = new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: sets[i].idle, alphaTest: .5, side: T.DoubleSide })); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: sets[i].idle, alphaTest: .5, side: T.DoubleSide });
      m.scale.setScalar(S); m.position.y = S * .44; m.castShadow = i === 1; m.frustumCulled = false; root.add(m);
      /* justo antes de dibujarse gira hacia la cámara; se ve el frente o la espalda según hacia dónde mire el ajolote */
      m.onBeforeRender = (r, sc, cam) => {
        const e = root.matrixWorld.elements; W.set(e[12], e[13], e[14]); C.setFromMatrixPosition(cam.matrixWorld).sub(W); const front = -(e[8] * C.x + e[9] * C.y + e[10] * C.z) > 0; if (front !== (i === 0)) { m.matrixWorld.makeScale(0, 0, 0); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); return; }
        size.setFromMatrixScale(root.matrixWorld); X.setFromMatrixColumn(cam.matrixWorld, 0).normalize(); U.setFromMatrixColumn(cam.matrixWorld, 1).normalize(); Z.setFromMatrixColumn(cam.matrixWorld, 2).normalize();
        const ux = (e[4] * X.x + e[5] * X.y + e[6] * X.z) / size.y, uy = (e[4] * U.x + e[5] * U.y + e[6] * U.z) / size.y, tilt = Math.hypot(ux, uy) > .3 ? Math.atan2(-ux, uy) : 0, a = tilt + L.roll, cs = Math.cos(a), sn = Math.sin(a), w = S * size.x, h = S * size.y;
        C.copy(X).multiplyScalar(cs).addScaledVector(U, sn); U.multiplyScalar(cs).addScaledVector(X, -sn); W.addScaledVector(U, h * .44 + L.hop * size.y); M.makeBasis(C.multiplyScalar(w), U.multiplyScalar(h), Z).setPosition(W); m.matrixWorld.copy(M); m.normalMatrix.getNormalMatrix(m.modelViewMatrix);
      };
      return m;
    });
    return L;
  }
};
SKINS.push({ id: 'pixel', name: 'Píxel', note: 'Se escapó de un videojuego de los de antes', cost: 15000, skin: '#fdc9cd', back: '#ef8f9b', belly: '#fff0ee', gill: '#d35e6e', tip: '#f6a7af', iris: '#5fa6ab', scarf: '#f5bf55', bag: '#aa673d', fit: 'cartero', c1: '#3a6e79', c2: '#f5bf55', free: 1, pixel: 1 });
{ const make = makeLotl, anim = animLotl;
  makeLotl = function (s) { return s.pixel ? PIXEL.build() : make(s); };
  animLotl = function (L, mode, t, dt, speed) {
    anim(L, mode, t, dt, speed); if (!L.pix) return; const [n, hop, roll] = PIXEL.pose(L, mode, t), sets = PIXEL.ready(); L.hop = damp(L.hop, hop, 24, dt); L.roll = damp(L.roll, roll, 12, dt);
    L.pix.forEach((m, i) => { const f = sets[i][n]; if (m.material.map !== f) { m.material.map = f; m.customDepthMaterial.map = f; } });
  };
}

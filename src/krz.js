/* ===== Kroužkový motor: vinutá kotva, kroužky, spouštěč, zkratovač (3D, živé schéma, laboratoř) ===== */
Object.assign(G3I, {
  rov: ['Svazek vinuté kotvy', 'Plechy s polozavřenými drážkami na povrchu. V drážkách je místo tyčí trojfázové vinutí.', 'Počet drážek na pól a fázi je jiný než ve statoru, aby se drážky nekryly a motor při rozběhu neulpíval.', 'Proč musí mít vinutá kotva stejný počet pólů jako stator?', 'Jinak by se napětí indukovaná v jednotlivých cívkách fáze navzájem vyrušila. Klec se přizpůsobí sama, vinutí ne.'],
  vir: ['Vinutí rotoru', 'Trojfázové, izolované, spojené do hvězdy. Tři volné konce vedou na kroužky.', 'Barva ukazuje okamžitý proud fáze s kmitočtem f_2 = s·f_1. Při záběru má 50 Hz, v chodu 1 až 3 Hz.', 'Proč je izolované, když klec izolaci nepotřebuje?', 'Má mnoho závitů a na kroužcích napětí stovek voltů. Klec má jeden „závit“ a zlomky voltu až jednotky voltů na tyč.'],
  hve: ['Uzel a vývody', 'Konce fází spojené do uzlu a tři vývody vedené dutým hřídelem ke kroužkům.', 'Uzel zůstává uvnitř rotoru. Vývody musí projít pod ložiskem, proto je hřídel vyvrtaný.', 'Proč stačí tři kroužky, a ne šest?', 'Součet proudů tří fází je nula, uzel se proto nemusí vyvádět.'],
  krt: ['Sběrací kroužky K, L, M', 'Tři ocelové nebo bronzové kroužky na izolační vložce, jeden pro každou fázi.', 'Na rozdíl od komutátoru jsou celistvé: proud jen převádějí, nepřepínají. Proto téměř nejiskří. Kvůli názornosti jsou tu před ložiskovým štítem a bez krytu.', 'Čím se liší od komutátoru?', 'Kroužek dává proud s kmitočtem rotoru (s·f_1). Komutátor kmitočet mění na kmitočet statoru nebo na stejnosměrný proud.'],
  krk: ['Kartáče s odklápěčem', 'Uhlíkové kartáče přitlačené pružinami. Po rozběhu je odklápěč zvedne.', 'Zvednuté kartáče se neopotřebují a odpadne ztráta na přechodu, asi 1 V na kartáč.', 'Smí se kartáče zvednout před zkratováním kroužků?', 'Ne. Rotorový obvod by se rozpojil, zmizel by moment a na kroužcích by se objevilo napětí s·U_20.'],
  zkr: ['Zkratovač kroužků', 'Vodivá objímka posuvná po hřídeli. Přitiskne se na tři kontakty spojené s kroužky.', 'Rotor je pak spojený nakrátko přímo na hřídeli, bez kartáčů a přívodů. Chová se jako motor s klecí.', 'Proč nestačí zkrat na spouštěči?', 'Zůstal by odpor kartáčů a kabelů. Skluz a ztráty v chodu by byly zbytečně větší a kartáče by se opotřebovávaly.'],
  spo: ['Odporový spouštěč', 'Tři stejné odporníky, na vstupu připojené ke kroužkům, na druhém konci spojené do uzlu.', 'Žárem svítí jen ta část, kterou právě teče proud. V ní se mění v teplo energie, která by jinak ohřívala rotor.', 'Smí spouštěč zůstat trvale zapojený?', 'Jen když je na to dimenzovaný. Běžný spouštěč je počítaný na krátký rozběh a trvalým proudem by se spálil.'],
  spk: ['Kontaktní most spouštěče', 'Spojuje všechny tři fáze do uzlu v místě, kde právě stojí.', 'Posunem nahoru vyřazuje odpor. Musí se pohybovat ve všech fázích současně, jinak by byl rotor nesouměrný.', 'Co udělá nesouměrný odpor v rotoru?', 'Vznikne zpětné pole a sedlo momentu u poloviny synchronních otáček (Görgesův jev). Motor se tam může zaseknout.'],
  rmc: ['Měnič v rotoru', 'Při dvojím napájení je na kroužcích měnič místo odporníku.', 'Skluzový výkon nemizí v teple, měnič ho vrací do sítě nebo ho naopak dodává.', 'Na jaký výkon se měnič dimenzuje?', 'Na skluzový: P_2 ≈ s_max·P_δ. Pro rozsah ±30 % stačí asi třetina výkonu stroje.']
});
/* --- vinutá kotva: 5 / 3 / 3 / 2 drážky na pól a fázi --- */
const g3Q2 = pp => ({ 1: 30, 2: 36, 3: 54, 4: 48 }[pp] || 36), KRZ = [3.42, 3.82, 4.22];
function g3Wound(g, pp = 2, o = {}) {
  const r = new T3D.Group(); g.add(r); const Q = g3Q2(pp), p = g3TAU / Q, cy = Q / (2 * pp), wS = Math.min(0.07, 1.36 * p * 0.31), wO = wS * 0.45, irM = g3MLam(0xaeb7bd); irM.transparent = true;
  const pt = (q, a) => [q * Math.cos(a), q * Math.sin(a)], out = []; for (let k = 0; k < Q; k++) { const c = (k + 0.5) * p, d = (q, w) => Math.asin(w / q); out.push(...g3Arc(1.5, k * p, c - d(1.5, wO), 3), pt(1.45, c - d(1.45, wO)), pt(1.41, c - d(1.41, wS)), pt(1.13, c - d(1.13, wS * 0.85)), pt(1.13, c + d(1.13, wS * 0.85)), pt(1.41, c + d(1.41, wS)), pt(1.45, c + d(1.45, wO)), ...g3Arc(1.5, c + d(1.5, wO), (k + 1) * p, 3).slice(0, -1)); }
  const s = g3Pts(out), hole = (x, y, q, n) => s.holes.push(new T3D.Path(g3Arc(q, 0, g3TAU, n).slice(0, -1).map(e => new T3D.Vector2(x + e[0], y + e[1])))); hole(0, 0, 0.42, 36); for (let k = 0; k < 6; k++) hole(0.76 * Math.cos(k * g3TAU / 6), 0.76 * Math.sin(k * g3TAU / 6), 0.14, 16); g3M(r, g3Face(g3Ex(s, g3L)), irM, 'rov');
  const M = {}, W = {}, E = {}, C = { a: [], b: [], c: [] }, rp = { a: 1.36, b: 1.24, c: 1.12 }, hz = { a: 0.24, b: 0.36, c: 0.48 }; for (const f of 'abc') { E[f] = g3MWire(G3C.cu, 6, 1); for (const q of [1, -1]) { M[f + q] = g3Mat(G3C.mid, { m: 0.45, r: 0.34 }); W[f + q] = []; } }
  for (let k = 0; k < Q; k++) {
    const a = (k + 0.5) * p, [f, sg] = beltOf(pp * a), c = Math.cos(a), sn = Math.sin(a), n = G3.hi ? 4 : 2; for (let i = 0; i < n; i++) { const q = 1.17 + 0.21 * (i + 0.5) / n; W[f + sg].push(g3GCyl(Math.min(wS * 0.8, 0.11 / n * 1.0), g3L + 0.24, G3.hi ? 12 : 7, q * c, q * sn, 0)); }
    if (sg > 0) for (const z0 of [1, -1]) { const b = a + cy * p, z = z0 * (g3L / 2 + 0.1), h = z0 * hz[f], d = b - a, R = rp[f]; C[f].push(g3GTube([g3P(1.28, a, z), g3P(R, a + 0.1 * d, z + h * 0.75), g3P(R, a + 0.32 * d, z + h), g3P(R, a + 0.68 * d, z + h), g3P(R, b - 0.1 * d, z + h * 0.75), g3P(1.28, b, z)], pp > 2 ? 0.038 : 0.05, G3.hi ? 24 : 12, 6)); }
  }
  for (const k in W) g3M(r, g3Merge(W[k]), M[k], 'vir'); for (const f of 'abc') g3M(r, g3Merge(C[f]), E[f], 'vir'); g3M(r, g3Merge([1, -1].map(z => g3GRing(1.45, 1.4, 0.16, z * (g3L / 2 + 0.27), 60, 0.005))), g3MIns(0xe9dfc0), 'ban');
  /* uzel hvězdy vzadu, vývody vpředu do dutého hřídele */
  const ph = [0, 1, 2].map(k => (0.25 + k / 3) * g3TAU), LM = 'abc'.split('').map(f => g3Mat(G3C[f], { m: 0.1, r: 0.5 })); g3M(r, g3Merge([g3GRing(0.98, 0.9, 0.08, -g3L / 2 - 0.42, 48, 0.01), ...ph.map(a => g3GTube([g3P(1.14, a, -g3L / 2 - 0.5), g3P(1.02, a, -g3L / 2 - 0.5), g3P(0.94, a, -g3L / 2 - 0.42)], 0.045, 8, 6))]), g3MCu(), 'hve');
  ph.forEach((a, k) => g3M(r, g3GTube([g3P(1.14, a, g3L / 2 + 0.52), g3P(0.9, a, g3L / 2 + 0.68), g3P(0.6, a, g3L / 2 + 0.78), g3P(0.32, a, g3L / 2 + 0.86)], 0.055, 14, 7), LM[k], 'hve'));
  g3Shaft(r, { z1: 6 }); g3Bearing(r, 2.78); g3Bearing(r, -2.78); g3Fan(r); g3M(r, g3GBox(0.05, 0.4, 0.02, 0, 0.96, g3L / 2 + 0.012), g3Mat(0xffffff, { m: 0 }), 'rov');
  /* kroužky na izolační vložce, kontakty zkratovače (kolíky v barvě fáze) */
  const RM = [0, 1, 2].map(() => g3MBrass()); g3M(r, g3GRing(0.42, 0.28, 1.36, 3.84, 40), g3MIns(0x8c2f1f), 'krt'); KRZ.forEach((z, k) => { g3M(r, g3GRing(0.6, 0.42, 0.2, z, 60), RM[k], 'krt'); const a = ph[k]; g3M(r, g3Merge([g3GCyl(0.035, 4.62 - z, 10, 0.5 * Math.cos(a), 0.5 * Math.sin(a), (z + 4.62) / 2), g3GCyl(0.075, 0.06, 14, 0.5 * Math.cos(a), 0.5 * Math.sin(a), 4.62)]), LM[k], 'krt'); });
  const zk = new T3D.Group(); r.add(zk); g3Pt(zk, 'zkr'); g3M(zk, g3GRing(0.64, 0.4, 0.09, 0, 56, 0.01), g3MCu()); g3M(zk, g3Merge([g3GRing(0.4, 0.285, 0.26, 0.06, 40), g3GRing(0.5, 0.285, 0.06, 0.2, 40, 0.01)]), g3MSteel(0x9aa4ab));
  /* kartáče: dvě řady, odklápějí se do stran */
  const BG = new T3D.Group(); g.add(BG); const side = [-1, 1].map(q => { const b = new T3D.Group(); BG.add(b); g3Pt(b, 'krk'); for (const z of KRZ) { g3M(b, g3GBox(0.26, 0.16, 0.15, q * 0.735, 0, z), g3MCarb()); g3M(b, g3Merge([g3GBox(0.32, 0.04, 0.22, q * 0.88, 0.1, z), g3GBox(0.32, 0.04, 0.22, q * 0.88, -0.1, z), g3GBox(0.04, 0.24, 0.22, q * 1.05, 0, z)]), g3MBrass()); } g3M(b, g3GCyl(0.05, 1.3, 14, q * 1.13, 0, 3.82), g3MSteel()); return b; }), lb = ['K', 'L', 'M'].map((t, k) => { const l = g3Label(t, '#fff', 0.26, ['#c4240f', '#a87400', '#1d5d97'][k]); l.position.set(0, 0.86, KRZ[k]); g.add(l); return l; });
  /* spouštěč vedle stroje (nebo skříň měniče při dvojím napájení) */
  const ST = new T3D.Group(); g.add(ST); const X0 = 4.35, Z0 = 3.6, H = 2.7, yT = 0.35, yB = yT - H, cx = k => X0 + (k - 1) * 0.72, cab = [0, 1, 2].map(k => g3M(ST, g3GTube([new T3D.Vector3(1.08, 0, KRZ[k]), new T3D.Vector3(1.6, -0.5 - k * 0.1, KRZ[k]), new T3D.Vector3(2.4, -0.4, KRZ[k] + 0.1), new T3D.Vector3(cx(k) - 0.35, yT + 0.75, Z0 + 0.25 - 0.1 * k), new T3D.Vector3(cx(k), yT + 0.62, Z0), new T3D.Vector3(cx(k), yT + 0.2, Z0)], 0.05, 40, 7), LM[k], o.box ? 'rmc' : 'spo')); void cab;
  const N = 15, res = o.box ? null : new T3D.InstancedMesh((() => { const t = new T3D.TorusGeometry(0.23, 0.062, 7, G3.hi ? 26 : 16); t.rotateX(g3PI / 2); return t; })(), new T3D.MeshStandardMaterial({ metalness: 0.3, roughness: 0.45 }), 3 * N), bar = new T3D.Group(), cool = new T3D.Color(0x77818a), warm = new T3D.Color(0xc0562a), hot = new T3D.Color(0xff5a10), tc = new T3D.Color(), hm = new T3D.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0, depthWrite: false });
  if (o.box) { g3M(ST, g3GBox(2.3, 3.1, 1.2, X0, yT - 1.3, Z0), g3MCast(0x596872), 'rmc'); g3M(ST, g3GBox(2.0, 0.5, 0.03, X0, yT - 0.3, Z0 + 0.62), g3Mat(0x1c2328, { r: 0.4 }), 'rmc'); const l = g3Label('měnič v rotoru', '#fff', 0.3); l.position.set(X0, yT + 0.72, Z0 + 0.5); ST.add(l); }
  else {
    const ob = new T3D.Object3D(); for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { ob.position.set(cx(k), yT - H * (i + 0.5) / N, Z0); ob.updateMatrix(); res.setMatrixAt(k * N + i, ob.matrix); res.setColorAt(k * N + i, cool); } res.frustumCulled = false; ST.add(g3Pt(res, 'spo'));
    const cer = [], fr = [g3GBox(2.5, 0.16, 1.1, X0, -3.02, Z0), g3GBox(2.4, 0.1, 0.5, X0, yB - 0.18, Z0), g3GBox(2.4, 0.1, 0.5, X0, yT + 0.12, Z0)], tp = []; for (let k = 0; k < 3; k++) { cer.push(g3At(new T3D.CylinderGeometry(0.17, 0.17, H + 0.2, 20), cx(k), yT - H / 2, Z0)); tp.push(g3GBox(0.1, H + 0.12, 0.05, cx(k), yT - H / 2, Z0 + 0.33)); } for (const q of [-1, 1]) fr.push(g3GBox(0.1, H + 0.75, 0.1, X0 + q * 1.2, yT - H / 2 - 0.2, Z0)); g3M(ST, g3Merge(cer), g3MIns(0xf0ead8), 'spo'); g3M(ST, g3Merge(fr), g3MCast(0x596872), 'spo'); g3M(ST, g3Merge(tp), g3MBrass(), 'spo');
    g3Pt(bar, 'spk'); bar.position.set(X0, yB, Z0 + 0.42); g3M(bar, g3GBox(1.75, 0.13, 0.1, 0, 0, 0.02), g3MCu()); g3M(bar, g3Merge([0, 1, 2].map(k => g3GBox(0.18, 0.17, 0.12, (k - 1) * 0.72, 0, -0.02))), g3MBrass()); g3M(bar, g3At(new T3D.CylinderGeometry(0.05, 0.05, 0.5, 12), 0.95, 0, 0.2, 0, g3PI / 2), g3MRub()); ST.add(bar);
    const l = g3Label('odporový spouštěč', '#fff', 0.3); l.position.set(X0, yT + 1.05, Z0); ST.add(l);
    /* žár aktivní části jako průhledné válce */
    for (let k = 0; k < 3; k++) { const m = g3M(ST, g3At(new T3D.CylinderGeometry(0.33, 0.33, 1, 20, 1, true), 0, -0.5, 0), hm); m.position.set(cx(k), yT, Z0); m.userData.nocut = 1; m.userData.gl = 1; m.raycast = () => {}; }
  }
  const tick = []; const taps = L => { if (o.box) return; tick.splice(0).forEach(t => { ST.remove(t); t.geometry.dispose(); }); if (L.length < 1) return; tick.push(g3M(ST, g3Merge(L.map(f => g3GBox(1.9, 0.035, 0.03, X0, yT - H * f, Z0 + 0.37))), g3Mat(0x15191d, { r: 0.5 }), 'spk')); }; let tk = '', f = 1, z = 1, u = 0, ht = 0;
  return { r, wound: 1,
    apply(st) { irM.opacity = st.cage ? 0.14 : 1; irM.depthWrite = !st.cage; ST.visible = st.spo !== false; },
    /* proud vodiče v úhlu th; fáze a, b, c mají osy pásů v el. úhlu 90°, 210°, 330° */
    set(th, fn) { r.rotation.z = th; 'abc'.split('').forEach((c, k) => { const v = fn((g3PI / 2 + k * g3TAU / 3) / pp + th); g3SetI(M[c + 1], v); g3SetI(M[c + -1], -v); g3SetI(E[c], v * 0.7); this.i = this.i || []; this.i[k] = v; }); },
    /* q: f = zbývající podíl odporu, h = poměrné ztráty (I²), ks = kroužky zkratované, lv = polohy stupňů */
    start(q, dt) {
      const key = q.lv.map(x => x.toFixed(3)).join(); if (key !== tk) { tk = key; taps(q.lv); } const a = 1 - Math.exp(-dt * 7), mv = (x, y) => Math.abs(y - x) < 0.004 ? y : x + (y - x) * a, f0 = f, z0 = z, u0 = u; f = mv(f, q.f); z = mv(z, q.ks ? 0 : 1); u = mv(u, q.ks && z < 0.05 ? 1 : 0); if (!q.ks && z < 0.95 && u > 0.05) z = z0;   /* nejdřív zkrat, potom zvednout kartáče; zpět opačně */
      zk.position.z = 4.7 + 0.24 * z; side.forEach((b, i) => { b.position.x = (i ? 1 : -1) * 0.34 * u; }); ht += (q.h - ht) * Math.min(1, dt * 5);
      if (res) { bar.position.y = yT - H * Math.max(f, 0.004); const h = clamp(ht, 0, 1); for (let i = 0; i < N; i++) { const on = (i + 0.5) / N < f && !q.ks; tc.copy(cool); if (on) tc.copy(warm).lerp(hot, h); for (let k = 0; k < 3; k++) res.setColorAt(k * N + i, tc); } res.instanceColor.needsUpdate = true; hm.opacity = q.ks ? 0 : 0.34 * h; ST.children.forEach(c => { if (c.userData.gl) { c.scale.y = Math.max(0.001, H * f); c.visible = h > 0.02 && f > 0.01 && !q.ks; } }); }
      return Math.abs(f - f0) + Math.abs(z - z0) + Math.abs(u - u0) > 1e-4;
    } };
}
const KRZ_V = { cam: [9, 4.6, 14.4], tgt: [1.45, -0.55, 1] }, KRZ_O = ['cage', 'průhledné železo rotoru', false], KRZ_S = ['spo', 'spouštěč a přívody', true];
G3TOUR.amw = [
  ['Kroužkový motor', 'Stator je stejný jako u motoru s klecí. Rotor má ale trojfázové vinutí vyvedené na tři kroužky, a tak se k němu dá zvenku připojit odpor.', KRZ_V.cam, KRZ_V.tgt, '', { cut: true, hou: true, fsh: false, cage: false, spo: true }, 0],
  ['Vinutá kotva', 'V drážkách leží izolované cívky, jejich čela drží bandáž. Pás stejné barvy je jedna fáze: proud se s kmitočtem f_2 = s·f_1 přelévá z fáze do fáze.', [4.4, 3.2, 6.6], [0.3, 0.2, 0.6], 'vir', { cut: true, hou: true, fsh: false, cage: false }, 0],
  ['Uzel a vývody', 'Konce fází jsou vzadu spojené do hvězdy. Začátky vedou vpředu do vyvrtaného hřídele a pod ložiskem ke kroužkům.', [3.2, 2.4, 5.6], [0.2, 0.2, 2.1], 'hve', { cut: true, hou: true, fsh: false, cage: false }, 0],
  ['Kroužky a kartáče', 'Kroužky K, L, M se točí s hřídelem, kartáče stojí. Při rozběhu tudy teče celý proud rotoru.', [2.6, 1.7, 7.2], [0.1, 0, 3.9], 'krt', { fsh: true, hou: true, cut: false }, 0],
  ['Odporový spouštěč', 'Proud vstupuje shora, projde odporníkem k mostu a ten spojí fáze do uzlu. Svítí jen zapojená část.', [6.4, 0.6, 8.6], [4.35, -0.9, 3.6], 'spo', { spo: true }, 0],
  ['Vyřazování stupňů', 'S rostoucími otáčkami most stoupá od značky ke značce. Každý krok zvětší proud i moment zpátky na horní mez.', [5.4, 0.2, 7.4], [4.35, -0.7, 3.6], 'spk', { spo: true }, 0],
  ['Zkratování a zvednutí kartáčů', 'Po rozběhu se objímka přitiskne na kontakty tří kroužků. Teprve potom odklápěč zvedne kartáče. Motor dál běží jako s klecí.', [2.4, 1.5, 7.4], [0.1, 0, 4.4], 'zkr', { fsh: true, hou: true, cut: false }, 0]];
/* poměrná poloha stupňů spouštěče: zbývající odpor po každém kroku */
const krLv = (R2, Rp, m) => m > 1 ? rkSt(R2, Rp, m).slice(1, -1).map(x => (x - R2) / Rp) : [];

/* ---------- živé schéma rotorového obvodu (simulace) ---------- */
function krWind(st, R) { const c = R.kw; if (c) return c; const T = R.t, N = T.length, th = new Float64Array(N); let te = Infinity; for (let i = 1; i < N; i++) { th[i] = th[i - 1] + toRad((R.n[i] + R.n[i - 1]) / 2) * st.pp * (T[i] - T[i - 1]); } for (let i = 0; i < N; i++) if (R.R2[i] <= st.R2 * 1.0001 && T[i] >= st.t1) { te = T[i] + 0.06; break; } return R.kw = { th, te }; }
/* okamžité proudy rotorových fází v osách rotoru */
function krI(st, R, i) { const V = vwAM(st, R, i), d = R.d, i2d = (R.psi2[i] - d.Lh * R.id[i]) / d.L2, i2q = -d.Lh * R.iq[i] / d.L2, a = Math.atan2(V.ibe, V.ial) - Math.atan2(R.iq[i], R.id[i]), I = Math.hypot(i2d, i2q), f = Math.atan2(i2q, i2d) + a - st.pp * V.th; return [0, 1, 2].map(k => I * Math.cos(f - k * TAU / 3)); }
const krOn = st => st.rot === 'w' && st.mode === 'dol';
const krState = (st, R, i) => { const Rp = Math.max(0, R.R2[i] - st.R2), m = +st.rst > 1 ? +st.rst : 1, ks = st.Rp2 <= 0 || R.t[i] >= krWind(st, R).te; return { Rp, m, ks, k: st.Rp2 > 0 ? R.rst[i] : m }; };
function obRot(y0, st, R, i, im) {
  const q = krState(st, R, i), I = krI(st, R, i), T = st.Rp2 > 0 ? rkSt(st.R2, st.Rp2, q.m) : [st.R2, st.R2], left = q.m - q.k, Y = [70, 116, 162].map(y => y0 + y), xs = 268, W = Math.min(110, 340 / q.m), xe = xs + W * q.m, H = I.map(v => Math.min(1, Math.abs(v) / im)), PH = 'KLM', col = ['--red', '--och', '--blu'], out = !q.ks; let g = `<rect x="6" y="${y0}" width="688" height="266" rx="10" class="obz"/>` + obT(20, y0 + 20, 'Rotorový obvod: vinutá kotva, kroužky, kartáče a spouštěč', 'start', 'obs');
  g += `<rect x="18" y="${y0 + 36}" width="166" height="160" rx="10" style="fill:var(--soft);stroke:var(--mut);stroke-dasharray:5 4"/>` + obT(101, y0 + 214, 'točí se s hřídelem', 'middle', 'obs') + obW([34, Y[0]], [34, Y[2]]) + obN(34, Y[1]);
  Y.forEach((y, k) => {
    const bx = out ? 172 : 184; g += obW([34, y], [56, y]) + obL(80, y, 0) + obW([104, y], [156, y]) + `<rect x="156" y="${y - 16}" width="9" height="32" rx="3" style="fill:var(--och);stroke:var(--ink);stroke-width:1.2"/>` + obT(146, y - 12, PH[k], 'middle', 'obl') + `<rect x="${bx - 6}" y="${y - 7}" width="14" height="14" rx="2" style="fill:var(--ink)"/>` + obW([bx + 8, y], [xs, y]) + obC('kr' + k, [[34, y], [126, y]], I[k], im); void col;
    if (out) g += obC('kb' + k, [[182, y], [xs - 2, y]], I[k], im); if (st.Rp2 <= 0) return;
    for (let j = 0; j < q.m; j++) { const x = xs + j * W, act = out && j < left; g += obW([x, y], [x + W / 2 - 20, y]) + `<rect x="${x + W / 2 - 20}" y="${y - 8}" width="40" height="16" class="obe" style="${act ? `fill:color-mix(in srgb,var(--red) ${Math.round(20 + 50 * H[k])}%,var(--panel))` : 'opacity:.45'}"/>` + obW([x + W / 2 + 20, y], [x + W, y]); }
    if (out && left > 0) g += obC('ks' + k, [[xs, y], [xs + left * W, y]], I[k], im);
  });
  /* zkratovač na hřídeli */
  g += q.ks ? `<path d="M130 ${Y[0]}V${Y[2]}" class="obc" style="stroke-width:5;stroke:var(--red)"/>` + Y.map(y => obN(130, y)).join('') : `<path d="M130 ${Y[0] + 8}V${Y[1] - 8}M130 ${Y[1] + 8}V${Y[2] - 8}" class="obc" style="stroke-dasharray:4 4"/>`;
  g += obT(130, y0 + 188, q.ks ? 'zkratovač sepnut' : 'zkratovač', 'middle', q.ks ? 'obr' : 'obs') + obT(196, y0 + 46, out ? 'kartáče' : 'zvednuté', 'start', out ? 'obs' : 'obr');
  if (st.Rp2 > 0) { for (let j = 0; j <= q.m; j++) { const x = xs + j * W, on = j === q.m || j >= left; g += on ? obW([x, Y[0]], [x, Y[2]]) + Y.map(y => obN(x, y)).join('') : `<path d="M${x} ${Y[0] + 3}V${Y[1] - 14}l7 -5M${x} ${Y[1] + 3}V${Y[2] - 14}l7 -5" class="obc" style="stroke:var(--mut)"/>`; g += obT(x, y0 + 188, j === q.m ? 'uzel' : 'S' + (q.m - j), 'middle', on && j < q.m ? 'obr' : 'obs'); if (j < q.m) g += obT(x + W / 2, y0 + 46, fmt(T[q.m - 1 - j] - T[q.m - j], 2) + ' Ω', 'middle', out && j < left ? 'obl' : 'obs'); } }
  const Ir = Math.hypot(...I) * Math.sqrt(2 / 3), Pp = 1.5 * q.Rp * Ir * Ir / 1e3, Pr = 1.5 * st.R2 * Ir * Ir / 1e3, ns = R.nsync[i], s = Math.abs(ns) > 1 ? (ns - R.n[i]) / ns : NaN;
  g += obV(30, y0 + 246, 'I_2′', obq(obAC(Ir), 1) + ' A', 'i', 'start') + obV(150, y0 + 246, 'f_2', isFinite(s) ? obq(Math.abs(s) * R.f1[i], 1) + ' Hz' : '–', '', 'start') + obV(268, y0 + 246, 'R_p', q.Rp > 0 ? fmt(q.Rp, 2) + ' Ω' : '0', '', 'start') + obT(388, y0 + 246, 'teplo: ve spouštěči ' + obq(Pp, 1) + ' kW, v rotoru ' + obq(Pr, 1) + ' kW', 'start', 'obs');
  return g;
}

/* ---------- laboratoř ---------- */
const labRp = () => LAB_AM.rot === 'w' && !LAB_AM.ks ? LAB_AM.Rp : 0, labW = () => !!L && L.m === 'am' && LAB_AM.rot === 'w';
const labTot = () => rkSt(L.P.R2, LAB_AM.R0, LAB_AM.m);
/* nejbližší nižší stupeň spouštěče */
function labNext() { const T = labTot(); for (let k = 1; k < T.length; k++) { const r = T[k] - L.P.R2; if (r < LAB_AM.Rp - 1e-6) return { r: Math.max(0, r < 1e-9 ? 0 : r), k }; } return null; }
function labCut() { const n = labNext(), A = LAB_AM; if (!n) return false; A.Rp = n.r; A.tc = L.t; L.ui = 1; labLogAdd(n.r > 0 ? `stupeň ${n.k} vyřazen, R_p = ${fmt(n.r, 2)} Ω` : 'spouštěč vyřazen, R_p = 0'); return true; }
function labShort(on) { const A = LAB_AM; A.ks = on; L.ui = 1; labLogAdd(on ? 'kroužky zkratovány, kartáče zvednuty' : 'kartáče přiloženy, zkratovač rozpojen'); }
/* samočinné spouštění: stupeň se vyřadí, když skluz klesne na s_k = R_(k+1)/R_0 */
function labAuto() {
  const A = LAB_AM; if (labW() && !L.gen && A.auto && !A.on && Math.abs(L.meas.n) < 3 && (A.ks || A.Rp < A.R0)) { A.Rp = A.R0; if (A.ks) labShort(false); L.ui = 1; labLogAdd('spouštěč připraven k dalšímu rozběhu'); return; } if (!labW() || L.gen || !A.auto || !A.on || A.dcb || A.ks) return; const ns = 60 * L.f / L.P.pp; if (Math.abs(ns) < 1) return; const s = (ns - L.meas.n) / ns, n = labNext();
  if (n) { const T = labTot(); if (s <= T[n.k] / T[0] + 1e-9) labCut(); } else if (A.Rp <= 0 && L.t - (A.tc || 0) > 0.12 && s < 0.2) labShort(true);
}
function labRotHTML() {
  const A = LAB_AM, w = A.rot === 'w'; let h = `<p class="lgh">Rotor</p><div class="lrow">${seg('data-lrot', A.rot, [['k', 'klec'], ['w', 'vinutá kotva s kroužky']])}</div>`; if (!w) return h;
  const n = labNext(); h += sl('Rp', 'Odpor spouštěče R_p', 0, 4, 0.01, A.Rp, 'Ω') + `<div class="lrow"><label class="chk">Stupňů <select id="lb-rm">${[1, 2, 3, 4, 5].map(k => `<option${k === A.m ? ' selected' : ''}>${k}</option>`).join('')}</select></label>${tg('rfull', false, `Vložit celý odpor (${fmt(A.R0, 2)} Ω)`)}<button type="button" class="btn tgl" data-lt="rcut"${n && !A.ks ? '' : ' disabled'}>Vyřadit stupeň</button>${tg('rks', A.ks, A.ks ? 'Kroužky zkratované (rozpojit)' : 'Zkratovat kroužky a zvednout kartáče')}${tg('rauto', A.auto, 'Spouštět samočinně')}</div><p class="note">${A.ks ? 'Rotor je spojený nakrátko přímo na hřídeli. Spouštěč je bez proudu a posuvník nemá vliv.' : A.Rp > 0 ? 'Odpor se vyřazuje postupně, jak motor zrychluje. Hodnoty jsou přepočtené na stator.' : 'Spouštěč je vyřazený, proud ale pořád teče přes kartáče. Kroužky zkratujte.'}</p>`; return h;
}
/* schéma rotorového obvodu pod motorem */
function labRotSVG(MX) {
  const A = LAB_AM, ks = A.ks, yy = [178, 202, 226], xr = [150, 206, 262], y1 = 178, H = 74, fr = A.R0 > 0 ? clamp(A.Rp / Math.max(A.R0, A.Rp), 0, 1) : 0, yb = y1 + H * fr, bx = ks ? MX - 42 : MX - 30; let g = `<path d="M${MX} 136V244" class="lshl"/>` + sT(MX + 66, 170, 'kroužky K, L, M', 'start', 'lsb');
  yy.forEach((y, k) => { const x = xr[2 - k]; g += `<ellipse cx="${MX}" cy="${y}" rx="22" ry="7" class="lbx"/><rect x="${bx - 6}" y="${y - 6}" width="13" height="12" rx="2" class="lbrush"/>` + sW(`M${bx - 6} ${y}H${300 + k * 14}V${166 - k * 8}H${x}V${y1}`) + `<rect x="${x - 9}" y="${y1}" width="18" height="${H}" rx="2" class="lres off"/>` + (fr > 0 ? `<rect x="${x - 9}" y="${y1}" width="18" height="${(H * fr).toFixed(1)}" rx="2" class="lres"/>` : ''); });
  g += `<path d="M${xr[0] - 14} ${yb.toFixed(1)}H${xr[2] + 14}" class="lw" style="stroke-width:5;stroke:var(--red)"/>` + xr.map(x => sDot(x, yb.toFixed(1))).join('') + krLv(L.P.R2, A.R0, A.m).map(f => sW(`M${xr[2] + 14} ${(y1 + H * f).toFixed(1)}h7`)).join('');
  g += sT(206, 276, 'spouštěč: R_p = ' + fmt(A.Rp, 2) + ' Ω', 'middle', 'lsb') + sT(206, 295, A.Rp > 0 ? 'most spojuje fáze do uzlu' : 'most je nahoře: odpor vyřazen', 'middle');
  /* zkratovač */
  g += yy.map(y => sW(`M${MX + 22} ${y}H${MX + 36}`)).join('') + (ks ? `<path d="M${MX + 36} ${yy[0]}V${yy[2]}" class="lw" style="stroke-width:5;stroke:var(--red)"/>` : `<path d="M${MX + 46} ${yy[0] - 3}V${yy[2] + 3}" class="lw" style="stroke-width:4;stroke:var(--mut)"/>`) + sT(MX + 66, 198, ks ? 'zkratovač sepnut' : 'zkratovač rozpojen', 'start', ks ? 'lsr' : 'ls') + sT(MX + 66, 218, ks ? 'kartáče zvednuté' : 'kartáče přiložené', 'start', ks ? 'lsr' : 'ls') + sT(MX + 66, 238, '', 'start', 'ls', 'lab-f2');
  return g;
}
document.addEventListener('click', e => {
  if (tab !== 'lab' || !L) return; const t = e.target.closest('button'); if (!t || t.disabled) return; const A = LAB_AM, k = t.dataset.lt;
  if (t.dataset.lrot) { if (A.rot === t.dataset.lrot) return; A.rot = t.dataset.lrot; if (A.rot === 'w') { A.Rp = A.on ? 0 : A.R0; A.ks = !!A.on; } labLogAdd(A.rot === 'w' ? 'rotor: vinutá kotva s kroužky' : 'rotor: klec'); $('#lb-inside').innerHTML = labInsideHTML(); if (IV.d3) g3Lab(); labRefresh(); return; }
  if (!labW() || L.gen) return; if (k === 'rfull') { A.Rp = A.R0; if (A.ks) labShort(false); labLogAdd('vložen celý odpor spouštěče'); } else if (k === 'rcut') labCut(); else if (k === 'rks') labShort(!A.ks); else if (k === 'rauto') { A.auto = !A.auto; labLogAdd(A.auto ? 'samočinné spouštění zapnuto' : 'spouštění ručně'); } else return; L.ui = 0; labRefresh();
});
document.addEventListener('change', e => { if (e.target.id === 'lb-rm' && L) { LAB_AM.m = +e.target.value; labRefresh(); } });

/* ---------- kartičky a trenažér ---------- */
{ const M = MODS.am, p0 = M.onChange; M.onChange = (k, st) => { let re = p0 ? p0(k, st) : 0; if (k === 'Rp2' && st.Rp2 > 0 && st.rot !== 'w') { st.rot = 'w'; re = 1; } return re; }; }

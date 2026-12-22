/* ===== 3D: správce scény, ovládání a společné díly ===== */
const G3 = { r: null, v: null, raf: 0, last: 0, vis: true, bad: false, stop: false };
window.G3 = G3;
const G3C = { fe: 0x8d979f, fe2: 0x6f7a83, rot: 0xa7b0b7, cu: 0xb87333, dark: 0x2b3137, shaft: 0xc9d0d5, house: 0x2f6690, brush: 0x33302d, pos: 0xe0301c, neg: 0x1f78c8, mid: 0x6d5a49, a: 0xe0301c, b: 0xd99a00, c: 0x1f78c8, grn: 0x2a8a4a };
const g3PI = Math.PI, g3TAU = Math.PI * 2;
function g3Mat(c, o = {}) { return new T3D.MeshStandardMaterial({ color: c, metalness: o.m ?? 0.35, roughness: o.r ?? 0.5, transparent: !!o.t, opacity: o.t ?? 1, side: o.d ? T3D.DoubleSide : 0, depthWrite: !(o.t && o.t < 0.5) }); }
const g3c1 = () => { if (!G3.k) G3.k = { pos: new T3D.Color(G3C.pos), neg: new T3D.Color(G3C.neg), mid: new T3D.Color(G3C.mid), a: new T3D.Color(G3C.a), b: new T3D.Color(G3C.b), c: new T3D.Color(G3C.c), t: new T3D.Color() }; return G3.k; };
/* barva vodiče podle proudu v ∈ ⟨−1; 1⟩: červeně k nám (+z), modře od nás */
function g3Cur(v, out) { const k = g3c1(), a = Math.min(1, Math.abs(v)); return (out || k.t).copy(k.mid).lerp(v >= 0 ? k.pos : k.neg, a); }
function g3SetI(m, v, ph) { const k = g3c1(), a = Math.min(1, Math.abs(v)); if (ph) m.color.copy(k.mid).lerp(k[ph], 0.25 + 0.75 * a); else g3Cur(v, m.color); m.emissive.copy(m.color).multiplyScalar(0.45 * a); }
const g3Glow = (L, v) => { const a = Math.min(1, Math.abs(v)); L.flat().forEach(m => { m.color.setHex(a > 0.03 ? 0xf0a040 : 0x7a5a3a); m.emissive.setRGB(0.6 * a, 0.22 * a, 0.02); }); };
const g3P = (r, a, z = 0) => new T3D.Vector3(r * Math.cos(a), r * Math.sin(a), z);
function g3Add(g, geo, mat, x = 0, y = 0, z = 0, rz = 0) { const m = new T3D.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; }
function g3Label(t, col = '#fff', s = 0.5, bg) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '600 64px Inter, sans-serif'; x.font = F; const w = Math.ceil(x.measureText(t).width) + 44; c.width = w; c.height = 96; x.font = F;
  x.fillStyle = bg || 'rgba(15,18,21,.82)'; x.beginPath(); x.roundRect(0, 0, w, 96, 24); x.fill(); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, 51);
  const tx = new T3D.CanvasTexture(c); tx.colorSpace = T3D.SRGBColorSpace; const sp = new T3D.Sprite(new T3D.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); sp.scale.set(s * w / 96, s, 1); sp.renderOrder = 9; sp.userData.lbl = 1; return sp;
}
function g3Arrow(col, w = 0.07) {                                          /* jednotková šipka podél +x; délka přes set(len) */
  const g = new T3D.Group(), m = g3Mat(col, { m: 0.1, r: 0.6 }), sh = new T3D.Mesh(new T3D.CylinderGeometry(w, w, 1, 12), m), hd = new T3D.Mesh(new T3D.ConeGeometry(w * 2.6, w * 6, 18), m); sh.rotation.z = hd.rotation.z = -g3PI / 2; g.add(sh, hd);
  g.set = (len, ang, from) => { const L = Math.max(0.001, Math.abs(len)); g.visible = L > 0.03; const h = Math.min(w * 6, L * 0.6); sh.scale.y = Math.max(0.001, L - h); sh.position.x = (L - h) / 2; hd.scale.setScalar(h / (w * 6)); hd.position.x = L - h / 2; if (ang != null) g.rotation.z = ang + (len < 0 ? g3PI : 0); if (from) g.position.copy(from); };
  g.mat = m; return g;
}
const g3Pts = p => new T3D.Shape(p.map(q => new T3D.Vector2(q[0], q[1])));
const g3Ex = (sh, d, seg = 24) => { const g = new T3D.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: seg }); g.translate(0, 0, -d / 2); return g; };
const g3Arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; });
const g3Sector = (r1, r2, a0, a1, n = 16) => g3Pts([...g3Arc(r2, a0, a1, n), ...g3Arc(r1, a1, a0, n)]);
/* plech statoru s drážkami; výřez = chybějící čtvrtina 0–90° */
function g3Slotted(Ro, Ri, rs, n, hw, cut) {
  const a0 = cut ? g3PI / 2 : 0, a1 = g3TAU, inn = [], p = g3TAU / n;
  for (let k = Math.round(a0 / p); k < n; k++) { const c = (k + 0.5) * p, da = Math.asin(hw / Ri), db = Math.asin(hw / rs); inn.push(...g3Arc(Ri, k * p, c - da, 3), [rs * Math.cos(c - db), rs * Math.sin(c - db)], [rs * Math.cos(c + db), rs * Math.sin(c + db)], ...g3Arc(Ri, c + da, (k + 1) * p, 3)); }
  if (cut) return g3Pts([...g3Arc(Ro, a0, a1, 64), ...inn.reverse()]);
  const s = g3Pts(g3Arc(Ro, 0, g3TAU, 96).slice(0, -1)); s.holes.push(new T3D.Path(inn.slice(0, -1).map(q => new T3D.Vector2(q[0], q[1])))); return s;
}
/* barevný pás indukce ve vzduchové mezeře (válec + čelní mezikruží) */
function g3Gap(g, r, len, r1, r2, zf) {
  const n = 72, pos = [], col = [], idx = [];
  const quad = (a, b, c, d) => { const i = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let q = 0; q < 4; q++) col.push(1, 0, 0, 0); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (let k = 0; k < n; k++) { const a = k * g3TAU / n, b = (k + 1) * g3TAU / n, P = (q, w, z) => [q * Math.cos(w), q * Math.sin(w), z]; quad(P(r, a, -len / 2), P(r, b, -len / 2), P(r, b, len / 2), P(r, a, len / 2)); quad(P(r1, a, zf), P(r2, a, zf), P(r2, b, zf), P(r1, b, zf)); }
  const geo = new T3D.BufferGeometry(); geo.setAttribute('position', new T3D.Float32BufferAttribute(pos, 3)); const ca = new T3D.Float32BufferAttribute(col, 4); geo.setAttribute('color', ca); geo.setIndex(idx);
  const m = new T3D.Mesh(geo, new T3D.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T3D.DoubleSide, depthWrite: false })); m.renderOrder = 2; g.add(m);
  m.set = B => { const k = g3c1(); for (let i = 0; i < n; i++) { const b = B((i + 0.5) * g3TAU / n), c = b >= 0 ? k.pos : k.neg, al = Math.min(1, Math.abs(b)); for (let q = 0; q < 8; q++) ca.setXYZW(i * 8 + q, c.r, c.g, c.b, q < 4 ? al * 0.55 : al * 0.95); } ca.needsUpdate = true; };
  return m;
}
function g3Tube(pts, r, mat, seg = 26) { return new T3D.Mesh(new T3D.TubeGeometry(new T3D.CatmullRomCurve3(pts), seg, r, 7, false), mat); }

/* ---------- správce ---------- */
function g3Init() {
  if (G3.r || G3.bad) return !G3.bad;
  try {
    const cv = document.createElement('canvas'); G3.r = new T3D.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
    G3.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); G3.r.outputColorSpace = T3D.SRGBColorSpace; G3.r.toneMapping = T3D.ACESFilmicToneMapping; G3.r.toneMappingExposure = 1.05;
    const pm = new T3D.PMREMGenerator(G3.r); G3.env = pm.fromScene(new T3D.RoomEnvironment(), 0.04).texture; pm.dispose();
    G3.io = new IntersectionObserver(es => { G3.vis = es[es.length - 1].isIntersecting; if (G3.vis) g3Kick(); });
    G3.ro = new ResizeObserver(() => g3Size());
  } catch (e) { G3.bad = true; G3.err = String(e.stack || e); G3.r = null; }
  return !G3.bad;
}
function g3Drop() { const v = G3.v; if (!v) return; G3.v = null; G3.io.disconnect(); G3.ro.disconnect(); v.ctl.dispose(); v.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
/* def: { key, cam:[x,y,z], tgt, opts:[[klíč, popis, výchozí]], ex: true (rozložení), build(root, st) → api { apply(st), frame(dt) → bool, info() }, note, playback } */
const G3ST = {};
function g3Mount(host, def) {
  if (!host) return; g3Drop();
  if (!g3Init()) { host.innerHTML = '<p class="g3no">3D zobrazení potřebuje WebGL, který tento prohlížeč nebo zařízení nemá zapnutý. Výpočet, grafy a 2D řezy fungují i bez něj.</p>'; return; }
  const st = G3ST[def.key] = G3ST[def.key] || Object.fromEntries([...(def.opts || []).map(o => [o[0], o[2]]), ['lbl', true], ['ex', 0]]);
  host.innerHTML = `<div class="g3"><div class="g3c"><div class="g3info" aria-live="off"></div><div class="g3zoom"><button type="button" class="btn" data-g3z="0.82" aria-label="Přiblížit">+</button><button type="button" class="btn" data-g3z="1.22" aria-label="Oddálit">−</button><button type="button" class="btn" data-g3z="0" aria-label="Výchozí pohled">⟲</button></div></div>
${def.pb ? `<div class="g3pb"><button type="button" class="btn" data-g3pp aria-label="Přehrát nebo zastavit">❚❚</button><input type="range" min="0" max="1000" value="0" data-g3t aria-label="Čas simulace"><span class="g3tm"></span></div>` : ''}
<div class="g3bar">${(def.opts || []).map(([k, t]) => `<label class="chk"><input type="checkbox" data-g3o="${k}"${st[k] ? ' checked' : ''}><span>${t}</span></label>`).join('')}<label class="chk"><input type="checkbox" data-g3o="lbl"${st.lbl ? ' checked' : ''}><span>popisky</span></label>${def.ex ? `<label class="g3ex"><span>rozložit stroj</span><input type="range" min="0" max="1" step="0.02" value="${st.ex}" data-g3ex></label>` : ''}</div>
<p class="note">${sub(def.note || '')} <span class="g3hint">Tažením otáčíte, tlačítky + a − přibližujete.</span></p></div>`;
  const box = host.querySelector('.g3c'), scene = new T3D.Scene(); scene.environment = G3.env; scene.environmentIntensity = 0.55;
  scene.add(new T3D.HemisphereLight(0xffffff, 0x8894a0, 0.9)); const dl = new T3D.DirectionalLight(0xffffff, 1.9); dl.position.set(5, 7, 8); scene.add(dl);
  const cam = new T3D.PerspectiveCamera(32, 1.4, 0.1, 100), tg = def.tgt || [0, 0, 0]; cam.position.set(...def.cam);
  G3.r.domElement.setAttribute('aria-label', def.aria || 'Trojrozměrný model'); G3.r.domElement.setAttribute('role', 'img'); box.prepend(G3.r.domElement);
  const ctl = new T3D.OrbitControls(cam, G3.r.domElement); ctl.target.set(...tg); ctl.enableZoom = false; ctl.enablePan = false; ctl.minDistance = 3; ctl.maxDistance = 30; ctl.update(); G3.r.domElement.style.touchAction = 'pan-y';
  const root = new T3D.Group(); scene.add(root);
  const v = G3.v = { host, box, def, st, scene, cam, ctl, root, dirty: true, t: 0, play: true, info: host.querySelector('.g3info') };
  v.api = def.build(root, st, v); g3Apply(v); ctl.addEventListener('change', () => { v.dirty = true; g3Kick(); });
  G3.vis = true; G3.io.observe(box); G3.ro.observe(box); g3Size(); g3Kick(); return v;
}
function g3Apply(v) { if (v.api.apply) v.api.apply(v.st); v.root.traverse(o => { if (o.userData.lbl) o.visible = v.st.lbl && !o.userData.off; if (o.userData.ex) o.position.z = (o.userData.z0 || 0) + o.userData.ex * v.st.ex; }); v.dirty = true; g3Kick(); }
function g3Size() { const v = G3.v; if (!v) return; const w = v.box.clientWidth, h = v.box.clientHeight; if (!w || !h) return; G3.r.setSize(w, h, false); v.cam.aspect = w / h; v.cam.fov = w / h < 1.15 ? 32 * Math.min(1.5, 1.15 / (w / h)) : 32; v.cam.updateProjectionMatrix(); v.dirty = true; g3Kick(); }
function g3Kick() { if (!G3.raf && !G3.stop) { G3.raf = requestAnimationFrame(g3Loop); } }
function g3Frame(dt) { const v = G3.v; if (!v) return false; const run = v.api.frame(dt, v) !== false; if (run || v.dirty) { v.dirty = false; G3.r.render(v.scene, v.cam); if (v.api.info) { const h = v.api.info(v); if (h !== v.ih) v.info.innerHTML = v.ih = h; } } return run; }
G3.frame = g3Frame;
function g3Loop(ts) {
  G3.raf = 0; const v = G3.v; if (!v || !v.host.isConnected) { G3.last = 0; if (v) g3Drop(); return; }
  if ((!G3.vis && !(OB.vis1 && v.host.id === 'sim3-h')) || document.hidden) { G3.last = 0; return; }
  const dt = G3.last ? Math.min(0.05, (ts - G3.last) / 1000) : 0.016; G3.last = ts;
  if (g3Frame(dt)) g3Kick(); else G3.last = 0;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) g3Kick(); });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-g3z]'), v = G3.v; if (!v) return;
  if (z) { const f = +z.dataset.g3z; if (f) { const d = v.cam.position.clone().sub(v.ctl.target); d.setLength(clamp(d.length() * f, 3, 30)); v.cam.position.copy(v.ctl.target).add(d); } else { v.cam.position.set(...v.def.cam); v.ctl.target.set(...(v.def.tgt || [0, 0, 0])); } v.ctl.update(); v.dirty = true; g3Kick(); return; }
  if (e.target.closest('[data-g3pp]')) { v.play = !v.play; if (v.play && v.t >= 1) v.t = 0; g3PBtn(v); if (v.play) g3Kick(); else setCursor(null); }
});
const g3PBtn = v => { const b = v.host.querySelector('[data-g3pp]'); if (b) b.textContent = v.play ? '❚❚' : '▶'; obBtn(); };
document.addEventListener('input', e => {
  const v = G3.v, t = e.target; if (!v || !t.dataset) return;
  if ('g3ex' in t.dataset) { v.st.ex = +t.value; g3Apply(v); }
  else if ('g3t' in t.dataset) { v.t = +t.value / 1000; v.play = false; g3PBtn(v); v.dirty = true; v.seek = true; g3Kick(); }
});
document.addEventListener('change', e => { const v = G3.v, k = e.target.dataset && e.target.dataset.g3o; if (v && k) { v.st[k] = e.target.checked; g3Apply(v); } });

/* ---------- díly strojů ---------- */
const g3L = 3;                                                             /* délka svazku */
function g3Shaft(g, len = 5.4, r = 0.24, z = 0.1) { const m = new T3D.Mesh(new T3D.CylinderGeometry(r, r, len, 28), g3Mat(G3C.shaft, { m: 0.8, r: 0.25 })); m.rotation.x = g3PI / 2; m.position.z = z; g.add(m); g3Add(g, new T3D.BoxGeometry(0.09, 0.09, 0.7), g3Mat(G3C.dark), 0, r, z + len / 2 - 0.4); return m; }
function g3House(g) {                                                      /* kostra s žebry, patkami a svorkovnicí; dvě provedení (s výřezem / bez) */
  const mk = cut => { const h = new T3D.Group(), m = g3Mat(G3C.house, { m: 0.2, r: 0.55, d: 1 }), a0 = cut ? g3PI / 2 : 0; h.add(new T3D.Mesh(g3Ex(cut ? g3Sector(2.5, 2.66, a0, g3TAU, 72) : (() => { const s = g3Pts(g3Arc(2.66, 0, g3TAU, 72).slice(0, -1)); s.holes.push(new T3D.Path(g3Arc(2.5, 0, g3TAU, 72).slice(0, -1).map(q => new T3D.Vector2(...q)))); return s; })(), g3L + 1.6), m));
    for (let k = 0; k < 36; k++) { const a = (k + 0.5) * g3TAU / 36; if (a < a0 || (a > 4.2 && a < 5.2)) continue; g3Add(h, new T3D.BoxGeometry(0.2, 0.05, g3L + 1.2), m, 2.75 * Math.cos(a), 2.75 * Math.sin(a), 0, a); }
    for (const s of [-1, 1]) g3Add(h, new T3D.BoxGeometry(0.7, 0.35, g3L + 0.6), m, s * 1.7, -2.72, 0); if (!cut) g3Add(h, new T3D.BoxGeometry(1.3, 0.5, 1.2), m, 0, 2.95, 0.3); return h; };
  const f = mk(false), c = mk(true); g.add(f, c); return { f, c };
}
/* trojfázový stator 24 drážek, 2p = 4 */
function g3ACStator(g) {
  const iron = [false, true].map(cut => g3Add(g, g3Ex(g3Slotted(2.48, 1.68, 2.24, NS, 0.105, cut), g3L), g3Mat(G3C.fe, { m: 0.55, r: 0.45 }))), M = {}, E = {};
  for (const p of 'abc') { E[p] = g3Mat(G3C.mid, { m: 0.3 }); M[p + 1] = g3Mat(G3C.mid, { m: 0.3 }); M[p + -1] = g3Mat(G3C.mid, { m: 0.3 }); }
  const bar = new T3D.BoxGeometry(0.44, 0.17, g3L + 0.3), rp = { a: 1.86, b: 2.0, c: 2.14 }, hz = { a: 0.34, b: 0.5, c: 0.66 };
  for (let k = 0; k < NS; k++) {
    const a = (k + 0.5) * g3TAU / NS, [p, sg] = beltOf(2 * a); g3Add(g, bar, M[p + sg], 1.98 * Math.cos(a), 1.98 * Math.sin(a), 0, a);
    if (sg > 0) for (const s of [1, -1]) { const b = a + 6 * g3TAU / NS, z = s * (g3L / 2 + 0.12), d = b - a, h = s * hz[p]; g.add(g3Tube([g3P(1.98, a, z), g3P(rp[p], a + 0.12 * d, z + h * 0.75), g3P(rp[p], a + 0.5 * d, z + h), g3P(rp[p], b - 0.12 * d, z + h * 0.75), g3P(1.98, b, z)], 0.075, E[p])); }
  }
  const gap = g3Gap(g, 1.59, g3L, 1.52, 1.67, g3L / 2 + 0.02), hs = g3House(g), poles = new T3D.Group(); g.add(poles);
  for (let k = 0; k < 4; k++) { const l = g3Label(k % 2 ? 'N' : 'S', '#fff', 0.42, k % 2 ? '#c4240f' : '#1d5d97'); l.position.copy(g3P(1.6, k * g3PI / 2, g3L / 2 + 1.05)); poles.add(l); }
  const lbs = []; for (let k = 0; k < 12; k++) { const a = (2 * k + 1) * g3TAU / NS, [p, sg] = beltOf(2 * (a + 0.01)); const l = g3Label((sg < 0 ? '−' : '') + p.toUpperCase(), '#fff', 0.24, { a: '#c4240f', b: '#8a6400', c: '#1d5d97' }[p]); l.position.copy(g3P(2.34, a, g3L / 2 + 0.25)); g.add(l); lbs.push(l); }
  return { M, E, gap, poles,
    apply(st) { iron[0].visible = !st.cut; iron[1].visible = st.cut; hs.f.visible = st.hou && !st.cut; hs.c.visible = st.hou && st.cut; gap.visible = st.fld; poles.children.forEach(l => { l.userData.off = !st.fld; }); },
    set(ph, B, fa, mag, st) { for (const p of 'abc') { g3SetI(M[p + 1], ph[p], st.phc && p); g3SetI(M[p + -1], -ph[p], st.phc && p); g3SetI(E[p], Math.abs(ph[p]) * (st.phc ? 1 : 0.55), st.phc && p); if (!st.phc) { E[p].color.set(G3C.cu); E[p].emissive.setRGB(0.5 * Math.abs(ph[p]), 0.2 * Math.abs(ph[p]), 0.02); } } if (st.fld) gap.set(B); poles.rotation.z = fa; poles.children.forEach(l => { l.material.opacity = Math.min(1, mag); }); } };
}
function g3Cage(g) {
  const r = new T3D.Group(); g.add(r); const irM = g3Mat(G3C.rot, { m: 0.5, r: 0.5, t: 1 }), ir = new T3D.Mesh(new T3D.CylinderGeometry(1.44, 1.44, g3L, 72), irM); ir.rotation.x = g3PI / 2; r.add(ir);
  const bm = new T3D.MeshStandardMaterial({ metalness: 0.3, roughness: 0.45 }), bars = new T3D.InstancedMesh(new T3D.CylinderGeometry(0.085, 0.085, g3L + 0.24, 12), bm, NB), o = new T3D.Object3D();
  for (let k = 0; k < NB; k++) { o.position.copy(g3P(1.42, k * g3TAU / NB)); o.rotation.x = g3PI / 2; o.updateMatrix(); bars.setMatrixAt(k, o.matrix); bars.setColorAt(k, g3Cur(0)); } r.add(bars);
  const em = g3Mat(0xb9c0c5, { m: 0.6, r: 0.4 }); for (const s of [-1, 1]) g3Add(r, new T3D.TorusGeometry(1.4, 0.13, 12, 60), em, 0, 0, s * (g3L / 2 + 0.16));
  g3Shaft(r); const fan = new T3D.Group(); fan.position.z = -2.35; r.add(fan); for (let k = 0; k < 7; k++) { const b = g3Add(fan, new T3D.BoxGeometry(0.9, 0.05, 0.34), g3Mat(G3C.dark, { m: 0.1 }), 0.75 * Math.cos(k * g3TAU / 7), 0.75 * Math.sin(k * g3TAU / 7), 0, k * g3TAU / 7); b.rotation.x = 0.0; }
  g3Add(r, new T3D.BoxGeometry(0.8, 0.07, 0.03), g3Mat(0xffffff, { m: 0 }), 0.8, 0, g3L / 2 + 0.02);
  return { r, apply(st) { irM.opacity = st.cage ? 0.18 : 1; irM.depthWrite = !st.cage; }, set(th, f) { r.rotation.z = th; for (let k = 0; k < NB; k++) bars.setColorAt(k, g3Cur(f(k * g3TAU / NB + th))); bars.instanceColor.needsUpdate = true; } };
}
function g3Salient(g) {                                                    /* rotor s vyniklými póly, budicí cívky, tlumič, kroužky */
  const r = new T3D.Group(); g.add(r); const fm = g3Mat(G3C.fe2, { m: 0.5 }), cm = [g3Mat(G3C.mid), g3Mat(G3C.mid)]; const hub = new T3D.Mesh(new T3D.CylinderGeometry(0.66, 0.66, g3L, 40), fm); hub.rotation.x = g3PI / 2; r.add(hub);
  for (let k = 0; k < 4; k++) {
    const p = new T3D.Group(); p.rotation.z = k * g3PI / 2; r.add(p); g3Add(p, new T3D.BoxGeometry(0.62, 0.48, g3L), fm, 0.9, 0, 0); p.add(new T3D.Mesh(g3Ex(g3Sector(1.18, 1.5, -34 * DEGR, 34 * DEGR), g3L), fm));
    for (const s of [-1, 1]) g3Add(p, new T3D.BoxGeometry(0.46, 0.2, g3L + 0.2), cm[(k + (s > 0 ? 1 : 0)) % 2], 0.93, s * 0.36, 0); for (const s of [-1, 1]) g3Add(p, new T3D.BoxGeometry(0.46, 0.92, 0.18), g3Mat(G3C.cu), 0.93, 0, s * (g3L / 2 + 0.12));
    for (let q = -2; q <= 2; q++) { const b = new T3D.Mesh(new T3D.CylinderGeometry(0.045, 0.045, g3L + 0.1, 8), g3Mat(G3C.cu)); b.rotation.x = g3PI / 2; b.position.copy(g3P(1.44, q * 0.24)); p.add(b); }
    const l = g3Label(k % 2 ? 'S' : 'N', '#fff', 0.3, k % 2 ? '#1d5d97' : '#c4240f'); l.position.set(1.3, 0, g3L / 2 + 0.12); p.add(l);
  }
  g3Shaft(r, 6.2, 0.24, 0.5); for (const z of [2.35, 2.75]) { const q = new T3D.Mesh(new T3D.CylinderGeometry(0.42, 0.42, 0.2, 40), g3Mat(0xd8a03c, { m: 0.8, r: 0.25 })); q.rotation.x = g3PI / 2; q.position.z = z; r.add(q); g3Add(g, new T3D.BoxGeometry(0.16, 0.5, 0.15), g3Mat(G3C.brush), 0, 0.66, z).userData.ex2 = 1; }
  const l = g3Label('kroužky', '#fff', 0.26); l.position.set(0.1, 1.15, 2.6); g.add(l);
  return { r, set(th, e) { r.rotation.z = th; g3SetI(cm[0], -e); g3SetI(cm[1], e); } };
}
function g3DC(g, ser) {
  const S = new T3D.Group(), R = new T3D.Group(); g.add(S, R); const fm = g3Mat(G3C.fe, { m: 0.5 }), pm = g3Mat(G3C.fe2, { m: 0.5 }), yk = [false, true].map(cut => { const s = cut ? g3Sector(2.12, 2.48, g3PI * 0.44, g3TAU, 80) : (() => { const q = g3Pts(g3Arc(2.48, 0, g3TAU, 80).slice(0, -1)); q.holes.push(new T3D.Path(g3Arc(2.12, 0, g3TAU, 80).slice(0, -1).map(w => new T3D.Vector2(...w)))); return q; })(); return g3Add(S, g3Ex(s, g3L + 0.5), fm); });
  const fc = [g3Mat(G3C.mid), g3Mat(G3C.mid)], fe = g3Mat(G3C.cu);
  for (const t of [1, -1]) {
    const p = new T3D.Group(); p.rotation.z = t > 0 ? 0 : g3PI; S.add(p); g3Add(p, new T3D.BoxGeometry(0.74, 0.5, g3L), pm, 0, 1.94, 0); p.add(new T3D.Mesh(g3Ex(g3Sector(1.66, 1.84, 35 * DEGR, 145 * DEGR, 24), g3L), pm));
    for (const s of [-1, 1]) g3Add(p, new T3D.BoxGeometry(ser ? 0.34 : 0.3, 0.26, g3L + 0.3), fc[s > 0 ? 1 : 0], s * 0.56, 1.98, 0); for (const s of [-1, 1]) g3Add(p, new T3D.BoxGeometry(1.4, 0.26, 0.26), fe, 0, 1.98, s * (g3L / 2 + 0.26));
    const l = g3Label(t > 0 ? 'N' : 'S', '#fff', 0.4, t > 0 ? '#c4240f' : '#1d5d97'); l.position.set(0, t * 1.74, g3L / 2 + 0.5); S.add(l);
  }
  const gap = g3Gap(S, 1.585, g3L, 1.52, 1.65, g3L / 2 + 0.02);
  const ir = new T3D.Mesh(g3Ex(g3Slotted(0.3, 0.2, 0.25, 8, 0.01, false), g3L), g3Mat(G3C.rot, { m: 0.45 })); ir.visible = false; const cyl = new T3D.Mesh(new T3D.CylinderGeometry(1.36, 1.36, g3L, 60), g3Mat(G3C.rot, { m: 0.45 })); cyl.rotation.x = g3PI / 2; R.add(cyl);
  const cond = new T3D.InstancedMesh(new T3D.BoxGeometry(0.24, 0.16, g3L + 0.2), new T3D.MeshStandardMaterial({ metalness: 0.3, roughness: 0.45 }), NS), o = new T3D.Object3D(); for (let k = 0; k < NS; k++) { const a = (k + 0.5) * g3TAU / NS; o.position.copy(g3P(1.38, a)); o.rotation.set(0, 0, a); o.updateMatrix(); cond.setMatrixAt(k, o.matrix); cond.setColorAt(k, g3Cur(0)); } R.add(cond);
  const zc = 2.35, seg = [], rm = g3Mat(G3C.cu, { m: 0.6, r: 0.35 }); for (let k = 0; k < NS; k++) { const m = g3Mat(G3C.cu, { m: 0.75, r: 0.28 }); g3Add(R, g3Ex(g3Sector(0.5, 0.9, k * g3TAU / NS + 0.018, (k + 1) * g3TAU / NS - 0.018, 3), 0.8), m, 0, 0, zc); seg.push(m); const a = (k + 0.5) * g3TAU / NS; R.add(g3Tube([g3P(1.38, a, g3L / 2 + 0.08), g3P(1.2, a, g3L / 2 + 0.3), g3P(0.92, a, zc - 0.36)], 0.045, rm, 8)); }
  for (let k = 0; k < NS; k += 1) { const a = (k + 0.5) * g3TAU / NS, b = a + g3PI * 0.96; if (k % 2) continue; const z = -g3L / 2 - 0.08; R.add(g3Tube([g3P(1.38, a, z), g3P(1.0, a + 0.5, z - 0.3 - (k % 4) * 0.05), g3P(1.0, b - 0.5, z - 0.3 - (k % 4) * 0.05), g3P(1.38, b, z)], 0.04, rm, 14)); }
  g3Shaft(R, 6.2, 0.22, 0.3); g3Add(R, new T3D.BoxGeometry(0.1, 0.5, 0.04), g3Mat(0xffffff, { m: 0 }), 0, 1.0, -g3L / 2 - 0.03);
  const br = [1, -1].map(s => { const b = new T3D.Group(); g3Add(b, new T3D.BoxGeometry(0.42, 0.26, 0.5), g3Mat(G3C.brush, { m: 0.1 }), s * 1.12, 0, zc); g3Add(b, new T3D.BoxGeometry(0.3, 0.4, 0.62), g3Mat(0xc7a252, { m: 0.7 }), s * 1.42, 0, zc); S.add(b); const l = g3Label(s > 0 ? '+' : '−', '#fff', 0.34, s > 0 ? '#c4240f' : '#1d5d97'); l.position.set(s * 1.85, 0, zc); S.add(l); return b; });
  void br; const lc = g3Label('komutátor', '#fff', 0.26); lc.position.set(-1.5, -0.75, zc + 0.3); S.add(lc);
  const res = g3Arrow(0xf2f4f6, 0.055); res.position.z = 2.95; S.add(res);
  return { S, R, apply(st) { yk[0].visible = !st.cut; yk[1].visible = st.cut; gap.visible = st.fld; res.userData.on = st.fld; },
    set(s, st) { R.rotation.z = s.th; g3SetI(fc[0], -s.iff); g3SetI(fc[1], s.iff); fe.emissive.setRGB(0.45 * Math.abs(s.iff), 0.18 * Math.abs(s.iff), 0.02);
      for (let k = 0; k < NS; k++) { const a = s.th + (k + 0.5) * g3TAU / NS, sn = Math.sin(a), d = Math.asin(Math.min(1, Math.abs(sn))); cond.setColorAt(k, g3Cur(-Math.sign(sn) * Math.min(1, d / (10 * DEGR)) * s.ia)); const on = Math.abs(Math.sin(a)) < Math.sin(9 * DEGR); seg[k].emissive.setHex(on ? 0xffa31a : 0); seg[k].emissiveIntensity = on ? Math.min(1, 0.25 + Math.abs(s.ia)) : 0; } cond.instanceColor.needsUpdate = true;
      const kr = 0.35 * s.ia * 1.2; if (st.fld) gap.set(g3DCB(s.iff, kr)); res.set(st.fld ? 1.25 * Math.hypot(s.iff, kr) : 0, Math.atan2(-s.iff, -kr)); } };
}
/* rozložení indukce DC stroje: hlavní póly + reakce kotvy (stejné jako ve 2D řezu) */
const g3DCB = (flux, kr) => th => { const ft = Math.abs(((th - g3PI / 2 + g3PI) % g3TAU + g3TAU) % g3TAU - g3PI), fb = g3PI - ft, D = DEGR; const sh = ft < 55 * D ? 1 : ft < 65 * D ? (65 * D - ft) / (10 * D) : fb < 55 * D ? -1 : fb < 65 * D ? -(65 * D - fb) / (10 * D) : 0; const tri = 1 - 2 * Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) / g3PI; return flux * sh - kr * tri * (0.35 + 0.65 * Math.abs(sh)); };

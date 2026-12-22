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
    const cv = document.createElement('canvas'); G3.r = new T3D.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    G3.r.setPixelRatio(G3.pr = Math.min(window.devicePixelRatio || 1, 1.5)); G3.r.outputColorSpace = T3D.SRGBColorSpace; G3.r.toneMapping = T3D.ACESFilmicToneMapping; G3.r.toneMappingExposure = 1.05; G3.r.localClippingEnabled = true;
    const pm = new T3D.PMREMGenerator(G3.r); G3.env = pm.fromScene(new T3D.RoomEnvironment(), 0.04).texture; pm.dispose();
    G3.io = new IntersectionObserver(es => { G3.vis = es[es.length - 1].isIntersecting; if (G3.vis) g3Kick(); });
    G3.ro = new ResizeObserver(() => g3Size());
  } catch (e) { G3.bad = true; G3.err = String(e.stack || e); G3.r = null; }
  return !G3.bad;
}
function g3Drop() { const v = G3.v; if (!v) return; G3.v = null; G3.io.disconnect(); G3.ro.disconnect(); v.ctl.dispose(); document.documentElement.classList.remove('g3lock'); v.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== G3.gh && o.material !== G3.hlm) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
/* def: { key, cam:[x,y,z], tgt, opts:[[klíč, popis, výchozí]], ex: true (rozložení), build(root, st) → api { apply(st), frame(dt) → bool, info() }, note, playback } */
const G3ST = {};
function g3Mount(host, def) {
  if (!host || host !== (G3.v && G3.v.host)) G3.hi = false; g3QL(); G3.skip = 6; G3.n = 0; G3.ema = 0; G3.acc = 0;
  if (!host) return; g3Drop();
  if (!g3Init()) { host.innerHTML = '<p class="g3no">3D zobrazení potřebuje WebGL, který tento prohlížeč nebo zařízení nemá zapnutý. Výpočet, grafy a 2D řezy fungují i bez něj.</p>'; return; }
  const st = G3ST[def.key] = G3ST[def.key] || Object.fromEntries([...(def.opts || []).map(o => [o[0], o[2]]), ['lbl', true], ['ex', 0]]);
  host.innerHTML = `<div class="g3"><div class="g3c"><div class="g3info" aria-live="off"></div><div class="g3tip" hidden></div><div class="g3zoom"><button type="button" class="btn" data-g3x="1" aria-label="Prohlídka přes celou obrazovku" title="Prohlídka po dílech">⛶</button><button type="button" class="btn" data-g3z="0.82" aria-label="Přiblížit">+</button><button type="button" class="btn" data-g3z="1.22" aria-label="Oddálit">−</button><button type="button" class="btn" data-g3z="0" aria-label="Výchozí pohled">⟲</button></div></div><aside class="g3side" aria-label="Prohlídka stroje" hidden></aside><p class="g3pick note" hidden></p>
${def.pb ? `<div class="g3pb"><button type="button" class="btn" data-g3pp aria-label="Přehrát nebo zastavit">❚❚</button><input type="range" min="0" max="1000" value="0" data-g3t aria-label="Čas simulace"><span class="g3tm"></span><label>Rychlost <select data-g3sp>${[0.02, 0.05, 0.1, 0.25, 0.5, 1, 2].map(x => `<option value="${x}"${x === OB.sp ? ' selected' : ''}>${fmt(x, x < 0.1 ? 2 : x < 1 && x !== 0.5 ? (x === 0.25 ? 2 : 1) : x === 0.5 ? 1 : 0)}×</option>`).join('')}</select></label></div>` : ''}
<div class="g3bar">${(def.opts || []).map(([k, t]) => `<label class="chk"><input type="checkbox" data-g3o="${k}"${st[k] ? ' checked' : ''}><span>${t}</span></label>`).join('')}<label class="chk"><input type="checkbox" data-g3o="lbl"${st.lbl ? ' checked' : ''}><span>popisky</span></label><label class="g3ex g3q"><span>kvalita</span><select data-g3q aria-label="Kvalita 3D"><option value="auto"${G3.qs === 'auto' ? ' selected' : ''}>automaticky</option><option value="hi"${G3.qs === 'hi' ? ' selected' : ''}>vysoká</option><option value="lo"${G3.qs === 'lo' ? ' selected' : ''}>rychlá</option></select></label>${def.ex ? `<label class="g3ex"><span>rozložit stroj</span><input type="range" min="0" max="1" step="0.02" value="${st.ex}" data-g3ex></label>` : ''}</div>
<p class="note">${sub(def.note || '')} <span class="g3hint">Tažením otáčíte, kliknutím na díl zjistíte, co to je. Tlačítko ⛶ otevře podrobnou prohlídku s průvodcem, řezem a rozložením.</span></p></div>`;
  const box = host.querySelector('.g3c'), scene = new T3D.Scene(); scene.environment = G3.env; scene.environmentIntensity = 0.55;
  const hl = new T3D.HemisphereLight(0xffffff, 0x8894a0, 0.9); scene.add(hl); const dl = new T3D.DirectionalLight(0xffffff, 1.9); dl.position.set(5, 7, 8); scene.add(dl);
  const cam = new T3D.PerspectiveCamera(32, 1.4, 0.1, 100), tg = def.tgt || [0, 0, 0]; cam.position.set(...def.cam);
  G3.r.domElement.setAttribute('aria-label', def.aria || 'Trojrozměrný model'); G3.r.domElement.setAttribute('role', 'img'); box.prepend(G3.r.domElement);
  const ctl = new T3D.OrbitControls(cam, G3.r.domElement); ctl.target.set(...tg); ctl.enableZoom = false; ctl.enablePan = false; ctl.minDistance = 3; ctl.maxDistance = 30; ctl.update(); G3.r.domElement.style.touchAction = 'pan-y';
  const root = new T3D.Group(); scene.add(root);
  const v = G3.v = { host, box, def, st, scene, cam, ctl, root, dirty: true, t: 0, play: true, hid: new Set(), mode: 'all', dl, hl, info: host.querySelector('.g3info') };
  v.api = def.build(root, st, v); v.caps = g3Caps(root); g3Ground(v); if (G3.lite) g3Lite(true); G3.r.clippingPlanes = []; G3.r.shadowMap.enabled = false; document.documentElement.classList.remove('g3lock'); g3Apply(v); ctl.addEventListener('change', () => { v.dirty = true; g3Kick(); });
  G3.vis = true; G3.io.observe(box); G3.ro.observe(box); g3Size(); g3Kick(); return v;
}
function g3Apply(v) { if (v.api.apply) v.api.apply(v.st); v.root.traverse(o => { if (o.userData.lbl) o.visible = v.st.lbl && !o.userData.off && !(v.st.hou && v.st.fsh && !v.st.cut && v.st.ex < 0.15); if (o.userData.ex) o.position.z = (o.userData.z0 || 0) + o.userData.ex * v.st.ex; if (o.userData.ey) o.position.y = (o.userData.y0 || 0) + o.userData.ey * v.st.ex; }); if (v.caps) v.caps(v.clip); v.dirty = true; g3Kick(); }
function g3Size(quiet) { const v = G3.v; if (!v) return; const w = v.box.clientWidth, h = v.box.clientHeight; if (!w || !h) return; G3.r.setSize(w, h, false); v.cam.aspect = w / h; v.cam.fov = w / h < 1.15 ? 32 * Math.min(1.5, 1.15 / (w / h)) : 32; v.cam.updateProjectionMatrix(); if (quiet === 1) return; v.dirty = true; g3Kick(); }
function g3Kick() { if (!G3.raf && !G3.stop ) { G3.raf = requestAnimationFrame(g3Loop); } }
/* plynulost: 3D běží 30 snímků/s (při otáčení myší 60). Když to grafika nestíhá, rozlišení klesá po malých krocích a po zastavení se vždy dokreslí ostrý snímek. */
const G3B = () => Math.min(window.devicePixelRatio || 1, 1.5);
function g3Res(k) { const p = Math.max(0.5, G3B() * k); if (Math.abs((G3.pr || 0) - p) < 0.01) return; G3.pr = p; G3.r.setPixelRatio(p); if (G3.v) g3Size(1); }
function g3Pace(raf) {
  if (!(raf > 0 && raf < 1500)) return; if ((G3.skip = (G3.skip || 0) - 1) > 0) return; G3.acc = (G3.acc || 0) + raf; G3.ema = G3.ema ? G3.ema * 0.9 + raf * 0.1 : raf; G3.n = (G3.n || 0) + 1; const k = G3.sc || 1; if (G3.n < 25 && !(G3.acc > 1400 && G3.n > 3)) return; G3.acc = 0;
  if (G3.ema > 40 && G3.qs !== 'hi') { G3.n = 0; G3.ema = 0; if (G3.v && G3.v.sh) { G3.v.sh = false; g3Shadow(G3.v, false); g3Side(G3.v); return; } if (!G3.lite) { g3Lite(true); g3QS(); return; } if (k > 0.66) { G3.sc = Math.max(0.65, k * 0.88); G3.dn = (G3.dn || 0) + 1; g3QS(); } else if (G3.gap !== 66) G3.gap = 66; }
  else if (G3.ema < 20 && k < 1 && G3.qs !== 'lo' && G3.n > 300 && (G3.dn || 0) < 5) { G3.n = 0; G3.sc = Math.min(1, k * 1.1); }
}
/* kvalita: auto = lehčí materiály a pak rozlišení podle skutečné rychlosti; volba i zjištěná úroveň se pamatují */
function g3QS() { try { localStorage.setItem('zpo-3d', JSON.stringify({ qs: G3.qs, lite: !!G3.lite, sc: G3.sc || 1, d: Date.now() })); } catch (e) {} }
function g3QL() { if (G3.qs) return; G3.qs = 'auto'; try { const q = JSON.parse(localStorage.getItem('zpo-3d') || 'null'); if (q) { G3.qs = q.qs || 'auto'; if (G3.qs === 'lo' || (G3.qs === 'auto' && Date.now() - q.d < 6e8)) { G3.lite = !!q.lite; G3.sc = clamp(q.sc || 1, 0.65, 1); } } } catch (e) {} }
/* lehký materiál sdílí barvy s původním, takže zbarvení podle proudu funguje dál */
function g3Lm(m) { if (m.userData.lm) return m.userData.lm; const p = new T3D.MeshPhongMaterial({ map: m.map, vertexColors: m.vertexColors, shininess: 12 + 70 * (1 - m.roughness), specular: new T3D.Color(0xffffff).multiplyScalar(0.06 + 0.3 * m.metalness * (1 - m.roughness)) }); p.color = m.color; p.emissive = m.emissive; for (const k of ['opacity', 'transparent', 'depthWrite', 'side', 'emissiveIntensity', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits']) Object.defineProperty(p, k, { get: () => m[k], set: x => { m[k] = x; } }); p.userData = { ...m.userData, om: m }; m.userData.lm = p; return p; }
function g3Lite(on) { G3.lite = on; const v = G3.v; if (!v) return; const sw = m => { const q = on ? (m.isMeshStandardMaterial ? g3Lm(m) : m) : (m.isMeshPhongMaterial && m.userData.om ? m.userData.om : m); if (q !== m) { q.clippingPlanes = m.clippingPlanes; q.clipIntersection = m.clipIntersection; q.needsUpdate = true; } return q; }; const L = []; v.scene.traverse(o => { if (o.isMesh && !o.userData.cap && !o.userData.hl) L.push(o); }); L.forEach(o => { if (o.material === G3.gh) o.userData.om = sw(o.userData.om); else o.material = sw(o.material); }); v.dl.intensity = on ? 1.7 : 1.9; v.hl.intensity = on ? 1.0 : 0.9; v.dirty = true; g3Kick(); }
function g3Still() { clearTimeout(G3.st); G3.st = setTimeout(() => { const v = G3.v; if (!v || G3.raf || (G3.sc || 1) >= 1) return; g3Res(1); if (G3.vis || G3.stop) { g3Lbls(v); G3.r.render(v.scene, v.cam); } }, 180); }
function g3Frame(dt) { const v = G3.v; if (!v) return false; g3FlyStep(v, dt); if (v.ctl.autoRotate) { v.ctl.update(); v.dirty = true; } const run = v.api.frame(dt, v) !== false || !!v.fly || v.ctl.autoRotate || g3Flash(v, dt); if (run || v.dirty) { v.dirty = false; g3Lbls(v); G3.r.render(v.scene, v.cam); if (v.api.info) { const h = v.api.info(v); if (h !== v.ih) v.info.innerHTML = v.ih = h; } } return run; }
G3.frame = g3Frame;
function g3Loop(ts) {
  G3.raf = 0; const v = G3.v; if (!v || !v.host.isConnected) { G3.last = 0; if (v) g3Drop(); return; }
  if ((!G3.vis && !(OB.vis1 && v.host.id === 'sim3-h')) || document.hidden) { G3.last = 0; G3.prev = 0; return; }
  if (G3.prev) g3Pace(ts - G3.prev); G3.prev = ts;
  if (G3.last && ts - G3.last < (G3.gap || 30) && !v.fly && !v.pd) { G3.raf = requestAnimationFrame(g3Loop); return; }
  const dt = G3.last ? Math.min(0.2, (ts - G3.last) / 1000) : 0.016; G3.last = ts;
  g3Res(G3.sc || 1); const more = g3Frame(dt); if (more) g3Kick(); else { G3.last = 0; G3.prev = 0; g3Still(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) g3Kick(); });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-g3z]'), v = G3.v; if (!v) return;
  if (z) { const f = +z.dataset.g3z; if (f) { const d = v.cam.position.clone().sub(v.ctl.target); d.setLength(clamp(d.length() * f, v.full ? 0.6 : 3, 30)); v.cam.position.copy(v.ctl.target).add(d); } else { v.cam.position.set(...v.def.cam); v.ctl.target.set(...(v.def.tgt || [0, 0, 0])); } v.ctl.update(); v.dirty = true; g3Kick(); return; }
  if (e.target.closest('[data-g3pp]')) { v.play = !v.play; if (v.play && v.t >= 1) v.t = 0; g3PBtn(v); if (v.play) g3Kick(); else { v.seek = true; v.dirty = true; g3Kick(); } }
});
const g3PBtn = v => { const b = v.host.querySelector('[data-g3pp]'); if (b) b.textContent = v.play ? '❚❚' : '▶'; obBtn(); };
document.addEventListener('input', e => {
  const v = G3.v, t = e.target; if (!v || !t.dataset) return;
  if ('g3ex' in t.dataset) { v.st.ex = +t.value; v.host.querySelectorAll('[data-g3ex]').forEach(c => { if (c !== t) c.value = t.value; }); g3Apply(v); }
  else if ('g3t' in t.dataset) { v.t = +t.value / 1000; v.play = false; g3PBtn(v); v.dirty = true; v.seek = true; g3Kick(); }
});
document.addEventListener('change', e => { const v = G3.v, k = e.target.dataset && e.target.dataset.g3o; if (v && k) { v.st[k] = e.target.checked; g3Apply(v); } });

const g3L = 3;                                                             /* délka svazku */
/* rozložení indukce DC stroje: hlavní póly + reakce kotvy (stejné jako ve 2D řezu) */
const g3DCB = (flux, kr, kmp) => th => { const ft = Math.abs(((th - g3PI / 2 + g3PI) % g3TAU + g3TAU) % g3TAU - g3PI), fb = g3PI - ft, D = DEGR; const sh = ft < 55 * D ? 1 : ft < 65 * D ? (65 * D - ft) / (10 * D) : fb < 55 * D ? -1 : fb < 65 * D ? -(65 * D - fb) / (10 * D) : 0; const a = Math.atan2(Math.sin(th), Math.cos(th)), tri = 1 - 2 * Math.abs(a) / g3PI, nz = Math.min(Math.abs(a), g3PI - Math.abs(a)) < 8 * D ? 0.45 * Math.sign(tri) : 0; return flux * sh + kr * (kmp ? 0.06 : 1) * tri * Math.abs(sh) * 1.6 - kr * nz; };

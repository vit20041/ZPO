/* ===== Náhradní schémata k fázorovým diagramům a schémata vinutí pro hodinový úhel ===== */
/* kreslicí sada: prvky obvodu, šipky napětí a proudů; hl = zvýrazněný prvek (právě měněný parametr) */
const EC_COL = ['var(--red)', 'var(--och)', 'var(--blu)'];
const ecF = x => (+x).toFixed(1);
const EC = {
  defs: () => `<defs><marker id="ecaK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ink)"/></marker><marker id="ecaR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--red)"/></marker></defs>`,
  w: (...p) => `<polyline points="${p.map(q => ecF(q[0]) + ',' + ecF(q[1])).join(' ')}" style="fill:none;stroke:var(--ink);stroke-width:1.8;stroke-linejoin:round"/>`,
  st: hl => hl ? 'stroke:var(--blu);stroke-width:3' : 'stroke:var(--ink);stroke-width:2',
  lab: (x, y, t, val, hl, anc = 'middle') => `<text x="${ecF(x)}" y="${ecF(y)}" text-anchor="${anc}" class="b"${hl ? ' style="fill:var(--blu)"' : ''}>${t}</text>` + (val != null ? `<text x="${ecF(x)}" y="${ecF(y + 16)}" text-anchor="${anc}" class="sm"${hl ? ' style="fill:var(--blu)"' : ''}>${val}</text>` : ''),
  /* odpor: obdélník; vert = svisle; (x, y) střed */
  R(x, y, vert, t, val, hl, side = 1) {
    const [w, h] = vert ? [16, 44] : [44, 16];
    let g = `<rect x="${ecF(x - w / 2)}" y="${ecF(y - h / 2)}" width="${w}" height="${h}" style="fill:var(--panel);${EC.st(hl)}"/>`;
    return g + (vert ? EC.lab(x + side * 14, y - 2, t, val, hl, side > 0 ? 'start' : 'end') : EC.lab(x, y - 16, t, null, hl) + (val != null ? `<text x="${ecF(x)}" y="${ecF(y + 26)}" text-anchor="middle" class="sm"${hl ? ' style="fill:var(--blu)"' : ''}>${val}</text>` : ''));
  },
  /* indukčnost: čtyři oblouky */
  L(x, y, vert, t, val, hl, side = 1) {
    const n = 4, r = 6, len = 2 * r * n; let d = '';
    if (vert) { d = `M${ecF(x)} ${ecF(y - len / 2)}`; for (let i = 0; i < n; i++) d += `a${r} ${r} 0 0 1 0 ${2 * r}`; }
    else { d = `M${ecF(x - len / 2)} ${ecF(y)}`; for (let i = 0; i < n; i++) d += `a${r} ${r} 0 0 1 ${2 * r} 0`; }
    const g = `<path d="${d}" style="fill:none;${EC.st(hl)}"/>`;
    return g + (vert ? EC.lab(x + side * 16, y - 2, t, val, hl, side > 0 ? 'start' : 'end') : EC.lab(x, y - 14, t, null, hl) + (val != null ? `<text x="${ecF(x)}" y="${ecF(y + 22)}" text-anchor="middle" class="sm"${hl ? ' style="fill:var(--blu)"' : ''}>${val}</text>` : ''));
  },
  /* zdroj (kruh s ~) */
  S(x, y, t, val, hl, side = -1) { return `<circle cx="${x}" cy="${y}" r="18" style="fill:var(--panel);${EC.st(hl)}"/><text x="${x}" y="${y + 6}" text-anchor="middle" style="font-size:20px">~</text>` + EC.lab(x + side * 26, y - 4, t, val, hl, side > 0 ? 'start' : 'end'); },
  T: (x, y) => `<circle cx="${ecF(x)}" cy="${ecF(y)}" r="4.5" style="fill:var(--panel);stroke:var(--ink);stroke-width:1.8"/>`,
  N: (x, y) => `<circle cx="${ecF(x)}" cy="${ecF(y)}" r="3.6" style="fill:var(--ink)"/>`,
  /* šipka napětí (černá, tenká) */
  U: (x1, y1, x2, y2, t, val, hl, anc = 'end', dx = -8) => `<line x1="${ecF(x1)}" y1="${ecF(y1)}" x2="${ecF(x2)}" y2="${ecF(y2)}" style="stroke:${hl ? 'var(--blu)' : 'var(--ink)'};stroke-width:1.3" marker-end="url(#ecaK)"/>` + EC.lab((x1 + x2) / 2 + dx, (y1 + y2) / 2, t, val, hl, anc),
  /* šipka proudu na vodiči (červená) */
  I(x, y, dir, t, val, dy = -15) {
    const d = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] }[dir], a = [x - d[0] * 9, y - d[1] * 9], b = [x + d[0] * 9, y + d[1] * 9];
    const tx = d[0] ? x : x + 12, ty = d[0] ? y + dy : y + 4;
    return `<line x1="${ecF(a[0])}" y1="${ecF(a[1])}" x2="${ecF(b[0])}" y2="${ecF(b[1])}" style="stroke:var(--red);stroke-width:2.4" marker-end="url(#ecaR)"/><text x="${ecF(tx)}" y="${ecF(ty)}" text-anchor="${d[0] ? 'middle' : 'start'}" class="b" style="fill:var(--red)">${t}</text>` + (val != null ? `<text x="${ecF(tx)}" y="${ecF(ty + (d[0] ? -15 : 15))}" text-anchor="${d[0] ? 'middle' : 'start'}" class="sm" style="fill:var(--red)">${val}</text>` : '');
  },
  svg: (W, H, g, label) => `<svg viewBox="0 0 ${W + 40} ${H}" role="img" aria-label="${label}">${EC.defs()}<g transform="translate(34,0)">${g}</g></svg>`
};
const ecV = (x, d = 2, u = '') => fmt(x, d) + (u ? ' ' + u : '');

/* ---------- asynchronní motor: T-schéma ---------- */
function schAM(o) {
  const hl = o.hl, H = k => (hl[k] ? 1 : 0), yT = 58, yB = 222;
  let g = '';
  g += EC.w([40, yT], [88, yT]) + EC.R(112, yT, 0, 'R_1', ecV(o.R1, 3, 'Ω')) + EC.w([134, yT], [166, yT]) + EC.L(190, yT, 0, 'X_1σ', ecV(o.X1, 2, 'Ω')) + EC.w([214, yT], [376, yT]);
  g += EC.N(290, yT) + EC.w([290, yT], [290, 116]) + EC.L(290, 140, 1, 'X_h', ecV(o.Xh, 1, 'Ω'), H('Xh')) + EC.w([290, 164], [290, yB]) + EC.N(290, yB);
  g += EC.L(400, yT, 0, 'X_2σ′', ecV(o.X2, 2, 'Ω')) + EC.w([424, yT], [570, yT], [570, 82]);
  g += EC.R(570, 104, 1, 'R_2′', ecV(o.R2, 3, 'Ω'), H('R2'), -1) + EC.w([570, 126], [570, 148]);
  g += EC.R(570, 172, 1, 'R_2′(1−s)/s', ecV(o.Rm, 2, 'Ω'), H('Rm'), -1) + EC.w([570, 194], [570, yB], [40, yB]);
  g += EC.T(40, yT) + EC.T(40, yB) + EC.U(28, yT + 8, 28, yB - 8, 'U_1', ecV(o.U, 0, 'V'), H('U'));
  g += EC.U(250, yT + 26, 250, yB - 26, 'U_i', ecV(o.Ui, 0, 'V'), 0, 'end', -8);
  g += EC.I(64, yT, 'r', 'I_1', ecV(o.I1, 1, 'A')) + EC.I(290, 90, 'd', 'I_μ', ecV(o.Im, 1, 'A')) + EC.I(480, yT, 'r', 'I_2′', ecV(o.I2, 1, 'A'));
  g += `<text x="310" y="${yB + 34}" text-anchor="middle" class="sm">R₂′/s = R₂′ + R₂′(1−s)/s: na R₂′ se ztrácí s·P_δ, na R₂′(1−s)/s „vzniká“ mechanický výkon ${ecV(o.Pm / 1000, 2, 'kW')}</text>`;
  return EC.svg(660, 270, g, 'Náhradní T-schéma asynchronního motoru');
}

/* ---------- transformátor: zjednodušené a úplné T-schéma ---------- */
function schTR(o) {
  const hl = o.hl, H = k => (hl[k] ? 1 : 0), yT = 58, yB = 250;
  let g = '';
  const load = x => EC.w([x - 40, yT], [x, yT], [x, 104]) + `<rect x="${x - 14}" y="104" width="28" height="72" style="fill:var(--soft);${EC.st(H('Z'))}"/><text x="${x}" y="146" text-anchor="middle" class="b" style="${H('Z') ? 'fill:var(--blu)' : ''}">Z</text>` + EC.lab(x, 202, 'zátěž', 'cos φ₂ = ' + fmt(o.cf, 2) + (o.cap ? ' kap.' : ' ind.'), H('Z')) + EC.w([x, 176], [x, 186]) + EC.w([x, 230], [x, yB], [x - 40, yB]);
  const pm = o.mode === 'p', xr = pm ? 566 : 520;
  if (o.mode !== 's') {
    g += EC.w([40, yT], [88, yT]) + EC.R(110, yT, 0, 'R_1', ecV(o.R1, 4, 'p.j.'), H('Rk')) + EC.w([132, yT], [152, yT]) + EC.L(176, yT, 0, 'X_1σ', ecV(o.X1, 4, 'p.j.'), H('Rk')) + EC.w([200, yT], [pm ? 380 : 356, yT]);
    const z0 = !(o.i0 > 0), vF = z0 ? '∞' : ecV(o.RFe, 0, 'p.j.'), vM = z0 ? '∞' : ecV(o.Xm, 1, 'p.j.');
    g += EC.N(250, yT) + EC.N(320, yT) + EC.w([250, yT], [250, 128]) + EC.R(250, 150, 1, 'R_Fe', vF, H('X0'), -1) + EC.w([250, 172], [250, yB]);
    g += EC.w([320, yT], [320, 126]) + EC.L(320, 150, 1, 'X_μ', vM, H('X0')) + EC.w([320, 174], [320, yB]) + EC.N(250, yB) + EC.N(320, yB);
    g += EC.I(226, yT, 'r', 'I_0', z0 ? '0' : ecV(o.I0, 3, 'p.j.'));
    const iv = (x, t, val, left) => `<line x1="${x}" y1="84" x2="${x}" y2="102" style="stroke:var(--red);stroke-width:2.4" marker-end="url(#ecaR)"/><text x="${left ? x - 9 : x + 9}" y="92" text-anchor="${left ? 'end' : 'start'}" class="b" style="fill:var(--red)">${t}</text><text x="${left ? x - 9 : x + 9}" y="107" text-anchor="${left ? 'end' : 'start'}" class="sm" style="fill:var(--red)">${val}</text>`;
    g += iv(250, 'I_Fe', z0 ? '0' : ecV(o.IFe, 4, ''), 1) + iv(320, 'I_μ', z0 ? '0' : ecV(o.Im, 4, ''), 0);
    g += `<text x="285" y="150" text-anchor="middle" class="b">U_i</text><line x1="285" y1="158" x2="285" y2="214" style="stroke:var(--ink);stroke-width:1.3" marker-end="url(#ecaK)"/><text x="285" y="232" text-anchor="middle" class="sm">${ecV(o.Ui, 3, '')}</text>`;
    if (pm) {
      const r = 45 / 4; let c1 = 'M380 105', c2 = 'M416 105';
      for (let i = 0; i < 4; i++) { c1 += `a${r / 2} ${r / 2} 0 0 1 0 ${r}`; c2 += `a${r / 2} ${r / 2} 0 0 0 0 ${r}`; }
      g += EC.w([380, yT], [380, 105]) + EC.w([380, 150], [380, yB]) + EC.w([416, yT], [416, 105]) + EC.w([416, 150], [416, yB]);
      g += `<path d="${c1}" style="fill:none;stroke:var(--ink);stroke-width:2"/><path d="${c2}" style="fill:none;stroke:var(--ink);stroke-width:2"/><line x1="394" y1="100" x2="394" y2="155" style="stroke:var(--ink);stroke-width:1.6"/><line x1="402" y1="100" x2="402" y2="155" style="stroke:var(--ink);stroke-width:1.6"/>`;
      g += `<circle cx="373" cy="108" r="2.8" style="fill:var(--ink)"/><circle cx="423" cy="108" r="2.8" style="fill:var(--ink)"/><text x="398" y="86" text-anchor="middle" class="b"${H('p') ? ' style="fill:var(--blu)"' : ''}>p : 1</text><text x="426" y="204" class="sm">ideální transf.</text><text x="426" y="218" class="sm"${H('p') ? ' style="fill:var(--blu)"' : ''}>p = ${fmt(o.p, 1)}</text>`;
      g += EC.L(458, yT, 0, 'X_2σ', ecV(o.X2 / o.p / o.p, 6, ''), H('Rk') || H('p')) + EC.w([416, yT], [434, yT]) + EC.w([482, yT], [490, yT]) + EC.R(512, yT, 0, 'R_2', ecV(o.R2 / o.p / o.p, 6, ''), H('Rk') || H('p')) + EC.w([534, yT], [xr, yT]);
      g += EC.T(xr, yT) + EC.T(xr, yB) + load(616) + EC.w([380, yB], [40, yB]) + EC.w([xr, yB], [416, yB]);
    } else {
      g += EC.L(380, yT, 0, 'X_2σ′', ecV(o.X2, 4, 'p.j.'), H('Rk')) + EC.w([404, yT], [420, yT]) + EC.R(442, yT, 0, 'R_2′', ecV(o.R2, 4, 'p.j.'), H('Rk')) + EC.w([464, yT], [520, yT]);
      g += EC.T(520, yT) + EC.T(520, yB) + load(580) + EC.w([520, yB], [40, yB]);
    }
  } else {
    g += EC.w([40, yT], [130, yT]);
    g += EC.N(96, yT) + EC.w([96, yT], [96, 126]) + EC.L(96, 150, 1, 'Z_0', o.i0 > 0 ? 'i₀ = ' + fmt(o.i0, 1) + ' %' : 'i₀ = 0 → ∞', H('X0')) + EC.w([96, 174], [96, yB]) + EC.N(96, yB) + EC.I(96, yT + 26, 'd', 'I_0', null);
    g += EC.R(160, yT, 0, 'R_k', ecV(o.Rk, 4, 'p.j.'), H('Rk')) + EC.w([182, yT], [226, yT]) + EC.L(250, yT, 0, 'X_k', ecV(o.Xk, 4, 'p.j.'), H('Rk')) + EC.w([274, yT], [520, yT]);
    g += EC.T(520, yT) + EC.T(520, yB) + load(580) + EC.w([520, yB], [40, yB]);
  }
  g += EC.T(40, yT) + EC.T(40, yB) + EC.U(28, yT + 8, 28, yB - 8, 'U_1', ecV(o.U1, 3, 'p.j.'));
  g += pm ? EC.U(xr - 12, yT + 8, xr - 12, yB - 8, 'U_2', ecV(1 / o.p, 4, 'p.j.'), 0, 'end', -8) : EC.U(508, yT + 8, 508, yB - 8, 'U_2′', '1 p.j.', 0, 'end', -8);
  g += EC.I(62, yT, 'r', 'I_1', ecV(o.I1, 3, 'p.j.')) + (pm ? EC.I(548, yT, 'r', 'I_2', ecV(o.I2 * o.p, 2, 'p.j.')) : EC.I(o.mode === 't' ? 494 : 400, yT, 'r', 'I_2′', ecV(o.I2, 3, 'p.j.')));
  g += `<text x="330" y="${yB + 34}" text-anchor="middle" class="sm">${pm ? 'Před přepočtem: sekundár za ideálním transformátorem p = N₁/N₂ (hodnoty v p.j. báze primáru)</text><text x="330" y="300" text-anchor="middle" class="sm">R₂ = R₂′/p², X₂σ = X₂σ′/p², U₂ = U₂′/p, I₂ = p·I₂′' : o.mode === 't' ? 'Úplné T-schéma: R₁ = R₂′ = R_k/2, X₁σ = X₂σ′ = X_k/2, příčná větev R_Fe ∥ X_μ z proudu naprázdno.' : 'Zjednodušené schéma: příčná větev posunutá na svorky, podélné prvky sečtené do Z_k = R_k + jX_k.'}</text>`;
  return EC.svg(pm ? 690 : 660, pm ? 312 : 298, g, 'Náhradní schéma transformátoru');
}

/* ---------- synchronní stroj: U_i – jX_d – síť ---------- */
function schSM(o) {
  const hl = o.hl, H = k => (hl[k] ? 1 : 0), yT = 58, yB = 222;
  let g = EC.w([90, 122], [90, yT], [250, yT]) + EC.S(90, 140, 'U_i', ecV(o.E, 2, 'p.j.'), H('E')) + EC.w([90, 158], [90, yB], [470, yB]);
  g += EC.L(280, yT, 0, o.round ? 'jX_d' : 'jX_d, jX_q', o.round ? ecV(o.Xd, 2, 'p.j.') : ecV(o.Xd, 2) + ' / ' + ecV(o.Xq, 2, 'p.j.'), H('Xd')) + EC.w([304, yT], [470, yT]);
  g += EC.T(470, yT) + EC.T(470, yB) + EC.w([470, yT], [560, yT], [560, 122]) + EC.S(560, 140, 'U (síť)', '1 p.j.', 0, 1) + EC.w([560, 158], [560, yB], [470, yB]);
  g += EC.U(456, yT + 10, 456, yB - 10, 'U', null, 0, 'end', -8) + EC.I(400, yT, 'r', 'I', ecV(o.I, 3, 'p.j.') + ', φ = ' + fmt(o.phi, 0) + '°') ;
  g += `<text x="190" y="${yB - 60}" text-anchor="middle" class="sm"${H('d') ? ' style="fill:var(--blu)"' : ''}>U_i předbíhá U o β = ${fmt(o.d, 0)}°</text>`;
  g += `<text x="330" y="${yB + 34}" text-anchor="middle" class="sm">${o.round ? 'Hladký rotor: zdroj U_i (od buzení) za synchronní reaktancí X_d, připojený na tvrdou síť. Generátorová konvence.' : 'Vyniklé póly: jednou reaktancí to nejde, úbytek se dělí na jX_d I_d + jX_q I_q v osách d a q (viz diagram).'}</text>`;
  return EC.svg(660, 270, g, 'Náhradní schéma synchronního stroje');
}

/* ---------- hodinový úhel: zapojení vinutí ---------- */
function hodNet(v) {
  const ph = k => ((k % 3) + 3) % 3, P = [], S = [];
  for (let k = 0; k < 3; k++) P.push({ leg: k, top: 'T' + k, bot: v.pr === 'Y' ? 'N' : v.pr === 'D1' ? 'T' + ph(k + 1) : 'T' + ph(k - 1), dot: 1 });
  const dot = v.pol !== '-';
  if (v.se === 'y' || v.se === 'd1' || v.se === 'd2') for (let k = 0; k < 3; k++) S.push({ leg: k, top: 't' + k, bot: v.se === 'y' ? 'n' : v.se === 'd1' ? 't' + ph(k + 1) : 't' + ph(k - 1), dot });
  else { const o = v.se === 'z1' ? 1 : -1; for (let k = 0; k < 3; k++) { S.push({ leg: k, half: 0, top: 'm' + k, bot: 'n', dot }); S.push({ leg: ph(k + o), half: 1, top: 'm' + k, bot: 't' + k, dot }); } }
  return { P, S, sh: +v.sh };
}
/* vodiče z vývodů cívek do pásu svorek: leads [{node, pts:[[x,y]...] končí na vstupu do pásu}], dir: kam pás vede */
function hodBand(leads, nodes, dir, base, step, termAt, termName, starName) {
  const ids = nodes.filter(n => leads.some(l => l.node === n));
  const xy = (al, d) => dir === 'up' ? [al, base - d] : dir === 'down' ? [al, base + d] : dir === 'left' ? [base - d, al] : [base + d, al];
  let g = '';
  ids.forEach((id, j) => {
    const L = leads.filter(l => l.node === id), d = (j + 1) * step, al = L.map(l => { const p = l.pts[l.pts.length - 1]; return dir === 'up' || dir === 'down' ? p[0] : p[1]; });
    const term = termAt(id); if (term != null) al.push(term);
    const a0 = Math.min(...al), a1 = Math.max(...al);
    L.forEach(l => { const p = l.pts[l.pts.length - 1], q = xy(dir === 'up' || dir === 'down' ? p[0] : p[1], d); g += EC.w(...l.pts, q); });
    if (a1 > a0) g += EC.w(xy(a0, d), xy(a1, d));
    const many = L.length + (term != null ? 1 : 0) > 2;
    if (many) L.forEach(l => { const p = l.pts[l.pts.length - 1]; g += EC.N(...xy(dir === 'up' || dir === 'down' ? p[0] : p[1], d)); });
    if (term != null) {
      const dT = (ids.length + 1) * step + 10, p = xy(term, dT);
      if (many) g += EC.N(...xy(term, d));
      g += EC.w(xy(term, d), p) + EC.T(...p);
      const tp = xy(term, dT + 16); g += `<text x="${ecF(tp[0])}" y="${ecF(tp[1] + 5)}" text-anchor="middle" class="b" style="font-size:16px">${termName(id)}</text>`;
    } else if (starName(id)) { const p = xy(a1 + 14, d); g += `<text x="${ecF(p[0])}" y="${ecF(p[1] + 4)}" text-anchor="start" class="sm">${starName(id)}</text>`; }
  });
  return g;
}
function hodNames(net) { return { T: id => 'ABC'[+id.slice(1)], t: id => 'abc'[(+id.slice(1) - net.sh + 3) % 3] }; }
const hodCoil = (x, y, w, h, k, dotPos, horiz) => {
  let g = `<rect x="${ecF(x - w / 2)}" y="${ecF(y - h / 2)}" width="${w}" height="${h}" rx="5" style="fill:color-mix(in srgb,${EC_COL[k]} 22%,var(--panel));stroke:${EC_COL[k]};stroke-width:2.4"/>`;
  const n = horiz ? Math.round(w / 9) : Math.round(h / 9);
  for (let i = 1; i < n; i++) g += horiz ? `<line x1="${ecF(x - w / 2 + i * w / n)}" y1="${ecF(y - h / 2 + 3)}" x2="${ecF(x - w / 2 + i * w / n)}" y2="${ecF(y + h / 2 - 3)}" style="stroke:${EC_COL[k]};stroke-width:1;opacity:.55"/>` : `<line x1="${ecF(x - w / 2 + 3)}" y1="${ecF(y - h / 2 + i * h / n)}" x2="${ecF(x + w / 2 - 3)}" y2="${ecF(y - h / 2 + i * h / n)}" style="stroke:${EC_COL[k]};stroke-width:1;opacity:.55"/>`;
  if (dotPos) g += `<circle cx="${ecF(dotPos[0])}" cy="${ecF(dotPos[1])}" r="4.5" style="fill:var(--ink)"/>`;
  return g;
};
/* pohled na jádro: tři sloupky, VN nahoře na sloupku, NN pod ním */
function hodCoreSVG(v) {
  const net = hodNet(v), nm = hodNames(net), X = [170, 330, 490], cw = 64;
  let g = `<rect x="92" y="150" width="476" height="250" rx="6" style="fill:light-dark(#a9b3bc,#4a545c);stroke:var(--ink);stroke-width:1.2"/>`;
  for (let i = 0; i < 2; i++) g += `<rect x="${X[i] + 24}" y="176" width="${X[i + 1] - X[i] - 48}" height="198" rx="3" style="fill:var(--panel);stroke:var(--ink);stroke-width:1"/>`;
  g += `<text x="76" y="276" text-anchor="end" class="sm">jádro</text>`;
  const lp = [], ls = [];
  net.P.forEach(c => { const x = X[c.leg]; g += hodCoil(x, 218, cw, 62, c.leg, [x - 20, 194]); lp.push({ node: c.top, pts: [[x - 20, 187], [x - 20, 136]] }, { node: c.bot, pts: [[x + 20, 249], [x + 42, 249], [x + 42, 136]] }); });
  net.S.forEach(c => {
    const x = X[c.leg], z = c.half != null, y0 = z ? (c.half ? 352 : 306) : 330, h = z ? 38 : 70, top = y0 - h / 2, bot = y0 + h / 2;
    g += hodCoil(x, y0, cw, h, c.leg, c.dot ? [x - 20, top + 7] : [x + 20, bot - 7]);
    const sx = z && c.half ? x - 50 : x - 42;
    ls.push({ node: c.top, pts: [[x - 20, top], [sx, top], [sx, 414]] });
    ls.push({ node: c.bot, pts: z && !c.half ? [[x + 20, bot], [x + 42, bot], [x + 42, 414]] : [[x + 20, bot], [x + 20, 414]] });
  });
  g += hodBand(lp, ['T0', 'T1', 'T2', 'N'], 'up', 136, 13, id => id[0] === 'T' ? [170, 330, 490][+id[1]] : null, nm.T, id => id === 'N' ? 'N (uzel)' : '');
  g += hodBand(ls, ['t0', 't1', 't2', 'n', 'm0', 'm1', 'm2'], 'down', 414, 13, id => id[0] === 't' ? [170, 330, 490][(+id[1] - net.sh + 3) % 3] : null, nm.t, id => id === 'n' ? 'n (uzel)' : '');
  g += X.map((x, k) => `<text x="${x}" y="168" text-anchor="middle" class="sm" style="fill:var(--ink)">sloupek ${k + 1}</text>`).join('');
  g += `<text x="610" y="222" class="b">VN</text><text x="610" y="334" class="b">NN</text>`;
  const H0 = 414 + ((v.se[0] === 'z' ? 7 : v.se === 'y' ? 4 : 3) + 1) * 13 + 10 + 21 + 50;
  return `<svg viewBox="0 -10 660 ${H0}" role="img" aria-label="Zapojení vinutí na jádře transformátoru">${g}<circle cx="30" cy="${H0 - 30}" r="4.5" style="fill:var(--ink)"/><text x="42" y="${H0 - 25}" class="sm">začátek vinutí (smysl vinutí); barva = sloupek jádra</text></svg>`;
}
/* učebnicové schéma: cívky v řádcích po sloupcích, VN vlevo se svorkami A, B, C, NN vpravo se svorkami a, b, c */
function hodRowsSVG(v) {
  const net = hodNet(v), nm = hodNames(net), zz = v.se[0] === 'z', Y = zz ? [100, 236, 372] : [90, 200, 310], lp = [], ls = [], Hs = Y[2] + 90;
  let g = '';
  net.P.forEach(c => { const y = Y[c.leg]; g += hodCoil(250, y, 90, 26, c.leg, [214, y], true); lp.push({ node: c.top, pts: [[205, y], [190, y]] }, { node: c.bot, pts: [[295, y], [306, y], [306, y + 30], [190, y + 30]] }); });
  net.S.forEach(c => {
    const y = Y[c.leg] + (c.half == null ? 0 : c.half ? 18 : -18), z = c.half != null, h = z ? 22 : 26;
    g += hodCoil(430, y, 90, h, c.leg, c.dot ? [394, y] : [466, y], true);
    const sx = z ? (c.half ? 368 : 362) : 362, sy = z ? (c.half ? y + 22 : y - 22) : y + 30;
    ls.push({ node: c.top, pts: [[385, y], [sx, y], [sx, sy], [490, sy]] }, { node: c.bot, pts: [[475, y], [490, y]] });
  });
  g += hodBand(lp, ['T0', 'T1', 'T2', 'N'], 'left', 190, 14, id => id[0] === 'T' ? Y[+id[1]] : null, nm.T, id => id === 'N' ? 'N' : '');
  g += hodBand(ls, ['t0', 't1', 't2', 'n', 'm0', 'm1', 'm2'], 'right', 490, 14, id => id[0] === 't' ? Y[(+id[1] - net.sh + 3) % 3] : null, nm.t, id => id === 'n' ? 'n' : '');
  g += Y.map((y, k) => `<text x="340" y="${y - (zz ? 50 : 30)}" text-anchor="middle" class="sm">sloupek ${k + 1}</text><line x1="340" y1="${y - (zz ? 40 : 22)}" x2="340" y2="${y + (zz ? 40 : 22)}" style="stroke:var(--mut);stroke-width:1;stroke-dasharray:3 3"/>`).join('');
  g += `<text x="250" y="30" text-anchor="middle" class="b">VN</text><text x="430" y="30" text-anchor="middle" class="b">NN</text>`;
  return `<svg viewBox="0 0 680 ${Hs}" role="img" aria-label="Schéma zapojení vinutí transformátoru">${g}<text x="340" y="${Hs - 12}" text-anchor="middle" class="sm">cívky na stejném řádku leží na stejném sloupku jádra (napětí ve fázi, nebo v protifázi při opačném smyslu vinutí)</text></svg>`;
}
/* jednoduché schéma (styl cvičení): cívky VN vedle sebe, svorky A, B, C pod nimi, pod tím NN se svorkami a, b, c;
   šipka v cívce míří k začátku vinutí (tečka) = směr fázoru napětí cívky; vpravo fázorové hvězdy složené z týchž šipek */
function hodSimpleSVG(v) {
  const net = hodNet(v), nm = hodNames(net), zz = v.se[0] === 'z', sh = net.sh, XC = [110, 190, 270], ph = k => ((k % 3) + 3) % 3;
  const y0V = 150, TtN = (zz || sh) ? 44 : 14, y0N = 350, H = y0N + TtN + 58;
  let g = '', ar = '';
  const coil = (x, y0, c, nearId, farId) => {
    const yN = y0 - 20, yF = y0 - 90, r = 70 / 8, col = EC_COL[c.leg];
    let d = `M${x} ${yF}`; for (let i = 0; i < 4; i++) d += `a${r} ${r} 0 0 1 0 ${2 * r}`;
    const dotId = c.dot === false ? c.bot : c.top, dotNear = dotId === nearId;
    let s = `<path d="${d}" style="fill:none;stroke:${col};stroke-width:2.4"/>`;
    s += `<circle cx="${x + 13}" cy="${dotNear ? yN - 5 : yF + 5}" r="3.4" style="fill:var(--ink)"/>`;
    s += `<line x1="${x - 10}" y1="${dotNear ? yF + 10 : yN - 10}" x2="${x - 10}" y2="${dotNear ? yN - 8 : yF + 8}" style="stroke:${col};stroke-width:1.6" marker-end="url(#hsA${c.leg})"/>`;
    return s;
  };
  const dy = y0 => d => y0 + d;
  /* jedno vinutí (Y/D) – coils: pole {c, x, k}; termCol(k) sloupek svorky uzlu top cívky k; lanes = svorky přes sběrnice */
  const block = (coils, y0, star, tt, termCol, lanes) => {
    const y = dy(y0); let s = '';
    coils.forEach(({ c, x, k }) => {
      s += coil(x, y0, c, c.top, c.bot);
      const tc = termCol(k);
      if (!lanes || tc === k) s += EC.w([x, y(-20)], [x, y(tt)]);
      else s += EC.w([x, y(-20)], [x, y(6 + 8 * k)], [XC[tc], y(6 + 8 * k)], [XC[tc], y(tt)]);
      s += EC.T(XC[tc], y(tt));
      if (c.bot === star) s += EC.w([x, y(-90)], [x, y(-102)]);
      else {
        const j = +c.bot.slice(1), xj = XC[j];
        if (j === k + 1) s += EC.w([x, y(-90)], [x, y(-98)], [x + 40, y(-98)], [x + 40, y(-8)], [xj, y(-8)]);
        else if (j === k - 1) s += EC.w([x, y(-90)], [x, y(-98)], [x - 40, y(-98)], [x - 40, y(-8)], [xj, y(-8)]);
        else { const xo = j < k ? XC[0] - 40 : XC[2] + 40; s += EC.w([x, y(-90)], [x, y(-108)], [xo, y(-108)], [xo, y(-8)], [xj, y(-8)]); }
        s += EC.N(xj, y(-8));
      }
    });
    if (coils.some(o => o.c.bot === star)) s += EC.w([XC[0], y(-102)], [XC[2], y(-102)]) + EC.N(XC[1], y(-102));
    return s;
  };
  /* VN */
  g += block(net.P.map((c, k) => ({ c, x: XC[k], k })), y0V, 'N', 14, k => k, false);
  /* NN */
  const yn = dy(y0N), tcol = id => ph(+id.slice(1) - sh);
  if (!zz) g += block(net.S.map((c, k) => ({ c, x: XC[k], k })), y0N, 'n', TtN, k => tcol('t' + k), true);
  else {
    const o = v.se === 'z1' ? 1 : -1;
    net.S.forEach(c => {
      const k = +c.top.slice(1);
      if (c.half === 0) { const x = XC[c.leg] - 17; g += coil(x, y0N, c, c.bot, c.top) + EC.w([x, yn(-20)], [x, yn(-8)]); }
      else {
        const x = XC[c.leg] + 17, tc = tcol(c.bot), xa = XC[k] - 17, L = yn(-104 - 8 * k);
        g += coil(x, y0N, c, c.bot, c.top) + EC.w([x, yn(-20)], [x, yn(6 + 8 * k)], [XC[tc], yn(6 + 8 * k)], [XC[tc], yn(TtN)]) + EC.T(XC[tc], yn(TtN));
        g += EC.w([xa, yn(-90)], [xa, L], [x, L], [x, yn(-90)]);
      }
    });
    g += EC.w([XC[0] - 17, yn(-8)], [XC[2] - 17, yn(-8)]) + EC.N(XC[1] - 17, yn(-8));
  }
  /* popisky svorek, napětí U_AB a U_ab, propojka A–a */
  const yA = y0V + 14, ya = y0N + TtN;
  g += XC.map((x, k) => `<text x="${x}" y="${yA + 21}" text-anchor="middle" class="b" style="font-size:16px">${'ABC'[k]}</text><text x="${x}" y="${ya + 21}" text-anchor="middle" class="b" style="font-size:16px">${'abc'[k]}</text>`).join('');
  const Uarr = (yy, t) => `<line x1="${XC[0] + 10}" y1="${yy}" x2="${XC[1] - 10}" y2="${yy}" style="stroke:var(--ink);stroke-width:1.3" marker-end="url(#ecaK)"/><text x="${(XC[0] + XC[1]) / 2}" y="${yy - 8}" text-anchor="middle" class="sm">Û<tspan baseline-shift="sub" font-size="75%">${t}</tspan></text>`;
  g += Uarr(yA + 36, 'AB') + Uarr(ya + 36, 'ab');
  g += `<polyline points="${XC[0] - 5},${yA} ${XC[0] - 56},${yA} ${XC[0] - 56},${ya} ${XC[0] - 5},${ya}" style="fill:none;stroke:var(--mut);stroke-width:1.4;stroke-dasharray:3 3"/>`;
  g += `<text x="14" y="${y0V - 55}" class="b">VN</text><text x="14" y="${y0N - 55}" class="b">NN</text>`;
  /* fázorové hvězdy z potenciálů uzlů */
  const P = { N: Cx(0, 0) }, pr = net.P;
  [0, 1, 2].forEach(k => { P['T' + k] = cpol(1, (90 - 120 * k) * DEG); });
  const Phi = [0, 1, 2].map(k => csub(P[pr[k].top], P[pr[k].bot]));
  const S = { [zz || v.se === 'y' ? 'n' : 't0']: Cx(0, 0) };
  for (let it = 0; it < 8; it++) net.S.forEach(c => {
    const E = csc(Phi[c.leg], (c.half != null ? 0.5 : 1) * (c.dot ? 1 : -1));
    if (S[c.bot] && !S[c.top]) S[c.top] = cadd(S[c.bot], E);
    else if (S[c.top] && !S[c.bot]) S[c.bot] = csub(S[c.top], E);
  });
  if (!S.n) { const m = csc(cadd(cadd(S.t0, S.t1), S.t2), 1 / 3); for (const kk in S) S[kk] = csub(S[kk], m); }
  const star = (cx, cy, R, pot, coils, terms, names, ref, tit) => {
    const mx = Math.max(...terms.map(t => cabs(pot[t]))), q = p => [cx + R * p.re / mx, cy - R * p.im / mx];
    let s = `<text x="${cx - R - 50}" y="${cy - R + 4}" class="b">${tit}</text>`;
    const c0 = q(Cx(0, 0)), pa = q(pot[ref]);
    s += `<line x1="${c0[0]}" y1="${c0[1]}" x2="${ecF(pa[0])}" y2="${ecF(pa[1])}" style="stroke:var(--mut);stroke-width:1;stroke-dasharray:4 3"/>`;
    coils.forEach(c => {
      const dotId = c.dot === false ? c.bot : c.top, oth = dotId === c.top ? c.bot : c.top, a = q(pot[oth]), b = q(pot[dotId]);
      s += `<line x1="${ecF(a[0])}" y1="${ecF(a[1])}" x2="${ecF(b[0])}" y2="${ecF(b[1])}" style="stroke:${EC_COL[c.leg]};stroke-width:2.6" marker-end="url(#hsA${c.leg})"/>`;
    });
    terms.forEach(t => { const p = pot[t], m = Math.max(cabs(p), 1e-6), e = q(csc(p, 1 + 0.32 * mx / m)); s += EC.N(...q(p)) + `<text x="${ecF(e[0])}" y="${ecF(e[1] + 5)}" text-anchor="middle" class="b">${names(t)}</text>`; });
    return s;
  };
  g += star(520, y0V - 40, 72, P, net.P, ['T0', 'T1', 'T2'], nm.T, 'T0', 'fázory VN');
  const ta = ['t0', 't1', 't2'].find(t => nm.t(t) === 'a');
  g += star(520, y0N - 40, 72, S, net.S, ['t0', 't1', 't2'], nm.t, ta, 'fázory NN');
  const h = hodCalc(v).h;
  g += `<text x="520" y="${y0N + 66}" text-anchor="middle" class="sm">a (NN) se zpožďuje za A (VN) o ${h} × 30° = ${h * 30}° → ${h} h</text>`;
  const mk = EC_COL.map((col, k) => `<marker id="hsA${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:${col}"/></marker>`).join('');
  return `<svg viewBox="0 0 680 ${Math.max(H, y0N + 80)}" role="img" aria-label="Jednoduché schéma zapojení svorkovnice a fázory">${EC.defs().replace('</defs>', mk + '</defs>')}${g}</svg>`;
}

/* ===== Záložka Točivé pole ===== */
const PO = { v: '3d', p: 1, rt: 'ndl', thr: 0, wr: 0, ld: 0.05, wt: 0, play: true, spd: 90, I: [1, 1, 1], ph: [0, -120, 120], geo: '3f', vec: true, seq: true, trail: true, pre: 'sym' };
const PO_PRE = {
  sym: { n: 'Souměrné 3f', I: [1, 1, 1], ph: [0, -120, 120], geo: '3f', t: 'Souměrné trojfázové proudy ve vinutí posunutém o 120°: výsledné pole má stálou velikost 3/2 amplitudy jedné fáze a otáčí se rovnoměrně (kruhové pole). Zpětná složka je nulová.' },
  rev: { n: 'Opačný sled', I: [1, 1, 1], ph: [0, 120, -120], geo: '3f', t: 'Přehozením dvou fází se obrátí sled proudů a pole se točí opačně: na tom je založena reverzace asynchronního motoru a brzdění protiproudem.' },
  unb: { n: 'Nesouměrné', I: [1, 0.5, 1], ph: [0, -120, 120], geo: '3f', t: 'Nesouměrné proudy: kromě sousledné složky vznikne i zpětná, která se točí opačně. Jejich součet opisuje elipsu (eliptické pole). Zpětné pole v motoru brzdí a zvyšuje ztráty.' },
  one: { n: 'Jedna fáze', I: [1, 0, 0], ph: [0, -120, 120], geo: '3f', t: 'Jen jedna cívka: pole pulzuje na místě (mění velikost i smysl, ale neotáčí se). Podle Leblancova teorému je to součet dvou stejně velkých protiběžných točivých polí poloviční amplitudy – proto jednofázový motor nemá záběrný moment.' },
  loss: { n: 'Výpadek fáze', I: [1, 1, 0], ph: [0, 180, 0], geo: '3f', t: 'Přerušená fáze L3 u motoru do hvězdy: zbylé dvě fáze jsou v sérii a teče jimi týž proud opačného smyslu (i_b = −i_a). Pole pulzuje v ose mezi cívkami a a b, motor se z klidu nerozběhne a běžící motor se přetěžuje.' },
  two: { n: 'Dvoufázové 90°', I: [1, 1, 0], ph: [0, -90, 0], geo: '2f', t: 'Dvě cívky posunuté o 90° napájené proudy posunutými o 90°: opět kruhové točivé pole, tentokrát s amplitudou jedné fáze. Tak pracuje jednofázový motor s pomocnou fází a kondenzátorem.' },
  twou: { n: 'Dvoufázové nesouměrné', I: [1, 0.73, 0], ph: [0, -90, 0], geo: '2f', t: 'Příklad z knihy: fáze se 110 a 80 závity posunuté o 90°. Amplitudy mmn jsou různé, pole je točivé eliptické.' }
};
PO_PRE.dc = { n: 'Stejnosměrný proud', I: [1, 1, 1], ph: [0, -120, 120], geo: '3f', dc: true, t: 'Stejnosměrné brzdění: do fáze a teče +I, fázemi b a c se vrací po I/2. Pole stojí. Otáčející se klec v něm brzdí, magnetka se srovná do jeho směru a zůstane stát.' };
const PCOL = ['var(--red)', 'var(--och)', 'var(--blu)'];
let poRaf = 0, poLast = 0;
const poAx = () => PO.geo === '2f' ? [0, 90] : [0, 120, 240];
function poState(wtDeg) {
  const ax = poAx(), r = Math.PI / 180, wt = PO.dc ? 0 : wtDeg * r; let Fx = 0, Fy = 0; const ph = [];
  ax.forEach((a, k) => { const i = PO.I[k] * Math.cos(wt + PO.ph[k] * r); ph.push(i); Fx += i * Math.cos(a * r); Fy += i * Math.sin(a * r); });
  /* rozklad: F = F₊ e^{jωt} + F₋ e^{−jωt} */
  let pr = 0, pi_ = 0, nr = 0, ni = 0;
  ax.forEach((a, k) => { const I2 = PO.I[k] / 2; pr += I2 * Math.cos((PO.ph[k] + a) * r); pi_ += I2 * Math.sin((PO.ph[k] + a) * r); nr += I2 * Math.cos((a - PO.ph[k]) * r); ni += I2 * Math.sin((a - PO.ph[k]) * r); });
  const Fp = [pr * Math.cos(wt) - pi_ * Math.sin(wt), pr * Math.sin(wt) + pi_ * Math.cos(wt)], Fn = [nr * Math.cos(-wt) - ni * Math.sin(-wt), nr * Math.sin(-wt) + ni * Math.cos(-wt)];
  return { ax, ph, F: [Fx, Fy], Fp, Fn, ap: Math.hypot(pr, pi_), an: Math.hypot(nr, ni) };
}
function poField() {
  const S = poState(PO.wt), W = 460, cx = 230, cy = 230, R = 200, rb = 140, sc = 82, r = Math.PI / 180;
  const P = (x, y) => [cx + x * sc, cy - y * sc];
  let g = `<defs>${['k', 'r', 'o', 'b', 'g'].map((k, i) => `<marker id="pm${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:${['var(--ink)', 'var(--red)', 'var(--och)', 'var(--blu)', 'var(--mut)'][i]}"/></marker>`).join('')}</defs>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R}" class="pfe"/><circle cx="${cx}" cy="${cy}" r="${rb + 18}" class="pgap"/>`;
  S.ax.forEach((a, k) => {
    const i = S.ph[k], amp = Math.max(1e-6, Math.max(...PO.I));
    for (const sd of [1, -1]) {                                            /* strany cívky: ⊙ na a+90°, ⊗ na a−90° */
      const t = (a + sd * 90) * r, x = cx + (rb + 30) * Math.cos(t), y = cy - (rb + 30) * Math.sin(t), v = sd * i / amp, al = Math.min(1, Math.abs(v));
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" style="fill:${v >= 0 ? 'var(--red)' : 'var(--blu)'};fill-opacity:${(0.1 + 0.9 * al).toFixed(2)};stroke:${PCOL[k]};stroke-width:3"/>`;
      if (v > 0.06) g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" class="pkf"/>`; else if (v < -0.06) g += `<path d="M${(x - 6).toFixed(1)} ${(y - 6).toFixed(1)}l12 12M${(x + 6).toFixed(1)} ${(y - 6).toFixed(1)}l-12 12" class="pkx"/>`;
      const lx = cx + (R + 14) * Math.cos(t), ly = cy - (R + 14) * Math.sin(t);
      g += `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" class="plb" style="fill:${PCOL[k]}">${sd > 0 ? '' : '−'}${'abc'[k]}</text>`;
    }
    const [ex, ey] = P(1.65 * Math.cos(a * r), 1.65 * Math.sin(a * r)); g += `<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" class="pax" style="stroke:${PCOL[k]}"/><text x="${ex.toFixed(1)}" y="${(ey - 4).toFixed(1)}" class="psm" style="fill:${PCOL[k]}">osa ${'abc'[k]}</text>`;
  });
  if (PO.trail) { let d = ''; for (let k = 0; k <= 120; k++) { const s = poState(k * 3), [x, y] = P(s.F[0], s.F[1]); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } g += `<path d="${d}" class="ptr"/>`; }
  if (PO.vec) {                                                            /* příspěvky fází řetězeně */
    let x0 = 0, y0 = 0;
    S.ax.forEach((a, k) => { const x1 = x0 + S.ph[k] * Math.cos(a * r), y1 = y0 + S.ph[k] * Math.sin(a * r), [sx, sy] = P(x0, y0), [tx, ty] = P(x1, y1); if (Math.hypot(tx - sx, ty - sy) > 2) g += `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" class="pvec" style="stroke:${PCOL[k]}" marker-end="url(#pm${'rob'[k]})"/>`; x0 = x1; y0 = y1; });
  }
  if (PO.seq) for (const [v, cl, nm] of [[S.Fp, 'pfp', 'F₊'], [S.Fn, 'pfn', 'F₋']]) { const [x, y] = P(v[0], v[1]); if (Math.hypot(v[0], v[1]) > 0.02) g += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="${cl}" marker-end="url(#pmg)"/><text x="${(x + 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" class="psm">${nm}</text>`; }
  const [fx, fy] = P(S.F[0], S.F[1]);
  if (Math.hypot(S.F[0], S.F[1]) > 0.02) g += `<line x1="${cx}" y1="${cy}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" class="pres" marker-end="url(#pmk)"/><text x="${(fx + 8).toFixed(1)}" y="${(fy + 16).toFixed(1)}" class="plb">F</text>`;
  g += `<circle cx="${cx}" cy="${cy}" r="4" class="pkf"/>`;
  return [`<svg viewBox="-10 -10 ${W + 20} ${W + 20}" class="pfield" role="img" aria-label="Točivé magnetické pole">${g}</svg>`, S];
}
function poWave(S) {
  const W = 1100, H = 240, X = a => 40 + (W - 80) * a / 360, A = Math.max(1, ...PO.I), Y = v => H / 2 - v / A * (H / 2 - 22), r = Math.PI / 180;
  let g = `<line x1="40" x2="${W - 40}" y1="${Y(0)}" y2="${Y(0)}" class="pgr"/>`;
  for (const a of [0, 90, 180, 270, 360]) g += `<text x="${X(a)}" y="${H - 4}" text-anchor="middle" class="psm">${a}°</text><line x1="${X(a)}" x2="${X(a)}" y1="14" y2="${H - 20}" class="pgr2"/>`;
  S.ax.forEach((_, k) => { if (!PO.I[k]) return; let d = ''; for (let a = 0; a <= 360; a += 4) d += (a ? 'L' : 'M') + X(a).toFixed(1) + ' ' + Y(PO.I[k] * Math.cos(((PO.dc ? 0 : a) + PO.ph[k]) * r)).toFixed(1); g += `<path d="${d}" class="pwv" style="stroke:${PCOL[k]}"/><circle cx="${X(PO.wt % 360).toFixed(1)}" cy="${Y(S.ph[k]).toFixed(1)}" r="5" style="fill:${PCOL[k]}"/><text x="${(X(PO.wt % 360) + 8).toFixed(1)}" y="${(Y(S.ph[k]) + 4).toFixed(1)}" class="plb" style="fill:${PCOL[k]}">i${'abc'[k]}</text>`; });
  g += `<line x1="${X(PO.wt % 360)}" x2="${X(PO.wt % 360)}" y1="10" y2="${H - 20}" class="pcur"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="pwave" role="img" aria-label="Průběhy fázových proudů">${g}</svg>`;
}

/* ---------- siločáry: přesné řešení pro sinusové pole v rotoru a ve jhu statoru (A = konst.) ---------- */
const PRi = 1.6, PRo = 2.46;
/* uzavřené siločáry pro amplitudu F a p pólových dvojic; vrací body v osách pole (osa pole na úhlu 0) */
function poLines(F, p, dl = 0.3) {
  const out = [], k = PRo ** (2 * p), gy = r => (k * r ** -p - r ** p) / (k * PRi ** -p - PRi ** p);         /* jho: na vnějším okraji nula */
  for (let c = dl / 2; c < F * 0.985; c += dl) { const a0 = Math.asin(c / F), inn = [], ou = [], n = 22; for (let i = 0; i <= n; i++) { const t = a0 + (Math.PI - 2 * a0) * (0.5 - 0.5 * Math.cos(Math.PI * i / n)), u = Math.min(1, c / (F * Math.sin(t))); inn.push([PRi * u ** (1 / p), t / p]); let lo = PRi, hi = PRo; for (let q = 0; q < 30; q++) { const m = (lo + hi) / 2; if (gy(m) > u) lo = m; else hi = m; } ou.push([lo, t / p]); }
    for (let s = 0; s < 2 * p; s++) out.push({ s, c, in: inn.map(([r, t]) => [r, t + s * Math.PI / p]), ou: ou.map(([r, t]) => [r, t + s * Math.PI / p]) }); }
  return out;
}
const poFa = S => Math.atan2(S.F[1], S.F[0]), poFm = S => Math.hypot(...S.F);
const belt2 = e => [['b', -1], ['a', 1], ['b', 1], ['a', -1]][Math.floor((((e / DEGR + 45) % 360) + 360) % 360 / 90)];
const poBelt = () => PO.geo === '2f' ? belt2 : beltOf;
/* pohyb rotoru: magnet se pružně zavěsí na pole; klec má moment sousledného a zpětného pole podle Klosse */
function poStep(dt) {
  const S = poState(PO.wt), p = PO.p, we = PO.dc ? 0 : PO.spd * DEGR, ws = we / p, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, K = s => Math.abs(s) < 1e-6 ? 0 : 2 / (s / 0.18 + 0.18 / s); if (PO.rt === 'nic') return;
  for (let i = 0; i < n; i++) {
    if (PO.rt === 'klec') { const w0 = Math.max(0.5, PO.spd * DEGR / p), x = PO.wr / w0; let M = PO.dc ? 0.7 * K(-x) : (S.ap ** 2 * K(1 - x) - S.an ** 2 * K(1 + x)) / 2.25; const l = 0.75 * PO.ld + 0.02; M = Math.abs(x) > 0.01 ? M - l * Math.sign(x) : Math.abs(M) > l ? M - l * Math.sign(M) : -x * 20; PO.wr += h * w0 * 1.6 * M; if (Math.abs(PO.wr) < 0.008 * w0 && Math.abs(M) <= l) PO.wr = 0; }
    else { const e = poFa(S) - p * PO.thr; PO.wr += h * (70 * poFm(S) / 1.5 * Math.sin(e) - 5 * PO.wr); }
    PO.thr += h * PO.wr;
  }
}
/* ---------- 2D řez se siločarami ---------- */
function poCut(wt, o = {}) {
  const S = poState(wt), W = 520, c = 260, sc = 98, p = PO.p, fa = poFa(S) / p, F = poFm(S), Q = g3Q1(p), bf = poBelt(), A = Math.max(1e-6, ...PO.I), P = (r, a) => (c + sc * r * Math.cos(a)).toFixed(1) + ' ' + (c - sc * r * Math.sin(a)).toFixed(1); let g = `<circle cx="${c}" cy="${c}" r="${sc * PRo}" class="pfe"/><circle cx="${c}" cy="${c}" r="${sc * PRi}" class="pgap"/>`;
  for (let k = 0; k < Q; k++) { const a = (k + 0.5) * TAU / Q, [ph, sg] = bf(p * a), v = sg * (S.ph['abc'.indexOf(ph)] || 0) / A, [x, y] = P(1.86, a).split(' '), r = Q > 24 ? 10 : 14; g += `<circle cx="${x}" cy="${y}" r="${r}" style="fill:color-mix(in srgb,${v >= 0 ? 'var(--red)' : 'var(--blu)'} ${Math.round(100 * Math.min(1, Math.abs(v)))}%,var(--panel));stroke:${PCOL['abc'.indexOf(ph)]};stroke-width:3"/>` + (o.mini ? '' : v > 0.06 ? `<circle cx="${x}" cy="${y}" r="3.2" class="pkf"/>` : v < -0.06 ? `<path d="M${x - 5} ${y - 5}l10 10m0 -10l-10 10" class="pkx"/>` : ''); }
  if (PO.lin !== false || o.mini) for (const L of poLines(F, p, o.mini ? 0.42 : 0.24)) { const all = [...L.in, ...[...L.ou].reverse()]; g += `<path d="M${all.map(([r, a]) => P(r, a + fa)).join('L')}Z" class="pln"/>`; if (!o.mini) { const m = L.in[11], q = L.ou[11], d = (r, a, s) => { const z = a + fa, up = s > 0 ? z - Math.PI / 2 : z + Math.PI / 2; return `<path d="M-6 -5L7 0L-6 5Z" transform="translate(${P(r, z)}) rotate(${(-up / DEGR).toFixed(1)})" class="plh"/>`; }, dir = L.s % 2 ? -1 : 1; g += d(m[0], m[1], dir) + d(q[0], q[1], -dir); } }
  if (F > 0.05) for (let k = 0; k < 2 * p; k++) { const a = fa + k * Math.PI / p, [x, y] = P(2.64 - (o.mini ? 0.02 : 0), a).split(' '), n = k % 2; g += `<circle cx="${x}" cy="${y}" r="${o.mini ? 24 : 15}" style="fill:${n ? 'var(--red)' : 'var(--blu)'}"/><text x="${x}" y="${+y + (o.mini ? 10 : 6)}" text-anchor="middle" class="ppl" style="font-size:${o.mini ? 28 : 17}px">${n ? 'N' : 'S'}</text>`; }
  if (o.mini) return [`<svg viewBox="-20 -20 560 560" class="pfield pmini" aria-hidden="true">${g}</svg>`, S];
  /* rotor */
  const th = PO.thr, rt = PO.rt; if (rt === 'klec') { g += `<circle cx="${c}" cy="${c}" r="${sc * 1.5}" class="prr"/>`; const w0 = PO.spd * DEGR / p, sl = PO.dc ? -PO.wr / w0 : (w0 - PO.wr) / w0; for (let k = 0; k < 28; k++) { const a = th + k * TAU / 28, i = clamp(sl * 3, -1, 1) * Math.min(1, F / 1.5) * Math.cos(p * a - poFa(S)), [x, y] = P(1.36, a).split(' '); g += `<circle cx="${x}" cy="${y}" r="7" style="fill:color-mix(in srgb,${i >= 0 ? 'var(--red)' : 'var(--blu)'} ${Math.round(100 * Math.abs(i))}%,var(--panel));stroke:var(--ink)"/>`; } g += `<path d="M${P(0.2, th)}L${P(1.15, th)}" class="prm"/>`; }
  else if (rt === 'mag') { g += `<circle cx="${c}" cy="${c}" r="${sc * 1.2}" class="prr"/>`; for (let k = 0; k < 2 * p; k++) { const a0 = th + (k - 0.42) * Math.PI / p, a1 = th + (k + 0.42) * Math.PI / p, lg = a1 - a0 > Math.PI ? 1 : 0, R1 = 1.48 * sc, R2 = 1.2 * sc, n = k % 2; g += `<path d="M${P(1.48, a0)}A${R1} ${R1} 0 ${lg} 0 ${P(1.48, a1)}L${P(1.2, a1)}A${R2} ${R2} 0 ${lg} 1 ${P(1.2, a0)}Z" style="fill:${n ? 'var(--blu)' : 'var(--red)'};fill-opacity:.8"/>`; const [x, y] = P(1.34, th + k * Math.PI / p).split(' '); g += `<text x="${x}" y="${+y + 6}" text-anchor="middle" class="ppl" style="font-size:16px">${n ? 'S' : 'N'}</text>`; } }
  else if (rt === 'ndl') for (let k = 0; k < 2 * p; k++) { const a = th + k * Math.PI / p; g += `<path d="M${P(1.32, a)}L${P(0.2, a + Math.PI / 2)}L${P(0.2, a - Math.PI / 2)}Z" style="fill:${k % 2 ? 'var(--blu)' : 'var(--red)'};stroke:var(--panel)"/>`; }
  if (PO.vec && p === 1) { let x0 = 0, y0 = 0; const V = 0.86; S.ax.forEach((a, k) => { const x1 = x0 + V * S.ph[k] * Math.cos(a * DEGR), y1 = y0 + V * S.ph[k] * Math.sin(a * DEGR); if (Math.hypot(x1 - x0, y1 - y0) > 0.03) g += `<line x1="${c + sc * x0}" y1="${c - sc * y0}" x2="${c + sc * x1}" y2="${c - sc * y1}" class="pvec" style="stroke:${PCOL[k]}" marker-end="url(#pm${'rob'[k]})"/>`; x0 = x1; y0 = y1; }); g += `<line x1="${c}" y1="${c}" x2="${c + sc * x0}" y2="${c - sc * y0}" class="pres" marker-end="url(#pmk)"/>`; }
  return [`<svg viewBox="-20 -20 560 560" class="pfield" role="img" aria-label="Řez strojem se siločarami točivého pole"><defs>${['k', 'r', 'o', 'b'].map((k, i) => `<marker id="pm${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:${['var(--ink)', 'var(--red)', 'var(--och)', 'var(--blu)'][i]}"/></marker>`).join('')}</defs>${g}</svg>`, S];
}
/* ---------- rozvinutý obvod: schodovitá vlna a její základní harmonická ---------- */
function poUnroll(S) {
  const p = PO.p, Q = g3Q1(p), bf = poBelt(), W = 1100, H = 300, x0 = 50, w = 1030, y0 = 180, hy = 78, X = a => x0 + w * a / TAU, step = I => { let f = 0; const o = []; for (let k = 0; k < Q; k++) { const [ph, s] = bf(p * (k + 0.5) * TAU / Q); f -= s * (I['abc'.indexOf(ph)] || 0); o.push(f); } const m = o.reduce((a, b) => a + b, 0) / Q; return o.map(v => v - m); }, fund = o => { let c = 0, s = 0; for (let k = 0; k < Q; k++) { const a = (k + 1) * TAU / Q; c += o[k] * Math.cos(p * a) * 2 / Q; s += o[k] * Math.sin(p * a) * 2 / Q; } return [c, s]; }, u = fund(step([1, 0, 0])), nk = 1 / u[0], o = step(S.ph).map(v => v * nk), mx = 1.9, Y = v => y0 - hy * v / mx, A = Math.max(1e-6, ...PO.I);
  let g = ''; for (let k = 0; k < Q; k++) { const [ph, s] = bf(p * (k + 0.5) * TAU / Q), v = s * (S.ph['abc'.indexOf(ph)] || 0) / A, x = X(k * TAU / Q), d = w / Q; g += `<rect x="${(x + 2).toFixed(1)}" y="30" width="${(d - 4).toFixed(1)}" height="26" rx="4" style="fill:color-mix(in srgb,${v >= 0 ? 'var(--red)' : 'var(--blu)'} ${Math.round(100 * Math.min(1, Math.abs(v)))}%,var(--panel));stroke:${PCOL['abc'.indexOf(ph)]};stroke-width:2.5"/><text x="${(x + d / 2).toFixed(1)}" y="74" text-anchor="middle" class="psm">${s < 0 ? '−' : ''}${ph}</text>`; }
  g += `<line x1="${x0}" x2="${x0 + w}" y1="${y0}" y2="${y0}" class="pgr"/>`; for (let d = 0; d <= 360; d += 30) g += `<text x="${X(d * DEGR).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="psm">${d}°</text>`;
  if (PO.vec) S.ax.forEach((a, k) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i * TAU / 120; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(S.ph[k] * Math.cos(p * t - a * DEGR)).toFixed(1); } g += `<path d="${d}" class="pwv" style="stroke:${PCOL[k]};stroke-width:1.6"/>`; });
  let d = ''; for (let k = -1; k < Q; k++) { const v = o[(k + Q) % Q], a = Math.max(0, (k + 0.5) * TAU / Q), b = Math.min(TAU, (k + 1.5) * TAU / Q); d += (d ? 'L' : 'M') + X(a).toFixed(1) + ' ' + Y(v).toFixed(1) + 'L' + X(b).toFixed(1) + ' ' + Y(v).toFixed(1); } g += `<path d="${d}" class="pst"/>`; let e = ''; for (let i = 0; i <= 160; i++) { const t = i * TAU / 160; e += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(S.F[0] * Math.cos(p * t) + S.F[1] * Math.sin(p * t)).toFixed(1); } g += `<path d="${e}" class="pwb"/>`;
  const F = poFm(S), fa = poFa(S) / p; if (F > 0.06) for (let k = 0; k < 2 * p; k++) { const a = (((fa + k * Math.PI / p) % TAU) + TAU) % TAU, n = k % 2; g += `<circle cx="${X(a).toFixed(1)}" cy="${Y(n ? -F : F).toFixed(1)}" r="12" style="fill:${n ? 'var(--red)' : 'var(--blu)'}"/><text x="${X(a).toFixed(1)}" y="${(Y(n ? -F : F) + 5).toFixed(1)}" text-anchor="middle" class="ppl" style="font-size:14px">${n ? 'N' : 'S'}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" class="pwave" role="img" aria-label="Rozvinutý obvod statoru s vlnou magnetického napětí">${g}</svg>`;
}
/* ---------- 3D: stroj v příčném řezu ---------- */
G3I.sil = ['Siločáry', 'Vypočtené uzavřené čáry sinusového pole: rotorem projdou napříč, vrátí se jhem statoru. Hustota odpovídá velikosti pole.', 'Celý obraz se otáčí jako tuhé těleso, přestože se žádný vodič nehýbe: mění se jen proudy v drážkách.', 'Teče v siločárách něco?', 'Ne, čára jen ukazuje směr indukce. Uzavřená je proto, že magnetické pole nemá zdroje (div B = 0).'];
G3I.mgn = ['Magnetka', 'Zkušební magnet na ložisku.', 'Srovná se do směru pole a otáčí se s ním synchronně. Tak pracuje synchronní motor.', 'Proč se skutečný synchronní motor takhle nerozběhne na 50 Hz?', 'Pole by ho předběhlo dřív, než stihne zrychlit setrvačnou hmotu. Střední moment je nula, proto potřebuje rozběhovou klec nebo měnič.'];
G3I.vek = ['Vektory magnetického napětí', 'Červená, žlutá a modrá šipka jsou příspěvky fází v osách cívek, bílá jejich součet.', 'Jednotlivé příspěvky jen mění délku a znaménko, otáčí se až součet.', 'Jakou má součet velikost?', 'U souměrné trojfázové soustavy 3/2 amplitudy jedné fáze, v každém okamžiku stejnou.'];
G3TOUR.pole = [['Stroj v řezu', 'Přední polovina je odříznutá. V drážkách svítí vodiče podle okamžitého proudu: červeně k vám, modře od vás.', [3.4, 2.6, 9], [0, 0, 0], '', { rez: true, lin: true, vek: true }, 0], ['Siločáry', 'Pás červených a pás modrých vodičů vytvoří mezi sebou pole. Čáry procházejí rotorem a vracejí se jhem.', [0.6, 0.4, 8.4], [0, 0, 0], 'sil', { rez: true, lin: true, vek: false }, 0], ['Vodiče v drážkách', 'Každá fáze zabírá na každý pól jeden pás drážek. Sledujte, jak se maximum proudu přesouvá z pásu na pás, ačkoli vodiče stojí.', [1.6, 3.2, 4.6], [0, 1.5, 0], 'vin', { rez: true, lin: true, vek: false }, 0], ['Rotor', 'Magnetka jde přesně s polem. Přepněte na klec: ta musí být pomalejší, aby se v ní něco indukovalo.', [1.2, 1.4, 4.8], [0, 0, 0], '', { rez: true, lin: false, vek: false }, 0], ['Celé vinutí', 'Bez řezu jsou vidět čela cívek: každá cívka spojuje drážky vzdálené o pólovou rozteč.', [5.4, 4, 9.4], [0, 0, 0], 'cel', { rez: false, lin: false, vek: false }, 0]];
const g3Pole = () => ({ key: 'pole', cam: (G3ST.pole || {}).rez === false ? [4.6, 3.4, 11] : [2.7, 2.1, 9.2], aria: 'Trojrozměrný model stroje s točivým polem', opts: [['rez', 'příčný řez', true], ['lin', 'siločáry (jen v řezu)', true], ['sip', 'šipky indukce v mezeře', false], ['vek', 'vektory fází a součet', true], ['phc', 'barvit podle fází', false]],
  note: 'Skutečné vinutí v drážkách, rozříznuté napříč. Červené vodiče vedou proud k vám, modré od vás. Siločáry jsou vypočtené pro okamžitou velikost pole, písmena N a S jsou póly statoru.',
  build(g) {
    const p = PO.p, sec = (G3ST.pole || {}).rez !== false, B = new T3D.Group(); g.add(B); if (sec) { B.scale.z = 0.5; B.position.z = -g3L / 4; } const St = g3ACStator(B, p, poBelt(), sec); B.remove(St.hs.H, St.hs.F, St.gap); g.add(St.poles); const sh0 = r => { if (sec) g3M(r, g3GCyl(0.42, g3L + 0.02, 40, 0, 0), g3MSteel(), 'hri'); else g3Shaft(r); };
    let R = null, r = new T3D.Group(); if (PO.rt === 'klec') { R = g3Cage(B, true, sec); r = R.r; if (sec) sh0(r); } else { (PO.rt === 'mag' ? B : g).add(r); if (PO.rt === 'mag') { const c = g3Pts(g3Arc(1.2, 0, g3TAU, 80).slice(0, -1)); c.holes.push(new T3D.Path(g3Arc(0.42, 0, g3TAU, 36).slice(0, -1).map(q => new T3D.Vector2(...q)))); g3M(r, g3Face(g3Ex(c, g3L)), g3MLam(0x9aa5ad), 'jrp'); for (let k = 0; k < 2 * p; k++) { const a = k * g3PI / p, w = 0.42 * g3PI / p; g3M(r, g3Ex(g3Sector(1.2, 1.48, a - w, a + w, Math.max(8, 40 / p | 0)), g3L), g3Mat(k % 2 ? G3C.neg : G3C.pos, { m: 0.2, r: 0.4 }), 'mag'); const l = g3Label(k % 2 ? 'S' : 'N', '#fff', 0.26, k % 2 ? '#1d5d97' : '#c4240f'); l.position.copy(g3P(1.34, a, g3L / 2 + (sec ? 0.25 : 0.2))); r.add(l); } sh0(r); }
      else if (PO.rt === 'ndl') { for (let k = 0; k < 2 * p; k++) { const a = k * g3PI / p, s = g3Pts([[1.36, 0], [0, 0.26], [0, -0.26]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)])); const m = g3M(r, g3Ex(s, 0.16, 1), g3Mat(k % 2 ? G3C.neg : G3C.pos, { m: 0.35, r: 0.3 }), 'mgn'); m.position.z = -0.12; m.userData.keep = 1; } const h = g3M(r, g3At(new T3D.CylinderGeometry(0.16, 0.16, 0.34, 28), 0, 0, -0.1, 0, g3PI / 2), g3MBrass(), 'mgn'); h.userData.keep = 1; } }
    const zf = 0.07, LG = new T3D.Group(); g3Pt(LG, 'sil'); g.add(LG); const lm = new T3D.MeshBasicMaterial({ color: 0x0f4c81 }), cache = {}, lines = q => cache[q] ||= (() => { const G = new T3D.Group(), T = []; for (const L of poLines(q / 10, p, 0.3)) { const pts = [...L.in, ...[...L.ou].reverse()].filter((_, i, a) => i === 0 || i !== a.length / 2).map(([rr, a]) => new T3D.Vector3(rr * Math.cos(a), rr * Math.sin(a), 0)); T.push(new T3D.TubeGeometry(new T3D.CatmullRomCurve3(pts, true, 'centripetal'), 70, 0.02, 5, true)); const dir = L.s % 2 ? -1 : 1; for (const [m, d] of [[L.in[11], dir], [L.ou[11], -dir]]) { const c = new T3D.ConeGeometry(0.065, 0.19, 10); c.rotateZ(m[1] + (d > 0 ? g3PI : 0)); c.translate(m[0] * Math.cos(m[1]), m[0] * Math.sin(m[1]), 0); T.push(c); } } if (T.length) { const m = new T3D.Mesh(g3Merge(T), lm); m.userData.nocut = 1; G.add(m); } LG.add(G); return G; })(); LG.position.z = sec ? 0.035 : g3L / 2 + 0.95;
    /* šipky indukce */
    const NA = 48, ag = g3Merge([g3At(new T3D.CylinderGeometry(0.018, 0.018, 0.7, 6), 0.35, 0, 0, g3PI / 2), g3At(new T3D.ConeGeometry(0.06, 0.3, 10), 0.85, 0, 0, -g3PI / 2)]), AI = new T3D.InstancedMesh(ag, new T3D.MeshBasicMaterial(), NA), ob = new T3D.Object3D(), cr = new T3D.Color(0xd4200f), cb = new T3D.Color(0x1d5d97); AI.frustumCulled = false; AI.userData.nocut = 1; for (let k = 0; k < NA; k++) AI.setColorAt(k, cr); g3Pt(AI, 'mez'); g.add(AI);
    const VG = new T3D.Group(); VG.position.z = sec ? 0.32 : g3L / 2 + 1.1; g3Pt(VG, 'vek'); g.add(VG); const pa = poAx().map((_, k) => { const a = g3Arrow(G3C['abc'[k]], 0.036); VG.add(a); return a; }), tot = g3Arrow(0xf7f9fa, 0.055); VG.add(tot); let last = -1; const rl = St.poles.children;
    const lbs = B.children.filter(o => o.userData.lbl); return { apply(s) { if (!!s.rez !== sec) { setTimeout(() => { const v = G3.v; if (!v || v.def.key !== 'pole') return; const f = v.full, st = v.step, tb = v.tab; g3Mount(v.host, g3Pole()); if (f) { const w = g3Full(G3.v, true); w.step = st; w.tab = tb; g3Side(w); } }); return; }  LG.visible = !!s.lin && sec; AI.visible = !!s.sip; VG.visible = !!s.vek && p === 1; rl.forEach(l => { l.userData.off = false; l.position.z = s.rez ? 0.25 : g3L / 2 + 1.05; }); lbs.forEach(o => { o.position.z = g3L / 2 + (sec ? 0.2 : 0.25); }); },
      frame(dt, v) { const S0 = poState(PO.wt), A = Math.max(1e-6, ...PO.I), F = poFm(S0), fe = poFa(S0), st = { ...v.st, fld: false }; St.set({ a: S0.ph[0] / A, b: (S0.ph[1] || 0) / A, c: (S0.ph[2] || 0) / A }, null, fe / p, F, st); rl.forEach(l => { l.position.x = 2.72 * Math.cos(rl.indexOf(l) * g3PI / p); l.position.y = 2.72 * Math.sin(rl.indexOf(l) * g3PI / p); }); r.rotation.z = PO.thr; if (R) { const w0 = PO.spd * DEGR / p, sl = PO.dc ? -PO.wr / w0 : (w0 - PO.wr) / w0; R.set(PO.thr, th => clamp(sl * 3, -1, 1) * Math.min(1, F / 1.5) * Math.cos(p * th - fe)); }
        if (v.st.lin) { const q = Math.min(30, Math.round(F * 10)); if (q !== last) { if (cache[last]) cache[last].visible = false; if (q > 1) lines(q).visible = true; last = q; } LG.rotation.z = fe / p; }
        if (v.st.sip) { for (let k = 0; k < NA; k++) { const a = k * g3TAU / NA, b = F / 1.5 * Math.cos(p * a - fe), L = 0.62 * Math.abs(b), o = b > 0; ob.position.set((o ? 1.62 - L / 2 : 1.62 + L / 2) * Math.cos(a), (o ? 1.62 - L / 2 : 1.62 + L / 2) * Math.sin(a), sec ? 0.1 : g3L / 2 + 0.9); ob.rotation.z = a + (o ? 0 : g3PI); ob.scale.set(Math.max(0.001, L), 1, 1); ob.updateMatrix(); AI.setMatrixAt(k, ob.matrix); AI.setColorAt(k, o ? cb : cr); } AI.instanceMatrix.needsUpdate = AI.instanceColor.needsUpdate = true; }
        if (VG.visible) { const k = 0.86; let x = 0, y = 0; S0.ax.forEach((d, i) => { const a = d * DEGR; pa[i].set(k * S0.ph[i], a, new T3D.Vector3(x * k, y * k, 0)); x += S0.ph[i] * Math.cos(a); y += S0.ph[i] * Math.sin(a); }); tot.set(k * F, fe, new T3D.Vector3(0, 0, 0.12)); }
        return PO.play; }, info: () => { const w0 = PO.spd * DEGR / p; return `ωt = <b>${fmt(PO.dc ? 0 : PO.wt % 360, 0)}</b>°<br>|F| = <b>${fmt(poFm(poState(PO.wt)), 2)}</b> I${PO.rt === 'klec' && !PO.dc ? `<br>skluz <b>${fmt((1 - PO.wr / w0) * 100, 0)}</b> %` : ''}`; } };
  } });
/* ---------- stránka ---------- */
function poInfo(S) {
  const ap = S.ap, an = S.an, typ = PO.dc ? 'stojící (stejnosměrné)' : an < 0.02 * Math.max(ap, 1e-9) ? 'kruhové točivé' : Math.abs(ap - an) < 0.02 * Math.max(ap, an, 1e-9) ? 'pulzující (neotáčí se)' : 'eliptické točivé', p = PO.p, ns = 3000 / p, w0 = PO.spd * DEGR / p, nr = PO.rt === 'nic' ? '–' : fmt(Math.abs(PO.wr / w0) < 0.004 ? 0 : PO.wr / w0 * ns, 0) + ' ot/min';
  const dir = PO.dc ? '–' : ap > an + 1e-6 ? 'proti směru hodin (a → b → c)' : an > ap + 1e-6 ? 'po směru hodin (opačný sled)' : 'žádný';
  return `<table class="fzout"><tbody>${[['Druh pole', typ], ['Smysl otáčení', dir], ['Otáčky pole při 50 Hz', PO.dc || Math.abs(ap - an) < 1e-6 ? '0' : fmt(ns, 0) + ' ot/min'], ['Rotor (stejné měřítko)', nr], ['|F| právě teď', fmt(poFm(S), 2) + ' I'], ...(PO.dc ? [] : [['Sousledná |F₊| a zpětná |F₋|', fmt(ap, 2) + ' a ' + fmt(an, 2)], ['Největší a nejmenší |F|', fmt(ap + an, 2) + ' a ' + fmt(Math.abs(ap - an), 2)]])].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
}
const poSl = (id, l, min, max, st, v, u) => `<label class="fr"><span><span>${l}</span> <b id="pov-${id}">${fmt(v, st < 1 ? 2 : 0)} ${u}</b></span><input type="range" data-po="${id}" min="${min}" max="${max}" step="${st}" value="${v}"></label>`;
const poSeg = (k, L) => `<span class="seg pseg">${L.map(([v, t]) => `<button type="button" data-pos="${k}:${v}" aria-pressed="${String(PO[k]) === String(v)}">${t}</button>`).join('')}</span>`;
function renderPole(el) {
  const pre = PO_PRE[PO.pre], d3 = PO.v === '3d';
  el.innerHTML = `<div class="wrap ppg"><h2>Točivé magnetické pole</h2><p class="lead">Vodiče stojí, mění se jen proudy, a přesto se pole otáčí. Zkuste si, na čem to závisí a co s tím udělá rotor.</p>
<div class="cbar"><span class="seg pseg">${Object.entries(PO_PRE).map(([k, p]) => `<button type="button" data-pop="${k}" aria-pressed="${PO.pre === k}">${p.n}</button>`).join('')}</span></div>
<p id="po-txt" class="potx">${sub(pre ? pre.t : 'Vlastní nastavení.')}</p>
<div class="pgrid"><div class="card pomain"><div class="lrow">${poSeg('v', [['3d', '3D stroj'], ['2d', 'Siločáry v řezu'], ['vec', 'Vektory']])}</div>${d3 ? '<div id="po-3d"></div><div id="po-f" hidden></div>' : '<figure class="pfig" id="po-f"></figure>'}</div>
<div class="card pside"><div class="lrow"><button type="button" class="btn big" id="po-go">${PO.play ? '❚❚ Zastavit' : '▶ Spustit'}</button>${PO.rt === 'klec' ? '<button type="button" class="btn" id="po-kick">Roztočit rukou</button>' : ''}</div>
<div class="lrow"><b class="lgh">Rotor</b>${poSeg('rt', [['ndl', 'magnetka'], ['mag', 'magnety'], ['klec', 'klec'], ['nic', 'žádný']])}</div><div class="lrow"><b class="lgh">Póly</b>${poSeg('p', [[1, '2p = 2'], [2, '4'], [3, '6'], [4, '8']])}</div>
<div class="fzrows">${poSl('wt', 'ωt', 0, 360, 1, Math.round(PO.wt % 360), '°')}${poSl('spd', 'Rychlost animace', 10, 360, 10, PO.spd, '°/s')}${PO.rt === 'klec' ? poSl('ld', 'Zatížení rotoru', 0, 1.2, 0.05, PO.ld, '') : ''}
${[0, 1, 2].filter(k => PO.geo === '3f' || k < 2).map(k => poSl('I' + k, `Amplituda i<sub>${'abc'[k]}</sub>`, 0, 1.5, 0.05, PO.I[k], '')).join('')}
${[1, 2].filter(k => PO.geo === '3f' || k < 2).map(k => poSl('p' + k, `Fáze i<sub>${'abc'[k]}</sub> vůči i<sub>a</sub>`, -180, 180, 5, PO.ph[k], '°')).join('')}</div>
<div class="lrow">${d3 ? '' : `<label class="chk"><input type="checkbox" data-poc="vec"${PO.vec ? ' checked' : ''}><span>příspěvky fází</span></label>`}${PO.v === 'vec' ? `<label class="chk"><input type="checkbox" data-poc="seq"${PO.seq ? ' checked' : ''}><span>F₊ a F₋</span></label><label class="chk"><input type="checkbox" data-poc="trail"${PO.trail ? ' checked' : ''}><span>dráha</span></label>` : ''}</div><div id="po-info"></div></div></div>
<section class="card"><h3>Proudy fází</h3><div class="obsv" id="po-w"></div></section>
<section class="card"><h3>Obvod statoru rozvinutý do přímky</h3><p>Nahoře drážky s okamžitými proudy. Šedé schody jsou skutečné magnetické napětí po obvodu, tlustá čára jeho základní vlna. Tenké barevné vlny jednotlivých fází stojí na místě a jen kmitají, jejich součet ale putuje.</p><div class="obsv" id="po-u"></div></section>
<section class="card"><h3>Šest okamžiků jedné periody</h3><p>Klikněte na obrázek a zastavte čas v tomto okamžiku.</p><div class="po6" id="po-6"></div></section>
<section class="card"><h3>Odvození</h3><p>Každá fáze sama dává stojící vlnu, která jen pulzuje: F<sub>a</sub> = F·cos ωt · cos ϑ. Podle vzorce cos x · cos y = ½[cos(x − y) + cos(x + y)] je to součet dvou polovičních vln, které běží proti sobě.</p><p class="peq">F<sub>a</sub> = ½F cos(ωt − ϑ) + ½F cos(ωt + ϑ)<br>F<sub>b</sub> = ½F cos(ωt − ϑ) + ½F cos(ωt + ϑ − 240°)<br>F<sub>c</sub> = ½F cos(ωt − ϑ) + ½F cos(ωt + ϑ + 240°)</p><p>První členy jsou ve fázi a sečtou se na <b>3/2·F·cos(ωt − ϑ)</b>: vlna stálé velikosti, jejíž vrchol je v místě ϑ = ωt. Druhé členy jsou posunuté o 240° a dají nulu. Platí to jen při souměrných proudech i vinutí. Jinak zbyde zpětná složka:</p><p class="peq">F(t) = F₊ e<sup>jωt</sup> + F₋ e<sup>−jωt</sup>, &nbsp; F₊ = ½ Σ I<sub>k</sub> e<sup>j(α<sub>k</sub> + φ<sub>k</sub>)</sup>, &nbsp; F₋ = ½ Σ I<sub>k</sub> e<sup>j(α<sub>k</sub> − φ<sub>k</sub>)</sup></p><p>Při p pólových dvojicích se za periodu posune vlna jen o dvě pólové rozteče, proto n<sub>s</sub> = 60·f/p.</p>
${wAsk([['Co se fyzicky otáčí?', 'Nic hmotného. Otáčí se rozložení indukce: maximum proudu se přesouvá z jednoho pásu drážek na sousední a s ním i poloha pólů.'], ['Proč se pole obrátí přehozením dvou přívodů?', 'Změní se pořadí, ve kterém fáze dosahují maxima. Sečtou se druhé členy odvození a první se zruší.'], ['Proč se jednofázový motor sám nerozběhne, ale roztočený běží?', 'Obě protiběžná pole jsou stejná a v klidu dávají stejné opačné momenty. Po roztočení má rotor k souhlasnému poli malý skluz a k opačnému skoro 2, takže převáží první. Zkuste předvolbu Jedna fáze s klecí a tlačítko Roztočit rukou.'], ['Je výsledek 3/2 jen pro tři fáze?', 'Obecně m/2 pro m fází posunutých v prostoru i v čase o stejný úhel. Pro dvě fáze posunuté o 90° vyjde 1.'], ['Točí se eliptické pole rovnoměrně?', 'Ne. Vektor je v hlavní ose delší a pomalejší, ve vedlejší kratší a rychlejší: plocha opsaná za jednotku času je stálá. Moment proto kolísá s dvojnásobkem frekvence.'], ['Kam se točí pole 5. a 7. harmonické ze schodovitého průběhu?', 'Pátá proti základnímu rychlostí n_s/5, sedmá souhlasně n_s/7. Třetí se v souměrném trojfázovém vinutí vyruší.'], ['Dokáže klec dohnat pole?', 'Ne. Při stejné rychlosti by se v tyčích nic neindukovalo a moment by zmizel. Odlehčený rotor se jen přiblíží, zbylý skluz pokryje ztráty.']])}</section></div>`;
  $('#po-6').innerHTML = [0, 60, 120, 180, 240, 300].map(a => `<button type="button" data-powt="${a}" aria-label="ωt = ${a}°">${poCut(a, { mini: 1 })[0]}<span>ωt = ${a}°</span></button>`).join('');
  poDraw(1); poStart(); if (d3) g3Mount($('#po-3d'), g3Pole()); else g3Drop();
}
function poDraw(all) {
  const f = $('#po-f'); if (!f) return; const S = poState(PO.wt); if (!f.hidden && (all || seen(f))) setHTML(f, (PO.v === 'vec' ? poField() : poCut(PO.wt))[0]);
  if (all || seen($('#po-w'))) setHTML($('#po-w'), poWave(S)); if (all || seen($('#po-u'))) setHTML($('#po-u'), poUnroll(S)); setHTML($('#po-info'), poInfo(S));
  const w = document.querySelector('[data-po="wt"]'); if (w && document.activeElement !== w) { w.value = Math.round(PO.wt % 360); $('#pov-wt').textContent = Math.round(PO.wt % 360) + ' °'; }
}
function poLoop(ts) {
  poRaf = 0; if (tab !== 'pole' || !$('#po-f')) { poLast = 0; return; }
  const dt = poLast ? Math.min(0.1, (ts - poLast) / 1000) : 0; poLast = ts;
  if (PO.play) { PO.wt = (PO.wt + PO.spd * dt) % 360; poStep(dt); if (ts - (PO.td || 0) > 38) { PO.td = ts; poDraw(); } }
  poRaf = requestAnimationFrame(poLoop);
}
function poStart() { if (!poRaf) { poLast = 0; poRaf = requestAnimationFrame(poLoop); } }
const poKeep = () => { const y = scrollY; renderPole($('#cards')); scrollTo(0, y); };
document.addEventListener('click', e => {
  if (tab !== 'pole') return;
  const b = e.target.closest('[data-pop]'), s = e.target.closest('[data-pos]'), q = e.target.closest('[data-powt]');
  if (b) { const p = PO_PRE[b.dataset.pop]; Object.assign(PO, { I: [...p.I], ph: [...p.ph], geo: p.geo, dc: !!p.dc, pre: b.dataset.pop }); poKeep(); return; }
  if (s) { const [k, v] = s.dataset.pos.split(':'); PO[k] = k === 'p' ? +v : v; if (k === 'rt' || k === 'p') { PO.wr = 0; if (v === 'klec') PO.thr = 0; } poKeep(); return; }
  if (q) { PO.wt = +q.dataset.powt; PO.play = false; if (PO.rt === 'ndl' || PO.rt === 'mag') { PO.thr = poFa(poState(PO.wt)) / PO.p; PO.wr = 0; } $('#po-go').textContent = '▶ Spustit'; poDraw(1); if (G3.v) { G3.v.dirty = true; g3Kick(); } document.querySelector('.pgrid').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (e.target.id === 'po-kick') { PO.wr = 0.85 * PO.spd * DEGR / PO.p; if (!PO.play) { PO.play = true; $('#po-go').textContent = '❚❚ Zastavit'; g3Kick(); } return; }
  if (e.target.id === 'po-go') { PO.play = !PO.play; g3Kick(); e.target.textContent = PO.play ? '❚❚ Zastavit' : '▶ Spustit'; }
});
document.addEventListener('input', e => {
  if (tab !== 'pole') return;
  const k = e.target.dataset && e.target.dataset.po; if (!k) return;
  const v = +e.target.value;
  if (k === 'wt') { PO.wt = v; PO.play = false; if (PO.rt === 'ndl' || PO.rt === 'mag') { PO.thr = poFa(poState(v)) / PO.p; PO.wr = 0; } const g = $('#po-go'); if (g) g.textContent = '▶ Spustit'; }
  else if (k === 'spd') { PO.wr *= v / PO.spd; PO.spd = v; } else if (k === 'ld') PO.ld = v;
  else if (k[0] === 'I') { PO.I[+k[1]] = v; PO.pre = null; }
  else if (k[0] === 'p') { PO.ph[+k[1]] = v; PO.pre = null; }
  const o = document.getElementById('pov-' + k); if (o) o.textContent = fmt(v, +e.target.step < 1 ? 2 : 0) + (k === 'wt' || k[0] === 'p' ? ' °' : k === 'spd' ? ' °/s' : '');
  if (!PO.pre) { document.querySelectorAll('[data-pop]').forEach(x => x.setAttribute('aria-pressed', 'false')); const t = $('#po-txt'); if (t) t.textContent = 'Vlastní nastavení: sledujte, jak se mění velikost zpětné složky F₋ a tvar pole.'; }
  poDraw(1); if (G3.v) { G3.v.dirty = true; g3Kick(); }
});
document.addEventListener('change', e => { if (tab !== 'pole') return; const k = e.target.dataset && e.target.dataset.poc; if (k) { PO[k] = e.target.checked; poDraw(1); } });

/* ===== Volba počtu pólů: motor stejného výkonu, typické poměry katalogových řad ===== */
/* poměry proti 2p = 4: magnetizační reaktance klesá (mmn se dělí na víc pólů), rozptyl a setrvačnost rostou */
const POLF = { 1: { Lh: 1.3, Ls: 0.95, R2: 0.95, J: 0.55 }, 2: { Lh: 1, Ls: 1, R2: 1, J: 1 }, 3: { Lh: 0.76, Ls: 1.1, R2: 1.12, J: 2 }, 4: { Lh: 0.6, Ls: 1.18, R2: 1.2, J: 3.2 } };
function imSetPoles(st, pn) {
  const po = st.pp in POLF ? st.pp : 2, a = POLF[pn], b = POLF[po], r = pn / po, s3 = x => +x.toPrecision(3); if (pn === st.pp) return;
  st.Lh = s3(st.Lh * a.Lh / b.Lh); for (const k of ['L1s', 'L2s']) st[k] = s3(st[k] * a.Ls / b.Ls); st.R2 = s3(st.R2 * a.R2 / b.R2); st.J = s3(st.J * a.J / b.J);
  for (const k of ['MN', 'Mz', 'Mlim']) if (st[k] != null) st[k] = s3(st[k] * r); for (const k of ['n1', 'n2', 'nb', 'ramp']) if (st[k] != null) st[k] = s3(st[k] / r); st.pp = pn;
}
{ const A = MODS.am, p0 = A.onChange; A.onChange = (k, st) => { let re = p0 ? p0(k, st) : 0; if (k === 'pol') { imSetPoles(st, +st.pol); Object.assign(st, A.autotune(st)); re = 1; } return re; };
  /* předvolby berou výchozí stroj; zvolený počet pólů zůstane */
  const lp = loadPreset; loadPreset = (id, t) => { const q = (t || tab) === 'am' && S.am ? +S.am.pol || 2 : 2; lp(id, t); if (q !== 2 && (t || 'am') === 'am') { const st = S.am; if (st.pp !== q) { st.pol = String(q); imSetPoles(st, q); Object.assign(st, A.autotune(st)); if (tab === 'am') { renderCtl(); run(); } } } }; }

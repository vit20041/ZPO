/* ===== Přímé řízení momentu se spínaným střídačem: Takahashi (kružnice) a Depenbrock (šestiúhelník) ===== */
/* vektory 1–6: 100, 110, 010, 011, 001, 101; 0 = 000, 7 = 111 */
const DTV = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1]];
const dtW = k => ((k - 1) % 6 + 6) % 6 + 1;
/* tabulka podle Takahashiho: dψ = 1 tok zvětšit, 0 zmenšit; dM = 1 / 0 / −1; n = sektor (1 kolem osy α) */
const dtTab = (dpsi, dM, n) => dM === 0 ? 0 : dtW(n + (dM > 0 ? (dpsi ? 1 : 2) : (dpsi ? -1 : -2)));
function simDTC(P) {
  const d = imDerived(P), { Lh, L1, L2, D, Ws } = d, pp = P.pp, R1 = P.R1, R2 = P.R2, Ud = P.g_Ud, sub1 = Math.max(1, Math.ceil(P.g_Ts / 10)), Ts = P.g_Ts * 1e-6, dt = Ts / sub1, N = Math.round(P.g_tEnd / Ts), k0 = Math.round(P.g_ta / Ts), kE = Math.min(N, Math.round(Math.min(P.g_tb, P.g_tEnd) / Ts)), rec = Math.max(1, Math.floor((kE - k0) / 4000));
  const dep = P.g_met === 'dep', h = P.g_psi / 1.0530, VA = k => (k - 1) * Math.PI / 3, nrm = (a, b, k) => a * Math.cos(VA(k) - Math.PI / 2) + b * Math.sin(VA(k) - Math.PI / 2);
  const s = new Float64Array(5), K = mkK(5), cw = mkPI(P.J / 0.02, 0.04), V = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const [a, b, c] = DTV[k]; return [2 / 3 * Ud * (a - (b + c) / 2), Ud * (b - c) / SQ3]; });
  let v = 0, dpsi = 1, dM = 0, side = 2, act = 1, dir = 1, bst = 0, ready = false, nsw = 0, M0 = 0, legs = [0, 0, 0], f1 = 0, thp = 0; const R = { t: [], n: [], nsync: [], nref: [], M: [], Mref: [], Mhi: [], Mlo: [], Mz: [], psi1: [], psiRef: [], pa: [], pb: [], psi2: [], ia: [], ib: [], ic: [], imag: [], vec: [], dpsi: [], dM: [], sec: [], ual: [], ube: [], P1: [], ang: [] };
  const fn = (y, o) => { const a = (L2 * y[0] - Lh * y[2]) / D, b = (L2 * y[1] - Lh * y[3]) / D, c = (L1 * y[2] - Lh * y[0]) / D, e = (L1 * y[3] - Lh * y[1]) / D, w = pp * y[4], M = 1.5 * pp * (y[0] * b - y[1] * a) - P.B * y[4]; o[0] = V[v][0] - R1 * a; o[1] = V[v][1] - R1 * b; o[2] = -R2 * c - w * y[3]; o[3] = -R2 * e + w * y[2]; o[4] = (M - loadTorque(P.load, M0, y[4], Ws, M)) / P.J; };
  const zero = () => { const ones = DTV[v][0] + DTV[v][1] + DTV[v][2]; return ones >= 2 ? 7 : 0; };                                   /* nulový vektor, který potřebuje méně přepnutí */
  let sM = 0, sM2 = 0, cM = 0, sP = 0, sP2 = 0, tz = 0, Mr = 0; const kS = Math.round(k0 + (kE - k0) * 0.0), stat = [];
  for (let k = 0; k <= N; k++) {
    const t = k * Ts, ia = (L2 * s[0] - Lh * s[2]) / D, ib = (L2 * s[1] - Lh * s[3]) / D, M = 1.5 * pp * (s[0] * ib - s[1] * ia), ps = Math.hypot(s[0], s[1]), an = Math.atan2(s[1], s[0]), sec = dtW(Math.floor((an + Math.PI / 6) / (Math.PI / 3)) + 1);
    M0 = t >= P.g_tz ? P.g_Mz : 0; const nr = t < P.g_t1 ? 0 : t < P.g_t2 ? P.g_n1 : P.g_n2; Mr = ready ? pi(cw, toRad(nr) - s[4], -P.g_Mm, P.g_Mm, Ts) : 0; let nv;
    if (!ready) { nv = Math.hypot(ia, ib) > P.g_Im * 0.9 ? 0 : 1; if (ps > (dep ? h : 0.97 * P.g_psi)) { ready = true; side = 2; } }              /* nabuzení stojícího motoru jedním vektorem */
    else if (!dep) {
      if (ps > P.g_psi + P.g_dp) dpsi = 0; else if (ps < P.g_psi - P.g_dp) dpsi = 1;
      const e = Mr - M; if (e > P.g_dM) dM = 1; else if (e < -P.g_dM) dM = -1; else if ((dM === 1 && e <= 0) || (dM === -1 && e >= 0)) dM = 0;
      nv = dM ? dtTab(dpsi, dM, sec) : zero();
    } else {
      if (act) dir = act; if (dir > 0 && nrm(s[0], s[1], dtW(side + 1)) >= h) side = dtW(side + 1); else if (dir < 0 && nrm(s[0], s[1], dtW(side - 1)) >= h) side = dtW(side - 1);          /* dosažena další strana šestiúhelníku */
      const e = Mr - M, W = s[4] >= 0 ? 1 : -1; if (Math.abs(toRpm(s[4])) < 30 || Math.abs(e) > 3 * P.g_dM) { act = e > P.g_dM ? 1 : e < -P.g_dM ? -1 : act; } else if (e * W > P.g_dM) act = W; else if (e * W < -P.g_dM) act = 0;
      if ((act === 1 && e < -P.g_dM) || (act === -1 && e > P.g_dM)) act = 0;
      const off = nrm(s[0], s[1], side); if (P.g_fx) { if (off < 0.97 * h) bst = 1; else if (off >= h) bst = 0; } else bst = 0;                       /* udržení toku: je-li strana moc uvnitř, sepne se vektor s vnější složkou */
      dM = act; dpsi = bst; nv = bst ? dtW(act === 1 ? side - 1 : side - 2) : act === 1 ? side : act === -1 ? dtW(side + 3) : zero();
    }
    if (nv !== v) { if (k >= k0 && k <= kE) for (let j = 0; j < 3; j++) if (DTV[nv][j] !== DTV[v][j]) nsw++; v = nv; }
    { let da = an - thp; da = Math.atan2(Math.sin(da), Math.cos(da)); thp = an; f1 += Ts / 0.01 * (da / Ts / TAU - f1); }
    if (k >= k0 && k <= kE) {
      cM++; sM += M - Mr; sM2 += (M - Mr) ** 2; sP += ps; sP2 += ps * ps;
      if ((k - k0) % rec === 0) { R.t.push(t); R.n.push(toRpm(s[4])); R.nsync.push(60 * f1 / pp); R.nref.push(nr); R.M.push(M); R.Mref.push(Mr); R.Mhi.push(Mr + P.g_dM); R.Mlo.push(Mr - P.g_dM); R.Mz.push(loadTorque(P.load, M0, s[4], Ws, M)); R.psi1.push(ps); R.psiRef.push(P.g_psi); R.pa.push(s[0]); R.pb.push(s[1]); R.psi2.push(Math.hypot(s[2], s[3])); R.ia.push(ia); R.ib.push(-ia / 2 + SQ3 / 2 * ib); R.ic.push(-ia / 2 - SQ3 / 2 * ib); R.imag.push(Math.hypot(ia, ib)); R.vec.push(v); R.dpsi.push(dpsi); R.dM.push(dM); R.sec.push(dep ? side : sec); R.ual.push(V[v][0]); R.ube.push(V[v][1]); R.P1.push(1.5 * (V[v][0] * ia + V[v][1] * ib)); R.ang.push(Math.atan2(s[1] * s[2] - s[0] * s[3], s[0] * s[2] + s[1] * s[3]) * 180 / Math.PI); }
    }
    if (k >= kE) break; for (let q = 0; q < sub1; q++) rk4(s, dt, fn, K);
    if (!isFinite(s[0])) { R.bad = true; break; }
  }
  Object.assign(R, { d, h, V, fsw: nsw / 6 / ((kE - k0) * Ts), dMef: Math.sqrt(sM2 / cM), psiAv: sP / cM, psiR: Math.sqrt(Math.max(0, sP2 / cM - (sP / cM) ** 2)) }); return R;
}

/* ===== Asynchronní motor s dvojím napájením a rozběh synchronního ventilového pohonu ===== */

/* ---------- dvojí napájení: stator na síti, rotor přes měnič; ustálený stav z T-schématu ---------- */
/* spotřebičová orientace: P > 0 do stroje. Dáno: otáčky (drží je dynamometr), moment a jalový výkon statoru. */
function dfmPoint(P, d, n, M, Q1) {
  const w1 = TAU * P.fN, U = d.Um / Math.SQRT2, W1 = w1 / P.pp, Xh = w1 * d.Lh, X1 = w1 * d.L1s, X2 = w1 * d.L2s, s = (W1 - toRad(n)) / W1;
  const Pd = M * W1; let a = Pd / (3 * U); const b = -Q1 / (3 * U);
  for (let k = 0; k < 40; k++) a = (Pd + 3 * P.R1 * (a * a + b * b)) / (3 * U);
  /* U_i = U − (R1 + jX1σ)·I1, I_μ = U_i/(jX_h), I_2 = I_μ − I_1, U_2 = (R_2 + jsX_2σ)·I_2 + s·U_i */
  const er = U - (P.R1 * a - X1 * b), ei = -(P.R1 * b + X1 * a), mr = ei / Xh, mi = -er / Xh, r2 = mr - a, i2 = mi - b;
  const ur = P.R2 * r2 - s * X2 * i2 + s * er, ui = P.R2 * i2 + s * X2 * r2 + s * ei;
  const I1 = Math.hypot(a, b), I2 = Math.hypot(r2, i2);
  return { s, I1, I2, Im: Math.hypot(mr, mi), U2: Math.hypot(ur, ui), Ui: Math.hypot(er, ei), P1: 3 * U * a, Q1, P2: 3 * (ur * r2 + ui * i2), Q2: 3 * (ui * r2 - ur * i2),
    Pd, Pj1: 3 * P.R1 * I1 * I1, Pj2: 3 * P.R2 * I2 * I2, Pm: M * toRad(n), f2: s * P.fN };
}
function simDFM(P) {
  const d = imDerived(P), N = 1500, R = { t: [], n: [], nsync: [], M: [], s: [], P1: [], P2: [], Pm: [], Pj: [], Pj1: [], Pj2: [], Pd: [], U2: [], U20: [], f2: [], I1: [], I2: [], Im: [], imag: [], psi1: [], Q1: [], Q2: [], cos: [], Psit: [] };
  for (let k = 0; k <= N; k++) {
    const t = P.d_tEnd * k / N, x = clamp((k / N - 0.08) / 0.84, 0, 1), n = P.d_na + (P.d_nb - P.d_na) * x, M = t < P.d_tM ? P.d_M1 : P.d_M2, q = dfmPoint(P, d, n, M, P.d_Q1 * 1e3);
    R.t.push(t); R.n.push(n); R.nsync.push(d.nS); R.M.push(M); R.s.push(q.s); R.P1.push(q.P1 / 1e3); R.P2.push(q.P2 / 1e3); R.Pm.push(q.Pm / 1e3); R.Pd.push(q.Pd / 1e3); R.Psit.push((q.P1 + q.P2) / 1e3);
    R.Pj1.push(q.Pj1 / 1e3); R.Pj2.push(q.Pj2 / 1e3); R.Pj.push((q.Pj1 + q.Pj2) / 1e3); R.U2.push(q.U2); R.U20.push(Math.abs(q.s) * q.Ui); R.f2.push(Math.abs(q.f2)); R.I1.push(q.I1); R.I2.push(q.I2); R.Im.push(q.Im);
    R.imag.push(q.I1 * Math.SQRT2); R.psi1.push(1); R.Q1.push(q.Q1 / 1e3); R.Q2.push(q.Q2 / 1e3); R.cos.push(q.P1 / Math.max(1e-6, Math.hypot(q.P1, q.Q1)));
  }
  R.d = d; return R;
}

/* ---------- ventilový pohon: síťový usměrňovač – tlumivka – invertor komutovaný motorem – SM ---------- */
function ventD(P) {
  const WN = toRad(P.v_nN), Ud0 = 1.35 * P.v_Us, IN = P.v_MN * WN / (1.35 * P.v_UN * Math.cos(P.v_beta * Math.PI / 180));
  return { WN, Ud0, IN, Imax: P.v_Ik * IN, kU: 1.35 * P.v_UN };
}
function simVent(P) {
  const D = ventD(P), dt = P.v_tEnd > 25 ? 2e-4 : 1e-4, N = Math.round(P.v_tEnd / dt), rec = Math.max(1, Math.floor(N / 6000)), L = P.v_Ld / 1e3, cb = Math.cos(P.v_beta * Math.PI / 180), cg = Math.cos(15 * Math.PI / 180);
  const cw = mkPI(P.v_J / 0.12, 0.6), ci = mkPI(L / (2 * 0.0035), L / P.v_R), tmu = 1.67e-3;
  let i = 0, W = 0, psi = 1, u = 0, th = 0, sec = 0, mode = 1, hold = false, tz = 0, nr = 0, stop = false;
  const R = { t: [], n: [], nr: [], nref: [], id: [], idref: [], ud: [], um: [], uac: [], psi: [], M: [], Mz: [], st: [], sec: [], ia: [], al: [], b: [], Ui: [], Pd: [], mo: [], Mel: [] };
  const BL = [1, 1, 0, -1, -1, 0];
  for (let k = 0; k <= N; k++) {
    const t = k * dt, run = t >= P.v_t1 && !(P.v_brk === 'coast' && t >= P.v_tb) && !stop, tgt = t < P.v_t1 ? 0 : t < P.v_tb ? toRad(P.v_n1) : 0, nu = W / D.WN;
    nr = tgt;
    const ps = Math.min(1, P.v_Up / 100 / Math.max(Math.abs(nu), 1e-3)); psi += dt / 0.08 * (ps - psi);
    const kM = D.kU * psi * (mode > 0 ? cb : cg) / D.WN, Ml = kM * D.Imax;
    let Mr = run ? pi(cw, nr - W, -Ml, Ml, dt) : 0; if (!run) cw.x = 0;
    if (t >= P.v_tb && P.v_brk === 'brake' && W < 0.012 * D.WN) stop = true;
    const want = Mr < 0 ? -1 : 1; let ir = Math.abs(Mr) / kM;
    if (want !== mode) { ir = 0; if (i < 0.01 * D.IN) mode = want; }
    /* sled spínání: po 60° elektrických; pod v_nt se proud mezi takty stáhne na nulu */
    const s6 = Math.floor(((P.v_pp * th) % TAU + TAU) % TAU / (TAU / 6)) % 6;
    if (Math.abs(nu) < P.v_nt / 100 && run) { if (s6 !== sec && !hold) { hold = true; tz = 0; } if (hold) { ir = 0; if (i < 0.01 * D.IN) tz += dt; if (tz > 2e-3) { sec = s6; hold = false; } } } else { sec = s6; hold = false; }
    const e = (mode > 0 ? cb : -cg) * D.kU * psi * nu;
    let uc = run ? pi(ci, ir - i, -0.87 * D.Ud0, 0.98 * D.Ud0, dt, e) : -0.87 * D.Ud0; if (ir === 0) { uc = -0.87 * D.Ud0; ci.x = 0; }
    u += dt / tmu * (uc - u);
    const conduct = i > 0 || u > e; let di = conduct && run ? (u - P.v_R * i - e) / L : i > 0 ? (-0.87 * D.Ud0 - P.v_R * i) / L : 0;
    const io = i; i = Math.max(0, i + dt * di);
    const M = mode * kM * i, W0 = W, Mf = loadTorque(P.v_load, P.v_Mz, W, D.WN, M) + (Math.abs(W) > 0.05 ? P.v_M0 * Math.sign(W) : clamp(M, -P.v_M0, P.v_M0));
    W += dt * (M - Mf) / P.v_J; if (W0 > 0 && W < 0 && M <= 0) W = 0; th += W * dt;
    if (k % rec === 0) {
      const on = io > 0.01 * D.IN;
      R.t.push(t); R.n.push(nu); R.nr.push(toRpm(W)); R.nref.push(toRpm(nr)); R.id.push(io); R.idref.push(ir); R.ud.push(on || run ? (on ? u : e) : 0); R.um.push(on ? e : 0); R.uac.push(P.v_UN * psi * Math.abs(nu)); R.psi.push(psi); R.M.push(M); R.Mz.push(Mf); R.Mel.push(M);
      R.st.push(!run && W < 0.012 * D.WN ? 0 : t >= P.v_tb ? 4 : t < P.v_t1 ? 0 : Math.abs(nu) < P.v_nt / 100 ? 1 : ps < 0.999 ? 3 : 2); R.sec.push(on ? sec : -1); R.ia.push(on ? BL[sec] * io : 0); R.al.push(on ? Math.acos(clamp(u / D.Ud0, -1, 1)) * 180 / Math.PI : NaN);
      R.b.push(mode > 0 ? 70 : -70); R.Ui.push(psi); R.Pd.push(e * io / 1e3); R.mo.push(mode);
    }
  }
  const at = f => { for (let k = 0; k < R.t.length; k++) if (f(k)) return k; return -1; }, iT = at(k => R.t[k] > P.v_t1 && R.n[k] >= P.v_nt / 100), iF = at(k => R.st[k] === 3), i95 = at(k => R.nr[k] >= 0.98 * P.v_n1), iB = at(k => R.t[k] >= P.v_tb), i0 = at(k => R.t[k] > P.v_tb && R.n[k] < 0.012);
  Object.assign(R, { D, iT, iF, i95, iB, i0 }); return R;
}

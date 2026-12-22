/* ===== Výkonové měniče: spínané modely s ideálními součástkami ===== */

/* ---------- tyristorový můstek (6pulzní) se zátěží R–L–U_i, komutace přes L_k ---------- */
function simRec6(P) {
  const w = TAU * 50, Um = P.r_U * Math.SQRT2 / SQ3, dt = 1e-5, N = Math.round(P.r_tEnd / 1e3 / dt), Lk = P.r_Lk / 1e3, L = P.r_L / 1e3, D = Math.PI / 180;
  const R = { t: [], va: [], vb: [], vc: [], ud: [], id: [], ia: [], uT: [], up: [], dn: [], E: [], uav: [], i1: [], i2: [], i3: [], i4: [], i5: [], i6: [], P: [] };
  const Ud0 = 1.35 * P.r_U, v = (j, x) => Um * Math.sin(x - j * TAU / 3), al0 = P.r_a, th0 = 0;
  let id = Math.max(0, (Ud0 * Math.cos(al0 * D) - P.r_E) / (P.r_R + 3 / Math.PI * w * Lk)), fail = -1, avg = Ud0 * Math.cos(al0 * D);
  /* skupina: o = vedoucí fáze, x = přebírající fáze (−1 = nekomutuje), i = proud, který už převzala */
  const mk = s => ({ s, o: 0, x: -1, i: 0, last: -1 }), G = [mk(1), mk(-1)];
  /* poslední zapálená fáze skupiny v úhlu x: horní a při 30° + α, dolní a při 210° + α */
  const gate = (g, x, a) => { const y = x / D - a - (g.s > 0 ? 30 : 210); return ((Math.floor(y / 120) % 3) + 3) % 3; };
  G.forEach(g => { g.o = gate(g, th0, al0); g.last = g.o; });
  const rec = Math.max(1, Math.floor(N / 3000)); let mu = NaN, muS = 0, cntDis = 0;
  for (let k = 0; k <= N; k++) {
    const t = k * dt, x = th0 + w * t, a = t * 1e3 >= P.r_ts ? P.r_a2 : al0, on = id > 1e-3; let ub = [0, 0];
    G.forEach((g, q) => {
      const j = gate(g, x, a);
      if (j !== g.last) { g.last = j; if (on && j !== g.o) { g.x = j; g.i = 0; muS = x; } else if (!on) { g.o = j; g.x = -1; } }
      const vo = v(g.o, x);
      if (g.x >= 0) {
        const vn = v(g.x, x), dv = g.s * (vn - vo);
        if (Lk > 0) g.i += dv / (2 * Lk) * dt; else g.i = dv > 0 ? id : 0;
        if (g.i >= id) { g.o = g.x; g.x = -1; mu = (x - muS) / D; ub[q] = vn; }
        else if (g.i <= 0 && dv < 0) { if (fail < 0) fail = t; g.x = -1; g.i = 0; ub[q] = vo; }          /* napětí změnilo znaménko dřív, než se proud přepnul: prohoření */
        else ub[q] = Lk > 0 ? (vo + vn) / 2 : vo;
      } else ub[q] = vo;
    });
    let ud = ub[0] - ub[1]; const cond = on || ud > P.r_E;
    if (!cond) { ud = P.r_E; cntDis++; G.forEach(g => { g.o = g.last; g.x = -1; }); }
    if (k % rec === 0) {
      const cur = [0, 0, 0, 0, 0, 0], sh = (g, off) => { if (g.x >= 0) { cur[off + g.o] = id - g.i; cur[off + g.x] = g.i; } else cur[off + g.o] = id; }; if (on) { sh(G[0], 0); sh(G[1], 3); }
      R.t.push(t * 1e3); R.va.push(v(0, x)); R.vb.push(v(1, x)); R.vc.push(v(2, x)); R.ud.push(ud); R.id.push(id); R.ia.push(cur[0] - cur[3]); R.E.push(P.r_E);
      R.up.push(cond ? ub[0] : NaN); R.dn.push(cond ? ub[1] : NaN); R.uT.push(cur[0] > 0 ? 0 : v(0, x) - (cond ? ub[0] : 0)); R.uav.push(avg); R.P.push(ud * id / 1e3);
      for (let j = 0; j < 6; j++) R['i' + (j + 1)].push(cur[j]);
    }
    avg += dt / 3.33e-3 * (ud - avg);
    if (cond) { const Lt = L + 2 * Lk; id = Math.max(0, id + dt * (ud - P.r_R * id - P.r_E) / Lt); }
  }
  Object.assign(R, { Ud0, fail, mu, dis: cntDis / N }); return R;
}

/* ---------- pulzní měnič: 1, 2 nebo 4 kvadranty, zátěž R–L–U_i ---------- */
function simChop(P) {
  const T = 1 / (P.c_f * 1e3), n = 14, N = 5600, dt = n * T / N, L = P.c_L / 1e3, q = P.c_q, R = { t: [], tri: [], z: [], u: [], i: [], is: [], s1: [], s2: [], E: [], uav: [], uL: [] };
  const Uav = q === '4' ? P.c_U * (2 * P.c_z - 1) : P.c_U * P.c_z; let i = (Uav - P.c_E) / P.c_R; if (q === '1') i = Math.max(0, i);
  const step = (k, rec) => {
    const x = (k * dt / T) % 1, tri = x < 0.5 ? 2 * x : 2 - 2 * x, on = P.c_z > tri; let u, is;
    if (q === '4') { u = on ? P.c_U : -P.c_U; is = on ? i : -i; }
    else if (q === '2') { u = on ? P.c_U : 0; is = on ? i : 0; }
    else { u = on ? P.c_U : i > 1e-6 ? 0 : P.c_E; is = on ? i : 0; }
    if (rec) { R.t.push(k * dt * 1e3); R.tri.push(tri); R.z.push(P.c_z); R.u.push(u); R.i.push(i); R.is.push(is); R.s1.push(on ? 1 : 0); R.E.push(P.c_E); R.uav.push(Uav); R.uL.push(u - P.c_E - P.c_R * i); }
    let ni = i + dt * (u - P.c_R * i - P.c_E) / L; if (q === '1' && !on && ni < 0) ni = 0; if (q === '1' && on && ni < 0) ni = 0; i = ni;
  };
  const warm = Math.min(400, Math.ceil(6 * L / P.c_R / T)) * (N / n); for (let k = 0; k < warm; k++) step(k, false); for (let k = 0; k <= N; k++) step(k, k % 2 === 0);
  let mx = -Infinity, mn = Infinity, su = 0, si = 0; R.i.forEach((x, k) => { mx = Math.max(mx, x); mn = Math.min(mn, x); su += R.u[k]; si += x; });
  Object.assign(R, { Uav, dI: mx - mn, Um: su / R.u.length, Im: si / R.i.length, imin: mn, imax: mx }); return R;
}

/* ---------- třífázový střídač: obdélník, sinusová PWM, SVM; zátěž R–L–U_i (motor) ---------- */
function simInv(P) {
  const w = TAU * P.i_f, T1 = 1 / P.i_f, per = 2, N = 12000 * per, dt = per * T1 / N, L = P.i_L / 1e3, md = P.i_mod, Ud = P.i_Ud;
  const mf = Math.max(3, Math.round(P.i_fs * 1e3 / P.i_f / 3) * 3), Em = P.i_E * Math.SQRT2 / SQ3;
  const amp = md === 'six' ? 2 / Math.PI * Ud : P.i_m * (md === 'svm' ? Ud / SQ3 : Ud / 2);
  const R = { t: [], ref: [], tri: [], sa: [], sb: [], sc: [], ua: [], uab: [], ia: [], ib: [], ic: [], idc: [], u1: [], vec: [], ral: [], rbe: [], th: [] };
  /* ustálený fázor pro počáteční podmínku: I = (U1 − E)/(R + jωL), E zpožděné o i_d */
  const de = P.i_del * Math.PI / 180, zr = P.i_R, zi = w * L, er = amp * 1 - Em * Math.cos(de), ei = Em * Math.sin(de), zz = zr * zr + zi * zi, Ir = (er * zr + ei * zi) / zz, Ii = (ei * zr - er * zi) / zz;
  const i = [0, 1, 2].map(j => Ir * Math.cos(-j * TAU / 3) - Ii * Math.sin(-j * TAU / 3)), uabF = new Float64Array(N);
  for (let k = 0; k <= N; k++) {
    const t = k * dt, x = w * t, r = [0, 1, 2].map(j => Math.cos(x - j * TAU / 3)); let m = r.map(c => md === 'svm' ? P.i_m * 2 / SQ3 * c : P.i_m * c);
    if (md === 'svm') { const z = -(Math.max(...m) + Math.min(...m)) / 2; m = m.map(c => c + z); }
    const y = (t * P.i_f * mf + 0.25) % 1, tri = y < 0.5 ? 4 * y - 1 : 3 - 4 * y, s = md === 'six' ? r.map(c => c >= 0 ? 1 : 0) : m.map(c => c > tri ? 1 : 0);
    const n0 = (s[0] + s[1] + s[2]) / 3, u = s.map(c => (c - n0) * Ud), e = [0, 1, 2].map(j => Em * Math.cos(x - de - j * TAU / 3));
    if (k < N) uabF[k] = (s[0] - s[1]) * Ud;
    if (k % 4 === 0) {
      R.t.push(t * 1e3); R.ref.push(md === 'six' ? NaN : m[0]); R.tri.push(md === 'six' ? NaN : tri); R.sa.push(s[0]); R.sb.push(s[1]); R.sc.push(s[2]); R.ua.push(u[0]); R.uab.push((s[0] - s[1]) * Ud); R.u1.push(amp * r[0]);
      R.ia.push(i[0]); R.ib.push(i[1]); R.ic.push(i[2]); R.idc.push(s[0] * i[0] + s[1] * i[1] + s[2] * i[2]); R.vec.push(s[0] * 4 + s[1] * 2 + s[2]); R.th.push(x); R.ral.push(amp * Math.cos(x)); R.rbe.push(amp * Math.sin(x));
    }
    for (let j = 0; j < 3; j++) i[j] += dt * (u[j] - P.i_R * i[j] - e[j]) / L;
  }
  /* spektrum sdruženého napětí (efektivní hodnoty harmonických) a zkreslení proudu */
  const n1 = N / per, H = Math.min(120, 2 * mf + 8), sp = []; let ih = 0, i1 = 0;
  for (let h = 1; h <= H; h++) { let c = 0, q = 0; for (let k = 0; k < n1; k += 2) { c += uabF[k] * Math.cos(TAU * h * k / n1); q += uabF[k] * Math.sin(TAU * h * k / n1); } const U = Math.hypot(c, q) * 4 / n1 / Math.SQRT2; sp.push([h, U]); if (h > 1) ih += (U / SQ3 / Math.hypot(P.i_R, h * w * L)) ** 2; }
  let s2 = 0; for (const x of R.ia) s2 += x * x; i1 = Math.sqrt(Math.max(1e-9, s2 / R.ia.length - ih));
  Object.assign(R, { sp, mf, amp, I: Math.sqrt(s2 / R.ia.length), THDi: Math.sqrt(ih) / i1 * 100, U1: sp[0][1], Pd: 0 }); let p = 0; for (const x of R.idc) p += x * Ud; R.Pd = p / R.idc.length; return R;
}

/* ---------- diodový usměrňovač, meziobvod s kondenzátorem a brzdný odpor ---------- */
function simLink(P) {
  const w = TAU * 50, Um = P.l_U * Math.SQRT2 / SQ3, Ls = 2 * P.l_Ls / 1e3, C = P.l_C / 1e6, dt = 1e-5, N = Math.round(P.l_tEnd / 1e3 / dt), rec = Math.max(1, Math.floor(N / 4000));
  const R = { t: [], ur: [], uc: [], ir: [], ia: [], il: [], ib: [], P: [], hi: [], lo: [], br: [] }, Uoff = P.l_Ub * 0.96; let uc = Math.SQRT2 * P.l_U * 0.96, ir = P.l_P1 * 1e3 / uc, br = false, hi = 0, lo = 0, Eb = 0, umax = 0;
  for (let k = 0; k <= N; k++) {
    const t = k * dt, x = w * t, v = [0, 1, 2].map(j => Um * Math.sin(x - j * TAU / 3)), a = v.indexOf(Math.max(...v)), b = v.indexOf(Math.min(...v)); hi = a; lo = b; const ur = v[a] - v[b];
    const p = (t * 1e3 < P.l_t1 ? P.l_P1 : P.l_P2) * 1e3, il = p / Math.max(uc, 50);
    if (P.l_br) { if (uc > P.l_Ub) br = true; else if (uc < Uoff) br = false; } else br = false; const ib = br ? uc / P.l_Rb : 0;
    if (k % rec === 0) { R.t.push(t * 1e3); R.ur.push(ur); R.uc.push(uc); R.ir.push(ir); R.ia.push(ir > 0.01 ? (a === 0 ? ir : b === 0 ? -ir : 0) : 0); R.il.push(il); R.ib.push(ib); R.P.push(p / 1e3); R.hi.push(ir > 0.01 ? a : -1); R.lo.push(ir > 0.01 ? b : -1); R.br.push(br ? 1 : 0); }
    if (ir > 0 || ur > uc) ir = Math.max(0, ir + dt * (ur - uc - 0.05 * ir) / Ls); uc = Math.max(0, uc + dt * (ir - il - ib) / C); Eb += ib * uc * dt; umax = Math.max(umax, uc);
    if (uc > 2500) break;
  }
  R.Eb = Eb; R.umax = umax; return R;
}

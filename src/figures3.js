/* ---- doplněná schémata k výkladu ---- */
const box3 = (x, y, w, h, t, cls = 'bx', c = 'b') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="${cls}"/>` + String(t).split('|').map((s, i, a) => T(x + w / 2, y + h / 2 + 5 + (i - (a.length - 1) / 2) * 17, s, 'middle', i ? 'sm' : c)).join('');
FIG.stavy = () => {
  let g = defs; const B = (x, y, t, s, c) => box3(x, y, 132, 50, t + '|' + s, c || 'bx');
  g += B(20, 120, 'KLID', 'bez napětí') + B(210, 120, 'PŘIPRAVEN', 'pomocné pohony') + B(420, 30, 'ROZBĚH', 'přechodný') + B(630, 120, 'BĚH', 'ustálený') + B(420, 120, 'DOBĚH', 'přechodný') + B(420, 210, 'BRZDĚNÍ', 'přechodný') + B(210, 270, 'HAVÁRIE', 'z každého stavu', 'bxm');
  g += arr([[152, 138], [208, 138]]) + arr([[210, 156], [154, 156]]) + arr([[300, 120], [418, 62]]) + arr([[552, 62], [680, 118]]) + arr([[630, 145], [554, 145]]) + arr([[420, 145], [344, 145]]) + arr([[690, 170], [554, 236]]) + arr([[420, 236], [300, 172]]) + arr([[276, 172], [276, 268]]) + arr([[210, 295], [86, 295], [86, 172]]);
  return svg(780, 336, g, 'Provozní stavy pohonu: trvalé (KLID, PŘIPRAVEN, BĚH, HAVÁRIE) a přechodné (ROZBĚH, DOBĚH, BRZDĚNÍ)');
};
FIG.zatez = () => {
  let g = defs; const X0 = 60, Y0 = 250, W = 300, H = 210, xm = 1.3, X = m => X0 + m / xm * W, Y = w => Y0 - w / 1.25 * H;
  g += arr([[X0, Y0], [X0 + W + 14, Y0]]) + arr([[X0, Y0], [X0, Y0 - H - 14]]) + T(X0 + W + 14, Y0 + 18, 'M/M_N', 'end', 'b') + T(X0 - 8, Y0 - H - 4, 'Ω/Ω_N', 'end', 'b') + `<circle cx="${X(1)}" cy="${Y(1)}" r="5" class="kf"/>`;
  const K = [[0, 'k', 'hoblovková k = 0: M = konst., P ~ Ω', 'hoblovky, pojezdy, válcovací tratě'], [1, 'kbl', 'kalandrová k = 1: M ~ Ω, P ~ Ω²', 'kalandry, viskózní tření'], [2, 'kr', 'ventilátorová k = 2: M ~ Ω², P ~ Ω³', 'čerpadla, ventilátory, kompresory'], [-1, 'kor', 'navíječková k = −1: M ~ 1/Ω, P = konst.', 'navíječky, obrábění stálým výkonem']];
  K.forEach(([k, c, t, u], i) => { const p = []; for (let j = 1; j <= 120; j++) { const w = 1.2 * j / 120, m = w ** k; if (m <= xm) p.push([X(m), Y(w)]); } g += pth(p, c); const y = 58 + i * 50; g += L(430, y - 4, 466, y - 4, c) + T(476, y, t, 'start', 'b') + T(476, y + 19, u, 'start', 'sm'); });
  return svg(800, 284, g, 'Zátěžné charakteristiky v rovině Ω–M; všechny procházejí jmenovitým bodem');
};
FIG.stabil = () => {
  let g = defs; const X0 = 50, Y0 = 240, W = 320, H = 200, X = m => X0 + m / 2.8 * W, Y = n => Y0 - n * H, M = n => { const s = 1 - n; return 2 * 2.5 / (s / 0.2 + 0.2 / Math.max(s, 1e-4)); };
  g += arr([[X0, Y0], [X0 + W + 14, Y0]]) + arr([[X0, Y0], [X0, Y0 - H - 22]]) + T(X0 + W + 12, Y0 + 18, 'M', 'end', 'b') + T(X0 - 6, Y0 - H - 12, 'Ω', 'end', 'b');
  const p = []; for (let i = 0; i <= 200; i++) p.push([X(M(i / 200)), Y(i / 200)]); g += pth(p, 'kr') + L(X(1.5), Y0, X(1.5), Y(1.06), 'kbl') + T(X(1.5) + 6, Y(0.3), 'M_z', 'start', 'b');
  const f = (a, b) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (M(a) - 1.5) * (M(m) - 1.5) <= 0 ? b = m : a = m; } return (a + b) / 2; }, h = f(0.82, 0.999), l = f(0, 0.79);
  g += `<circle cx="${X(1.5)}" cy="${Y(h)}" r="6" class="kf"/><circle cx="${X(1.5)}" cy="${Y(l)}" r="6" class="kb"/>` + T(X(1.5) + 12, Y(h) - 6, 'A stabilní', 'start', 'b') + T(X(1.5) - 12, Y(l) + 5, 'B labilní', 'end', 'b');
  const x = 430; g += T(x, 50, 'Zkouška: rychlost o kousek zvýšíme', 'start', 'b') + T(x, 80, 'bod A: M < M_z → pohon zpomalí zpět', 'start') + T(x, 104, 'bod B: M > M_z → pohon zrychluje dál', 'start') + T(x, 140, 'Podmínka: ∂M/∂Ω < ∂M_z/∂Ω', 'start', 'b') + T(x, 172, 'Z klidu se tento pohon nerozběhne:', 'start') + T(x, 194, 'záběrný moment je menší než M_z.', 'start');
  return svg(760, 272, g, 'Statická stabilita: asynchronní motor s konstantní zátěží');
};
FIG.druhy = () => {
  let g = defs; const S = [['S1', 'trvalé', [[0, 1, 1]]], ['S2', 'krátkodobý chod', [[0, 0.4, 1.35]]], ['S3', 'přerušovaný chod', [[0, 0.17, 1.2], [0.3, 0.47, 1.2], [0.6, 0.77, 1.2], [0.9, 1, 1.2]]], ['S6', 'přerušované zatížení', [[0, 0.17, 1.2], [0.17, 0.3, 0.25], [0.3, 0.47, 1.2], [0.47, 0.6, 0.25], [0.6, 0.77, 1.2], [0.77, 0.9, 0.25], [0.9, 1, 1.2]]]];
  S.forEach(([n, t, P0], i) => { const x0 = 40 + (i % 2) * 400, y0 = 118 + Math.floor(i / 2) * 150, W = 320, X = u => x0 + u * W; g += T(x0, y0 - 88, n + ' – ' + t, 'start', 'b') + arr([[x0, y0], [x0 + W + 12, y0]]) + arr([[x0, y0], [x0, y0 - 80]]) + T(x0 + W + 10, y0 + 16, 't', 'end', 'sm');
    for (const [a, b, h] of P0) g += `<rect x="${f1(X(a))}" y="${f1(y0 - h * 34)}" width="${f1((b - a) * W)}" height="${f1(h * 34)}" class="fe3"/>`;
    let th = 0; const p = []; for (let k = 0; k <= 200; k++) { const u = k / 200, q = P0.find(([a, b]) => u >= a && u < b), dP = q ? q[2] ** 2 : 0; th += (dP - th) / 200 * (i === 0 ? 4 : i === 1 ? 2.2 : 3.2); p.push([X(u), y0 - th * 52]); } g += pth(p, 'kr') + L(x0, y0 - 52 * (i < 2 ? 1 : 0.95), x0 + W, y0 - 52 * (i < 2 ? 1 : 0.95), 'kd'); });
  return svg(800, 290, g, 'Druhy zatížení: šedě zatížení, červeně oteplení, čárkovaně dovolené oteplení');
};
FIG.cislic = () => {
  let g = defs; const y = 70; g += T(18, y + 5, 'w', 'start', 'b') + arr([[32, y], [62, y]]) + `<circle cx="74" cy="${y}" r="12" class="bx"/>` + T(74, y + 5, '−', 'middle', 'b') + arr([[86, y], [120, y]]) + T(102, y - 8, 'e(k)', 'middle', 'sm') + box3(120, 42, 150, 56, 'algoritmus|diferenční rovnice') + arr([[270, y], [310, y]]) + T(290, y - 8, 'u(k)', 'middle', 'sm') + box3(310, 42, 120, 56, 'D/A nebo PWM|tvarovač 0. řádu') + arr([[430, y], [470, y]]) + box3(470, 42, 110, 56, 'soustava|spojitá') + arr([[580, y], [680, y]]) + T(690, y + 5, 'x(t)', 'start', 'b');
  g += arr([[630, y], [630, 150], [432, 150]]) + box3(310, 122, 120, 56, 'A/D|vzorkování T') + arr([[310, 150], [74, 150], [74, 84]]) + T(190, 142, 'x(k): v čase vzorkováno, v amplitudě kvantováno', 'middle', 'sm') + `<rect x="54" y="26" width="388" height="164" rx="10" class="bxd"/>` + T(60, 206, 'číslicový regulátor (mikroprocesor)', 'start', 'sm');
  return svg(740, 216, g, 'Číslicová regulace: spojitá soustava, vzorkovaný a kvantovaný regulátor');
};
FIG.rozbeh = () => {
  let g = defs; const X0 = 56, Y0 = 250, W = 330, H = 210, mx = 2.8, X = m => X0 + m / mx * W, Y = n => Y0 - n * H, K = (sk, mk) => { const p = []; for (let i = 0; i <= 200; i++) { const s = 1 - i / 200; p.push([X(s < 1e-4 ? 0 : 2 * mk / (s / sk + sk / s)), Y(1 - s)]); } return p; };
  g += arr([[X0, Y0], [X0 + W + 12, Y0]]) + arr([[X0, Y0], [X0, Y0 - H - 16]]) + T(X0 + W + 10, Y0 + 18, 'M/M_N', 'end', 'b') + T(X0 - 6, Y0 - H - 8, 'n/n_s', 'end', 'b');
  g += pth(K(0.2, 2.5), 'k') + pth(K(0.2, 2.5 / 3), 'kbl') + pth(K(1, 2.5), 'kr') + pth(K(0.5, 2.5), 'kor');
  [['k', 'přímo na síť (trojúhelník)', 'I_zab = 5–8 I_N'], ['kbl', 'hvězda: U/√3 na fázi', 'proud i moment na 1/3'], ['kor', 'kroužkový, odpor v rotoru', 's_zv roste, M_max stejný'], ['kr', 'R_p tak, že s_zv = 1', 'záběrný moment = moment zvratu']].forEach(([c, t, u], i) => { const y = 54 + i * 50; g += L(440, y - 4, 476, y - 4, c) + T(486, y, t, 'start', 'b') + T(486, y + 19, u, 'start', 'sm'); });
  return svg(790, 284, g, 'Rozběh asynchronního motoru: jak způsob rozběhu mění charakteristiku');
};
FIG.brzdeni = () => {
  let g = defs; const cx = 230, cy = 160, A = 62, B = 118, X = m => cx + m * A, Y = n => cy - n * B, k = (sk, mk, ns) => { const p = []; for (let i = 0; i <= 260; i++) { const n = -1.25 + 2.5 * i / 260, s = (ns - n) / ns; p.push([X(ns * 2 * mk / (s / sk + sk / (Math.abs(s) < 1e-4 ? 1e-4 : s))), Y(n)]); } return p; };
  g += arr([[20, cy], [440, cy]]) + arr([[cx, 312], [cx, 8]]) + T(438, cy + 18, 'M', 'end', 'b') + T(cx + 8, 18, 'Ω', 'start', 'b') + pth(k(0.2, 2.5, 1), 'k') + pth(k(0.2, 2.5, -1), 'kr');
  const d = []; for (let i = 0; i <= 200; i++) { const n = 1.25 * i / 200; d.push([X(-2 * 1.7 / (n / 0.15 + 0.15 / Math.max(n, 1e-4))), Y(n)]); } g += pth(d, 'kbl') + T(X(2.2), Y(0.95), 'motor', 'middle', 'sm') + T(X(-2.1), Y(1.17), 'rekuperace', 'middle', 'sm');
  for (const [m, n] of [[0.55, 0.955], [-0.62, 1.05]]) g += `<circle cx="${X(m)}" cy="${Y(n)}" r="4.5" class="kf"/>`;
  [['k', 'pole vpřed: nad Ω_1 generátor (rekuperace)', 's < 0, energie do sítě'], ['kr', 'přehozené dvě fáze: brzdění protiproudem', 's ≈ 2 na začátku, v nule vypnout'], ['kbl', 'stejnosměrný proud do statoru', 'stojící pole, moment v nule zanikne']].forEach(([c, t, u], i) => { const y = 70 + i * 62; g += L(470, y - 4, 506, y - 4, c) + T(516, y, t, 'start', 'b') + T(516, y + 19, u, 'start', 'sm'); });
  return svg(860, 320, g, 'Brzdění asynchronního motoru v rovině Ω–M');
};
FIG.vektory = () => {
  let g = defs; const cx = 190, cy = 165, R = 120, P6 = k => [cx + R * Math.cos(k * Math.PI / 3), cy - R * Math.sin(k * Math.PI / 3)], N = ['100', '110', '010', '011', '001', '101'];
  g += `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => P6(k).map(f1).join(',')).join(' ')}" class="kd"/>`;
  for (let k = 0; k < 6; k++) { const [x, y] = P6(k); g += arr([[cx, cy], [x, y]]) + T(cx + (R + 30) * Math.cos(k * Math.PI / 3), cy - (R + 22) * Math.sin(k * Math.PI / 3) + 5, `U${k + 1} (${N[k]})`, 'middle', 'sm'); }
  const a = 25 * Math.PI / 180, r = 82, ux = cx + r * Math.cos(a), uy = cy - r * Math.sin(a), t2 = r * Math.sin(a) / Math.sin(Math.PI / 3), t1 = r * Math.cos(a) - t2 / 2; g += `<path d="M${cx} ${cy}L${f1(cx + t1)} ${cy}L${f1(ux)} ${f1(uy)}" class="kr"/><path d="M${cx} ${cy}L${f1(ux)} ${f1(uy)}" class="kbl" style="stroke-width:3"/>` + T(ux + 8, uy + 4, 'U*', 'start', 'b') + `<circle cx="${cx}" cy="${cy}" r="4" class="kf"/>` + T(cx - 10, cy + 20, 'U7, U8', 'end', 'sm');
  const x = 400; g += T(x, 56, 'Střídač má 2³ = 8 stavů', 'start', 'b') + T(x, 80, '6 aktivních vektorů po 60°, 2 nulové (111, 000)', 'start', 'sm') + T(x, 116, 'Modulace prostorového vektoru (SVM)', 'start', 'b') + T(x, 140, 'U*·T_sp = U1·t_1 + U2·t_2 + U0·t_0', 'start') + T(x, 164, 'délku U* určují aktivní časy, zbytek doplní nulový vektor', 'start', 'sm') + T(x, 200, 'Obdélníkové řízení: vektor skáče po 60°', 'start', 'sm') + T(x, 224, 'DTC: tok jde ve směru sepnutého vektoru', 'start', 'sm');
  return svg(800, 320, g, 'Napěťové vektory třífázového střídače a modulace prostorového vektoru');
};
FIG.pwm = () => {
  let g = defs; const X0 = 60, W = 640, X = u => X0 + u * W, c = 80, A = 52, n = 15, sg = u => 0.8 * Math.sin(2 * Math.PI * u), tr = u => { const q = (u * n + 0.25) % 1; return q < 0.5 ? 4 * q - 1 : 3 - 4 * q; }; const a = [], b = [];
  for (let i = 0; i <= 1200; i++) { const u = i / 1200; a.push([X(u), c - A * sg(u)]); b.push([X(u), c - A * tr(u)]); } g += L(X0, c, X0 + W, c, 'kd') + pth(b, 'kg') + pth(a, 'kr') + T(X0, 16, 'referenční sinus (červeně) a nosný trojúhelníkový signál', 'start', 'sm');
  let d = '', st = null; const yb = 200; for (let i = 0; i <= 2400; i++) { const u = i / 2400, s = sg(u) > tr(u) ? 1 : -1; if (s !== st) { d += (d ? `L${f1(X(u))} ${st > 0 ? yb - 34 : yb + 34}L` : 'M') + `${f1(X(u))} ${s > 0 ? yb - 34 : yb + 34}`; st = s; } } d += `L${X0 + W} ${st > 0 ? yb - 34 : yb + 34}`; g += `<path d="${d}" class="k"/>` + L(X0, yb, X0 + W, yb, 'kd') + T(X0 - 6, yb - 30, '+U_d/2', 'end', 'sm') + T(X0 - 6, yb + 38, '−U_d/2', 'end', 'sm'); const e = []; for (let i = 0; i <= 200; i++) e.push([X(i / 200), yb - 34 * sg(i / 200)]); g += pth(e, 'kr') + T(X0, yb + 62, 'výstupní napětí fáze a jeho první harmonická', 'start', 'sm');
  return svg(730, 272, g, 'Šířkově pulzní modulace: suboscilační (sinusová) metoda');
};
FIG.reverz = () => {
  let g = defs; const X0 = 60, W = 640; const X = t => X0 + t / 10 * W; g += arr([[X0, 90], [X0 + W + 12, 90]]) + T(X0 + W + 10, 108, 't', 'end', 'sm') + T(X0 - 8, 40, 'i_d', 'end', 'b') + pth([[X(0), 40], [X(2), 40], [X(4), 90], [X(5.4), 90], [X(7.6), 140], [X(10), 140]], 'kr');
  for (const [t, s] of [[2, '1'], [4, '2'], [4.8, '3'], [5.4, '4']]) g += L(X(t), 22, X(t), 156, 'kd') + `<circle cx="${X(t)}" cy="18" r="11" class="bx"/>` + T(X(t), 23, s, 'middle', 'b');
  g += T(X(1), 32, 'můstek 1 vede', 'middle', 'sm') + T(X(8.8), 158, 'můstek 2 vede', 'middle', 'sm') + T(X0, 190, '1  požadavek na opačný proud: regulátor zablokován, můstek 1 skokem do invertoru, proud klesá', 'start', 'sm') + T(X0, 210, '2  proud je nulový: čeká se na bezpečné zjištění nuly (komparátor + zpoždění)', 'start', 'sm') + T(X0, 230, '3  impulzy můstku 1 vypnuty, po pauze zapnuty impulzy můstku 2 (začíná v invertorové mezi)', 'start', 'sm') + T(X0, 250, '4  regulátor uvolněn, proud roste v opačném smyslu; bezproudá pauza trvá několik ms', 'start', 'sm');
  return svg(740, 264, g, 'Reverzace proudu bez okruhových proudů: sled operací');
};
FIG.pq = () => {
  let g = defs; const cx = 230, cy = 220, S0 = 130, qm = -95, Rf = 205; g += arr([[40, cy], [430, cy]]) + arr([[cx, 250], [cx, 28]]) + T(428, cy + 18, 'Q dodávaný', 'end', 'b') + T(48, cy + 18, 'Q odebíraný', 'start', 'sm') + T(cx + 8, 34, 'P', 'start', 'b');
  const A = (x, r, a, b) => { const p = []; for (let i = 0; i <= 90; i++) { const t = a + (b - a) * i / 90; p.push([cx + x + r * Math.cos(t), cy - r * Math.sin(t)]); } return p; }; g += pth(A(0, S0, 0, Math.PI), 'kbl') + pth(A(qm, Rf, 0, 1.35), 'kr') + pth([[cx - 62, cy], [cx - 70, cy - 70], [cx - 84, cy - 130]], 'kor') + `<circle cx="${cx + qm}" cy="${cy}" r="4" class="kf"/>`;
  [['kbl', 'mez statorového proudu', 'kružnice se středem v počátku'], ['kr', 'mez rotorového (budicího) proudu', 'střed v magnetizačním jalovém výkonu'], ['kor', 'mez podbuzení', 'hrozí vypadnutí ze synchronizmu']].forEach(([c, t, u], i) => { const y = 74 + i * 52; g += L(470, y - 4, 506, y - 4, c) + T(516, y, t, 'start', 'b') + T(516, y + 19, u, 'start', 'sm'); });
  return svg(800, 262, g, 'Provozní oblast synchronního stroje v rovině P–Q a omezovače budicí soustavy');
};
FIG.ventil = () => {
  let g = defs; const y = 80; g += T(16, y + 5, '3~', 'start', 'b') + L(38, y, 70, y) + box3(70, 48, 130, 64, 'usměrňovač|řídí proud I_d') + L(200, 62, 250, 62) + `<path d="M250 62q8 -14 16 0q8 -14 16 0q8 -14 16 0" class="k"/>` + T(274, 44, 'L_d', 'middle', 'sm') + L(298, 62, 340, 62) + L(200, 98, 340, 98) + box3(340, 48, 130, 64, 'invertor|komutuje motor') + L(470, y, 530, y) + `<circle cx="565" cy="${y}" r="35" class="bx"/>` + T(565, y - 2, 'SM', 'middle', 'b') + T(565, y + 16, 'přebuzený', 'middle', 'sm') + arr([[565, 116], [565, 160], [406, 160], [406, 114]]) + T(486, 178, 'poloha toku → okamžik sepnutí', 'middle', 'sm') + arr([[135, 178], [135, 114]]) + T(135, 196, 'regulátor otáček a proudu', 'middle', 'sm') + T(620, 62, 'budicí proud', 'start', 'sm') + arr([[700, y], [602, y]]);
  return svg(740, 206, g, 'Synchronní ventilový pohon: měnič s proudovým meziobvodem');
};
FIG.pmgraf = () => {
  let g = defs; const X = u => 60 + u * 640; [['AC (sinusový)', 60, u => Math.sin(2 * Math.PI * u)], ['EC / BLDC', 170, u => { const a = u * 360; return a > 30 && a < 150 ? 1 : a > 210 && a < 330 ? -1 : 0; }]].forEach(([t, y, f]) => { g += L(60, y, 700, y, 'kd') + T(60, y - 46, t, 'start', 'b'); const p = [], q = []; for (let i = 0; i <= 720; i++) { const u = i / 720; p.push([X(u), y - 34 * f(u)]); const a = u * 360, e = t[0] === 'A' ? Math.sin(2 * Math.PI * u) : a < 30 ? a / 30 : a < 150 ? 1 : a < 210 ? (180 - a) / 30 : a < 330 ? -1 : (a - 360) / 30; q.push([X(u), y - 28 * e]); } g += pth(q, 'kbl') + pth(p, 'kr'); });
  g += T(60, 228, 'červeně proud fáze, modře indukované napětí; u EC vedou vždy dvě fáze, přepíná se po 60° podle Hallových sond', 'start', 'sm'); return svg(740, 240, g, 'Proudy motorů s permanentními magnety: sinusový a obdélníkový (EC)');
};

// Delapan adegan. J = jadwal {adegan:[{id,a,z}], kalimat:{id:{a,z,teks}}, mulut:[per frame]}
let J, IMG = {};
const K = id => J.kalimat[id], bicara = t => J.mulut[Math.round(t * 30)] || 0, kedip = t => (t % 3.3) < .12;
const hal = (o, t) => ({ t, mulut: bicara(t + waktu), kedip: kedip(t), ...o });

function kamar(t, o = {}) { // malam di meja belajar
  c.fillStyle = P.malam; c.fillRect(0, 0, W, H); el2(960, 1180, 1500, 620, P.malam2);
  rr(1330, 110, 380, 400, 28, '#0f0a26'); el2(1590, 220, 62, 62, '#ffe9a8'); el2(1566, 206, 54, 54, '#0f0a26'); for (let i = 0; i < 14; i++) alfa(.4 + .6 * Math.abs(sn(t * 1.6 + i)), () => el2(1356 + acak(i) * 330, 136 + acak(i + 40) * 340, 4, 4, '#fff')); gr(() => { c.moveTo(1520, 110); c.lineTo(1520, 510); c.moveTo(1330, 310); c.lineTo(1710, 310); c.roundRect(1330, 110, 380, 400, 28); }, '#7b5bb0', 16);
  G(330, 250, 1, 0, () => { el2(0, 0, 118, 118, '#7b5bb0'); el2(0, 0, 98, 98, '#fff6ea'); const j = o.jam ?? 23; gr(() => { c.moveTo(0, 0); const a = (j / 12) * 2 * PI - PI / 2; c.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); }, P.ink, 11); gr(() => { c.moveTo(0, 0); const a = (j % 1) * 2 * PI - PI / 2; c.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); }, P.ink, 7); el2(0, 0, 9, 9, P.merah); });
  const L = o.lampu ?? 1; if (L > 0) alfa(.22 * L, () => isi(() => { c.moveTo(470, 470); c.lineTo(590, 520); c.lineTo(1500, 860); c.lineTo(420, 860); }, '#ffe38a'));
  return () => { c.fillStyle = '#e2688a'; c.fillRect(0, 850, W, 230); c.fillStyle = '#c84d72'; c.fillRect(0, 850, W, 22);
    gr(() => { c.moveTo(300, 850); c.lineTo(330, 620); c.lineTo(500, 480); }, '#ffd84d', 18); rr(250, 832, 110, 24, 12, '#ffd84d'); G(530, 500, 1, .5, () => { isi(() => { c.moveTo(-40, -44); c.lineTo(40, -44); c.lineTo(82, 40); c.lineTo(-82, 40); }, '#ffd84d'); if (L > .5) el2(0, 42, 40, 16, '#fff7d6'); }); };
}
function laptop(x, y, t) { rr(x - 190, y - 250, 380, 240, 20, '#4a3a6b'); rr(x - 24, y - 150, 48, 44, 22, '#8a6fc0'); rr(x - 230, y - 14, 460, 26, 12, '#5d4a86'); }
function tumpuk(x, y) { for (let i = 0; i < 7; i++) rr(x - 120 + acak(i) * 18, y - 22 - i * 17, 240, 15, 3, i % 2 ? '#fff' : '#ffe9ee'); }

/* 1. Malam, typo berkeliaran */
function a1(t, T, g) {
  const panik = t > g.a1b - .1, z = 1 + .05 * hl(t / T); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  const depan = kamar(t); siswi(960, 850, 1.12, t, { raut: panik ? 'panik' : 'ngantuk', mata: [sn(t * 2) * .7, .5], miring: panik ? 0 : sn(t * .9) * .05 }); depan(); laptop(960, 880, t); tumpuk(1330, 850);
  G(1500, 850, 1, 0, () => { rr(-44, -96, 88, 96, 16, P.langit); gr(() => c.arc(52, -50, 24, -1.4, 1.4), P.langit, 13); for (let i = 0; i < 3; i++) gr(() => { for (let k = 0; k < 12; k++) c.lineTo(-22 + i * 22 + sn(t * 3 + k * .7 + i) * 7, -112 - k * 9); }, 'rgba(255,255,255,.3)', 6); });
  const M = [['dimana', 330, 935, .0], ['resiko', 1640, 940, .35], ['penelitain', 690, 942, .7], ['analisa', 1290, 938, 1.0]]; M.forEach(([k, x, y, d], i) => { const q = m(t, g.a1b - .2 + d, g.a1b + .45 + d); if (q <= 0) return; const X = cp(960, x, ke(q)), Y = cp(760, y, q) - sn(q * PI) * 330; monster(k, X, Y, .62 + .32 * q, t, { n: i, lompat: q >= 1, r: (1 - q) * 5, w: [P.merah, '#8b3fd1', P.biru, '#e2622a'][i], tanpaBayang: q < 1, mata: [sn(t * 3 + i), 0] }); });
  c.restore();
}
/* 2. Si Coret datang */
function a2(t, T, g) {
  const tb = .75; if (t < tb) { a1(J.adegan[0].z - J.adegan[0].a + t, 9, { a1b: 1 }); const q = m(t, 0, tb); coret(cp(2150, 960, q), cp(900, 900, q) - sn(q * PI) * 760, 1.5, { r: -q * 4 * PI, wajah: 'girang', L: -60, R: -60 }); return; }
  const u = t - tb; sinar(960, 640, t, P.map, P.map2); const gd = u < .4 ? sn(u * 90) * 14 * (1 - u / .4) : 0; c.save(); c.translate(gd, gd * .6); bayang(960, 905, 240);
  [['dimana', -1], ['resiko', 1], ['penelitain', -1.8], ['analisa', 1.8]].forEach(([k, a], i) => { const q = ke(m(u, 0, .7)), X = 960 + a * (180 + 260 * q), Y = 930 - sn(m(u, 0, .7) * PI) * 300; monster(k, X, Y, .82, t, { n: i, w: [P.merah2, '#8b3fd1', P.biru, '#e2622a'][i], r: (1 - q) * a * 2, mata: [-Math.sign(a), -.6], diam: u < .7 }); });
  dentum(960, 760, m(u, 0, .6), '#fff', 16, 620); const sq = u < .5 ? .28 * Math.exp(-u * 7) * Math.cos(u * 26) : sn(t * 6) * .012;
  coret(960, 905, 2.35, hal({ sq, wajah: u < .5 ? 'girang' : 'biasa', L: -55 + sn(t * 8) * 14, R: 30, r: sn(t * 2.4) * .04, mata: [0, 0] }, t));
  const q = pp(m(u, .7, 1.15)); if (q > 0) G(960, 190, q, -.03 + sn(t * 2) * .012, () => { tl('Si Coret', 0, 10, 170, P.merah, { b: 900, g: '#fff', gl: 34 }); }); c.restore();
}
/* 3. Berkas dilahap */
function a3(t, T, g) {
  c.fillStyle = P.hijau; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = ((i * 260 - t * 60) % 2340 + 2340) % 2340 - 210; el2(x, 940, 190, 90, light('#6fd6b0')); } c.fillStyle = light('#6fd6b0'); c.fillRect(0, 930, W, 150);
  const F = [['.docx', P.biru, g.w], ['.pdf', P.merah2, g.w + .55], ['.pptx', '#ff8a3c', g.w + 1.1], ['.txt', '#8b3fd1', g.w + 1.75]], mx = 560, my = 490; let lh = 0, telan = 0;
  for (const f of F) { lh = Math.max(lh, m(t, f[2] + .15, f[2] + .4) * (1 - m(t, f[2] + .85, f[2] + 1))); telan += Math.exp(-Math.max(0, t - f[2] - 1) * 9) * (t > f[2] + 1 ? 1 : 0); }
  bayang(560, 930, 260); const isiP = m(t, F[0][2] + 1, F[3][2] + 1.2);
  coret(560, 930, 2.6, hal({ lahap: lh > .05 ? lh : 0, sq: telan * .1 + isiP * .05 + sn(t * 5) * .01, wajah: t > F[3][2] + 1.3 ? 'girang' : 'biasa', L: -10 + lh * -40, R: -30 - lh * 40, mata: [1, .2], r: lh * -.06 }, t));
  F.forEach((f, i) => { const q = m(t, f[2] - 1.5, f[2] + .35), l = m(t, f[2] + .35, f[2] + 1), sx = cp(2150 + i * 40, 1080, q); if (l >= 1 || q <= 0) return; const X = cp(sx, mx + 6, l), Y = cp(930, my + 110, l) - sn(l * PI) * 300; if (!l) bayang(X, 932, 90); berkas(f[0], f[1], X, Y - Math.abs(sn(t * 16)) * 14 * (1 - l), cp(1.15, .16, ma(l)), t, { lari: l === 0, r: l * -2.4, kaget: l > 0 }); });
  if (t > F[3][2] + 1.4) { const u = t - F[3][2] - 1.4, q = pp(m(u, 0, .35)); G(1130, 420, q, -.08, () => { rr(-190, -90, 380, 160, 80, '#fff'); isi(() => { c.moveTo(-150, 30); c.lineTo(-250, 90); c.lineTo(-90, 62); }, '#fff'); tl('Nyam!', 0, -4, 96, P.merah, { b: 900 }); }); }
}
const light = x => x;
/* 4. Mengejar typo */
function a4(t, T, g) {
  const B = [P.kuning, P.langit, P.map], ph = t < g.b - .25 ? 0 : t < g.c - .25 ? 1 : 2; c.fillStyle = B[ph]; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) gr(() => { c.moveTo(0, 170 + i * 130); c.lineTo(W, 170 + i * 130); }, 'rgba(255,255,255,.38)', 5); gr(() => { c.moveTo(150, 0); c.lineTo(150, H); }, 'rgba(242,50,79,.4)', 6); const y = 820;
  const u = t - [0, g.b - .25, g.c - .25][ph], hit = [g.ha, g.hb - g.b + .25, g.hc - g.c + .25][ph], v = u - hit;
  const cx2 = ph === 2 ? cp(cp(-200, 520, ke(m(u, 0, .6))), 600, hl(m(v, -.2, .15))) : cp(cp(-200, 420, ke(m(u, 0, .6))), 700, v < 0 ? ma(m(v, -.35, 0)) : 1 - ke(m(v, .1, .6)));
  if (ph === 0) { if (v < 0) monster('dimana', 1130, y, 1.75, t, { mata: [-1, 0], w: P.merah2 }); else { const q = el(m(v, 0, .9)); monster('di', 1130 - 90 - 150 * q, y - Math.max(0, sn(v * 7)) * 60 * Math.exp(-v * 2), 1.75, t, { baik: 1, w: P.toska, n: 1 }); monster('mana', 1130 + 60 + 160 * q, y - Math.max(0, sn(v * 7 + .6)) * 60 * Math.exp(-v * 2), 1.75, t, { baik: 1, w: P.toska, n: 2 }); } }
  if (ph === 1) { if (v < 0) monster('resiko', 1180, y, 1.75, t, { mata: [-1, 0], w: P.merah2 }); else { monster('risiko', 1180, y - Math.abs(sn(v * 6)) * 50 * Math.exp(-v * 1.6), 1.75, t, { baik: 1, w: P.toska }); if (v < 1.4) G(1130 + v * 780, 640 - v * 900 + v * v * 1100, 1, v * 11, () => { rr(-60, -60, 120, 120, 36, P.merah2); tl('e', 0, 0, 100, '#fff'); }); } }
  if (ph === 2) { const q = el(m(v, 0, .9)), miring = q * .22; G(1220, y, 1, 0, () => { c.transform(1, 0, -miring, 1, 0, 0); monster('deadline', 0, 0, 1.75, t, { baik: v > 0, w: v > 0 ? P.toska : '#8b3fd1', mata: [-1, 0], f: TS, i: v > 0, gaya: v > .45 }); }); if (v > .45) for (let i = 0; i < 3; i++) { const s = pp(m(v, .5 + i * .12, .8 + i * .12)); G(1420 + i * 90, 470 + (i % 2) * 90, s, t * 1.5, () => isi(() => { for (let k = 0; k < 8; k++) { const R = k % 2 ? 12 : 42, a = k * PI / 4; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } }, '#fff')); } }
  dentum(ph === 2 ? 960 : 1130, 640, m(v, 0, .45), P.ink, 12, 330); if (v > 0) konfeti(v, ph === 2 ? 1220 : 1160, 600, 26, .75, ph * 50);
  bayang(cx2, y + 2, 150); const swing = v < 0 ? cp(-50, -120, m(v, -.5, -.1)) : cp(60, -20, ke(m(v, 0, .5))); coret(cx2, y - (ph === 2 ? 0 : sn(m(v, -.35, 0) * PI) * 160), 1.9, hal({ r: ph === 2 ? cp(0, .22, m(v, -.2, .1)) * (1 - m(v, .3, .7)) : v < 0 ? cp(-.05, -.4, m(v, -.6, -.2)) : cp(.55, 0, ke(m(v, 0, .5))), wajah: v < 0 ? 'galak' : 'girang', R: swing, L: -40 + sn(t * 9) * 10, mata: [1, -.2], sq: v > 0 ? .1 * Math.exp(-v * 6) : 0, gaya: ph === 2 && v > .7 }, t));
  if (ph < 2 && v > -.05) alfa(1 - m(v, .3, .8), () => coretan(ph ? 960 : 900, 640, 460, 70, m(v, -.05, .16), P.merah, 30, 3));
  if (v > .25) { const teks = ph === 0 ? 'dimana  >  di mana' : ph === 1 ? 'resiko  >  risiko' : ''; const q = pp(m(v, .25, .6)); G(1160, 230, q, -.02, () => { rr(-430, -78, 860, 156, 78, '#fff'); if (ph < 2) { const [s, d] = ph ? ['resiko', 'risiko'] : ['dimana', 'di mana']; tl(s, -205, 6, 84, P.merah2); gr(() => { c.moveTo(-205 - lb(s, 84) / 2 - 14, 6); c.lineTo(-205 + lb(s, 84) / 2 + 14, -2); }, P.merah2, 10); tl(d, 195, 6, 84, P.toska); } else { tl('deadline', -225, 0, 80, P.merah2, { f: TS, b: 700 }); gr(() => { c.moveTo(-34, 0); c.lineTo(26, 0); c.lineTo(6, -18); c.moveTo(26, 0); c.lineTo(6, 18); }, P.ink, 9); tl('deadline', 215, 0, 80, P.toska, { f: TS, b: 700, i: 1 }); } }); }
}
/* 5. Dua cara, layar asli */
function a5(t, T, g) {
  c.fillStyle = P.langit; c.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) G(((i * 230 + t * 34) % 2300) - 180, 150 + acak(i) * 780, .7 + acak(i + 4) * .8, sn(t + i) * .3, () => alfa(.35, () => tl(HF[i], 0, 0, 120, '#fff')));
  const q1 = pp(m(t, .05, .6)), q2 = pp(m(t, g.b - .35, g.b + .2)), geser = hl(m(t, g.b - .5, g.b)), X1 = cp(960, 560, geser), hx = 1300;
  hp(IMG.langsung, X1, cp(1700, 578, q1) + sn(t * 2) * 6, .95, -.04 + sn(t * 1.6) * .012); if (q2 > 0) { let n = 0; const C = [g.c, g.c + .55, g.c + 1.1]; C.forEach(x => { if (t > x) n++; }); hp(IMG['cek' + n], hx, cp(1700, 578, q2) + sn(t * 2 + 1) * 6, .95, .03); C.forEach((x, i) => { const y = 578 - 417 * .95 + J.pos[i][1] * (380 / 390) * .95, xx = hx - 190 * .95 + J.pos[i][0] * (380 / 390) * .95 + 6; dentum(xx, y, m(t, x, x + .4), P.kuning, 10, 110); konfeti(t - x, xx, y, 12, .5, i * 9); });
    let i = 0; while (i < 2 && t > C[i] + .28) i++; const dari = i ? J.pos[i - 1] : [-260, 260], y = p => 578 - 417 * .95 + p[1] * .9256, x = p => hx - 180 + p[0] * .9256 + 6, st = i ? C[i - 1] + .28 : C[0] - .5, q = hl(m(t, st, C[i])), sel = t > C[2] + .3, PX = cp(x(dari), x(J.pos[i]), q), PY = cp(y(dari), y(J.pos[i]), q) - sn(q * PI) * 70; if (t > C[0] - .6) { const k = sel ? m(t, C[2] + .3, C[2] + .8) : 0; coret(cp(PX, 960, hl(k)), cp(PY, 1000, hl(k)) - sn(k * PI) * 200, cp(1.1, 1.75, k), hal({ r: cp(-.35, 0, k), wajah: 'girang', L: -50, R: -50 }, t)); } }
  const z = m(t, g.b - .4, g.b); if (t > .7 && z < 1) { alfa(1 - z, () => coret(cp(1400, 1700, z), 1000, 2, hal({ wajah: 'girang', L: -20 + sn(t * 9) * 20, R: -60 }, t))); konfeti(t - .9, 960, 560, 44, 1.05); }
  const lab = (s, x, q, r) => G(x, 88, q, r, () => { rr(-lb(s, 56) / 2 - 44, -52, lb(s, 56) + 88, 100, 50, P.ink); tl(s, 0, 2, 56, P.kuning); }); lab('Perbaiki langsung', X1, pp(m(t, .5, .9)), -.03); if (q2 > 0) lab('Pilih sendiri', hx, pp(m(t, g.b + .1, g.b + .5)), .02);
}
/* 6. Rumus */
function a6(t, T, g) {
  c.fillStyle = '#ffd84d'; c.fillRect(0, 0, W, H); rr(300, 90, 1340, 760, 36, '#9a5a2c'); rr(330, 120, 1280, 700, 20, '#1f5a48'); for (let i = 0; i < 6; i++) alfa(.06, () => el2(480 + i * 210, 300 + (i % 3) * 160, 170, 40, '#fff', -.3)); rr(700, 835, 540, 26, 8, '#7a4420');
  const kapur = '#f4fff8', gm = t > g.t - .1 ? 0 : sn(t * 13) * .012, q0 = hl(m(t, .1, 1)), T1 = { f: TS, i: 1, b: 400, a: 'left' };
  // integral x kuadrat dx = x pangkat 3 / n + C; mengembalikan letak penyebut
  const rumus = (u, w, n, tebal) => { const o = { f: TS, i: 1, b: tebal, a: 'left' }, L = (z, k) => lb(z, u * k, o); let x = 0; const tu = (z, k, y, d = .08) => { tl(z, x, y * u, u * k, w, o); x += L(z, k) + d * u; }; tl('∫', x, 0, u * 1.45, w, { ...o, i: 0, f: 'serif' }); x += u * .72; tu('x', 1, 0, .02); tu('2', .55, -.38, .06); tu('dx', 1, 0, .22); tl('=', x, 0, u, w, { ...o, i: 0 }); x += u * .8; const f0 = x; tu('x', .82, -.5, .02); tu('3', .46, -.82, .08); const fw = x - f0; gr(() => { c.moveTo(f0 - u * .06, u * .06); c.lineTo(f0 + fw, u * .06); }, w, u * .05); const px = f0 + fw / 2 - u * .03; tl(n, px, u * .58, u * .82, w, { ...o, a: 'center' }); x += u * .18; tl('+', x, 0, u, w, { ...o, i: 0 }); x += u * .74; tu('C', 1, 0, 0); return { px, lebar: x }; };
  let pn = 0; G(640, 375, 1, gm, () => { c.save(); c.beginPath(); c.rect(-40, -260, 1000 * q0, 520); c.clip(); pn = rumus(150, kapur, '2', 400).px; c.restore(); });
  const salah = m(t, g.s, g.s + .35); if (salah > 0) gr(() => { c.ellipse(640 + pn, 464, 74, 68, -.05, -1.8, -1.8 + 6.6 * salah); }, P.merah, 13);
  const q = pp(m(t, g.t, g.t + .3)); if (q > 0) G(1240, 690, cp(1.7, 1, q), -.05, () => { rr(-338, -118, 700, 260, 8, 'rgba(0,0,0,.2)'); rr(-350, -130, 700, 260, 6, '#ffe777'); tl('Pangkat 3, jadi dibagi 3.', 0, -78, 50, P.ink, { f: TG, b: 600 }); G(-262, 34, 1, 0, () => rumus(88, P.merah2, '3', 700)); });
  dentum(1240, 690, m(t, g.t, g.t + .4), '#fff', 14, 430); bayang(360, 1010, 190); const v = t - g.t;
  coret(360 + (v > -.35 && v < .5 ? sn(m(v, -.35, .5) * PI) * 190 : 0), 1010 - (v > -.35 && v < .5 ? sn(m(v, -.35, .5) * PI) * 110 : 0), 2.3, hal({ kaca: 1, wajah: t < g.s ? 'mikir' : v < 0 ? 'kaget' : 'girang', mata: [1, -.7], L: t < g.s ? 40 : -30, R: t < g.s ? -80 : v < 0 ? -50 : v < .5 ? -10 : -35 + sn(t * 8) * 12, r: v > -.35 && v < .5 ? .2 : sn(t * 2) * .03 }, t));
  if (t < g.s) { const k = pp(m(t, .5, .8)); G(480, 300, k, .15 + sn(t * 4) * .1, () => tl('?', 0, 0, 210, P.merah, { b: 900, g: '#fff', gl: 26 })); }
  const k = m(t, 1.1, 1.5); alfa(k, () => tl('Cek rumus dibantu Claude', 1590, 896, 34, P.ink, { f: UI, b: 600, a: 'right' }));
}
/* 7. Tata letak tetap */
function lembar(x, y, r, ok, o = {}) { kertas(x, y, 560, 760, r, (X, Y) => { tl(ok ? 'ANALISIS DATA' : 'ANALISA DATA', X + 280, Y + 66, 38, P.ink, { f: TS, b: 700 }); const ln = (y, w, x0 = 46) => rr(X + x0, Y + y, w, 12, 6, '#d9c8cf'); [112, 140, 168].forEach((y, i) => ln(y, i === 2 ? 300 : 468)); const kt = (s, d, x, y) => { const z = ok ? d : s, w = lb(z, 34, { f: TS, b: 700 }); rr(X + x - 6, Y + y - 22, w + 12, 42, 8, ok ? '#c9f1e3' : '#ffd0d8'); tl(z, X + x, Y + y, 34, ok ? P.toska : P.merah2, { f: TS, b: 700, a: 'left' }); }; kt('dimana', 'di mana', 370, 174);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.strokeStyle = '#b79aa5'; c.lineWidth = 3; if (!i) { c.fillStyle = '#ffe9ee'; c.fillRect(X + 46 + j * 156, Y + 214, 156, 46); } c.strokeRect(X + 46 + j * 156, Y + 214 + i * 46, 156, 46); rr(X + 66 + j * 156, Y + 231 + i * 46, 70 + acak(i * 3 + j) * 46, 11, 5, '#c9b3bc'); }
  rr(X + 46, Y + 382, 220, 170, 10, P.langit); el2(X + 216, Y + 424, 20, 20, '#ffe38a'); c.save(); c.beginPath(); c.roundRect(X + 46, Y + 382, 220, 170, 10); c.clip(); isi(() => { c.moveTo(X + 46, Y + 552); c.lineTo(X + 120, Y + 450); c.lineTo(X + 176, Y + 516); c.lineTo(X + 210, Y + 480); c.lineTo(X + 270, Y + 552); }, P.toska); c.restore();
  [392, 420, 448].forEach(y => ln(y, 220, 294)); kt('resiko', 'risiko', 294, 490); [526].forEach(y => ln(y, 180, 294)); [586, 614, 642, 670].forEach((y, i) => ln(y, i === 3 ? 210 : 468)); }); }
function a7(t, T, g) {
  sinar(1160, 560, t * .5, P.hijau, '#79dbb6', 16); const q = hl(m(t, .7, 1.5)), v = t - 1.5, x1 = cp(860, 1160, q), x2 = cp(1480, 1160, q);
  if (q < 1) { lembar(x1, 560, cp(-.05, 0, q), false); alfa(cp(1, .82, sn(q * PI)), () => lembar(x2, 560, cp(.05, 0, q), true)); if (q === 0 || q < .4) alfa(1 - q * 2.5, () => { for (const [s, x, w] of [['Sebelum', 860, P.merah2], ['Sesudah', 1480, P.toska]]) { const k = pp(m(t, .15, .5)); G(x, 122, k, 0, () => { rr(-150, -44, 300, 88, 44, w); tl(s, 0, 2, 52, '#fff'); }); } }); }
  else { const s = 1 + .05 * Math.exp(-v * 5) * Math.cos(v * 20); G(1160, 560, s, 0, () => lembar(0, 0, 0, true)); dentum(1160, 560, m(v, 0, .5), '#fff', 18, 620); [[-280, -380], [280, -380], [-280, 380], [280, 380]].forEach(([a, b]) => { const k = pp(m(v, .1, .4)); G(1160 + a * 1.09, 560 + b * 1.07, k, 0, () => gr(() => { const X = -Math.sign(a) * 54, Y = -Math.sign(b) * 54; c.moveTo(X, 0); c.lineTo(0, 0); c.lineTo(0, Y); }, P.ink, 13)); }); const k = pp(m(v, .2, .55)); G(1640, 300, k, .1 + sn(t * 4) * .02, () => { tl('Pas!', 0, 0, 170, P.merah, { b: 900, g: '#fff', gl: 34 }); }); }
  bayang(420, 990, 210); coret(420, 990 - (v > 0 && v < .6 ? sn(v / .6 * PI) * 160 : 0), 2.5, hal({ wajah: v > 0 ? 'girang' : 'biasa', mata: [1, -.1], R: v > 0 ? -60 : -10, L: v > 0 ? -60 : 20, r: sn(t * 2.4) * .03 }, t));
}
/* 8. Tidur nyenyak, lalu penutup */
function a8(t, T, g) {
  const tb = g.tutup; if (t < tb) { const L = t < g.lampu ? 1 : 0, depan = kamar(t, { jam: 23.6, lampu: L }); siswi(960, 850, 1.12, t, { raut: t < 1 ? 'senang' : 'tidur', angkat: t < 1 }); depan(); rr(700, 836, 520, 20, 8, '#fff'); if (t > 1) { rr(716, 760, 488, 130, 56, P.biru); for (let i = 0; i < 5; i++) el2(770 + i * 95, 800 + (i % 2) * 40, 13, 13, P.kuning); }
    if (t > 1.3) for (let i = 0; i < 3; i++) { const q = ((t - 1.3) * .5 + i * .33) % 1; alfa(sn(q * PI), () => tl('z', 1130 + q * 170 + sn(q * 8) * 20, 420 - q * 260, 60 + q * 70, '#fff', { b: 900 })); }
    if (!L) { c.fillStyle = 'rgba(20,10,48,.5)'; c.fillRect(0, 0, W, H); } bayang(520, 1010, 150, .3); const u = m(t, g.lampu - .5, g.lampu), tr = u > 0 && u < 1; coret(cp(430, 560, u) - (tr ? 0 : 0), 1010 - sn(u * PI) * 230 - (tr ? 0 : Math.abs(sn(t * 5)) * 10), 1.55, hal({ topi: 1, wajah: L ? 'girang' : 'tidur', R: tr ? -80 : -10, L: 20, r: L ? 0 : -.08 }, t)); return; }
  const u = t - tb; sinar(960, 560, t * .7, P.map, P.map2, 16); konfeti(u - .15, 300, 900, 46, 1.25); konfeti(u - .15, 1620, 900, 46, 1.25, 77); konfeti(u - 1.5, 960, 700, 50, 1.2, 33);
  const lo = u < .55 ? 1 - ke(m(u, 0, .55)) : 0; 'Coret'.split('').forEach((h, i) => { const q = el(m(u, .1 + i * .08, 1 + i * .08)); G(850 + (i - 2) * 172, 380 + (1 - q) * -500 + sn(t * 3 + i) * 9, 1, sn(t * 2.4 + i * 1.3) * .05, () => tl(h, 0, 0, 330, P.merah, { b: 900, g: '#fff', gl: 44 })); });
  const a = pp(m(u, 1, 1.4)); if (a > 0) G(850, 650, a, 0, () => { const s = 'Pemeriksa ejaan bahasa Indonesia'; rr(-lb(s, 52) / 2 - 46, -52, lb(s, 52) + 92, 104, 52, P.ink); tl(s, 0, 4, 52, P.kuning); }); const b2 = pp(m(u, 1.4, 1.8)); [['Word', P.biru], ['PDF', P.merah2], ['PowerPoint', '#d95d10'], ['Teks', '#7a33bd']].forEach(([s, w], i) => G([470, 690, 980, 1260][i], 800, pp(m(u, 1.5 + i * .1, 1.85 + i * .1)), (i % 2 ? .04 : -.04), () => { const l = lb(s, 50) + 70; rr(-l / 2, -46, l, 92, 46, w); tl(s, 0, 3, 50, '#fff'); }));
  const kr = pp(m(u, 3.45, 3.85)); if (kr > 0) G(850, 950, kr, 0, () => { const z = 'github.com/claulat11-lab/coret'; rr(-lb(z, 46, { f: UI, b: 700 }) / 2 - 40, -44, lb(z, 46, { f: UI, b: 700 }) + 80, 88, 44, '#fff'); tl(z, 0, 2, 46, P.ink, { f: UI, b: 700 }); });
  bayang(1650, 990, 200); const lp = Math.abs(sn(u * 5)) * 60 * (u < 3.4 ? 1 : .25); coret(1650, 990 - lp - lo * 900, 2.35, hal({ wajah: 'girang', L: -55 + sn(t * 9) * 12, R: -55 - sn(t * 9) * 12, sq: lp < 12 ? .05 : 0, r: sn(u * 2.5) * .06 }, t));
}

/* ---------- peralihan: coretan pensil menutup layar ---------- */
function sapu(p, w) { const n = 9, h = H / (n - 1), N = 200; const jalur = i => { const u = i / N * n, k = Math.floor(u), f = u - k; return [k % 2 ? cp(W + 160, -160, f) : cp(-160, W + 160, f), -30 + u * h * .97]; }; const a = p < 1 ? 0 : (p - 1) * N, b = Math.min(1, p) * N; if (b - a < 1) return; gr(() => { for (let i = Math.floor(a); i <= b; i++) { const [x, y] = jalur(i); i === Math.floor(a) ? c.moveTo(x, y) : c.lineTo(x, y); } }, w, 210); const [x, y] = jalur(p < 1 ? b : a); if (p < 1) coret(x, y + 60, 1.1, { wajah: 'girang', r: Math.floor(b / N * n) % 2 ? -.4 : .4, L: -60, R: -60 }); }
const LAKON = { a1, a2, a3, a4, a5, a6, a7, a8 }, WS = [P.merah, P.biru, P.merah, P.kuning, P.toska, P.map, P.malam2];
function gambar(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); let i = J.adegan.findIndex(x => t < x.z); if (i < 0) i = J.adegan.length - 1; const s = J.adegan[i]; waktu = s.a; c.save(); const bm = bicara; LAKON[s.id](t - s.a, s.z - s.a, s.g || {}); c.restore();
  for (let k = 1; k < J.adegan.length; k++) { if (J.adegan[k].id === 'a2') continue; const d = t - J.adegan[k].a; if (d > -.42 && d < .42) sapu((d + .42) / .42, WS[k - 1]); }
  const q = Object.values(J.kalimat).find(x => t >= x.a - .08 && t <= x.z + .3); if (q) { const u = 46, L = lb(q.teks, u, { f: UI, b: 700 }), B = []; if (L > 1500) { const w = q.teks.split(' '); let a = '', T = L / 2; for (const x of w) { if (!B.length && lb(a + x, u, { f: UI, b: 700 }) > T + 40) { B.push(a.trim()); a = ''; } a += x + ' '; } B.push(a.trim()); } else B.push(q.teks); const w = Math.max(...B.map(x => lb(x, u, { f: UI, b: 700 }))), h = B.length * 60 + 30; rr(W / 2 - w / 2 - 36, H - 34 - h, w + 72, h, 30, 'rgba(39,16,26,.9)'); B.forEach((x, i) => tl(x, W / 2, H - 34 - h + 46 + i * 60, u, '#fff', { f: UI, b: 700 })); }
}
let waktu = 0;

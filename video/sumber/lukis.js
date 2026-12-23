// Alat gambar dasar dan tokoh. Semua dihitung dari waktu, jadi tiap frame bisa digambar ulang persis sama.
const cv = document.getElementById('kanvas'), c = cv.getContext('2d'), W = 1920, H = 1080;
const JD = '"Grandstander"', TS = '"Tinos"', TG = '"Shantell Sans"', UI = '"Figtree"';
const P = { map: '#ffb3c4', map2: '#ff94ad', kuning: '#ffd84d', langit: '#8fd0ff', hijau: '#8ae6c4', ink: '#27101a', putih: '#fffdfb', merah: '#f2324f', merah2: '#c9163a', biru: '#2f5bff', toska: '#0f9b7c', kulit: '#f3c39b', kulit2: '#e0a479', malam: '#251a45', malam2: '#352660' };
const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), m = (t, a, b) => kl((t - a) / (b - a)), cp = (a, b, x) => a + (b - a) * x;
const hl = x => x * x * (3 - 2 * x), ke = x => 1 - (1 - x) ** 3, ma = x => x ** 3, pp = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, el = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * 15);
const acak = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, sn = Math.sin, PI = Math.PI;
const G = (x, y, s, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(...s); else if (s !== 1) c.scale(s, s); f(); c.restore(); };
const isi = (f, w) => { c.fillStyle = w; c.beginPath(); f(); c.fill(); }, gr = (f, w, l) => { c.strokeStyle = w; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
const rr = (x, y, w, h, r, f) => isi(() => c.roundRect(x, y, w, h, r), f), el2 = (x, y, a, b, f, r = 0) => isi(() => c.ellipse(x, y, a, b, r, 0, 7), f);
const tl = (s, x, y, u, w, o = {}) => { c.font = `${o.i ? 'italic ' : ''}${o.b ?? 800} ${u}px ${o.f || JD}`; c.textAlign = o.a || 'center'; c.textBaseline = o.v || 'middle'; c.fillStyle = w; if (o.g) { c.lineJoin = 'round'; c.strokeStyle = o.g; c.lineWidth = o.gl || 12; c.strokeText(s, x, y); } c.fillText(s, x, y); };
const lb = (s, u, o = {}) => { c.font = `${o.i ? 'italic ' : ''}${o.b ?? 800} ${u}px ${o.f || JD}`; return c.measureText(s).width; };
const alfa = (a, f) => { c.save(); c.globalAlpha *= a; f(); c.restore(); };
const bayang = (x, y, w, a = .16) => el2(x, y, w, w * .16, `rgba(39,16,26,${a})`);

/* ---------- Si Coret. Titik nol di ujung pensil, tinggi 266 ---------- */
// o: r miring, sq gepeng, mata [dx,dy], wajah biasa|girang|kaget|mikir|tidur|galak, mulut 0..1, L/R sudut tangan (derajat, 0 = mendatar ke luar, + ke bawah), kaca, topi
function coret(x, y, s, o = {}) {
  G(x, y, [s * (1 + (o.sq || 0)), s * (1 - (o.sq || 0))], o.r || 0, () => {
    c.translate(-110, -266); const w = o.wajah || 'biasa', [mx, my] = o.mata || [0, 0], mu = o.mulut || 0;
    const tangan = (sx, sy, arah, d, belakang) => { const a = d * PI / 180, X = sx + arah * Math.cos(a) * 62, Y = sy + Math.sin(a) * 62; gr(() => { c.moveTo(sx, sy); c.quadraticCurveTo(sx + arah * 34, sy + 26 * Math.cos(a) + Math.sin(a) * 14, X, Y); }, '#b3122f', 12); el2(X, Y, 13, 13, P.merah); return [X, Y]; };
    const tL = tangan(60, 142, -1, o.L ?? -50), tR = tangan(160, 142, 1, o.R ?? -20);
    isi(() => { c.moveTo(60, 186); c.lineTo(160, 186); c.lineTo(124, 242); c.lineTo(96, 242); }, '#ffe3c2'); isi(() => { c.moveTo(126, 186); c.lineTo(160, 186); c.lineTo(124, 242); c.lineTo(116, 242); }, '#f3c698'); isi(() => { c.moveTo(96, 242); c.lineTo(124, 242); c.lineTo(110, 266); }, '#3a1220');
    isi(() => { c.moveTo(58, 188); c.lineTo(58, 66); c.arc(110, 66, 52, PI, 0); c.lineTo(162, 188); }, P.merah); isi(() => { c.moveTo(134, 188); c.lineTo(134, 20); c.quadraticCurveTo(162, 38, 162, 66); c.lineTo(162, 188); }, '#cf1739'); isi(() => { c.moveTo(58, 68); c.arc(110, 66, 52, PI, 0); c.lineTo(162, 68); }, 'rgba(255,255,255,.22)');
    rr(70, 72, 9, 98, 4.5, 'rgba(255,255,255,.35)'); c.fillStyle = '#ffd23f'; c.fillRect(58, 176, 104, 12); c.fillStyle = '#e8ae12'; c.fillRect(134, 176, 28, 12); gr(() => { c.moveTo(150, 34); c.bezierCurveTo(172, 38, 176, 54, 174, 92); }, '#ffd23f', 9);
    el2(76, 136, 10, 6, '#ffb3c4'); el2(146, 136, 10, 6, '#ffb3c4');
    if (w === 'girang' || w === 'tidur') { const d = w === 'girang' ? -20 : 14; gr(() => { c.moveTo(74, 110); c.quadraticCurveTo(90, 110 + d, 106, 110); c.moveTo(115, 110); c.quadraticCurveTo(131, 110 + d, 147, 110); }, P.ink, 7); }
    else { const kd = w === 'kaget' ? 22 : 19, kp = o.kedip ? .1 : 1; for (const X of [90, 131]) G(X, 108, [1, kp], 0, () => { el2(0, 0, kd, kd, '#fff'); const b = w === 'kaget' ? 7 : 10; el2(mx * 8, my * 8, b, b, P.ink); el2(mx * 8 + 4, my * 8 - 4, 3.5, 3.5, '#fff'); });
      if (w === 'galak') gr(() => { c.moveTo(70, 82); c.lineTo(104, 94); c.moveTo(151, 82); c.lineTo(117, 94); }, P.ink, 8); if (w === 'mikir') gr(() => { c.moveTo(72, 82); c.lineTo(104, 84); c.moveTo(116, 76); c.quadraticCurveTo(132, 66, 148, 78); }, P.ink, 7); }
    if (o.lahap) el2(110, 150, 30 + 6 * o.lahap, 30 * o.lahap + 4, P.ink), el2(110, 150 + 16 * o.lahap, 18, 10 * o.lahap, '#ff8ba3');
    else if (mu > .08) { el2(110, 143, 12 + 5 * mu, 3 + 14 * mu, P.ink); if (mu > .35) el2(110, 143 + 8 * mu, 9, 5 * mu, '#ff8ba3'); }
    else if (w === 'girang') isi(() => { c.moveTo(92, 134); c.lineTo(130, 134); c.quadraticCurveTo(128, 159, 111, 159); c.quadraticCurveTo(94, 159, 92, 134); }, P.ink);
    else if (w === 'kaget') el2(110, 146, 9, 12, P.ink); else if (w === 'mikir') gr(() => { c.moveTo(100, 146); c.lineTo(122, 141); }, P.ink, 6); else gr(() => { c.moveTo(98, 138); c.quadraticCurveTo(110, 151, 123, 138); }, P.ink, 6);
    if (o.kaca) { gr(() => { c.arc(90, 108, 25, 0, 7); c.moveTo(156, 108); c.arc(131, 108, 25, 0, 7); }, P.ink, 6); }
    if (o.gaya) { rr(66, 94, 44, 28, 10, P.ink); rr(112, 94, 44, 28, 10, P.ink); rr(100, 98, 22, 7, 3, P.ink); gr(() => { c.moveTo(76, 114); c.lineTo(88, 100); c.moveTo(122, 114); c.lineTo(134, 100); }, 'rgba(255,255,255,.6)', 4); }
    if (o.topi) { const g = sn((o.t || 0) * 2) * 8; isi(() => { c.moveTo(54, 62); c.quadraticCurveTo(70, -30, 150, -34); c.quadraticCurveTo(206, -20, 214 + g, 40); c.quadraticCurveTo(180, 4, 166, 62); }, P.biru); rr(48, 50, 124, 24, 12, '#fff'); el2(214 + g, 48, 15, 15, '#fff'); }
    if (o.pegang) o.pegang(tL, tR);
  });
}

/* ---------- monster typo: badannya kata itu sendiri ---------- */
function monster(kata, x, y, s, t, o = {}) {
  const u = 64, w = Math.max(120, lb(kata, u, { f: o.f, i: o.i }) + 70), h = 118, wn = o.w || P.merah, baik = o.baik, b = o.diam ? 0 : sn(t * 9 + (o.n || 0) * 2), lompat = o.lompat ? Math.abs(sn(t * 6 + (o.n || 0))) * 30 : 0;
  if (!o.tanpaBayang) bayang(x, y + 2, w * .42 * s * (1 - lompat / 90));
  G(x, y - lompat * s, [s * (1 + b * .015 + (o.sq || 0)), s * (1 - b * .02 - (o.sq || 0))], o.r || 0, () => {
    for (const k of [-1, 1]) gr(() => { c.moveTo(k * w * .24, -26); c.lineTo(k * w * .24 + (o.jalan ? sn(t * 14 + k * 1.6) * 16 : 0), -4); }, P.ink, 11);
    if (!baik) for (const k of [-1, 1]) isi(() => { c.moveTo(k * w * .22, -h - 8); c.lineTo(k * w * .34, -h - 50); c.lineTo(k * w * .40, -h + 4); }, '#ffd23f');
    rr(-w / 2, -h - 18, w, h, 46, wn); alfa(.18, () => rr(-w / 2 + 14, -h - 10, w - 28, 22, 11, '#fff'));
    tl(kata, 0, -66, u, '#fff', { f: o.f, i: o.i, b: o.f === TS ? 700 : 800 });
    const ex = 22; for (const k of [-1, 1]) { el2(k * ex, -h - 26, 21, baik && o.senang ? 0.1 : 21, '#fff'); if (baik) { gr(() => { c.moveTo(k * ex - 12, -h - 24); c.quadraticCurveTo(k * ex, -h - 42, k * ex + 12, -h - 24); }, P.ink, 6); } else { el2(k * ex + (o.mata?.[0] || 0) * 8, -h - 26 + (o.mata?.[1] || 0) * 8, 9, 9, P.ink); gr(() => { c.moveTo(k * (ex + 18), -h - 56); c.lineTo(k * (ex - 12), -h - 44); }, P.ink, 7); } }
    if (o.gaya) { for (const k of [-1, 1]) rr(k * ex - 22, -h - 42, 44, 30, 10, P.ink); rr(-10, -h - 38, 20, 7, 3, P.ink); }
  }); return w;
}

/* ---------- mahasiswi ---------- */
// titik nol di tengah tepi meja. raut: ngantuk|panik|senang|tidur
function siswi(x, y, s, t, o = {}) {
  G(x, y, s, 0, () => { const tidur = o.raut === 'tidur', panik = o.raut === 'panik', g = panik ? sn(t * 38) * 3 : 0, nf = sn(t * 1.8) * 4;
    G(g, tidur ? 60 + nf : nf * .5, 1, tidur ? .16 : (o.miring || 0), () => {
      el2(0, -420, 58, 54, '#3b2036'); el2(0, -290, 132, 136, '#3b2036'); rr(-126, -290, 252, 170, 60, '#3b2036');
      rr(-120, -150, 240, 260, 90, '#ffcf3f'); isi(() => { c.moveTo(-46, -150); c.quadraticCurveTo(0, -96, 46, -150); }, P.kulit2); rr(-28, -190, 56, 60, 22, P.kulit2);
      el2(-106, -272, 20, 26, P.kulit2); el2(106, -272, 20, 26, P.kulit2); isi(() => { c.ellipse(0, -276, 106, 112, 0, 0, 7); }, P.kulit);
      isi(() => { c.moveTo(-112, -284); c.bezierCurveTo(-120, -420, 120, -420, 112, -284); c.bezierCurveTo(84, -330, 40, -346, -20, -350); c.bezierCurveTo(-50, -340, -92, -322, -112, -284); }, '#3b2036');
      gr(() => { c.moveTo(-44, -412); c.lineTo(44, -412); }, P.map2, 15); el2(-62, -232, 22, 13, '#f79a8a'); el2(62, -232, 22, 13, '#f79a8a');
      const e = o.raut; for (const k of [-1, 1]) { if (e === 'tidur') gr(() => { c.moveTo(k * 42 - 20, -268); c.quadraticCurveTo(k * 42, -254, k * 42 + 20, -268); }, P.ink, 7); else if (e === 'senang') gr(() => { c.moveTo(k * 42 - 20, -262); c.quadraticCurveTo(k * 42, -288, k * 42 + 20, -262); }, P.ink, 7); else { const R = panik ? 28 : 22; el2(k * 42, -268, R, R, '#fff'); el2(k * 42 + (o.mata?.[0] || 0) * 9, -268 + (o.mata?.[1] || 0) * 9, panik ? 8 : 12, panik ? 8 : 12, P.ink); if (e === 'ngantuk') { isi(() => c.ellipse(k * 42, -272, 24, 24, 0, PI, 0), P.kulit); gr(() => { c.moveTo(k * 42 - 22, -270); c.lineTo(k * 42 + 22, -270); }, P.ink, 6); } if (panik) gr(() => { c.moveTo(k * 60, -318); c.lineTo(k * 26, -330); }, P.ink, 7); } }
      if (!tidur) gr(() => { for (const k of [-1, 1]) { c.moveTo(k * 42 + 36, -268); c.arc(k * 42, -268, 36, 0, 7); } c.moveTo(-8, -270); c.lineTo(8, -270); }, '#b3122f', 6);
      if (panik) el2(0, -206, 20, 24 + sn(t * 20) * 3, P.ink); else if (e === 'senang') isi(() => { c.moveTo(-26, -216); c.lineTo(26, -216); c.quadraticCurveTo(20, -184, 0, -184); c.quadraticCurveTo(-20, -184, -26, -216); }, P.ink); else if (tidur) el2(6, -212, 9, 7 + nf * .6, P.ink); else gr(() => { c.moveTo(-14, -208); c.quadraticCurveTo(0, -214, 14, -208); }, P.ink, 6);
      if (panik) for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i * .33) % 1; alfa(1 - q, () => el2(-120 - q * 50 + i * 120 + (i === 2 ? q * 100 : 0), -390 - q * 40, 9, 13, '#8fd0ff')); }
    });
    for (const k of [-1, 1]) { if (panik) { gr(() => { c.moveTo(k * 120, -10); c.quadraticCurveTo(k * 190, -90, k * 104 + g, -212); }, '#e8ae12', 52); el2(k * 100 + g, -222, 30, 34, P.kulit); } else if (o.angkat) { gr(() => { c.moveTo(k * 100, -70); c.quadraticCurveTo(k * 200, -130, k * 190, -300 + sn(t * 10 + k) * 16); }, '#e8ae12', 52); el2(k * 190, -322 + sn(t * 10 + k) * 16, 30, 30, P.kulit); } else { gr(() => { c.moveTo(k * 112, -60); c.quadraticCurveTo(k * 190, -6, k * 60, -4); }, '#e8ae12', 52); el2(k * 46, -4, 32, 24, P.kulit); } }
  });
}

/* ---------- benda ---------- */
function kertas(x, y, w, h, r, f, warna = P.putih) { G(x, y, 1, r, () => { rr(-w / 2 + 12, -h / 2 + 16, w, h, 10, 'rgba(39,16,26,.14)'); rr(-w / 2, -h / 2, w, h, 10, warna); if (f) f(-w / 2, -h / 2); }); }
function berkas(eks, warna, x, y, s, t, o = {}) { G(x, y, s, o.r || 0, () => { for (const k of [-1, 1]) { const a = o.lari ? sn(t * 16 + k * 1.57) : 0; gr(() => { c.moveTo(k * 40, -30); c.lineTo(k * 40 + a * 34, 10 - Math.max(0, a * k) * 20); }, P.ink, 12); }
  isi(() => { c.moveTo(-90, -40); c.lineTo(-90, -262); c.quadraticCurveTo(-90, -280, -72, -280); c.lineTo(42, -280); c.lineTo(90, -232); c.lineTo(90, -40); c.quadraticCurveTo(90, -22, 72, -22); c.lineTo(-72, -22); c.quadraticCurveTo(-90, -22, -90, -40); }, '#fff'); isi(() => { c.moveTo(42, -280); c.lineTo(42, -244); c.quadraticCurveTo(42, -232, 54, -232); c.lineTo(90, -232); }, warna); rr(-90, -108, 180, 58, 0, warna); tl(eks, 0, -77, 42, '#fff');
  for (const k of [-1, 1]) { el2(k * 30, -178, 19, 19, P.ink); el2(k * 30 + 6, -185, 6, 6, '#fff'); el2(k * 58, -150, 11, 7, '#ffb3c4'); } if (o.kaget) el2(0, -146, 10, 13, P.ink); else gr(() => { c.moveTo(-14, -152); c.quadraticCurveTo(0, -136, 14, -152); }, P.ink, 7); }); }
const HF = ['a', 'i', 'di', '?', ',', '!', 'e', 'k', 'ng', 'u', 'B', '✓'], WF = [P.merah, '#ffd23f', P.biru, '#16b98f', '#ff8a3c', '#b14be0'];
function konfeti(t, x, y, n, k = 1, sd = 0) { if (t < 0 || t > 3) return; for (let i = 0; i < n; i++) { const a = -PI / 2 + (acak(i + sd) - .5) * 2.6, v = (520 + acak(i * 3 + sd) * 900) * k, X = x + Math.cos(a) * v * t * (1 - t * .16), Y = y + Math.sin(a) * v * t + 760 * t * t; if (Y > H + 60) continue; alfa(kl((3 - t) * 2), () => G(X, Y, 1, acak(i * 7) * 6 + t * (acak(i * 5) - .5) * 9, () => tl(HF[(acak(i * 11 + sd) * HF.length) | 0], 0, 0, 34 + acak(i * 2) * 38, WF[(acak(i * 13 + sd) * 6) | 0]))); } }
function sinar(x, y, t, w1, w2, n = 14) { c.fillStyle = w1; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) isi(() => { const a = i / n * 2 * PI + t * .12, b = a + PI / n; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 2300, y + Math.sin(a) * 2300); c.lineTo(x + Math.cos(b) * 2300, y + Math.sin(b) * 2300); }, w2); }
function dentum(x, y, p, w = '#fff', n = 12, R = 260) { if (p <= 0 || p >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, r1 = R * (.35 + ke(p) * .75), r0 = R * (.35 + ma(p) * .75); gr(() => { c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }, w, 14 * (1 - p) + 2); } }
function coretan(x0, y, w, a, p, warna = P.merah, l = 16, n = 5) { if (p <= 0) return; const N = 60, q = Math.ceil(N * kl(p)); gr(() => { for (let i = 0; i <= q; i++) { const u = i / N, X = x0 + w * u, Y = y + sn(u * n * 2 * PI) * a; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } }, warna, l); return [x0 + w * kl(p), y + sn(kl(p) * n * 2 * PI) * a]; }
function hp(img, x, y, s, r, o = {}) { G(x, y, s, r, () => { rr(-205 + 14, -432 + 20, 410, 864, 56, 'rgba(39,16,26,.18)'); rr(-205, -432, 410, 864, 56, P.ink); c.save(); c.beginPath(); c.roundRect(-190, -417, 380, 834, 44); c.clip(); if (img) c.drawImage(img, -190, -417, 380, 380 * img.height / img.width); if (o.di) o.di(); c.restore(); }); }

/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
/* Si Coret: maskot pensil merah, konfeti huruf, bunyi, tebak ejaan, dan naskah latihan. */
const Coret = (() => {
  const $ = i => document.getElementById(i), diam = matchMedia('(prefers-reduced-motion:reduce)');
  const svg = `<svg viewBox="0 0 220 270" aria-hidden="true"><g class="bdn">
<path class="tg kr" d="M62 140C34 146 22 128 20 104" fill="none" stroke="#b3122f" stroke-width="11" stroke-linecap="round"/><circle class="tg kr" cx="20" cy="101" r="11" fill="#f2324f"/>
<path class="tg kn" d="M158 140c28 6 38-8 42-26" fill="none" stroke="#b3122f" stroke-width="11" stroke-linecap="round"/><circle class="tg kn" cx="201" cy="111" r="11" fill="#f2324f"/>
<path d="M60 186h100l-36 56H96z" fill="#ffe3c2"/><path d="M126 186h34l-36 56h-8z" fill="#f3c698"/><path d="M96 242h28l-14 24z" fill="#3a1220"/>
<path d="M58 66a52 52 0 0 1 104 0v122H58z" fill="#f2324f"/><path d="M134 24a52 52 0 0 1 28 42v122h-28z" fill="#cf1739"/><path d="M58 66a52 52 0 0 1 104 0v2H58z" fill="#fff" opacity=".22"/>
<rect x="70" y="72" width="9" height="98" rx="4.500" fill="#fff" opacity=".35"/><path d="M58 176h104v12H58z" fill="#ffd23f"/><path d="M134 176h28v12h-28z" fill="#e8ae12"/>
<path d="M150 34c22 4 26 20 24 58" fill="none" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/>
<g class="mt-buka"><circle cx="90" cy="108" r="19" fill="#fff"/><circle cx="131" cy="108" r="19" fill="#fff"/><g class="bola"><circle cx="90" cy="108" r="10" fill="#27101a"/><circle cx="131" cy="108" r="10" fill="#27101a"/><circle cx="94" cy="104" r="3.500" fill="#fff"/><circle cx="135" cy="104" r="3.500" fill="#fff"/></g></g>
<g class="mt-girang" fill="none" stroke="#27101a" stroke-width="7" stroke-linecap="round"><path d="M74 112q16-20 32 0M115 112q16-20 32 0"/></g>
<ellipse cx="76" cy="136" rx="10" ry="6" fill="#ffb3c4"/><ellipse cx="146" cy="136" rx="10" ry="6" fill="#ffb3c4"/>
<path class="ml-senyum" d="M98 138q12 13 25 0" fill="none" stroke="#27101a" stroke-width="6" stroke-linecap="round"/><path class="ml-lebar" d="M92 134h38q-2 25-19 25t-19-25z" fill="#27101a"/><path class="ml-lebar" d="M100 152q11-9 22 0-4 7-11 7t-11-7z" fill="#ff8ba3"/><ellipse class="ml-o" cx="111" cy="147" rx="11" ry="14" fill="#27101a"/></g></svg>`;
  for (const e of document.querySelectorAll('[data-pena]')) e.insertAdjacentHTML('afterbegin', svg);
  const semua = () => document.querySelectorAll('[data-pena]');
  let wSuasana;
  function suasana(s, lama = 1400) { for (const e of semua()) { e.dataset.s = s; } clearTimeout(wSuasana); if (lama) wSuasana = setTimeout(() => { for (const e of semua()) e.dataset.s = ''; }, lama); }
  let jadwal = 0; addEventListener('pointermove', v => { if (jadwal || diam.matches) return; jadwal = requestAnimationFrame(() => { jadwal = 0; for (const e of semua()) { if (!e.offsetParent) continue; const r = e.getBoundingClientRect(), x = v.clientX - r.left - r.width / 2, y = v.clientY - r.top - r.height * .4, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 120) * 8; e.style.setProperty('--mx', (x / d * k).toFixed(1) + 'px'); e.style.setProperty('--my', (y / d * k).toFixed(1) + 'px'); } }); }, { passive: true });

  /* konfeti huruf */
  const kv = $('konfeti'), cx = kv.getContext('2d'), WARNA = ['#f2324f', '#ffd23f', '#2f6bff', '#16b98f', '#ff8a3c', '#b14be0'], HURUF = ['a', 'i', 'di', '?', ',', '!', 'e', 'k', '✓', 'ng', 'u', 'B']; let bit = [], jalan = false;
  function hujan(x, y, n = 14, kuat = 1) {
    if (diam.matches) return;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = (4 + Math.random() * 7) * kuat; bit.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * .3, u: 0, h: HURUF[Math.random() * HURUF.length | 0], c: WARNA[Math.random() * WARNA.length | 0], z: 14 + Math.random() * 16 }); }
    if (bit.length > 260) bit = bit.slice(-260);
    if (!jalan) { const d = Math.min(2, devicePixelRatio || 1); kv.width = innerWidth * d; kv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); jalan = true; requestAnimationFrame(gambar); }
  }
  let tl = 0;
  function gambar(t) {
    const k = Math.min(2.5, (t - (tl || t)) / 16.7 || 1); tl = t; cx.clearRect(0, 0, innerWidth, innerHeight); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const b of bit) { b.vy += .32 * k; b.vx *= .985; b.x += b.vx * k; b.y += b.vy * k; b.r += b.vr * k; b.u += k; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.max(0, Math.min(1, (120 - b.u) / 30)); cx.fillStyle = b.c; cx.font = `800 ${b.z}px Grandstander,sans-serif`; cx.fillText(b.h, 0, 0); cx.restore(); }
    bit = bit.filter(b => b.u < 120 && b.y < innerHeight + 40); if (bit.length) requestAnimationFrame(gambar); else { jalan = false; tl = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const pesta = () => { suasana('girang', 3200); hujan(innerWidth * .15, innerHeight * .75, 45, 1.7); hujan(innerWidth * .85, innerHeight * .75, 45, 1.7); setTimeout(() => hujan(innerWidth / 2, innerHeight * .4, 40, 1.3), 260); bunyi('pesta'); };
  const dariElemen = (e, n, k) => { const r = e.getBoundingClientRect(); hujan(r.left + r.width / 2, r.top + r.height / 2, n, k); };

  /* bunyi kecil, mati sampai dinyalakan */
  let ac = null, nyala = false; try { nyala = localStorage.getItem('coret.bunyi') === '1'; } catch { }
  function bunyi(j) { if (!nyala) return; try { ac ||= new AudioContext(); const N = { benar: [660, 880], salah: [240, 190], tutup: [520, 390], pesta: [523, 659, 784, 1047] }[j] || [600]; N.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); }); } catch { } }
  const bs = document.querySelectorAll('[data-bunyi]'), tulisB = () => bs.forEach(b => { b.textContent = nyala ? 'Bunyi nyala' : 'Bunyi mati'; b.setAttribute('aria-pressed', nyala); });
  bs.forEach(b => b.onclick = () => { nyala = !nyala; try { localStorage.setItem('coret.bunyi', nyala ? '1' : '0'); } catch { } tulisB(); bunyi('benar'); }); tulisB();

  /* celetukan maskot */
  const KATA = ['Halo! Aku Si Coret. Mana naskahmu?', '“Di mana” itu dipisah. Selalu!', 'Risiko pakai i. Aku hafal di luar kepala.', 'Kalau bisa jadi “me-”, “di-” disambung. Dimakan, dibaca, dicoret!', 'Aduh, geli! Tintaku hampir tumpah.', '“Apa pun” dipisah, “walaupun” disambung.', 'Istilah asing? Miringkan sedikit, biar bergaya.', 'Hafal pakai f, napas pakai p.', 'Rumus cuma kuberi catatan. Yang mengubah tetap kamu.']; let nK = 0;
  $('pena-besar').onclick = e => { nK = (nK + 1) % KATA.length; ucap(KATA[nK]); suasana('girang'); dariElemen(e.currentTarget, 10); bunyi('benar'); };
  function ucap(t) { const b = $('ucapan'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

  /* tebak ejaan */
  const SOAL = 'risiko:resiko;analisis:analisa;praktik:praktek;apotek:apotik;izin:ijin;silakan:silahkan;sekadar:sekedar;antre:antri;cokelat:coklat;nasihat:nasehat;napas:nafas;hafal:hapal;zaman:jaman;mengubah:merubah;di mana:dimana;kerja sama:kerjasama;terima kasih:terimakasih;sering kali:seringkali;objek:obyek;metode:metoda;karier:karir;jadwal:jadual;aktivitas:aktifitas;standardisasi:standarisasi;hierarki:hirarki;memengaruhi:mempengaruhi;lembap:lembab;sopir:supir;miliar:milyar;utang:hutang;detail:detil;ekstrem:ekstrim;respons:respon;teoretis:teoritis'.split(';').map(x => x.split(':'));
  let antre = [], kini = null, runtun = 0, kunci = false, rekor = 0; try { rekor = +localStorage.getItem('coret.rekor') || 0; } catch { }
  function soal() { if (!antre.length) antre = SOAL.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); kini = antre.pop(); kunci = false; const k = Math.random() < .5 ? [kini[0], kini[1]] : [kini[1], kini[0]]; [$('jwb1'), $('jwb2')].forEach((b, i) => { b.textContent = k[i]; b.className = 'jwb' + (k[i].length > 10 ? ' pjg' : ''); }); }
  function jawab(e) {
    if (kunci) return; kunci = true; const b = e.currentTarget, ok = b.textContent === kini[0];
    for (const x of [$('jwb1'), $('jwb2')]) x.classList.add(x.textContent === kini[0] ? 'ok' : 'no'); b.classList.add('pl');
    if (ok) { runtun++; if (runtun > rekor) { rekor = runtun; try { localStorage.setItem('coret.rekor', rekor); } catch { } } dariElemen(b, 12 + Math.min(20, runtun * 3)); suasana('girang'); bunyi('benar'); } else { runtun = 0; suasana('kaget'); bunyi('salah'); }
    $('hasil-main').textContent = ok ? (runtun > 1 ? `Benar! ${runtun} kali berturut-turut.` : 'Benar!') : `Hampir. Yang baku “${kini[0]}”.`; $('rekor').textContent = rekor ? `Rekormu ${rekor}` : '';
    setTimeout(soal, ok ? 900 : 1900);
  }
  $('jwb1').onclick = $('jwb2').onclick = jawab; $('rekor').textContent = rekor ? `Rekormu ${rekor}` : ''; soal();

  /* naskah latihan yang bisa dicoret */
  const LAT = [['Tugas'], ['itu'], ['di kerjakan', 'dikerjakan', 'ejaan'], ['entah'], ['dimana,', 'di mana,', 'ejaan'], ['padahal'], ['deadline', 'deadline', 'asing'], ['sudah'], ['dekat.'], ['Catatannya'], ['menunjukan', 'menunjukkan', 'ketik'], ['bahwa'], ['resiko', 'risiko', 'baku'], ['terlambat'], ['sangat'], ['besar.']]; let sisa;
  function latihan() { sisa = LAT.filter(x => x[1]).length; $('latih').innerHTML = LAT.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join(' '); tulisSisa(); }
  function tulisSisa() { $('sisa').textContent = sisa ? `Masih ada ${sisa} yang salah. Ketuk katanya!` : 'Bersih semua! Jeli juga matamu.'; $('ulang-latih').hidden = !!sisa; }
  $('latih').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.ok) return; const x = LAT[b.dataset.i]; if (!x[1]) { b.classList.remove('goyang'); void b.offsetWidth; b.classList.add('goyang'); $('sisa').textContent = `“${x[0].replace(/[.,]/g, '')}” sudah benar. Cari yang lain!`; bunyi('salah'); return; } b.dataset.ok = 1; b.className = 'k-' + x[2] + ' beres'; b.innerHTML = x[2] === 'asing' ? `<i>${x[1]}</i>` : `<del>${x[0]}</del> <span>${x[1]}</span>`; sisa--; tulisSisa(); if (sisa) { dariElemen(b, 12); bunyi('benar'); } else pesta(); };
  $('ulang-latih').onclick = latihan; latihan();
  return { suasana, hujan, dariElemen, pesta, bunyi, ucap, diam };
})();

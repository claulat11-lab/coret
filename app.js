/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
{
  const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const JENIS = { ketik: 'Salah ketik', ejaan: 'Ejaan', baku: 'Tidak baku', asing: 'Istilah asing', baca: 'Tanda baca', rumus: 'Rumus' };
  const simpanan = { ambil: (k, d) => { try { return JSON.parse(localStorage.getItem('coret.' + k)) ?? d; } catch { return d; } }, taruh: (k, v) => { try { localStorage.setItem('coret.' + k, JSON.stringify(v)); } catch { } } };
  const S = { dok: null, temuan: [], rumus: [], saring: 'semua', mode: simpanan.ambil('mode', 'langsung'), buka: new Set(), batas: 120, ai: null, no: 0 };
  let abaikan = new Set(simpanan.ambil('abaikan', []));
  const tex = (t, d) => { try { return katex.renderToString(t, { output: 'mathml', throwOnError: true, displayMode: !!d, strict: false, trust: false }); } catch { return `<span>${esc(t)}</span>`; } };
  const pdf = () => S.dok?.jenis === 'pdf', KATA = () => pdf() ? 'ditandai' : 'dibetulkan';
  const jeda = () => new Promise(r => setTimeout(r));
  const layar = x => { for (const i of ['awal', 'proses', 'kerja']) $(i).hidden = i !== x; if (x !== 'kerja') tutupPop(); scrollTo(0, 0); };
  const maju = (n, t) => { $('isi-jalur').style.width = n + '%'; $('isi-jalur').parentNode.setAttribute('aria-valuenow', Math.round(n)); if (t) $('tahap').textContent = t; };
  let wKabar; const kabar = (t, aksi, fn) => { const k = $('kabar'); k.textContent = t; if (aksi) { const b = document.createElement('button'); b.className = 'l'; b.textContent = aksi; b.onclick = () => { k.hidden = true; fn(); }; k.append(b); } k.hidden = false; clearTimeout(wKabar); wKabar = setTimeout(() => k.hidden = true, 6000); };
  const galat = t => { $('galat').textContent = t; $('galat').hidden = !t; };

  /* ---------- kamus ---------- */
  let pKamus = null, bKamus = 0;
  const TOTAL = 2.3e6;
  function muatKamus() {
    return pKamus ||= (async () => {
      const ambil = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); const rd = r.body.getReader(), dc = new TextDecoder(); let t = ''; for (;;) { const { done, value } = await rd.read(); if (done) break; bKamus += value.length; t += dc.decode(value, { stream: true }); } return t + dc.decode(); };
      const [a, b, c] = await Promise.all(['kamus-id.csv', 'kamus-en.csv', 'nama.csv'].map(ambil)); Mesin.muat(a, b, c);
    })().catch(e => { pKamus = null; throw new Error('Kamus gagal dimuat. Periksa koneksi internet, lalu coba lagi.'); });
  }
  muatKamus().catch(() => { });

  /* ---------- periksa ---------- */
  const OPSI = { ketik: 1, ejaan: 1, baku: 1, asing: 1, baca: 1 };
  async function mulai(ambilDok, nama) {
    const mula = performance.now(); Coret.suasana('tulis', 0);
    galat(''); $('nama-proses').textContent = nama; layar('proses'); maju(4, 'Membuka berkas'); S.ai?.abort(); S.ai = null;
    try {
      const dok = await ambilDok(); maju(12, 'Memuat kamus');
      const w = setInterval(() => maju(12 + Math.min(1, bKamus / TOTAL) * 30), 120);
      try { await muatKamus(); } finally { clearInterval(w); }
      if (!dok.para.some(p => /\p{L}/u.test(p.teks))) throw new Error('Tidak ada teks yang bisa dibaca. Jika isinya hasil pindai atau gambar, ketik ulang teksnya dulu.');
      S.dok = dok; S.temuan = []; S.rumus = []; S.saring = 'semua'; S.buka.clear(); S.batas = 120; S.no = 0; S.ubah = null; S.sentuh = false;
      let t0 = performance.now();
      for (const p of dok.para) {
        for (const f of Mesin.periksaParagraf(p, OPSI)) { if (dok.jenis === 'pdf' && f.jenis === 'baca' && f.dari.replace(/\s/g, '') === f.ke.replace(/\s/g, '')) continue; masuk(f); } // jarak spasi di PDF tidak bisa dipercaya
        for (const r of p.rumus) { const h = Mesin.hitungSalah(r.hitung); if (h) S.rumus.push({ id: 'r' + ++S.no, p: p.i, pos: r.pos, tex: r.tex, masalah: 'Hasil hitungnya tidak cocok.', benarTeks: `${bagus(h.kiri)} = ${h.benar}`, jelas: `Tertulis ${h.tulis.trim()}, padahal hasilnya ${h.benar}.`, sumber: 'hitung', yakin: true }); }
        for (const r of Mesin.rumusTeks(p)) S.rumus.push({ id: 'r' + ++S.no, ...r, yakin: true });
        if (performance.now() - t0 > 40) { maju(42 + 56 * p.i / dok.para.length, `Membaca paragraf ${p.i + 1} dari ${dok.para.length}`); await jeda(); t0 = performance.now(); }
      }
      terapkanMode(S.mode); $('nama-berkas').textContent = dok.nama;
      maju(100, 'Selesai'); if (!Coret.diam.matches) await new Promise(r => setTimeout(r, Math.max(250, 1500 - (performance.now() - mula)))); // sempatkan Si Coret selesai menulis
      $('badan').dataset.tab = 'daftar'; S.pesta = false; layar('kerja'); Coret.suasana('girang', 2200); semua();
      if ($('pakai-ai').checked) bacaUlang(); else statusAI('mati');
    } catch (e) { console.error(e); layar('awal'); Coret.suasana('kaget', 2000); Coret.ucap('Waduh, yang ini belum bisa kubaca.'); galat(e?.message || 'Berkas tidak bisa diperiksa.'); }
  }
  const bagus = s => s.replace(/\(\(([^()]+)\)\/\(([^()]+)\)\)/g, (m, a, b) => (/[-+*]/.test(a) ? `(${a})` : a) + '/' + (/[-+*]/.test(b) ? `(${b})` : b)).replace(/\*/g, ' × ').replace(/\+/g, ' + ').replace(/\s+/g, ' ').trim();
  const pilihAwal = f => S.mode === 'langsung' && f.yakin && (pdf() || !f.takDikenal);
  function masuk(f) { if (abaikan.has(f.dari.toLowerCase())) return; f.id = 't' + ++S.no; f.pilih = pilihAwal(f); S.temuan.push(f); }
  function terapkanMode(m) { S.mode = m; simpanan.taruh('mode', m); for (const f of S.temuan) f.pilih = pilihAwal(f); $('mode-' + (m === 'langsung' ? 'langsung' : 'pilih')).checked = true; }

  /* ---------- Claude ---------- */
  function statusAI(k, a = 0, b = 1) {
    const e = $('status-ai'); e.hidden = false; e.replaceChildren();
    const s = document.createElement('span'), tom = (t, f) => { const x = document.createElement('button'); x.className = 'l'; x.textContent = t; x.onclick = f; return x; };
    if (k === 'jalan') { s.textContent = a ? `Claude sedang membaca ulang, ${a} dari ${b} bagian` : 'Claude sedang membaca ulang'; const j = document.createElement('div'); j.className = 'jalur'; j.innerHTML = `<i style="width:${100 * a / Math.max(1, b)}%"></i>`; e.append(s, j, tom('Hentikan', () => S.ai?.abort())); }
    else if (k === 'selesai') { s.textContent = a || 'Sudah dibaca ulang oleh Claude, termasuk rumusnya.'; e.append(s); if (b === 'ulang') e.append(tom('Coba lagi', bacaUlang)); }
    else if (k === 'mati') { s.textContent = 'Baru diperiksa dengan kamus dan kaidah. Rumus baru dicek hitungannya.'; e.append(s, tom('Baca ulang dengan Claude', bacaUlang)); }
    else { s.textContent = 'Claude tidak tersedia di tampilan ini, jadi hanya kamus, kaidah, dan hitungan angka yang diperiksa.'; e.append(s); }
  }
  async function bacaUlang() {
    const dok = S.dok; statusAI('jalan');
    if (!await BacaClaude.siap) { if (S.dok === dok) statusAI('tiada'); return; }
    if (S.dok !== dok) return;
    const c = S.ai = new AbortController();
    const h = await BacaClaude.jalankan(dok, S.temuan, { sinyal: c.signal, maju: (a, b) => S.dok === dok && !c.signal.aborted && statusAI('jalan', a, b), hasil: (x, b) => S.dok === dok && gabung(x, b) });
    if (S.dok !== dok) return;
    if (c.signal.aborted) statusAI('selesai', `Pembacaan Claude dihentikan setelah ${h.selesai} dari ${h.total} bagian.`, 'ulang');
    else if (h.henti) statusAI('selesai', h.henti.code === 'rate_limited' ? `Batas pemakaian Claude tercapai setelah ${h.selesai} dari ${h.total} bagian. Coba lagi nanti.` : h.henti.code === 'not_granted' || h.henti.code === 'declined' ? 'Izin memakai Claude tidak diberikan. Rumus baru dicek hitungannya.' : `Claude berhenti setelah ${h.selesai} dari ${h.total} bagian.`, 'ulang');
    else if (h.gagal) statusAI('selesai', `Dibaca ulang oleh Claude, tetapi ${h.gagal} dari ${h.total} bagian gagal diproses.`, 'ulang');
    else statusAI('selesai');
  }
  function gabung(x, b) {
    const boleh = new Map(b.p);
    for (const r of x.ragu || []) {
      const f = S.temuan.find(f => f.id === r.id); if (!f || f.yakin || f.disentuh) continue;
      if (r.tepat === true && !(f.takDikenal && !r.benar)) { f.yakin = true; f.sumber = 'claude'; f.pilih = pilihAwal(f); }
      else if (r.benar && typeof r.benar === 'string' && r.benar !== f.dari && r.benar.length < f.dari.length * 3 + 6) { Object.assign(f, { ke: r.benar, takDikenal: false, yakin: true, miring: false, jenis: f.jenis === 'asing' ? 'ketik' : f.jenis, alasan: 'Saran Claude dari konteks kalimat.', sumber: 'claude' }); f.pilih = pilihAwal(f); }
      else if (r.tepat === false) f.gugur = true;
    }
    S.temuan = S.temuan.filter(f => !f.gugur);
    for (const t of x.temuan || []) {
      if (!boleh.has(t.p) || typeof t.salah !== 'string' || typeof t.benar !== 'string' || !JENIS[t.jenis] || t.jenis === 'rumus' || !t.salah.trim()) continue;
      const p = S.dok.para[t.p], asing = t.jenis === 'asing'; if (!asing && t.salah === t.benar || t.salah.includes('⟦') || t.benar.length > t.salah.length * 3 + 12) continue;
      const jangka = S.temuan.filter(f => f.p === t.p); let i = -1;
      while ((i = p.teks.indexOf(t.salah, i + 1)) >= 0) {
        const e = i + t.salah.length;
        if (/\p{L}/u.test(p.teks[i - 1] || ' ') && /\p{L}/u.test(t.salah[0]) || /\p{L}/u.test(p.teks[e] || ' ') && /\p{L}/u.test(t.salah.at(-1))) continue;
        if (jangka.some(f => f.s < e && f.e > i) || p.kunci.some(([a, z]) => a < e && z > i)) continue;
        if (asing) { let sudah = true; for (let k = i; k < e; k++) if (!p.miring[k] && /\p{L}/u.test(p.teks[k])) sudah = false; if (sudah || p.miringSemua) continue; }
        masuk({ p: t.p, s: i, e, dari: t.salah, ke: asing ? t.salah : t.benar, jenis: t.jenis, miring: asing, yakin: t.yakin !== false && t.salah.length < 60, alasan: String(t.alasan || 'Ditemukan Claude dari konteks.').slice(0, 220), sumber: 'claude' });
      }
    }
    for (const r of x.rumus || []) {
      if (!boleh.has(r.p) || !r.masalah) continue;
      const p = S.dok.para[r.p], nm = s => String(s || '').replace(/[\s{}⟦⟧\\]|left|right|mathrm/g, ''), q = nm(r.tertulis);
      const o = p.rumus.find(y => nm(y.tex) === q) || p.rumus.find(y => q && (nm(y.tex).includes(q) || q.includes(nm(y.tex)))) || (p.rumus.length === 1 && !p.teks.includes(r.tertulis) ? p.rumus[0] : null);
      const s = o ? -1 : p.teks.indexOf(r.tertulis);
      const lama = S.rumus.find(y => y.p === r.p && (o ? y.pos === o.pos : y.asli && (y.asli.includes(r.tertulis) || String(r.tertulis).includes(y.asli))));
      const n = { p: r.p, pos: o?.pos, tex: o?.tex, s: s >= 0 ? s : undefined, e: s >= 0 ? s + r.tertulis.length : undefined, asli: o ? undefined : r.tertulis, masalah: String(r.masalah), benarTex: r.seharusnya ? String(r.seharusnya).replace(/^\$+|\$+$/g, '') : '', jelas: String(r.jelas || ''), yakin: r.yakin !== false, sumber: 'claude' };
      if (lama) Object.assign(lama, { ...n, id: lama.id, yakin: true }); else S.rumus.push({ id: 'r' + ++S.no, ...n });
    }
    S.temuan.sort((a, b) => a.p - b.p || a.s - b.s); S.rumus.sort((a, b) => a.p - b.p); semua();
  }

  /* ---------- tampilan ---------- */
  const tampil = f => S.saring === 'semua' || S.saring === f.jenis;
  const terpilih = () => S.temuan.filter(f => f.pilih && (pdf() || f.ke !== f.dari || f.miring));
  function semua() { ringkas(); saringan(); naskah(); daftar(); }
  function ringkas() {
    const n = S.temuan.length, y = S.temuan.filter(f => f.yakin).length, r = S.rumus.filter(x => !x.sudah).length, k = terpilih().length;
    $('ringkas').textContent = !n && !r ? 'Bersih! Tidak ada yang perlu kucoret' : !n ? `${r} rumus bikin aku garuk kepala` : k === n ? `Beres! ${n} kekeliruan ${KATA()}` : S.mode === 'langsung' ? `Sret! ${k} kekeliruan ${KATA()}` : `Aku menemukan ${n} hal`;
    const ps = n ? Math.round(100 * k / n) : 100; $('isi-jejak').style.width = ps + '%'; $('jejak-ket').textContent = n ? `${k} dari ${n} temuan sudah ${KATA()}` : ''; $('jejak').hidden = !n;
    if (n && k === n && !S.pesta && S.sentuh) { S.pesta = true; Coret.pesta(); }
    const b = []; if (n && S.mode === 'langsung') { if (n - y) b.push(`${n - y} lainnya butuh keputusanmu.`); } else if (n) b.push(n - y ? `${y} pasti keliru, ${n - y} perlu dicek dulu.` : 'Semuanya pasti keliru.');
    if (r && n) b.push(`${r} rumus tampaknya salah. Rumus hanya diberi catatan, tidak diubah.`);
    const g = S.dok.para.reduce((a, p) => a + p.gambarRumus, 0); if (g) b.push(`${g} rumus MathType tidak bisa dibaca dan tidak diperiksa.`);
    if (pdf()) { b.push('Isi PDF tidak berubah. Setiap kesalahan kustabilo dan kuberi catatan.'); if (S.dok.kosong) b.push(`${S.dok.kosong} halaman tanpa teks dilewati, mungkin gambar atau hasil pindai.`); }
    $('ringkas2').textContent = b.join(' ');
    $('m-langsung').textContent = pdf() ? 'Tandai semua' : 'Perbaiki langsung';
    $('m-langsung').setAttribute('aria-pressed', S.mode === 'langsung'); $('m-pilih').setAttribute('aria-pressed', S.mode === 'pilih');
    const rk = pdf() ? S.rumus.filter(x => !x.sudah).length : 0;
    $('jumlah').innerHTML = k + rk && pdf() ? `${k + rk} catatan siap ditempel<small>Halaman aslinya tetap</small>` : k ? `${k} perbaikan diterapkan<small>${S.dok.jenis === 'teks' ? 'Susunan baris tetap' : 'Tata letak asli tetap'}</small>` : 'Belum ada yang dicentang<small>Centang temuan yang kamu setujui</small>';
    $('unduh').disabled = !(k + rk); $('unduh').textContent = pdf() ? 'Unduh PDF' : 'Unduh hasil';
  }
  function saringan() {
    const c = {}; for (const f of S.temuan) c[f.jenis] = (c[f.jenis] || 0) + 1; if (S.rumus.length) c.rumus = S.rumus.length;
    if (S.saring !== 'semua' && !c[S.saring]) S.saring = 'semua';
    $('saring').innerHTML = `<button data-j="semua" aria-pressed="${S.saring === 'semua'}">Semua</button>` + Object.keys(JENIS).filter(j => c[j]).map(j => `<button class="k-${j}" data-j="${j}" aria-pressed="${S.saring === j}"><b>${c[j]}</b> ${JENIS[j]}</button>`).join('');
    for (const t of ['daftar', 'naskah']) $('tab-' + t).setAttribute('aria-selected', $('badan').dataset.tab === t);
  }
  const NAMA_BAGIAN = b => { const n = /(\d+)\.xml$/.exec(b)?.[1]; return /notesSlide/.test(b) ? `Catatan salindia ${n}` : /slide/.test(b) ? `Salindia ${n}` : /footnotes/.test(b) ? 'Catatan kaki' : /endnotes/.test(b) ? 'Catatan akhir' : /^hal-/.test(b) ? 'Halaman ' + b.slice(4) : /header/.test(b) ? 'Kepala halaman' : /footer/.test(b) ? 'Kaki halaman' : ''; };
  function tanda(f) {
    const k = `m k-${f.jenis}${f.miring ? ' it' : ''}${f.pilih ? (pdf() ? ' tdi' : ' ok') : f.yakin ? '' : ' ragu'}${S.baru?.has(f.id) ? ' baru' : ''}`, d = esc(f.dari), a = `data-f="${f.id}" role="button" tabindex="0"`;
    if (f.pilih && !pdf()) return `<span class="${k}" ${a}>${f.miringDari ? esc(f.ke.slice(0, f.miringDari)) + '<i>' + esc(f.ke.slice(f.miringDari)) + '</i>' : esc(f.ke)}</span>`;
    if (f.miring || f.takDikenal || f.ke === f.dari) return `<span class="${k}" ${a}>${d}</span>`;
    if (f.jenis === 'baca' && !/\p{L}{2}/u.test(f.ke)) return `<span class="${k}" ${a}>${d || ' '}</span>`;
    return `<ruby class="${k}" ${a}><span class="cr">${d}</span><rt>${esc(f.ke)}</rt></ruby>`;
  }
  const catatan = r => `<div class="cat" data-r="${r.id}">${esc(r.masalah)}${r.benarTex ? `<span class="sb">Seharusnya ${tex(r.benarTex)}</span>` : r.benarTeks ? `<span class="sb">Seharusnya ${esc(r.benarTeks)}</span>` : ''}${r.yakin ? '' : '<small>Claude kurang yakin. Cocokkan dengan sumbermu.</small>'}</div>`;
  function isiPara(p, F, R) {
    let o = '', k = 0; const t = p.teks;
    const teks = (a, b) => { let x = ''; for (let i = a; i < b;) { const v = p.miring[i]; let j = i; while (j < b && p.miring[j] === v && t[j] !== '\uFFFC') j++; if (j > i) x += v ? `<i>${esc(t.slice(i, j))}</i>` : esc(t.slice(i, j)); if (j < b && t[j] === '\uFFFC') { const r = p.rumus.find(r => r.pos === j); if (r) x += `<span class="rms${R.some(y => y.pos === j) ? ' sl' : ''}">${tex(r.tex)}</span>`; j++; } i = Math.max(j, i + 1); } return x; };
    const L = [...F.map(f => ({ s: f.s, e: f.e, h: () => tanda(f) })), ...R.filter(r => r.s !== undefined && !F.some(f => f.s < r.e && f.e > r.s)).map(r => ({ s: r.s, e: r.e, h: () => `<span class="rms sl">${esc(t.slice(r.s, r.e))}</span>` }))].sort((a, b) => a.s - b.s);
    for (const x of L) { if (x.s < k) continue; o += teks(k, x.s) + x.h(); k = x.e; }
    return o + teks(k, t.length);
  }
  function para(p) {
    const F = S.temuan.filter(f => f.p === p.i && tampil(f)), R = S.rumus.filter(r => r.p === p.i && !r.sudah && (S.saring === 'semua' || S.saring === 'rumus'));
    const d = document.createElement('div'); d.className = 'par' + (p.judul ? ' jd' : '') + (p.tabel ? ' tb' : '') + (R.length ? ' ada' : ''); d.id = 'p' + p.i;
    d.innerHTML = `<div class="isi">${isiPara(p, F, R)}</div>${R.length ? `<div>${R.map(catatan).join('')}</div>` : ''}`; return d;
  }
  function naskah() {
    const f = document.createDocumentFragment(); let b = S.dok.para[0]?.bagian; 
    for (const [i, p] of S.dok.para.entries()) { if ((p.bagian !== b || i === 0) && NAMA_BAGIAN(p.bagian)) { const h = document.createElement('div'); h.className = 'bag'; h.textContent = NAMA_BAGIAN(p.bagian); f.append(h); } b = p.bagian; f.append(para(p)); }
    $('naskah').replaceChildren(f);
  }
  const segar = ps => { for (const i of new Set(ps)) $('p' + i)?.replaceWith(para(S.dok.para[i])); ringkas(); daftar(); };

  function konteks(f) {
    const t = S.dok.para[f.p].teks, a = f.frasa ? f.frasa[0] : f.s, b = f.frasa ? f.frasa[1] : f.e; let s = Math.max(0, a - 42), e = Math.min(t.length, b + 48);
    while (s > 0 && /\S/.test(t[s - 1])) s--; while (e < t.length && /\S/.test(t[e])) e++;
    const z = x => esc(x.replace(/\uFFFC/g, ' … ').replace(/\s+/g, ' ')); return `${s ? '… ' : ''}${z(t.slice(s, a))}<mark>${z(t.slice(a, b).slice(0, 160)) || ' '}</mark>${z(t.slice(b, e))}${e < t.length ? ' …' : ''}`;
  }
  function kelompok() {
    const G = new Map();
    for (const f of S.temuan) { if (!tampil(f)) continue; const k = f.yakin + '|' + f.jenis + '|' + (f.frasa ? 'koma' + S.dok.para[f.p].teks.slice(...f.frasa).toLowerCase() : f.dari.toLowerCase()) + '|' + f.ke.toLowerCase(); (G.get(k) || G.set(k, []).get(k)).push(f); }
    return [...G.values()];
  }
  function kata(f) {
    if (f.panjang) return `<i>${esc(f.dari.slice(0, 90))}${f.dari.length > 90 ? '…' : ''}</i>`;
    if (f.miring) return `<i>${esc(f.dari)}</i>`;
    if (f.takDikenal) return `<span style="color:var(--c)">${esc(f.dari)}</span>`;
    const lihat = s => esc(s).replace(/^ | $/g, '␣');
    if (f.frasa) { const t = S.dok.para[f.p].teks; return `<del>${esc(t.slice(...f.frasa))}</del> <ins>${esc(t.slice(f.frasa[0], f.s) + f.ke + t.slice(f.e, f.frasa[1]))}</ins>`; }
    if (f.jenis === 'baca' && !/\p{L}{2}/u.test(f.dari)) { const t = S.dok.para[f.p].teks, a = Math.max(0, t.lastIndexOf(' ', f.s - 2) + 1), sp = /^\S*\s?\S*/.exec(t.slice(f.e))[0].slice(0, 14); return f.dari === '  ' ? `Spasi ganda` : `<del>${esc(t.slice(a, f.e) + sp)}</del> <ins>${esc(t.slice(a, f.s) + f.ke + sp)}</ins>`; }
    return `<del>${lihat(f.dari)}</del> <ins>${f.miringDari ? esc(f.ke.slice(0, f.miringDari)) + '<i>' + esc(f.ke.slice(f.miringDari)) + '</i>' : lihat(f.ke)}</ins>`;
  }
  function kartu(g, pop) {
    const f = g[0], n = g.length, ids = g.map(x => x.id).join(' '), buka = S.buka.has(f.id), ubah = S.ubah === f.id, on = g.filter(x => x.pilih).length;
    return `<div class="gr k-${f.jenis}${on === n ? ' beres' : ''}" data-g="${ids}"><label class="cek"><input type="checkbox" id="c-${pop ? 'p' : ''}${f.id}" ${on === n ? 'checked' : ''} ${on && on < n ? 'data-sebagian' : ''} ${f.takDikenal && !pdf() ? 'disabled' : ''} aria-label="${pdf() ? 'Tandai' : f.miring ? 'Miringkan' : 'Betulkan'} ${esc(f.dari)}"></label><div>
<div class="kt">${kata(f)}${n > 1 ? `<span class="x">${n} kali</span>` : ''}</div>
<p class="al">${f.miring && !f.panjang && f.yakin ? 'Istilah asing, miringkan.' : esc(f.alasan)}${f.padanan ? ` Padanannya: <b>${esc(f.padanan)}</b>.` : ''}</p>
${pop || f.panjang ? '' : `<p class="kn">${konteks(f)}</p>`}
${ubah ? `<form class="ub" data-ubah="${ids}"><input id="i-ubah" value="${esc(f.ke)}" aria-label="Perbaikan untuk ${esc(f.dari)}" autocomplete="off"><button class="t">Pakai</button>${(f.saran || []).slice(0, 4).filter(x => x !== f.ke.toLowerCase()).map(x => `<button type="button" data-saran="${esc(Mesin.gaya(f.dari, x))}">${esc(Mesin.gaya(f.dari, x))}</button>`).join('')}</form>` : ''}
${buka && n > 1 && !pop ? `<div class="oc">${g.map(x => `<label><input type="checkbox" data-satu="${x.id}" ${x.pilih ? 'checked' : ''} ${x.takDikenal && !pdf() ? 'disabled' : ''}><span class="kn" style="margin:0">${konteks(x)}</span></label>`).join('')}</div>` : ''}
<div class="ak">${n > 1 && !pop ? `<button data-a="buka">${buka ? 'Tutup rincian' : `Lihat ${n} tempat`}</button>` : ''}${pop ? '' : '<button data-a="lihat">Lihat di naskah</button>'}${f.panjang || f.frasa ? '' : `<button data-a="ubah">${ubah ? 'Batal' : f.takDikenal ? 'Tulis perbaikan' : 'Ubah'}</button>`}<button data-a="abai">Abaikan</button></div></div></div>`;
  }
  function kartuRumus(r) {
    return `<div class="fr k-rumus" data-r="${r.id}"><h4>${esc(r.masalah)}</h4><span class="rms">${r.tex ? tex(r.tex, 1) : esc(r.asli)}</span>${r.benarTex || r.benarTeks ? `<div class="bn"><b>Seharusnya</b>${r.benarTex ? tex(r.benarTex, 1) : esc(r.benarTeks)}</div>` : ''}<p class="al">${esc(r.jelas)}${r.sumber === 'claude' ? (r.yakin ? ' Diperiksa Claude, cocokkan juga dengan sumbermu.' : ' Claude kurang yakin, cocokkan dengan sumbermu.') : ''}</p><div class="ak"><button data-a="lihat-r">Lihat di naskah</button><button data-a="sudah">${r.sudah ? 'Tandai belum dicek' : 'Tandai sudah dicek'}</button></div></div>`;
  }
  function daftar() {
    const G = kelompok(), y = G.filter(g => g[0].yakin), n = G.filter(g => !g[0].yakin), R = S.saring === 'semua' || S.saring === 'rumus' ? S.rumus : [];
    let sisa = S.batas; const ambil = g => { const x = g.slice(0, Math.max(0, sisa)); sisa -= x.length; return x.map(k => kartu(k)).join(''); };
    let h = '';
    if (R.length) h += `<div class="bg"><h3>Rumus yang perlu dilihat</h3></div>${R.map(kartuRumus).join('')}`;
    if (y.length) h += `<div class="bg"><h3>Pasti keliru</h3><button class="l" data-a="${y.every(g => g.every(f => f.pilih)) ? 'kosong' : 'centang'}">${y.every(g => g.every(f => f.pilih)) ? 'Kosongkan' : 'Centang semua'}</button></div>${ambil(y)}`;
    if (n.length) h += `<div class="bg"><h3>Perlu kamu cek</h3></div>${ambil(n)}`;
    if (G.length > S.batas) h += `<button class="t g" data-a="lagi">Tampilkan ${Math.min(120, G.length - S.batas)} lagi</button>`;
    if (!h) h = `<p class="ksg">Tidak ada salah ketik, ejaan keliru, atau istilah asing yang belum miring. ${S.ai ? '' : 'Kamu tetap bisa meminta Claude membaca ulang untuk memeriksa rumus dan makna kalimat.'}</p>`;
    if (S.temuan.length || S.rumus.length) h += '<p style="margin-top:14px"><button class="l" data-a="salin">Salin daftar temuan</button></p>';
    if (abaikan.size) h += `<p><button class="l" data-a="ingat">Periksa lagi ${abaikan.size} kata yang diabaikan</button></p>`;
    const p = $('panel'), s = p.scrollTop; p.innerHTML = h; p.scrollTop = s; for (const c of p.querySelectorAll('[data-sebagian]')) c.indeterminate = true;
  }

  /* ---------- aksi ---------- */
  const dari = e => e.closest('[data-g]').dataset.g.split(' ').map(i => S.temuan.find(f => f.id === i)).filter(Boolean);
  const pilih = (g, v) => { S.sentuh = true; S.baru = new Set(v ? g.map(f => f.id) : []); Coret.bunyi(v ? 'benar' : 'tutup'); Coret.suasana(v ? 'girang' : 'kaget', 900); for (const f of g) { f.pilih = v && (pdf() || !f.takDikenal); f.disentuh = true; } segar(g.map(f => f.p)); S.baru = null; };
  function lihat(p, sel) { tab('naskah'); const e = $('p' + p); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); const m = sel && e.querySelector(sel); if (m) { document.querySelectorAll('.m.ini').forEach(x => x.classList.remove('ini')); m.classList.add('ini'); } }
  function tab(t) { $('badan').dataset.tab = t; for (const x of ['daftar', 'naskah']) $('tab-' + x).setAttribute('aria-selected', x === t); tutupPop(); }
  function pakaiUbah(form, v) { v = v.trim(); if (!v) return; const g = form.dataset.ubah.split(' ').map(i => S.temuan.find(f => f.id === i)); for (const f of g) { f.ke = v; f.miring = f.miring && v === f.dari; f.takDikenal = false; f.miringDari = 0; f.disentuh = true; f.pilih = v !== f.dari || f.miring; if (f.jenis === 'asing' && !f.miring) f.jenis = 'ketik'; f.alasan = 'Perbaikan darimu.'; } S.ubah = null; tutupPop(); segar(g.map(f => f.p)); }
  function aksi(ev) {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.saran) return pakaiUbah(b.closest('form'), b.dataset.saran);
    const a = b.dataset.a; if (!a) return;
    if (a === 'centang') Coret.dariElemen(b, 40, 1.4);
    if (a === 'centang' || a === 'kosong') return pilih(S.temuan.filter(f => f.yakin && tampil(f)), a === 'centang');
    if (a === 'lagi') { S.batas += 120; return daftar(); }
    if (a === 'salin') return salin();
    if (a === 'ingat') { abaikan.clear(); simpanan.taruh('abaikan', []); daftar(); return kabar('Kata yang diabaikan akan diperiksa lagi pada berkas berikutnya.'); }
    if (a === 'lihat-r' || a === 'sudah') { const r = S.rumus.find(r => r.id === b.closest('[data-r]').dataset.r); if (a === 'lihat-r') return lihat(r.p); r.sudah = !r.sudah; return segar([r.p]); }
    const g = dari(b), f = g[0];
    if (a === 'buka') { S.buka.has(f.id) ? S.buka.delete(f.id) : S.buka.add(f.id); return daftar(); }
    if (a === 'lihat') return lihat(f.p, `[data-f="${f.id}"]`);
    if (a === 'ubah') { S.ubah = S.ubah === f.id ? null : f.id; if (b.closest('#pop')) isiPop(g); else daftar(); $('i-ubah')?.focus(); $('i-ubah')?.select(); return; }
    if (a === 'abai') { const kt = f.dari.toLowerCase(), lama = S.temuan, tetap = !f.frasa && !f.panjang && /\p{L}/u.test(kt); if (tetap) { abaikan.add(kt); simpanan.taruh('abaikan', [...abaikan]); } const buang = new Set(tetap ? S.temuan.filter(x => x.dari.toLowerCase() === kt) : g); S.temuan = S.temuan.filter(x => !buang.has(x)); tutupPop(); saringan(); segar([...buang].map(x => x.p)); return kabar(tetap ? `“${f.dari.slice(0, 30)}” diabaikan, juga di berkas lain.` : 'Temuan diabaikan.', 'Urungkan', () => { S.temuan = lama; abaikan.delete(kt); simpanan.taruh('abaikan', [...abaikan]); saringan(); segar([...buang].map(x => x.p)); }); }
  }
  function centang(ev) { const c = ev.target; if (c.type !== 'checkbox') return; if (c.checked) Coret.dariElemen(c, 12); if (c.dataset.satu) return pilih([S.temuan.find(f => f.id === c.dataset.satu)], c.checked); const g = dari(c), v = c.checked, pop = c.closest('#pop'); pilih(g, v); if (pop) tutupPop(); }
  for (const i of ['panel', 'pop']) { $(i).addEventListener('click', aksi); $(i).addEventListener('change', centang); $(i).addEventListener('submit', e => { e.preventDefault(); pakaiUbah(e.target, e.target.querySelector('input').value); }); }
  function tutupPop() { $('pop').hidden = true; }
  function isiPop(g) { $('pop').innerHTML = kartu(g, true) + (g[0].takDikenal && !pdf() ? '' : `<button class="t b" style="width:100%" data-ok>${pdf() ? (g[0].pilih ? 'Hapus tanda' : 'Tandai') : g[0].pilih ? 'Kembalikan seperti asli' : g[0].miring ? 'Miringkan' : 'Betulkan'}</button>`); $('pop').querySelector('.cek').style.visibility = 'hidden'; $('pop').querySelector('[data-ok]')?.addEventListener('click', () => { if (!g[0].pilih) Coret.dariElemen($('pop'), 14); pilih(g, !g[0].pilih); tutupPop(); }); }
  function bukaPop(m) { const f = S.temuan.find(f => f.id === m.dataset.f); if (!f) return; S.ubah = null; isiPop([f]); const p = $('pop'), r = m.getBoundingClientRect(); p.hidden = false; const w = p.offsetWidth, h = p.offsetHeight; p.style.left = Math.max(16, Math.min(r.left, document.documentElement.clientWidth - w - 16)) + 'px'; p.style.top = scrollY + (r.bottom + h + 110 > innerHeight && r.top > h + 130 ? r.top - h - 8 : r.bottom + 8) + 'px'; }
  $('naskah').addEventListener('click', e => { const m = e.target.closest('[data-f]'); if (m) { e.stopPropagation(); bukaPop(m); } else if (e.target.closest('[data-r]')) { } else tutupPop(); });
  $('naskah').addEventListener('keydown', e => { const m = e.target.closest?.('[data-f]'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bukaPop(m); $('pop').querySelector('button')?.focus(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') tutupPop(); });
  $('saring').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b) return; S.saring = b.dataset.j; S.batas = 120; tutupPop(); saringan(); naskah(); daftar(); $('saring').querySelector(`[data-j="${S.saring}"]`).focus({ preventScroll: true }); });
  for (const t of ['daftar', 'naskah']) $('tab-' + t).onclick = () => tab(t);
  $('m-langsung').onclick = () => { terapkanMode('langsung'); semua(); }; $('m-pilih').onclick = () => { terapkanMode('pilih'); semua(); };
  $('pena-kecil').onclick = e => { Coret.suasana('girang'); Coret.dariElemen(e.currentTarget, 16); Coret.bunyi('benar'); };
  $('ganti').onclick = () => { Coret.suasana('', 0); S.ai?.abort(); layar('awal'); $('berkas').value = ''; };
  async function salin() {
    const t = S.rumus.map(r => `[Rumus] ${r.asli || r.tex} : ${r.masalah} Seharusnya: ${r.benarTex || r.benarTeks || '-'}`).concat(kelompok().map(g => { const f = g[0]; return `[${JENIS[f.jenis]}] ${f.miring ? f.dari.slice(0, 80) + ' (miringkan)' : f.takDikenal ? f.dari + ' (periksa ejaan)' : f.frasa ? S.dok.para[f.p].teks.slice(...f.frasa) + ' (tambah koma)' : f.dari + ' > ' + f.ke}${g.length > 1 ? ` (${g.length} kali)` : ''}`; })).join('\n');
    try { await navigator.clipboard.writeText(t); kabar('Daftar temuan disalin.'); } catch { kabar('Daftar tidak bisa disalin di tampilan ini.'); }
  }

  /* ---------- unduh ---------- */
  const pUnduh = (async () => { try { return window.claude?.use ? await window.claude.use('downloads') : null; } catch { return null; } })();
  async function kirim(h) {
    const d = await pUnduh;
    if (d) { try { await d.save({ filename: h.nama, data: h.blob }); return 'ok'; } catch (e) { return e?.code || 'gagal'; } }
    if (window.claude?.use) return 'unavailable';
    const a = document.createElement('a'); a.href = URL.createObjectURL(h.blob); a.download = h.nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'ok';
  }
  function catatanPdf(F) {
    const T = F.map(f => ({ p: f.p, s: f.frasa ? f.frasa[0] : f.s, e: f.frasa ? f.frasa[1] : f.e, jenis: f.jenis, isi: `${JENIS[f.jenis]}: ` + (f.miring ? `“${f.dari.slice(0, 80)}” ditulis miring.${f.padanan ? ` Padanannya: ${f.padanan}.` : ''}` : f.frasa ? `tambahkan koma di “${S.dok.para[f.p].teks.slice(...f.frasa)}”.` : f.takDikenal ? `“${f.dari}”. ${f.alasan}` : `“${f.dari}” seharusnya “${f.ke}”. ${f.alasan}`) }));
    for (const r of S.rumus) if (!r.sudah) { const p = S.dok.para[r.p]; T.push({ p: r.p, s: r.s ?? 0, e: r.e ?? p.teks.length, jenis: 'rumus', isi: `Rumus: ${r.masalah}${r.benarTeks || r.benarTex ? ` Seharusnya: ${r.benarTeks || polos(r.benarTex)}` : ''}${r.jelas ? `\n${r.jelas}` : ''}` }); }
    return T;
  }
  const polos = t => { const U = { times: '×', cdot: '·', sigma: 'σ', pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', rho: 'ρ', tau: 'τ', omega: 'ω', Omega: 'Ω', approx: '≈', le: '≤', ge: '≥', pm: '±', infty: '∞', sum: 'Σ', int: '∫', eta: 'η', nu: 'ν', phi: 'φ', varphi: 'φ', div: '÷', ln: 'ln', log: 'log', exp: 'exp', sin: 'sin', cos: 'cos', tan: 'tan' }; let a; do { a = t; t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)').replace(/\\(?:mathrm|text|operatorname)\s*\{([^{}]*)\}/g, '$1').replace(/([_^])\{([^{}])\}/g, '$1$2').replace(/([_^])\{([^{}]+)\}/g, '$1($2)'); } while (a !== t); return t.replace(/\\(?:left|right|,|;|!|quad)/g, '').replace(/\\([A-Za-z]+)/g, (m, x) => U[x] ?? x).replace(/[{}]/g, '').replace(/\s+/g, ' ').trim(); };
  $('unduh').onclick = async () => {
    const b = $('unduh'); b.disabled = true; b.textContent = 'Menyiapkan';
    try {
      const F = terpilih(), h = pdf() ? await BerkasPdf.simpan(S.dok, catatanPdf(F)) : await Berkas.simpan(S.dok, F, JSZip), txt = S.dok.jenis === 'teks' && S.dok.eks !== 'md' && F.some(f => f.miring);
      const r = Object.entries(h.cek.rincian).filter(([k, n]) => n && k !== 'bagian');
      const pesan = { ok: pdf() ? 'Hore, catatannya siap!' : 'Hore, naskahmu rapi!', declined: 'Unduhan dibatalkan', host_unavailable: 'Aplikasi ini belum bisa menyimpan berkas', unavailable: 'Unduhan tidak tersedia di tampilan ini' };
      const tulis = k => {
        $('isi-selesai').innerHTML = `<h2>${pesan[k] || 'Unduhan belum berhasil'}</h2><p>${k === 'ok' ? `${esc(h.nama)} sudah diunduh ${pdf() ? `dengan ${h.jumlah} catatan. Ketuk stabilonya di pembaca PDF untuk membaca perbaikannya.` : `dengan ${F.length} perbaikan. Berkas aslimu tidak disentuh.`}` : /unavailable/.test(k) ? 'Buka halaman ini di peramban atau komputer, lalu unduh dari sana.' : 'Tekan Unduh lagi untuk mencoba sekali lagi.'}</p>
<dl>${r.slice(0, 6).map(([a, n]) => `<div><dt>${esc(a)}</dt><dd>${n}</dd></div>`).join('')}</dl><p class="al">${pdf() && h.cek.sama ? 'Isi dan jumlah halamannya sama dengan berkas asli.' : h.cek.sama ? 'Jumlahnya sama persis dengan berkas asli.' : 'Jumlahnya berbeda dari berkas asli. Periksa hasilnya sebelum dipakai.'}${h.cek.utuh ? ` ${h.cek.utuh} komponen lain di dalam berkas, seperti gaya dan gambar, disalin utuh.` : ''}${txt ? ' Berkas .txt tidak mengenal huruf miring, jadi istilah asing tidak berubah.' : ''}${!pdf() && S.dok.para.some(p => p.lewati) ? ' Daftar isi tidak diubah. Di Word, klik kanan daftar isi lalu pilih Update Field.' : ''}${!pdf() && S.rumus.some(x => !x.sudah) ? ` ${S.rumus.filter(x => !x.sudah).length} rumus yang ditandai belum diubah, betulkan sendiri di dokumen.` : ''}</p>
<div class="ub">${h.teks ? '<button data-s="salin">Salin teks</button>' : ''}<button data-s="lagi">Unduh lagi</button><button class="t" data-s="tutup">Selesai</button></div>`;
        const D = $('selesai'); if (!D.open) D.showModal(); if (k === 'ok') Coret.pesta(); else Coret.suasana('kaget', 1500);
        D.onclick = async e => { const x = e.target.dataset?.s; if (x === 'tutup' || e.target === D) D.close(); if (x === 'lagi') tulis(await kirim(h)); if (x === 'salin') try { await navigator.clipboard.writeText(h.teks); e.target.textContent = 'Tersalin'; } catch { e.target.textContent = 'Gagal menyalin'; } };
      };
      tulis(await kirim(h));
    } catch (e) { console.error(e); kabar(e.message || 'Berkas hasil gagal dibuat.'); }
    ringkas();
  };

  /* ---------- masukan ---------- */
  const terima = f => f && mulai(async () => { if (/\.pdf$/i.test(f.name)) await muatKamus(); return Berkas.buka(f, JSZip, { maju, sah: w => Mesin.sah(w) || Mesin.EN.has(w) }); }, f.name);
  $('berkas').onchange = e => terima(e.target.files[0]);
  for (const t of ['dragenter', 'dragover']) $('jatuh').addEventListener(t, e => { e.preventDefault(); $('jatuh').classList.add('atas'); Coret.suasana('lapar', 0); });
  for (const t of ['dragleave', 'drop']) $('jatuh').addEventListener(t, e => { e.preventDefault(); $('jatuh').classList.remove('atas'); Coret.suasana('', 0); if (t === 'drop') terima(e.dataTransfer.files[0]); });
  addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => e.preventDefault());
  $('tombol-contoh').onclick = () => mulai(async () => Berkas.buka(await buatContoh(), JSZip), 'Contoh laporan.docx');
  $('tombol-tempel').onclick = () => { $('tempel').hidden = !$('tempel').hidden; if (!$('tempel').hidden) $('teks-tempel').focus(); };
  $('periksa-tempel').onclick = () => { const t = $('teks-tempel').value; if (!t.trim()) return galat('Tempel teksnya dulu di kotak di atas.'); mulai(async () => Berkas.dariTeks(t, 'Teks tempelan.txt'), 'Teks tempelan'); };
  for (const m of ['langsung', 'pilih']) $('mode-' + m).onchange = () => { S.mode = m; simpanan.taruh('mode', m); };
  $('mode-' + (S.mode === 'pilih' ? 'pilih' : 'langsung')).checked = true;
  $('pakai-ai').checked = simpanan.ambil('ai', true); $('pakai-ai').onchange = e => simpanan.taruh('ai', e.target.checked);
  BacaClaude.siap.then(a => { if (!a) { $('pakai-ai').checked = false; $('pakai-ai').disabled = true; $('ket-ai').textContent = 'Tidak tersedia di tampilan ini. Kamus, kaidah ejaan, dan hitungan angka tetap diperiksa.'; } });
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ teks: $('teks-tempel').value })); const pulih = d => { if (d?.teks) { $('teks-tempel').value = d.teks; $('tempel').hidden = false; } }; hot?.ready ? hot.ready(pulih) : pulih(hot?.data);
}

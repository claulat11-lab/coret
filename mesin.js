/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
/* Mesin pemeriksa ejaan bahasa Indonesia (berjalan penuh di peramban). */
const Mesin = (() => {
  const A = typeof ATURAN !== 'undefined' ? ATURAN : require('./aturan.js');
  let ID = new Map(), DASAR = new Set(), EN = new Map(), DUA = new Map(), NAMA = new Set(), URUT = null;
  const HURUF = 'abcdefghijklmnopqrstuvwxyz';

  function muat(idCsv, enCsv, namaCsv) {
    for (const b of idCsv.split('\n').slice(1)) {
      const [k, f, d, e] = b.split(','); if (!k) continue;
      ID.set(k, +f || 0); if (d === '1') DASAR.add(k); if (e) DUA.set(k, +e);
    }
    for (const b of enCsv.split('\n').slice(1)) { const [k, f] = b.split(','); if (k) EN.set(k, +f || 0); }
    for (const k of namaCsv.split('\n').slice(1)) if (k) NAMA.add(k);
    memo.clear(); URUT = null;
  }

  /* ---------- morfologi ---------- */
  const memo = new Map();
  const vokal = /^[aiueo]/;
  const dsr = w => w.length >= 3 && DASAR.has(w);
  // ragam bentuk dasar setelah awalan meN-/peN- dilepas
  function luluh(w, p) {
    const out = [], a = p + 'e';
    if (!w.startsWith(a)) return out;
    const r = w.slice(2);
    if (/^[lmnrwy]/.test(r)) out.push(r);
    if (/^m[bfv]/.test(r) || /^mp[lrs]/.test(r)) out.push(r.slice(1));
    if (/^m[aiueo]/.test(r)) out.push('p' + r.slice(1));
    if (/^n[cdjzt]/.test(r) && !/^nt[aiueo]/.test(r)) out.push(r.slice(1));
    if (/^nsy/.test(r)) out.push(r.slice(1));
    if (/^n[aiueo]/.test(r)) out.push('t' + r.slice(1));
    if (/^ny[aiueo]/.test(r)) out.push('s' + r.slice(2));
    if (/^ng[aiueogh]/.test(r) || /^ngk[lrh]/.test(r)) out.push(r.slice(2));
    if (/^ng[aiueo]/.test(r)) out.push('k' + r.slice(2));
    if (/^nge/.test(r) && r.length <= 7) out.push(r.slice(3));
    return out;
  }
  const ber = w => { const o = []; if (w.startsWith('ber')) { o.push(w.slice(3)); o.push('r' + w.slice(3)); } else if (w.startsWith('be')) o.push(w.slice(2)); return o; };
  const per = w => w.startsWith('per') ? [w.slice(3), 'r' + w.slice(3)] : [];
  const kom = w => dsr(w) || ber(w).some(dsr) || per(w).some(dsr) || (w.startsWith('ke') && w.endsWith('an') && dsr(w.slice(2, -2)));
  function imbuhan(w) {
    if (dsr(w)) return true;
    for (const s of ['', 'kan', 'i', 'an']) {
      if (s && !w.endsWith(s)) continue;
      const b = s ? w.slice(0, -s.length) : w;
      if (b.length < 3) continue;
      if (s && !(s === 'i' && b.endsWith('i')) && !(s === 'an' && /^(mem|men|di|ter)/.test(b)) && !(s !== 'an' && /^ber/.test(b)) && dsr(b)) return true;
      const N = s !== 'an';
      if (N) {
        if (luluh(b, 'm').some(x => kom(x) || (s && kom(x + s) && false))) return true;
        if (b.startsWith('di') && kom(b.slice(2))) return true;
        if (b.startsWith('ku') && s && dsr(b.slice(2))) return true;
        if (b.startsWith('ter') && (kom(b.slice(3)) )) return true;
        if (b.startsWith('mem') && per(b.slice(3)).some(dsr)) return true;
        if (b.startsWith('mem') && ber(b.slice(3)).some(dsr)) return true;
        if (b.startsWith('se') && !s && dsr(b.slice(2))) return true;
      }
      if (s === '' || s === 'an' || s === 'kan') if (ber(b).some(dsr)) return true;
      if (s === '' || s === 'an') {
        if (luluh(b, 'p').some(kom)) return true;
        if (per(b).some(dsr)) return true;
        if (b.startsWith('pe') && dsr(b.slice(2)) && s === '') return true;
      }
      if (s === 'an' && b.startsWith('ke')) {
        const c = b.slice(2); if (dsr(c) || (c.startsWith('ter') && dsr(c.slice(3))) || ber(c).some(dsr) || (c.startsWith('se') && dsr(c.slice(2))) || (c.startsWith('tidak') && dsr(c.slice(5)))) return true;
      }
    }
    for (const p of ['antar', 'pasca', 'pra', 'non', 'sub', 'multi', 'semi', 'anti', 'inter', 'intra', 'ultra', 'mikro', 'makro', 'mono', 'poli', 'super', 'supra', 'termo', 'elektro', 'hidro', 'nano', 'bio', 'foto', 'geo', 'auto', 'infra', 'hiper', 'ko', 'kontra', 'dwi', 'tri', 'swa', 'tuna', 'nir', 'adi', 'maha'])
      if (w.startsWith(p) && w.length - p.length >= 4 && (ID.has(w.slice(p.length)) || dsr(w.slice(p.length)))) return true;
    return false;
  }
  function sah(w) {
    if (ID.has(w)) return true;
    let m = memo.get(w); if (m !== undefined) return m;
    m = false;
    const lepas = [w];
    for (const s of ['lah', 'kah']) if (w.endsWith(s) && w.length > 5) lepas.push(w.slice(0, -3));
    for (const x of [...lepas]) for (const s of ['nya', 'ku', 'mu']) if (x.endsWith(s) && x.length - s.length >= 3) lepas.push(x.slice(0, -s.length));
    for (const x of lepas) if (x.length >= 3 && (ID.has(x) || imbuhan(x))) { m = true; break; }
    memo.set(w, m); return m;
  }
  const frek = w => {
    if (ID.has(w)) return ID.get(w);
    for (const s of ['nya', 'lah', 'kah', 'ku', 'mu']) if (w.endsWith(s) && ID.has(w.slice(0, -s.length))) return Math.max(.5, ID.get(w.slice(0, -s.length)) - 1);
    return .8;
  };

  /* ---------- saran ejaan ---------- */
  const DEKAT = { a: 'sqzw', b: 'vghn', c: 'xdfv', d: 'serfcx', e: 'wsdr', f: 'drtgvc', g: 'ftyhbv', h: 'gyujnb', i: 'ujko', j: 'huikmn', k: 'jiolm', l: 'kop', m: 'njk', n: 'bhjm', o: 'iklp', p: 'ol', q: 'wa', r: 'edft', s: 'awedxz', t: 'rfgy', u: 'yhji', v: 'cfgb', w: 'qase', x: 'zsdc', y: 'tghu', z: 'asx' };
  function satu(w) { // [kandidat, bonus]
    const o = [], n = w.length;
    for (let i = 0; i < n; i++) {
      if (i < n - 1 && w[i] !== w[i + 1]) o.push([w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), 1.2]);
      o.push([w.slice(0, i) + w.slice(i + 1), w[i] === w[i - 1] ? 1.3 : (i && i === n - 1 ? .1 : .3)]);
      for (const c of HURUF) if (c !== w[i]) o.push([w.slice(0, i) + c + w.slice(i + 1), (DEKAT[w[i]] || '').includes(c) ? .5 : (vokal.test(c) && vokal.test(w[i]) ? .3 : 0)]);
    }
    for (let i = 0; i <= n; i++) for (const c of HURUF) o.push([w.slice(0, i) + c + w.slice(i), c === w[i - 1] || c === w[i] ? 1.3 : vokal.test(c) ? .8 : .7]);
    return o;
  }
  function jarak(a, b, m) {
    const n = a.length, l = b.length; if (Math.abs(n - l) > m) return 9;
    let p2 = [], p = Array.from({ length: l + 1 }, (_, i) => i);
    for (let i = 1; i <= n; i++) {
      const c = [i]; let mn = i;
      for (let j = 1; j <= l; j++) {
        const k = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + k);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if (v < mn) mn = v;
      }
      if (mn > m) return 9; p2 = p; p = c;
    }
    return p[l];
  }
  const memoSaran = new Map();
  function saran(w) {
    if (memoSaran.has(w)) return memoSaran.get(w);
    const nilai = new Map(), taruh = (k, v) => { if (!(nilai.get(k) >= v)) nilai.set(k, v); };
    for (const [k, b] of satu(w)) {
      if (k.length < 2 || !sah(k) || A.takBaku.has(k)) continue;
      taruh(k, frek(k) + b + (k[0] === w[0] ? .7 : -.6));
    }
    // dua kata yang tergabung: "padahari" → "pada hari"
    for (let i = 2; i <= w.length - 2; i++) {
      const a = w.slice(0, i), b = w.slice(i);
      if ((ID.get(a) || 0) >= 5.2 && (ID.get(b) || 0) >= 4.2 && (a.length > 2 || ['di', 'ke'].includes(a)) && b.length > 2) taruh(a + ' ' + b, Math.min(ID.get(a), ID.get(b)) - .1 + (i > 3 ? .5 : 0));
    }
    let top = [...nilai].sort((a, b) => b[1] - a[1]);
    let d = 1;
    if ((!top.length || top[0][1] < 2) && w.length >= 6) {
      if (!URUT) { URUT = {}; for (const [k, f] of ID) if (f >= 2.2 && !A.takBaku.has(k)) (URUT[k.length] ||= []).push(k); }
      for (let l = w.length - 2; l <= w.length + 2; l++) for (const k of URUT[l] || []) {
        if (k[0] !== w[0] && k[1] !== w[1]) continue;
        if (jarak(w, k, 2) === 2) taruh(k, frek(k) - 2 + (k[0] === w[0] ? .7 : -.6) + (k.at(-1) === w.at(-1) ? .4 : 0));
      }
      const t2 = [...nilai].sort((a, b) => b[1] - a[1]); if (t2[0]?.[0] !== top[0]?.[0]) d = 2; top = t2;
    }
    const h = { d, k: top.slice(0, 4).map(x => x[0]), n: top[0]?.[1] || 0, jeda: (top[0]?.[1] || 0) - (top[1]?.[1] || 0) };
    memoSaran.set(w, h); return h;
  }

  /* ---------- bantu ---------- */
  const besar1 = s => s[0].toUpperCase() + s.slice(1);
  function gaya(asal, ke) {
    if (asal.length > 1 && asal === asal.toUpperCase() && /[A-Z]{2}/.test(asal)) return ke.toUpperCase();
    if (/^\p{Lu}/u.test(asal)) return besar1(ke);
    return ke;
  }
  const RE_KATA = /\p{L}+(?:['’]\p{L}+)*/gu;
  const RE_TOPENG = /(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+|\b[\w-]+\.(?:com|org|net|id|edu|io|gov|docx?|xlsx?|pdf|pptx?|py|js|csv|txt)\b\S*|\b10\.\d{4,}\/\S+|[A-Za-z_]*\d[\w-]*|\b\w+_\w+\b|\\\w+/g;
  const cocok = (t, r) => t.search(r) >= 0;
  const miripAsing = w => /[xq]|ck|sh|ph|th|gh|ee|oo|ea|ou|tion|ing$|ity$|ed$|ly$|(bb|dd|ff|ll|mm|pp|rr|ss|tt|zz)|[^aiueonghkrstlmpbdfyw]$|ize|ive$/.test(w);

  /* p: {i, teks, judul, miring:[bool]|fn, lewati, pustaka, kunci:[[s,e]]} */
  function periksaParagraf(p, opsi) {
    const t = p.teks, hasil = [];
    if (!t.trim() || p.lewati) return hasil;
    const pakai = new Uint8Array(t.length + 1);
    const topeng = new Uint8Array(t.length + 1);
    for (const m of t.matchAll(RE_TOPENG)) topeng.fill(1, m.index, m.index + m[0].length);
    for (const [s, e] of p.kunci || []) topeng.fill(1, s, e);
    const sela = (arr, s, e) => { for (let i = s; i < e; i++) if (arr[i]) return true; return false; };
    const sudahMiring = (s, e) => { if (p.miringSemua) return true; if (!p.miring) return false; for (let i = s; i < e; i++) if (!p.miring[i] && /\p{L}/u.test(t[i])) return false; return true; };
    function tambah(s, e, ke, jenis, yakin, alasan, x = {}) {
      if (sela(topeng, s, e) || t.slice(s, e).includes('\uFFFC')) return false;
      const a = Math.max(0, s), b = e > s ? e : s + 1;
      if (sela(pakai, a, b)) return false;
      if (ke === t.slice(s, e) && !x.miring) return false;
      pakai.fill(1, a, b);
      hasil.push({ p: p.i, s, e, dari: t.slice(s, e), ke, jenis, yakin, alasan, sumber: 'kaidah', ...x });
      return true;
    }

    /* token */
    const K = [];
    for (const m of t.matchAll(RE_KATA)) {
      const s = m.index, e = s + m[0].length, w = m[0], l = w.toLowerCase();
      K.push({ w, l, s, e, tp: sela(topeng, s, e), besar: /^\p{Lu}/u.test(w), kapital: w.length > 1 && w === w.toUpperCase(), campur: /\p{Ll}\p{Lu}/u.test(w) });
    }
    if (!K.length) return hasil;
    const isi = K.filter(k => !k.tp && k.w.length > 1);
    const semuaKapital = isi.length > 0 && isi.filter(k => k.kapital).length / isi.length > .7 && isi.some(k => k.w.length > 4);
    const judul = !semuaKapital && (p.judul || (isi.length >= 2 && isi.length < 25 && isi.filter(k => k.besar || k.w.length <= 4).length / isi.length > .85 && isi.filter(k => k.besar).length >= isi.length * .6));
    const awalKalimat = k => { const d = t.slice(0, k.s).replace(/[\s"“‘'(\[*•\-–—\d.)\uFFFC]+$/u, m => /[.!?]/.test(m) && /\s/.test(m) ? '.' : /^\s*$/.test(t.slice(0, k.s).replace(m, '')) ? '' : m); return !d || /[.!?:\n\t]\s*$/.test(d) || /[.!?:]["”’)]?\s+["“‘(]?$/.test(t.slice(0, k.s)); };
    for (const k of K) {
      k.id = sah(k.l); k.en = EN.has(k.l);
      k.dua = k.id && DUA.has(k.l) ? DUA.get(k.l) - (ID.get(k.l) || 0) : (A.takBaku.has(k.l) && k.en ? 1 : null);
      k.sing = k.kapital && !semuaKapital && k.w.length <= 6;
      k.nama = NAMA.has(k.l);
      k.asing = !k.tp && k.en && !k.id && !k.sing && !A.takBaku.has(k.l) && !A.satuan.has(k.l) && k.w.length > 1;
      k.awal = k.besar && awalKalimat(k);
    }
    const nAsing = isi.filter(k => k.asing || (k.dua !== null && k.dua > -.6)).length;
    const nId = isi.filter(k => k.id && !(k.dua !== null && k.dua > -.6)).length;
    const paraAsing = isi.filter(k => k.asing).length >= 4 && nAsing / Math.max(1, nAsing + nId) > .72;

    if (paraAsing) {
      if (opsi.asing && !p.pustaka && !sudahMiring(K[0].s, K.at(-1).e)) {
        const s = K[0].s, e = t.trimEnd().length;
        if (!(p.kunci || []).length && !t.includes('\uFFFC')) hasil.push({ p: p.i, s, e, dari: t.slice(s, e), ke: t.slice(s, e), jenis: 'asing', yakin: false, miring: true, panjang: true, sumber: 'kaidah', alasan: 'Seluruh bagian ini berbahasa asing. Abstrak berbahasa Inggris biasanya dimiringkan semua, tetapi ikuti pedoman kampus atau jurnalmu.' });
      }
      return hasil;
    }

    if (opsi.ejaan) {
      /* frasa tetap */
      const low = t.toLowerCase();
      for (const [a, b, ragu] of FRASA) {
        let i = -1;
        while ((i = low.indexOf(a, i + 1)) >= 0) {
          const e = i + a.length;
          if (/[\p{L}\d-]/u.test(t[i - 1] || ' ') || /[\p{L}\d]/u.test(t[e] || ' ')) continue;
          const jns = /pun$/.test(b) || a.replace(/[\s-]/g, '') === b.replace(/[\s-]/g, '') ? 'ejaan' : 'baku';
          const asal = t.slice(i, e);
          const ke = asal === asal.toUpperCase() ? b.toUpperCase() : /^\p{Lu}/u.test(asal) ? besar1(b) : b;
          tambah(i, e, ke, jns, !ragu, jns === 'baku' ? `Bentuk yang tepat: “${b}”.` : / /.test(b) && !/[ ]/.test(a) ? 'Ditulis terpisah.' : /-/.test(b) ? 'Kata ulang memakai tanda hubung.' : 'Ditulis serangkai.');
        }
      }
      for (let i = 0; i < K.length; i++) {
        const k = K[i], n = K[i + 1]; if (k.tp) continue;
        const spasi = n && /^[ \u00a0]$/.test(t.slice(k.e, n.s));
        const m = /^(di|ke)(\p{L}+)$/u.exec(k.l);
        /* di/ke + tempat yang tergabung */
        if (m && A.tempat.has(m[2]) && !A.keBoleh.has(k.l) && !(m[1] === 'ke' && ['tiap', 'darat', 'laut'].includes(m[2]))) {
          const besarK = /[A-Z]/.test(k.w.slice(1)) && !k.kapital;
          const ke = A.nama.has(m[2]) ? m[1] + ' ' + A.nama.get(m[2]) : m[1] + ' ' + m[2];
          const ragu = A.tempatRagu.has(k.l) || A.keRagu.has(k.l);
          if (!besarK && k.l !== 'kebijakan') tambah(k.s, k.e, k.kapital ? ke.toUpperCase() : k.besar ? besar1(ke) : ke, 'ejaan', !ragu, `“${m[1]}” di sini kata depan yang menunjukkan tempat atau waktu, jadi ditulis terpisah.`);
          continue;
        }
        /* di + kata kerja yang terpisah */
        if ((k.l === 'di') && n && spasi && !n.besar && !n.tp && !A.tempat.has(n.l) && !n.asing) {
          const w = n.l; let kerja = A.kerja.has(w), yakin = kerja;
          if (!kerja && w.length > 4) {
            if (w.endsWith('kan') && w.length > 5 && !DASAR.has(w) && (kom(w.slice(0, -3)) || dsr(w.slice(0, -3)))) kerja = yakin = true;
            else if (w.endsWith('i') && !DASAR.has(w) && (kom(w.slice(0, -1)) || (w.startsWith('ke') && dsr(w.slice(2, -1)))) && sah('di' + w)) kerja = yakin = true;
          }
          if (!kerja && dsr(w) && (ID.get('di' + w) || 0) >= 2.6 && ID.get('di' + w) >= (ID.get(w) || 0) - .1) kerja = yakin = true;
          if (/^(proses|produksi|desain|kontrol|evaluasi|analisis|visi|nas|inspeksi|bentuk|lapis|tahan|dik|ana)$/.test(w)) yakin = false;
          if (kerja) { tambah(k.s, n.e, (k.kapital ? 'DI' : k.w) + n.w, 'ejaan', yakin, `“di-” di sini awalan kata kerja pasif, jadi ditulis serangkai.`); i++; continue; }
        }
        /* ke + bilangan: ke 3 */
        if (k.l === 'ke' && /^ \d+\b(?![.,]\d|\s*(?:mm|cm|m|km|°|%|orang|arah))/.test(t.slice(k.e, k.e + 6))) { const d = /^ (\d+)/.exec(t.slice(k.e)); if (!topeng[k.s]) { topeng.fill(0, k.e, k.e + d[0].length); tambah(k.s, k.e + d[0].length, k.w + '-' + d[1], 'ejaan', false, 'Bilangan tingkat memakai tanda hubung: “ke-3”.'); } }
        /* bentuk terikat */
        if (A.terikat.has(k.l) && n && !n.tp && !n.sing && /^[ -]$/.test(t.slice(k.e, n.s)) && !n.asing && n.id && n.l !== 'dan' && n.l !== 'yang' && (ID.get(n.l) || 0) > 1 && !(judul && n.l.length < 4) && (ID.get(n.l) || 0) <= (k.l === 'antar' ? 5.95 : 5.35)) {
          const ragu = A.terikatRagu.has(k.l) || t[k.e] === '-';
          if (n.besar && !judul && !semuaKapital) { if (t[k.e] === ' ') tambah(k.s, n.e, k.w + '-' + n.w, 'ejaan', false, 'Bentuk terikat di depan huruf kapital memakai tanda hubung.'); }
          else tambah(k.s, n.e, k.w + (k.kapital ? n.w.toUpperCase() : n.l), 'ejaan', !ragu || (k.l === 'antar' && t[k.e] === ' '), `“${k.l}” bentuk terikat, ditulis serangkai dengan kata sesudahnya.`);
          continue;
        }
        /* kata ganda */
        if (n && spasi && k.l === n.l && k.w.length > 1 && !k.tp && !k.asing && k.id) {
          if (A.ulang.has(k.l)) tambah(k.s, n.e, k.w + '-' + n.w, 'ejaan', true, 'Kata ulang memakai tanda hubung.');
          else tambah(k.s, n.e, k.w, 'ketik', (ID.get(k.l) || 0) > 4.8, 'Kata yang sama tertulis dua kali.');
          i++; continue;
        }
        /* nama diri tanpa huruf kapital */
        if (!k.besar && A.nama.has(k.l) && t[k.s - 1] !== '-') { tambah(k.s, k.e, A.nama.get(k.l), 'ejaan', true, 'Nama diri, hari, dan bulan diawali huruf kapital.'); continue; }
      }
      /* orang2 */
      for (const m of t.matchAll(/(?<![\w])(\p{Ll}{4,})2(?![\w²])/gu)) if (sah(m[1])) { topeng.fill(0, m.index, m.index + m[0].length); tambah(m.index, m.index + m[0].length, m[1] + '-' + m[1], 'ejaan', true, 'Kata ulang ditulis lengkap, tidak memakai angka 2.'); }
    }

    /* tidak baku */
    if (opsi.baku) for (let i = 0; i < K.length; i++) {
      const k = K[i]; if (k.tp || k.sing) continue;
      let ke = A.takBaku.get(k.l), ragu = A.takBakuRagu.has(k.l), alasan = null;
      if (k.en && (K[i - 1]?.asing || K[i + 1]?.asing) && ke) continue;
      if (!ke) for (const s of ['nya', 'kan', 'an', 'i']) if (k.l.endsWith(s) && A.takBaku.has(k.l.slice(0, -s.length)) && !ID.get(k.l) && k.l.length - s.length > 4) { ke = A.takBaku.get(k.l.slice(0, -s.length)); ke = / /.test(ke) ? null : ke + s; break; }
      if (!ke) { // kaidah KPST: mengkonsumsi → mengonsumsi
        const r = [[/^(mem|pem)p([aiueo]\p{L}{3,})$/u, 1], [/^(men|pen)t([aiueo]\p{L}{3,})$/u, 1], [/^(meng|peng)k([aiueo]\p{L}{3,})$/u, 1], [/^(me|pe)ns([aiueo]\p{L}{3,})$/u, 2]];
        for (const [re, j] of r) { const m = re.exec(k.l); if (m && !/^(mempunyai|memper|mengkaji|pengkaji|pengkajian|memperoleh|pensiun|mempelajar)/.test(k.l)) { const c = j === 2 ? m[1] + 'ny' + m[2] : m[1] + m[2]; if (sah(c)) { ke = c; ragu = false; alasan = 'Huruf k, p, t, s di awal kata dasar luluh setelah me-/pe-.'; } break; } }
        if (!ke && /^(meng|peng)rus|^pengraj/.test(k.l)) ke = null;
      }
      if (!ke || (ke === k.w)) continue;
      if (k.besar && !k.awal && !judul && !semuaKapital) ragu = true;
      if (p.miring && sudahMiring(k.s, k.e) && k.en) continue;
      tambah(k.s, k.e, gaya(k.w, ke), 'baku', !ragu, alasan || (ragu && k.en ? `Jika maksudnya istilah Inggris, miringkan. Jika bahasa Indonesia, bentuk bakunya “${ke}”.` : `Bentuk baku: “${ke}”.`));
    }

    /* istilah asing */
    if (opsi.asing) {
      const low = t.toLowerCase();
      for (const f of A.latin) { let i = -1; while ((i = low.indexOf(f, i + 1)) >= 0) { const e = i + f.length; if (/\p{L}/u.test(t[i - 1] || ' ') || /\p{L}/u.test(t[e] || ' ')) continue; const e2 = t[e] === '.' && /^(et al|op cit|ibid)$/.test(f) ? e + 1 : e; if (!sudahMiring(i, e)) tambah(i, e2, t.slice(i, e2), 'asing', true, 'Ungkapan Latin ditulis miring.', { miring: true }); else pakai.fill(1, i, e2); } }
      for (let i = 0; i < K.length; i++) {
        if (!K[i].asing || pakai[K[i].s]) continue;
        let a = i, b = i;
        const sambung = (x, y) => /^(?:[ \u00a0]|-|–| & )$/.test(t.slice(K[x].e, K[y].s)) && !K[y].tp && !K[x].tp;
        while (b + 1 < K.length && sambung(b, b + 1) && !pakai[K[b + 1].s]) {
          if (K[b + 1].asing) b++;
          else if ((K[b + 1].dua !== null || (K[b+1].l === 'a')) && b + 2 < K.length && K[b + 2].asing && sambung(b + 1, b + 2) && K[b + 1].dua > -1.2) b += 2;
          else if (K[b + 1].dua !== null && K[b + 1].dua > .5) b++;
          else break;
        }
        while (a > 0 && sambung(a - 1, a) && K[a - 1].dua !== null && K[a - 1].dua > .5 && !pakai[K[a - 1].s]) a--;
        const g = K.slice(a, b + 1), e = K[b].e; let s = K[a].s; i = b;
        if (/(^|\s)\p{Lu}-$/u.test(t.slice(Math.max(0, s - 3), s))) s -= 2;
        if (g.length <= 2 && g.every(k => k.besar) && /^(\s+et al|\s+dkk|,?\s*\(?(19|20)\d\d|\s+(dan|&|and)\s+\p{Lu}\p{Ll}+,?\s*\(?(19|20)\d\d)/u.test(t.slice(e, e + 40))) { pakai.fill(1, s, e); continue; }
        if (sudahMiring(s, e)) { pakai.fill(1, s, e); continue; }
        const fr = t.slice(s, e), n = g.length;
        const besarSemua = g.filter(k => k.besar).length === n;
        const singkatan = /^\s*\(\s*[A-Z][A-Za-z]{1,7}\s*\)/.test(t.slice(e));
        let yakin = true, alasan = 'Istilah asing ditulis miring.';
        if (n === 1 && (fr.length <= 3 || g[0].nama)) yakin = false;
        if (besarSemua && !judul && !semuaKapital && !singkatan && !(n === 1 && g[0].awal)) {
          yakin = false; alasan = 'Miringkan jika ini istilah asing. Biarkan jika nama orang, merek, atau lembaga.';
          if (K[a - 1]?.sing || K[b + 1]?.sing || K[b + 1]?.nama || K[a - 1]?.nama) { if (K[a - 1]?.nama && K[a - 1].besar || K[b + 1]?.nama && K[b + 1].besar || K[a-1]?.sing && t.slice(K[a-1].e, s) === ' ') { pakai.fill(1, s, e); continue; } }
        }
        if ((judul || semuaKapital) && n === 1 && g[0].nama) yakin = false;
        tambah(s, e, fr, 'asing', yakin, alasan, { miring: true, padanan: A.padanan.get(fr.toLowerCase()) });
      }
    }

    /* salah ketik */
    if (opsi.ketik) for (let i = 0; i < K.length; i++) {
      const k = K[i];
      if (k.tp || pakai[k.s] || k.w.length < 3 || k.sing || k.campur || k.asing || A.satuan.has(k.l) || A.takBaku.has(k.l)) continue;
      if (/['’]/.test(k.w)) continue;
      if (k.id) { // kata sah tapi janggal: "degan" untuk "dengan"
        const sambung = t[k.s - 1] === '-' || t[k.e] === '-';
        if ((ID.get(k.l) ?? 9) < 1 && ID.has(k.l) && k.l.length >= 3 && !k.besar && !sambung) {
          const h = satu(k.l).filter(x => (ID.get(x[0]) || 0) >= 5.6 && x[0].length >= 4 && x[0][0] === k.l[0]).sort((x, y) => ID.get(y[0]) + y[1] - ID.get(x[0]) - x[1])[0];
          if (h) tambah(k.s, k.e, gaya(k.w, h[0]), 'ketik', k.l.length >= 5, `Kata ini sangat jarang dipakai. Mungkin maksudnya “${h[0]}”.`);
        }
        if (!ID.has(k.l) && !sambung && k.l.length >= 6 && !/(nya|lah|kah|ku|mu)$/.test(k.l) && !(k.besar && !k.awal)) { // lolos imbuhan, tetapi satu huruf dari kata yang jauh lebih lazim
          const h = saran(k.l); if (h.d === 1 && h.n > 5.2 && !h.k[0].includes(' ') && h.jeda > .5) tambah(k.s, k.e, gaya(k.w, h.k[0]), 'ketik', h.n > 5.7, `Mungkin maksudnya “${h.k[0]}”.`, { saran: h.k });
        }
        if (k.l === 'degan') tambah(k.s, k.e, gaya(k.w, 'dengan'), 'ketik', true, 'Kurang huruf “n”.');
        continue;
      }
      if (k.nama && (k.besar || !(saran(k.l).n > 6))) continue;
      const tengah = k.besar && !k.awal && !judul && !semuaKapital;
      if (tengah && !(saran(k.l).n > 6.2 && saran(k.l).d === 1 && k.l.length > 6)) continue;
      if (t[k.s - 1] === '-' && k.w.length < 4) continue;
      /* awalan Indonesia + kata Inggris: diupload → di-upload */
      const g = /^(di|meng|men|mem|me|ber|ter|pe|ng)(\p{L}{4,})$/u.exec(k.l);
      const sr = saran(k.l);
      if (g && EN.has(g[2]) && EN.get(g[2]) > 3 && !(sr.n > 5.5 && sr.d === 1)) {
        const u = { upload: 'unggah', download: 'unduh', print: 'cetak', scan: 'pindai', review: 'tinjau', update: 'perbarui' }[g[2]];
        if (opsi.asing) tambah(k.s, k.e, k.w.slice(0, g[1].length) + '-' + g[2], 'ejaan', true, `Imbuhan dan kata asing dipisah tanda hubung, lalu “${g[2]}” dimiringkan.` + (u ? ` Padanannya: “${u}”.` : ''), { miringDari: g[1].length + 1 });
        continue;
      }
      const kena = sr.k.length && sr.n > 2.2;
      if (!kena) {
        if (k.besar && (judul || semuaKapital || k.awal)) continue;
        if (miripAsing(k.l) && opsi.asing) { if (!sudahMiring(k.s, k.e)) tambah(k.s, k.e, k.w, 'asing', false, 'Tidak ada di kamus dan tampak seperti istilah asing. Miringkan jika memang istilah asing.', { miring: true }); }
        else if (!sudahMiring(k.s, k.e)) tambah(k.s, k.e, k.w, 'ketik', false, 'Kata ini tidak ada di kamus. Periksa ejaannya.', { takDikenal: true });
        continue;
      }
      if (sudahMiring(k.s, k.e) && miripAsing(k.l)) continue;
      const ke = sr.k[0];
      const kuat = sr.d === 1 && (k.l.length >= 5 ? sr.n >= 4 && sr.jeda > .35 : k.l.length === 4 ? sr.n >= 5.6 && sr.jeda > .5 : sr.n >= 7 && sr.jeda > .6) || (sr.d === 2 && k.l.length >= 9 && sr.n >= 3.2 && sr.jeda > .8);
      tambah(k.s, k.e, gaya(k.w, ke), 'ketik', kuat && !tengah && !((judul || semuaKapital) && k.besar && sr.n < 5.2), kuat ? 'Salah ketik.' : 'Tidak ada di kamus. Pastikan saran ini sesuai maksudmu.', { saran: sr.k });
    }

    /* tanda baca */
    if (opsi.baca) {
      for (const m of t.matchAll(/(?<=[\p{L}\d)”"%])[ \u00a0]+([,;?!]|\.(?![.\d\p{L}])|:(?=\s|$))/gu)) {
        if (m[1] === ':' && (m[0].length > 2 || K.length < 14)) continue;
        tambah(m.index, m.index + m[0].length, m[1], 'baca', true, `Tidak ada spasi sebelum tanda “${m[1]}”.`);
      }
      for (const m of t.matchAll(/(?<=\p{L})([,;])(?=\p{L}{2,})/gu)) tambah(m.index, m.index + 1, m[1] + ' ', 'baca', true, `Perlu spasi sesudah tanda “${m[1]}”.`);
      for (const m of t.matchAll(/(?<=\p{Ll}{3,})\.(?=\p{Lu}\p{Ll}{2,})/gu)) tambah(m.index, m.index + 1, '. ', 'baca', true, 'Perlu spasi sesudah titik.');
      for (const m of t.matchAll(/(?<=[\p{L}\d,.;:)])  (?=[\p{L}\d(“"])/gu)) if (!/ :|:\s/.test(t.slice(m.index - 12, m.index + 14)) || K.length > 20) tambah(m.index, m.index + 2, ' ', 'baca', true, 'Spasi ganda.');
      for (const m of t.matchAll(/([(\[“])[ ]+(?=\p{L})/gu)) tambah(m.index, m.index + m[0].length, m[1], 'baca', true, 'Tidak ada spasi sesudah kurung atau tanda petik buka.');
      for (const m of t.matchAll(/(?<=\p{L})[ ]+([)\]”])/gu)) tambah(m.index, m.index + m[0].length, m[1], 'baca', true, 'Tidak ada spasi sebelum kurung atau tanda petik tutup.');
      for (const m of t.matchAll(/(?<=\p{Ll}{2})\((?=\p{L}{2})/gu)) tambah(m.index, m.index + 1, ' (', 'baca', !/s\)/.test(t.slice(m.index, m.index + 4)), 'Perlu spasi sebelum kurung buka.');
      for (const m of t.matchAll(/(^|[.!?]\s+)([\p{L}][\p{L} ]+?)(?= )/gu)) {
        const a = m.index + m[1].length, sisa = t.slice(a).toLowerCase();
        for (const h of A.penghubung) if (sisa.startsWith(h + ' ') && /^\p{Lu}/u.test(t[a]) && !(h === 'selanjutnya' || h === 'sebaliknya') && !(h === 'namun' && sisa.startsWith('namun demikian')) && t.length - a > 40) { tambah(a + h.length - 1, a + h.length, t[a + h.length - 1] + ',', 'baca', h !== 'selain itu', `Ungkapan penghubung “${t.slice(a, a + h.length)}” diikuti koma.`, { frasa: [a, a + h.length] }); break; }
      }
      for (const m of t.matchAll(/(?<=\p{L}) (sedangkan|melainkan|tetapi) (?=\p{L})/gu)) { if (/\b(akan|dan)$/i.test(t.slice(0, m.index))) continue; const s = t.slice(0, m.index).search(/\p{L}+$/u); tambah(m.index - 1, m.index, t[m.index - 1] + ',', 'baca', false, `Biasanya ada koma sebelum “${m[1]}”.`, { frasa: [s, m.index + 1 + m[1].length] }); }
      for (const m of t.matchAll(/(?<=[\p{L})”"]\. )(\p{Ll})(\p{L}{3,})/gu)) { const sb = /(\S+)\. $/.exec(t.slice(0, m.index)); if (sb && sb[1].length > 4 && !/\./.test(sb[1]) && !EN.has((m[1] + m[2]).toLowerCase()) && sah(m[1] + m[2])) tambah(m.index, m.index + m[0].length, besar1(m[0]), 'baca', false, 'Awal kalimat memakai huruf kapital.'); }
      for (const m of t.matchAll(/(?<![\w.,])(\d+(?:[.,]\d+)?)(mm|cm|km|kg|mg|µm|μm|nm|MPa|GPa|kPa|kN|kV|mV|kHz|MHz|GHz|kW|MW|mL)(?![\w])/gu)) { const s = m.index, e = s + m[0].length; topeng.fill(0, s, e); tambah(s, e, m[1] + ' ' + m[2], 'baca', true, 'Angka dan satuan dipisah spasi.'); }
      for (const m of t.matchAll(/\bRp\.? (?=\d)/g)) tambah(m.index, m.index + m[0].length, 'Rp', 'baca', true, 'Lambang “Rp” ditulis tanpa titik dan tanpa spasi.');
    }
    return hasil.sort((a, b) => a.s - b.s);
  }

  const FRASA = [...A.frasa].sort((a, b) => b[0].length - a[0].length);

  /* ---------- hitungan angka pada rumus ---------- */
  function angka(s) { // semua tafsir format angka Indonesia/Inggris
    const o = new Set(); s = s.replace(/[ \u00a0]/g, '');
    if (/^\d+$/.test(s)) return [+s];
    if (/^\d+([.,]\d+)$/.test(s)) o.add(+s.replace(',', '.'));
    if (/^\d{1,3}([.]\d{3})+(,\d+)?$/.test(s)) o.add(+s.replace(/\./g, '').replace(',', '.'));
    if (/^\d{1,3}([,]\d{3})+(\.\d+)?$/.test(s)) o.add(+s.replace(/,/g, ''));
    return [...o];
  }
  function nilai(teks, idx) { // pengurai aritmetika kecil, tanpa eval
    const T = teks.match(/\d+(?:[.,]\d+)*|√|[-+*\/^()]/g) || []; let i = 0;
    if (T.join('') !== teks.replace(/\s/g, '')) return NaN;
    const atom = () => {
      const x = T[i++]; if (x === '(') { const v = tambah(); if (T[i++] !== ')') return NaN; return v; }
      if (x === '√') return Math.sqrt(atom()); if (x === '-') return -pangkat(); if (x === '+') return pangkat();
      if (!/\d/.test(x || '')) return NaN; const a = angka(x); return a.length ? a[Math.min(idx, a.length - 1)] : NaN;
    };
    const pangkat = () => { const a = atom(); if (T[i] === '^') { i++; return Math.pow(a, pangkat()); } return a; };
    const kali = () => { let a = pangkat(); while (T[i] === '*' || T[i] === '/' || T[i] === '(' ) { const o = T[i]; if (o !== '(') i++; const b = pangkat(); a = o === '/' ? a / b : a * b; } return a; };
    const tambah = () => { let a = kali(); while (T[i] === '+' || T[i] === '-') { const o = T[i++]; const b = kali(); a = o === '+' ? a + b : a - b; } return a; };
    const v = tambah(); return i === T.length ? v : NaN;
  }
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
  const rapiHitung = s => s.replace(/[⁰¹²³⁴-⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')').replace(/[×xX·∙⋅∗]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, ' ').trim();
  function hitungSalah(kalkulasi) { // "2*3 = 7" → {kiri, tulis, benar}
    const bag = kalkulasi.split(/[=≈]/).map(rapiHitung);
    const urai = b => { const m = /^([-+*\/^()√\d.,\s]+?)\s*([a-zA-Zµμ°%Ω][^\d=]*(?:\^\(?-?\d\)?)?[^\d=]*)?$/.exec(b); return m && /\d/.test(m[1]) ? { x: m[1].trim(), sat: (m[2] || '').trim() } : null; };
    for (let i = 0; i + 1 < bag.length; i++) {
      const L = urai(bag[i]), R = urai(bag[i + 1]);
      if (!L || !R || !/\d[\s)]*[-+*\/^(]|√/.test(L.x) || !/[*\/+^√]|\d\s*-\s*\d/.test(L.x)) continue;
      if (!/^[-+]?\s*\d+(?:[.,]\d+)*$/.test(R.x)) continue;
      if (L.sat && L.sat !== R.sat) continue;
      let cocokN = false, hit = null;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const l = nilai(L.x, a), r = nilai(R.x, b); if (!isFinite(l) || !isFinite(r)) { if (isNaN(l)) cocokN = true; continue; }
        const des = (/[.,](\d+)$/.exec(R.x) || [, ''])[1].length, tol = Math.max(Math.abs(l) * .012, des < 3 ? .6 * 10 ** -des : 0);
        if (Math.abs(l - r) <= tol || (R.sat.startsWith('%') && Math.abs(l * 100 - r) <= tol * 100)) cocokN = true;
        hit ??= l;
      }
      if (!cocokN && hit !== null) return { kiri: bag[i], tulis: bag[i + 1], benar: Number(hit.toPrecision(5)).toLocaleString('id-ID', { maximumFractionDigits: 6 }) + (R.sat ? ' ' + R.sat : '') };
    }
    return null;
  }
  function rumusTeks(p) { // hitungan yang diketik biasa di teks
    const o = [];
    for (const m of p.teks.matchAll(/(?<![\p{L}\d.,=])[(√]?\d[\d.,()\s+\-−–×x*·\/÷^⁰¹²³⁴-⁹⁻√]*[×x*·\/÷+^√)⁰¹²³⁴-⁹\-−–][\d.,()\s+\-−–×x*·\/÷^⁰¹²³⁴-⁹⁻√]*(?:\s*[=≈]\s*[-−]?\d[\d.,]*\d|\s*[=≈]\s*[-−]?\d)(?:\s?(?:%|°C|mm|cm|m|kg|g|N|MPa|GPa|Pa)[²³]?)?/gu)) {
      const h = hitungSalah(m[0]); if (h) o.push({ p: p.i, s: m.index, e: m.index + m[0].length, asli: m[0].trim(), masalah: 'Hasil hitungnya tidak cocok.', benarTeks: `${h.kiri.replace(/\*/g, '×')} = ${h.benar}`, jelas: `Tertulis ${h.tulis}, padahal hasilnya ${h.benar}.`, tingkat: 'salah', sumber: 'hitung' });
    }
    return o;
  }

  return { muat, sah, saran, periksaParagraf, hitungSalah, rumusTeks, gaya, adaKamus: () => ID.size > 0, ID, EN, tambahKata: k => { ID.set(k, 3); memo.clear(); memoSaran.clear(); } };
})();
if (typeof module !== 'undefined') module.exports = Mesin;

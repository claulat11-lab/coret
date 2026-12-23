/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
/* Membaca dan menulis .docx / .pptx / teks tanpa menyusun ulang berkas.
   XML asli hanya ditambal di titik yang berubah; bagian lain tetap sama byte demi byte. */
const Berkas = (() => {
  const RE_TAG = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<(\/?)([\w:.-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const urai = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, x) => x[0] === '#' ? String.fromCodePoint(x[1] === 'x' || x[1] === 'X' ? parseInt(x.slice(2), 16) : +x.slice(1)) : ENT[x] ?? m);
  const kode = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const atr = (s, n) => { const m = new RegExp('(?:^|\\s)' + n.replace('.', '\\.') + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')').exec(s || ''); return m ? urai(m[1] ?? m[2]) : null; };
  const hidup = v => v === null || !/^(0|false|off|none)$/.test(v);

  /* ---------- gaya dari styles.xml ---------- */
  function bacaGaya(xml) {
    const G = {};
    for (const m of (xml || '').matchAll(/<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g)) {
      const id = atr(m[1], 'w:styleId'), i = /<w:i(\s[^>]*?)?\/>/.exec(m[2].replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, ''));
      G[id] = { nama: atr(/<w:name\b([^>]*)/.exec(m[2])?.[1], 'w:val') || id, dasar: atr(/<w:basedOn\b([^>]*)/.exec(m[2])?.[1], 'w:val'), miring: i ? hidup(atr(i[1], 'w:val')) : null, kerangka: /<w:outlineLvl\b/.test(m[2]) };
    }
    const miring = (id, n = 0) => { const g = G[id]; return !g || n > 12 ? false : g.miring ?? miring(g.dasar, n + 1); };
    const nama = id => (G[id]?.nama || id || '').toLowerCase();
    return { miring, nama, judul: id => /^(heading|judul|title|subtitle|sub ?bab|bab)\b/.test(nama(id)) || !!G[id]?.kerangka };
  }

  /* ---------- OMML → LaTeX dan bentuk hitung ---------- */
  const SIM = { '×': '\\times ', '÷': '\\div ', '·': '\\cdot ', '⋅': '\\cdot ', '−': '-', '±': '\\pm ', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '≈': '\\approx ', '∞': '\\infty ', '∂': '\\partial ', '∆': '\\Delta ', '∇': '\\nabla ', '→': '\\to ', '∝': '\\propto ', '°': '^{\\circ}', '%': '\\%', '#': '\\#', '&': '\\&', '_': '\\_', '$': '\\$', 'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'δ': '\\delta ', 'ε': '\\varepsilon ', 'ϵ': '\\epsilon ', 'ζ': '\\zeta ', 'η': '\\eta ', 'θ': '\\theta ', 'κ': '\\kappa ', 'λ': '\\lambda ', 'μ': '\\mu ', 'µ': '\\mu ', 'ν': '\\nu ', 'ξ': '\\xi ', 'π': '\\pi ', 'ρ': '\\rho ', 'σ': '\\sigma ', 'τ': '\\tau ', 'φ': '\\varphi ', 'ϕ': '\\phi ', 'χ': '\\chi ', 'ψ': '\\psi ', 'ω': '\\omega ', 'Γ': '\\Gamma ', 'Δ': '\\Delta ', 'Θ': '\\Theta ', 'Λ': '\\Lambda ', 'Π': '\\Pi ', 'Σ': '\\Sigma ', 'Φ': '\\Phi ', 'Ψ': '\\Psi ', 'Ω': '\\Omega ' };
  const NARY = { '∑': '\\sum', '∫': '\\int', '∏': '\\prod', '∬': '\\iint', '∮': '\\oint' };
  const keTex = s => [...s.normalize('NFKC').replace(/[∑∫∏]/g, m => NARY[m] + ' ')].map(c => SIM[c] ?? c).join('');
  function omml(xml) {
    const d = new DOMParser().parseFromString('<r xmlns:m="m" xmlns:w="w" xmlns:a="a" xmlns:mc="mc" xmlns:w14="w14" xmlns:r="r">' + xml.replace(/<\/?(?!\/?m:)[\w]+:[\w-]+[^>]*>/g, '').replace(/\s(?!m:)[\w]+:[\w-]+="[^"]*"/g, '') + '</r>', 'application/xml');
    if (d.getElementsByTagName('parsererror').length) return null;
    const anak = (n, x) => [...n.children].find(c => c.localName === x);
    const isi = n => n ? [...n.children].map(jalan) .reduce((a, b) => [a[0] + b[0], a[1] + b[1]], ['', '']) : ['', ''];
    const val = (n, a, b) => { const x = anak(n, a), y = x && anak(x, b); return y ? (y.getAttribute('m:val') ?? '') : null; };
    function jalan(n) {
      switch (n.localName) {
        case 'r': { const t = [...n.children].filter(c => c.localName === 't').map(c => c.textContent).join(''); const biasa = n.querySelector && [...n.getElementsByTagName('m:sty')].some(s => s.getAttribute('m:val') === 'p') && /^[A-Za-z]{2,}$/.test(t.trim()); return [biasa ? `\\mathrm{${t.trim()}}` : keTex(t).replace(/([A-Za-z]{3,})(?![A-Za-z}])/g, (m, w, i, s) => s[i - 1] === '\\' ? m : `\\mathrm{${w}}`), t]; }
        case 'f': { const a = isi(anak(n, 'num')), b = isi(anak(n, 'den')); return [`\\frac{${a[0]}}{${b[0]}}`, `((${a[1]})/(${b[1]}))`]; }
        case 'sSup': { const a = isi(anak(n, 'e')), b = isi(anak(n, 'sup')); return [`{${a[0]}}^{${b[0]}}`, `${a[1]}^(${b[1]})`]; }
        case 'sSub': { const a = isi(anak(n, 'e')), b = isi(anak(n, 'sub')); return [`{${a[0]}}_{${b[0]}}`, a[1] + '_' + b[1]]; }
        case 'sSubSup': { const a = isi(anak(n, 'e')), b = isi(anak(n, 'sub')), c = isi(anak(n, 'sup')); return [`{${a[0]}}_{${b[0]}}^{${c[0]}}`, `${a[1]}_${b[1]}^(${c[1]})`]; }
        case 'rad': { const g = isi(anak(n, 'deg')), a = isi(anak(n, 'e')); return [g[0] ? `\\sqrt[${g[0]}]{${a[0]}}` : `\\sqrt{${a[0]}}`, g[0] ? `(${a[1]})^(1/(${g[1]}))` : `√(${a[1]})`]; }
        case 'nary': { const c = val(n, 'naryPr', 'chr') || '∫', b = isi(anak(n, 'sub')), s = isi(anak(n, 'sup')), e = isi(anak(n, 'e')); return [`${NARY[c] || '\\int'}${b[0] ? `_{${b[0]}}` : ''}${s[0] ? `^{${s[0]}}` : ''} ${e[0]}`, c + e[1]]; }
        case 'd': { const l = val(n, 'dPr', 'begChr') ?? '(', r = val(n, 'dPr', 'endChr') ?? ')', e = [...n.children].filter(c => c.localName === 'e').map(isi); const f = x => x === '{' ? '\\{' : x === '}' ? '\\}' : x || '.'; return [`\\left${f(l)}${e.map(x => x[0]).join('|')}\\right${f(r)}`, `(${e.map(x => x[1]).join('|')})`]; }
        case 'func': { const f = isi(anak(n, 'fName')), e = isi(anak(n, 'e')); return [`${f[0].replace(/^(?:\\mathrm\{)?(sin|cos|tan|log|ln|exp|max|min|lim)\}?/, '\\$1 ')} ${e[0]}`, f[1] + e[1]]; }
        case 'acc': case 'bar': case 'groupChr': { const e = isi(anak(n, 'e')); return [`\\bar{${e[0]}}`, e[1]]; }
        case 'limLow': { const a = isi(anak(n, 'e')), b = isi(anak(n, 'lim')); return [`\\underset{${b[0]}}{${a[0]}}`, a[1]]; }
        case 'limUpp': { const a = isi(anak(n, 'e')), b = isi(anak(n, 'lim')); return [`\\overset{${b[0]}}{${a[0]}}`, a[1]]; }
        case 'm': { const b = [...n.children].filter(c => c.localName === 'mr').map(r => [...r.children].map(c => isi(c)[0]).join(' & ')); return [`\\begin{matrix}${b.join(' \\\\ ')}\\end{matrix}`, '[m]']; }
        case 'eqArr': { const b = [...n.children].filter(c => c.localName === 'e').map(c => isi(c)[0]); return [`\\begin{matrix}${b.join(' \\\\ ')}\\end{matrix}`, '[m]']; }
        case 't': return [keTex(n.textContent), n.textContent];
        default: return /Pr$/.test(n.localName) ? ['', ''] : isi(n);
      }
    }
    const [tex, hitung] = isi(d.documentElement);
    return { tex: tex.trim(), hitung };
  }

  /* ---------- pemindai XML ---------- */
  function pindai(xml, q, bagian, gaya) { // q = 'w' (Word) atau 'a' (PowerPoint)
    const para = [], tP = [], elemen = [], medan = [], sdt = [];
    let rumusAwal = -1, lewat = 0, objek = 0, tabel = 0, run = null;
    const nP = q + ':p', nR = q + ':r', nT = q + ':t', nPr = q + ':rPr', nPP = q + ':pPr';
    const P = () => tP.at(-1)?.p;
    RE_TAG.lastIndex = 0; let m;
    const isiMedan = () => medan.some(f => f.pisah && /ADDIN|CITATION|BIBLIOGRAPHY|TOC|REF|PAGE|SEQ|STYLEREF/i.test(f.instr)) || sdt.some(Boolean);
    const tulis = (c, seg) => { const p = P(); if (!p) return; const a = p.teks.length; p.teks += c; if (isiMedan() && c !== '\uFFFC') p.kunci.push([a, p.teks.length]); if (seg) p.seg.push({ ...seg, a, n: c.length }); for (let i = 0; i < c.length; i++) p.miring.push(!!run?.miring); };
    while ((m = RE_TAG.exec(xml))) {
      const [raw, tutup, nama, at, sendiri] = m; if (!nama) continue;
      const s = m.index, e = s + raw.length;
      if (rumusAwal >= 0) { if (tutup && nama === 'm:oMath') { const o = lewat ? null : omml(xml.slice(rumusAwal, e)); const p = P(); if (p && !lewat) { if (o?.tex) p.rumus.push({ pos: p.teks.length, ...o }); run = null; tulis('\uFFFC'); } rumusAwal = -1; } continue; }
      if (nama === 'm:oMath' && !tutup && !sendiri) { rumusAwal = s; continue; }
      if (/^(mc:Fallback|w:moveFrom|w:del)$/.test(nama)) { if (!sendiri) lewat += tutup ? -1 : 1; continue; }
      if (lewat) continue;
      if (nama === 'w:sdt') { if (tutup) sdt.pop(); else sdt.push(false); }
      if (nama === 'w:tag' && sdt.length && /MENDELEY|ZOTERO|CITATION/i.test(at)) sdt[sdt.length - 1] = true;
      if (nama === 'w:bibliography' || nama === 'w:citation') { if (sdt.length) sdt[sdt.length - 1] = true; }
      if (nama === q + ':tbl') tabel += tutup ? -1 : 1;
      if (!tutup) {
        if (nama === nP && !sendiri) { if (run) run.bersarang = true; tP.push({ p: { teks: '', seg: [], miring: [], rumus: [], kunci: [], gambarRumus: 0, bagian, tabel: tabel > 0, gaya: null }, run }); run = null; }
        else if (nama === q + ':pStyle' && P()) P().gaya = atr(at, 'w:val');
        else if (nama === nR && !sendiri) run = { s, buka: raw, bukaE: e, prS: -1, prE: -1, anak: [], dalam: elemen.length + 1, gayaR: null, miringL: null, luar: run };
        else if (run) {
          if (elemen.length === run.dalam) run.kini = { nama, s, e: -1 };
          if (nama === nPr && elemen.length === run.dalam) { run.prS = s; run.prE = sendiri ? e : -1; if (q === 'a') { const i = atr(at, 'i'); if (i !== null) run.miringL = hidup(i); } }
          if (nama === 'w:i' && run.prS >= 0 && run.prE < 0) run.miringL = hidup(atr(at, 'w:val'));
          if (nama === 'w:rStyle' && run.prS >= 0 && run.prE < 0) run.gayaR = atr(at, 'w:val');
        }
        if (nama === nT && run && P() && elemen.length === run.dalam) {
          if (!sendiri) { const z = xml.indexOf('</' + nT + '>', e); run.miring = run.miringL ?? (q === 'w' ? (gaya.miring(run.gayaR) !== gaya.miring(P().gaya)) : false); run.teksBuka = raw; const isi = urai(xml.slice(e, z)); if (isi) tulis(isi, { run, s, isiS: e, isiE: z, buka: raw }); }
        } else if (/^(w:tab|a:tab)$/.test(nama) && run) tulis('\t');
        else if (/^(w:br|w:cr|a:br)$/.test(nama)) tulis('\n');
        else if (/^(w:noBreakHyphen)$/.test(nama)) tulis('\u2011');
        else if (/^(w:drawing|w:pict|w:object|w:footnoteReference|w:endnoteReference|w:commentReference)$/.test(nama) && P() && !objek) { if (nama !== 'w:commentReference') tulis('\uFFFC'); }
        if (nama === 'o:OLEObject' && /Equation|MathType/i.test(atr(at, 'ProgID') || '') && P()) P().gambarRumus++;
        if (nama === 'w:fldChar') { const j = atr(at, 'w:fldCharType'); if (j === 'begin') medan.push({ instr: '', pisah: false }); else if (j === 'separate' && medan.length) medan.at(-1).pisah = true; else if (j === 'end') medan.pop(); }
        if (nama === 'w:instrText' && !sendiri && medan.length) medan.at(-1).instr += xml.slice(e, xml.indexOf('<', e));
        if (nama === 'w:fldSimple' && !sendiri) medan.push({ instr: atr(at, 'w:instr') || '', pisah: true });
        if (!sendiri) elemen.push(nama);
        else if (run?.kini && elemen.length === run.dalam) { run.anak.push({ nama, s: run.kini.s, e }); run.kini = null; }
      } else {
        elemen.pop();
        if (nama === 'w:fldSimple') medan.pop();
        if (run && nama === nPr && elemen.length === run.dalam && run.prS >= 0 && run.prE < 0) run.prE = e;
        if (run && run.kini && elemen.length === run.dalam) { run.anak.push({ nama, s: run.kini.s, e }); run.kini = null; }
        if (nama === nR && run) { run.e = e; run.tutupS = s; run = null; }
        if (nama === nP && tP.length) { const x = tP.pop(); run = x.run; if (x.p.teks.replace(/\uFFFC/g, '').trim() || x.p.rumus.length || x.p.gambarRumus) para.push(x.p); }
      }
    }
    return para;
  }

  /* ---------- buka ---------- */
  async function buka(file, JSZip, alat) {
    if (/\.pdf$/i.test(file.name)) return BerkasPdf.buka(file, { ...alat, tandaiPustaka });
    const buf = await file.arrayBuffer(), nama = file.name, eks = (/\.([^.]+)$/.exec(nama)?.[1] || '').toLowerCase();
    if (['docx', 'pptx', 'dotx', 'docm'].includes(eks)) {
      let zip; try { zip = await JSZip.loadAsync(buf); } catch { throw new Error('Berkas ini tidak bisa dibuka. Kemungkinan rusak atau terkunci kata sandi. Buka di Word, simpan ulang sebagai .docx, lalu unggah lagi.'); }
      const word = eks !== 'pptx', q = word ? 'w' : 'a';
      const ada = Object.keys(zip.files);
      const urut = word ? ['word/document.xml', ...ada.filter(f => /^word\/(footnotes|endnotes|header\d*|footer\d*)\.xml$/.test(f)).sort((a, b) => (/foot?note|endnote/.test(b) ? 1 : 0) - (/foot?note|endnote/.test(a) ? 1 : 0))]
        : ada.filter(f => /^ppt\/(slides\/slide|notesSlides\/notesSlide)\d+\.xml$/.test(f)).sort((a, b) => (a.includes('notes') - b.includes('notes')) || (+/\d+/.exec(a) - +/\d+/.exec(b)));
      if (!zip.file(urut[0] || 'x')) throw new Error('Isi berkas ini tidak dikenali sebagai dokumen Word atau PowerPoint.');
      const gaya = bacaGaya(word ? await zip.file('word/styles.xml')?.async('string') : '');
      const xml = {}, para = [];
      for (const f of urut) { if (!zip.file(f)) continue; xml[f] = await zip.file(f).async('string'); for (const p of pindai(xml[f], q, f, gaya)) para.push(p); }
      let pustaka = false;
      para.forEach((p, i) => {
        p.i = i; const n = gaya.nama(p.gaya); p.judul = word && gaya.judul(p.gaya); p.tingkat = +(/heading (\d)/.exec(n)?.[1] || (p.judul ? 1 : 0));
        p.lewati = /^(toc|table of figures|daftar isi)/.test(n); p.miringSemua = p.seg.length > 0 && p.seg.every(s => { for (let k = s.a; k < s.a + s.n; k++) if (!p.miring[k] && /\p{L}/u.test(p.teks[k])) return false; return true; }) && /\p{L}/u.test(p.teks);
      });
      tandaiPustaka(para);
      return { jenis: word ? 'docx' : 'pptx', q, nama, eks, zip, xml, para };
    }
    if (['txt', 'md', 'tex', 'csv'].includes(eks)) {
      const asli = new TextDecoder('utf-8', { ignoreBOM: true }).decode(buf); return dariTeks(asli, nama, eks);
    }
    if (eks === 'doc' || eks === 'ppt') throw new Error(`Format .${eks} lama belum didukung. Buka di ${eks === 'doc' ? 'Word' : 'PowerPoint'}, pilih Simpan sebagai .${eks}x, lalu unggah lagi.`);
    throw new Error('Format ini belum didukung. Gunakan .docx, .pptx, .pdf, .txt, atau .md.');
  }
  function tandaiPustaka(para) {
    let on = false;
    for (const p of para) {
      const t = p.teks.trim().replace(/^[\dIVX.\s]+/, '').toLowerCase();
      if (/^(daftar pustaka|daftar referensi|referensi|references|bibliography|bibliografi)\W*$/.test(t)) { on = true; continue; }
      if (on && (/^(lampiran|appendix|biodata|daftar riwayat)/.test(t) || (p.judul && t)) || (on && !/^(word\/document|ppt\/slides|teks|hal-)/.test(p.bagian))) on = false;
      p.pustaka = on;
    }
  }
  function dariTeks(asli, nama, eks = 'txt') {
    const para = []; let pos = 0;
    for (const b of asli.split('\n')) { const t = b.replace(/\r$/, ''); if (t.trim()) { const h = eks === 'md' && /^#{1,6}\s/.test(t); const mr = new Array(t.length).fill(false); if (eks === 'md') for (const m of t.matchAll(/(?<![*\w])([*_])(?!\1)([^*_]+)\1(?![*\w])/g)) mr.fill(true, m.index, m.index + m[0].length); para.push({ i: para.length, teks: t, awal: pos, miring: mr, rumus: [], kunci: [], judul: h, tingkat: h ? 1 : 0, bagian: 'teks', seg: [], gambarRumus: 0 }); } pos += b.length + 1; }
    tandaiPustaka(para);
    return { jenis: 'teks', nama, eks, asli, para };
  }

  /* ---------- tulis ---------- */
  function ubahan(p, daftar) { // daftar temuan terpilih → keluaran per karakter
    const n = p.teks.length, out = Array.from(p.teks, c => c).length === n ? [...p.teks] : p.teks.split(''), it = new Uint8Array(n);
    const peta = new Uint8Array(n); if (p.seg.length) for (const s of p.seg) peta.fill(1, s.a, s.a + s.n); else peta.fill(1);
    for (const f of daftar) {
      let { s, e, ke } = f, dari = p.teks.slice(s, e);
      if (f.miring) it.fill(1, s, e);
      if (f.miringDari) { const m = s + f.miringDari - 1; it.fill(1, m, e); }
      if (dari === ke) continue;
      while (dari && ke && dari[0] === ke[0]) { dari = dari.slice(1); ke = ke.slice(1); s++; }
      while (dari && ke && dari.at(-1) === ke.at(-1)) { dari = dari.slice(0, -1); ke = ke.slice(0, -1); e--; }
      if (s === e) { if (s > 0 && peta[s - 1]) out[s - 1] += ke; else if (peta[s]) out[s] = ke + out[s]; }
      else { let taruh = false; for (let i = s; i < e; i++) if (peta[i]) { out[i] = taruh ? '' : ke; taruh = true; } }
    }
    return { out, it };
  }
  const beriMiring = (q, pr, punyaPr) => {
    if (q === 'a') { if (!punyaPr) return '<a:rPr i="1"/>'; const b = /^<a:rPr\b((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/.exec(pr); const at = b[1].replace(/\si\s*=\s*("[^"]*"|'[^']*')/, ''); return `<a:rPr${at} i="1"${b[2]}>` + pr.slice(b[0].length); }
    if (!punyaPr || /^<w:rPr\s*\/>$/.test(pr)) return '<w:rPr><w:i/><w:iCs/></w:rPr>';
    let x = pr.replace(/<w:i(\s[^>]*)?\/>/, '').replace(/<w:iCs(\s[^>]*)?\/>/, '');
    const kepala = /^<w:rPr[^>]*>(?:<w:rStyle\b[^>]*\/>)?(?:<w:rFonts\b[^>]*\/>)?(?:<w:b(?:\s[^>]*)?\/>)?(?:<w:bCs(?:\s[^>]*)?\/>)?/.exec(x)[0];
    return kepala + '<w:i/><w:iCs/>' + x.slice(kepala.length);
  };
  function tambal(xml, q, para, pilih) {
    const E = [], T = q + ':t';
    for (const p of para) {
      const d = pilih.get(p.i); if (!d?.length) continue;
      const { out, it } = ubahan(p, d);
      const perRun = new Map(); for (const s of p.seg) (perRun.get(s.run) || perRun.set(s.run, []).get(s.run)).push(s);
      const buka = (b, t) => q === 'w' && /^\s|\s$/.test(t) && !/xml:space/.test(b) ? b.replace(/^<w:t/, '<w:t xml:space="preserve"') : b;
      for (const [run, segs] of perRun) {
        const ubahTeks = segs.filter(s => { for (let i = s.a; i < s.a + s.n; i++) if (out[i] !== p.teks[i]) return true; return false; });
        const perluMiring = !run.bersarang && run.e && segs.some(s => { for (let i = s.a; i < s.a + s.n; i++) if (it[i] && !p.miring[i]) return true; return false; });
        if (!perluMiring) { for (const s of ubahTeks) { const t = out.slice(s.a, s.a + s.n).join(''); E.push([s.s, s.isiE, buka(s.buka, t) + kode(t)]); } continue; }
        const pr = run.prS >= 0 ? xml.slice(run.prS, run.prE) : '', unit = [];
        for (const a of run.anak) {
          if (a.s === run.prS) continue;
          const s = segs.find(x => x.s === a.s);
          if (!s) { unit.push([xml.slice(a.s, a.e), null]); continue; }
          let i = s.a; while (i < s.a + s.n) { const v = !!it[i]; let j = i, t = ''; while (j < s.a + s.n && !!it[j] === v) t += out[j++]; if (t) unit.push([buka(q === 'w' ? '<w:t>' : '<a:t>', t) + kode(t) + `</${T}>`, v]); i = j; }
        }
        const grup = []; for (const [x, v] of unit) { const g = grup.at(-1); if (g && (v === null || g.v === null || g.v === v)) { g.x += x; g.v ??= v; } else grup.push({ x, v }); }
        E.push([run.s, run.e, grup.map(g => run.buka + (g.v ? beriMiring(q, pr, !!pr) : pr) + g.x + `</${q}:r>`).join('')]);
      }
    }
    E.sort((a, b) => a[0] - b[0]); let o = '', k = 0;
    for (const [s, e, x] of E) { o += xml.slice(k, s) + x; k = e; }
    return o + xml.slice(k);
  }
  const HITUNG = { paragraf: /<(?:w|a):p[ >]/g, tabel: /<(?:w|a):tbl>/g, gambar: /<(?:w:drawing|w:pict|p:pic)[ >]/g, rumus: /<m:oMath[ >]/g, 'catatan kaki': /<w:footnoteReference[ >]/g, bagian: /<w:sectPr[ >]/g };
  const cacah = xs => Object.fromEntries(Object.entries(HITUNG).map(([k, r]) => [k, xs.reduce((n, x) => n + (x.match(r) || []).length, 0)]));

  async function simpan(dok, temuan, JSZip) { // → {blob, nama, cek}
    const pilih = new Map(); for (const f of temuan) (pilih.get(f.p) || pilih.set(f.p, []).get(f.p)).push(f);
    const nama = dok.nama.replace(/(\.[^.]+)?$/, m => ' (diperbaiki)' + (m || '.txt')).replace(/[^\p{L}\d ._()-]/gu, ' ');
    if (dok.jenis === 'teks') {
      let o = '', k = 0;
      for (const p of dok.para) { const d = pilih.get(p.i); if (!d) continue; const { out, it } = ubahan(p, d); let b = ''; for (let i = 0; i < out.length; i++) { if (dok.eks === 'md') { if (it[i] && !it[i - 1]) b += '*'; } b += out[i]; if (dok.eks === 'md' && it[i] && !it[i + 1]) b += '*'; } o += dok.asli.slice(k, p.awal) + b; k = p.awal + p.teks.length; }
      o += dok.asli.slice(k);
      return { teks: o, blob: new Blob([o], { type: 'text/plain' }), nama, cek: { sama: o.split('\n').length === dok.asli.split('\n').length, rincian: { baris: o.split('\n').length } } };
    }
    const baru = {}, lama = [], kini = [];
    for (const f in dok.xml) { const x = tambal(dok.xml[f], dok.q, dok.para.filter(p => p.bagian === f), pilih); lama.push(dok.xml[f]); kini.push(x); if (x !== dok.xml[f]) baru[f] = x; }
    for (const f in baru) if (new DOMParser().parseFromString(baru[f], 'application/xml').getElementsByTagName('parsererror').length) throw new Error('Hasil perbaikan tidak lolos pemeriksaan struktur, jadi berkas tidak dibuat. Kurangi pilihan perbaikan lalu coba lagi.');
    const zip = new JSZip(), isi = Object.values(dok.zip.files);
    for (const f of isi) { if (f.dir) continue; const o = { date: f.date, createFolders: false, compression: /\.(png|jpe?g|gif|mp4)$/i.test(f.name) ? 'STORE' : 'DEFLATE' }; if (baru[f.name] !== undefined) zip.file(f.name, baru[f.name], o); else zip.file(f.name, await f.async('uint8array'), o); }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: dok.jenis === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
    const a = cacah(lama), b = cacah(kini);
    return { blob, nama, cek: { sama: JSON.stringify(a) === JSON.stringify(b), rincian: b, utuh: isi.filter(f => !f.dir).length - Object.keys(baru).length, ubah: Object.keys(baru).length } };
  }
  return { buka, dariTeks, simpan, ubahan };
})();

/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
/* PDF: membaca teks beserta letaknya, lalu menempelkan stabilo dan catatan. Isi halaman tidak diubah. */
const BerkasPdf = (() => {
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const CADANG = { 'pdf.js/3.11.174/pdf.min.js': 'pdfjs-dist@3.11.174/build/pdf.min.js', 'pdf-lib/1.17.1/pdf-lib.min.js': 'pdf-lib@1.17.1/dist/pdf-lib.min.js' };
  const skrip = {}, pasang = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const muat = u => skrip[u] ||= pasang(CDN + u).catch(() => pasang('https://cdn.jsdelivr.net/npm/' + CADANG[u])).catch(() => { delete skrip[u]; throw new Error('Pembaca PDF gagal dimuat. Periksa koneksi internet, lalu coba lagi.'); });
  const bobot = c => /[iljtfrI.,;:'|!()\[\] ]/.test(c) ? .55 : /[mwMW]/.test(c) ? 1.5 : /[A-Z]/.test(c) ? 1.25 : 1;
  const tengah = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] || 0; };

  async function buka(file, { maju, sah, tandaiPustaka }) {
    await muat('pdf.js/3.11.174/pdf.min.js');
    const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await file.arrayBuffer(); let dok;
    try { dok = await L.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise; }
    catch (e) { throw new Error(e?.name === 'PasswordException' ? 'PDF ini terkunci kata sandi. Buka kuncinya dulu, lalu unggah lagi.' : 'PDF ini tidak bisa dibuka. Kemungkinan berkasnya rusak.'); }
    const para = []; let kosong = 0;
    for (let h = 1; h <= dok.numPages; h++) {
      maju(12 + 28 * h / dok.numPages, `Membaca halaman ${h} dari ${dok.numPages}`);
      const hal = await dok.getPage(h), isi = await hal.getTextContent();
      try { await hal.getOperatorList(); } catch { }
      const miring = {}; const fMiring = n => miring[n] ??= (() => { try { return /ital|obli/i.test(hal.commonObjs.get(n)?.name || ''); } catch { return false; } })();
      /* potongan → baris */
      const baris = []; let b = null;
      for (const it of isi.items) {
        if (it.str === undefined) continue;
        const [a, c, , , x, y] = it.transform, u = Math.hypot(a, c) || it.height || 10; if (Math.abs(c) > Math.abs(a) * .2) continue; // teks tegak dilewati
        if (!it.str.trim()) { if (b && it.str) b.sp = true; continue; }
        const baru = !b || Math.abs(y - b.y) > Math.max(u, b.u) * .6 || x < b.x1 - u * 2;
        if (baru) baris.push(b = { y, u, x0: x, x1: x, it: [], sp: false });
        const sela = x - b.x1, jeda = b.it.length ? (sela > u * 2.5 ? '\t' : b.sp || sela > u * .22 ? ' ' : '') : '';
        b.it.push({ jeda, str: it.str, x, y, w: it.width, u, m: fMiring(it.fontName) }); b.x1 = Math.max(b.x1, x + it.width); if (u > b.u) b.u = u; b.sp = false;
      }
      if (!baris.length) { kosong++; hal.cleanup(); continue; }
      const selisih = tengah(baris.slice(1).map((r, i) => baris[i].y - r.y).filter(d => d > 0 && d < 80)) || 14, uk = tengah(baris.map(r => r.u));
      /* baris → paragraf */
      let p = null, lalu = null;
      const tutup = () => { if (p && /\p{L}/u.test(p.teks)) para.push(p); p = null; };
      for (const r of baris) {
        const teksB = r.it.map(x => x.jeda + x.str).join('');
        const kanan = lalu && Math.max(...baris.filter(q => Math.abs(q.x0 - lalu.x0) < 45).map(q => q.x1));
        const nyambung = p && lalu && lalu.y > r.y && lalu.y - r.y < selisih * 1.45 && Math.abs(r.u - lalu.u) < 1.2 && lalu.x1 > kanan - Math.max(36, (kanan - lalu.x0) * .13) && !/^\s*(?:[•●▪–-]\s|\d+(?:\.\d+)*[.)]?\s+\p{Lu}|[a-z][.)]\s)/u.test(teksB) && !p.titik;
        if (!nyambung) { tutup(); p = { teks: '', seg: [], miring: [], rumus: [], kunci: [], gambarRumus: 0, bagian: 'hal-' + h, hal: h, tabel: false, judul: r.u > uk * 1.15, titik: false }; }
        else {
          const t = p.teks;
          if (/\p{L}-$/u.test(t) && /^\p{Ll}/u.test(teksB)) { const g = /(\p{L}+)-$/u.exec(t)[1] + /^\p{L}+/u.exec(teksB)[0]; if (sah(g.toLowerCase())) { p.teks = t.slice(0, -1); p.miring.pop(); const s = p.seg.at(-1); s.n--; } }
          else if (!/\s$/.test(t)) { p.teks += ' '; p.miring.push(p.miring.at(-1)); }
        }
        for (const x of r.it) {
          if (x.jeda && !/\s$/.test(p.teks)) { p.teks += x.jeda; p.miring.push(x.m && p.miring.at(-1)); }
          let s = x.str; const a = p.teks.length; p.teks += s; for (let i = 0; i < s.length; i++) p.miring.push(x.m); p.seg.push({ a, n: s.length, asli: s, x: x.x, y: x.y, w: x.w, u: x.u });
        }
        p.titik = /\.{5,}|(?:\. ){5,}|…{2,}/.test(teksB); if (p.titik) p.lewati = true; lalu = r;
      }
      tutup(); hal.cleanup(); if (h % 4 === 0) await new Promise(r => setTimeout(r));
    }
    para.forEach((p, i) => { p.i = i; p.tingkat = p.judul ? 1 : 0; let s = true; for (let k = 0; k < p.teks.length; k++) if (!p.miring[k] && /\p{L}/u.test(p.teks[k])) { s = false; break; } p.miringSemua = s; });
    if (!para.length) throw new Error('PDF ini berisi gambar hasil pindai, jadi tidak ada teks yang bisa kubaca. Ubah dulu menjadi teks (OCR), misalnya dengan membukanya lewat Google Docs.');
    tandaiPustaka(para); const n = dok.numPages; dok.destroy();
    return { jenis: 'pdf', nama: file.name, eks: 'pdf', buf, para, halaman: n, kosong };
  }

  function kotak(p, s, e) { // letak potongan teks pada halaman
    const K = [];
    for (const g of p.seg) {
      const a = Math.max(s, g.a) - g.a, b = Math.min(e, g.a + g.n) - g.a; if (a >= b) continue;
      const W = [...g.asli].map(bobot), T = W.reduce((x, y) => x + y, 0) || 1, sum = (i, j) => W.slice(i, j).reduce((x, y) => x + y, 0), x0 = g.x + g.w * sum(0, a) / T, x1 = g.x + g.w * sum(0, b) / T, y0 = g.y - g.u * .24, y1 = g.y + g.u * .86, l = K.at(-1);
      if (l && Math.abs(l[1] - y0) < 3 && x0 - l[2] < g.u * 1.5 && x0 >= l[0]) { l[2] = x1; l[3] = Math.max(l[3], y1); } else K.push([x0, y0, x1, y1]);
    }
    return K;
  }
  const RGB = { ketik: [1, .45, .55], ejaan: [.5, .68, 1], baku: [.82, .6, .98], asing: [.45, .88, .75], baca: [1, .72, .4], rumus: [1, .85, .25] };
  async function simpan(dok, tanda) { // tanda: [{p, s, e, jenis, isi}]
    await muat('pdf-lib/1.17.1/pdf-lib.min.js');
    const { PDFDocument, PDFHexString, PDFName, PDFArray, PDFString } = window.PDFLib; let d;
    try { d = await PDFDocument.load(dok.buf.slice(0), { updateMetadata: false }); } catch { throw new Error('PDF ini dikunci dari pengubahan, jadi tidak bisa ditempeli catatan. Pakai Salin daftar temuan sebagai gantinya.'); }
    const H = d.getPages(), c = d.context; let n = 0;
    const gs = c.register(c.obj({ Type: 'ExtGState', BM: 'Multiply', ca: 1 }));
    for (const t of tanda) {
      const p = dok.para[t.p], K = kotak(p, t.s, t.e), hal = H[p.hal - 1]; if (!K.length || !hal) continue;
      const R = [Math.min(...K.map(k => k[0])), Math.min(...K.map(k => k[1])), Math.max(...K.map(k => k[2])), Math.max(...K.map(k => k[3]))].map(v => +v.toFixed(2)), w = RGB[t.jenis];
      const ap = c.register(c.flateStream(`/G gs ${w.join(' ')} rg ` + K.map(k => `${k[0].toFixed(2)} ${k[1].toFixed(2)} ${(k[2] - k[0]).toFixed(2)} ${(k[3] - k[1]).toFixed(2)} re f`).join(' '), { Type: 'XObject', Subtype: 'Form', BBox: R, Resources: { ExtGState: { G: gs } } }));
      const an = c.obj({ Type: 'Annot', Subtype: 'Highlight', Rect: R, QuadPoints: K.flatMap(k => [k[0], k[3], k[2], k[3], k[0], k[1], k[2], k[1]]), C: w, F: 4, P: hal.ref, AP: { N: ap } });
      an.set(PDFName.of('Contents'), PDFHexString.fromText(t.isi)); an.set(PDFName.of('T'), PDFString.of('Si Coret')); an.set(PDFName.of('NM'), PDFString.of('coret-' + ++n));
      const lama = hal.node.lookupMaybe(PDFName.of('Annots'), PDFArray), ref = c.register(an); if (lama) lama.push(ref); else hal.node.set(PDFName.of('Annots'), c.obj([ref]));
    }
    const b = await d.save({ updateFieldAppearances: false });
    return { blob: new Blob([b], { type: 'application/pdf' }), nama: dok.nama.replace(/\.pdf$/i, '') .replace(/[^\p{L}\d ._()-]/gu, ' ') + ' (dicoret).pdf', jumlah: n, cek: { sama: d.getPageCount() === dok.halaman, rincian: { halaman: d.getPageCount(), 'catatan ditempel': n } } };
  }
  return { buka, simpan, kotak };
})();

/* Coret, © 2026 claulat11-lab. Lisensi MIT. https://github.com/claulat11-lab/coret */
/* Dokumen contoh (.docx) yang dirakit di peramban. Isinya rekaan. */
async function buatContoh() {
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
  const r = (t, x = '') => `<w:r>${x ? `<w:rPr>${x}</w:rPr>` : ''}<w:t xml:space="preserve">${t}</w:t></w:r>`;
  const p = (isi, x = '') => `<w:p>${x ? `<w:pPr>${x}</w:pPr>` : ''}${isi}</w:p>`;
  const h = (t, n = 1) => p(r(t), `<w:pStyle w:val="Heading${n}"/>`), b = t => p(r(t), '<w:jc w:val="both"/>');
  const mr = t => `<m:r><m:t>${t}</m:t></m:r>`, f = (a, c) => `<m:f><m:num>${a}</m:num><m:den>${c}</m:den></m:f>`, rm = x => p(`<m:oMath>${x}</m:oMath>`, '<w:jc w:val="center"/>');
  const sel = (t, x) => `<w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>${p(r(t, x))}</w:tc>`, br = (a, x) => `<w:tr>${a.map(t => sel(t, x)).join('')}</w:tr>`;
  const nary = (x) => `<m:nary><m:naryPr><m:chr m:val="∫"/><m:subHide m:val="1"/><m:supHide m:val="1"/></m:naryPr><m:sub/><m:sup/><m:e>${x}</m:e></m:nary>`, sup = (a, c) => `<m:sSup><m:e>${mr(a)}</m:e><m:sup>${mr(c)}</m:sup></m:sSup>`, akar = x => `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${x}</m:e></m:rad>`;
  const badan = h('Analisa Kebiasaan Membaca Mahasiswa') + h('1. Pendahuluan', 2)
    + b('Perpustakaan banyak di gunakan mahasiswa untuk belajar, dimana suasananya lebih tenang. Kebiasaan membaca dapat mempengaruhi nilai dan menurunkan resiko gagal ujian. Sekarang banyak buku tersedia secara online.')
    + b('Penelitain ini bertujuan untuk membandingkan minat baca mahasiswa dari dua jurusan , yaitu lewat kuesioner dan focus group discussion. Hasilnya diharapkan bermanfaat bagi kerjasama antar kampus di indonesia.')
    + h('2. Metode', 2)
    + p(r('Kuesioner di bagikan kepada 90 mahasiswa didalam kelas selama ') + r('dua minggu', '<w:b/>') + r('. Setiap jawaban yang yang masuk diperiksa dan dicatat kembali.'), '<w:jc w:val="both"/>')
    + b('Nilai rata-rata dari tiga mahasiswa pertama adalah:')
    + rm(mr('x=') + f(mr('80+75+90'), mr('3')) + mr('=85'))
    + b('Luas daerah di bawah kurva dihitung dengan integral, dengan C konstanta:')
    + rm(nary(sup('x', '2') + mr('dx')) + mr('=') + f(sup('x', '3'), mr('2')) + mr('+C'))
    + b('Titik potong grafik dengan sumbu x dicari dengan rumus kuadrat, dengan a, b, dan c koefisien persamaannya:')
    + rm(mr('x=') + f(mr('-b±') + akar(sup('b', '2') + mr('-4ac')), mr('a')))
    + h('3. Hasil', 2)
    + b('Hasil kuesioner menunjukan bahwa mahasiswa yang rajin membaca memiliki nilai lebih tinggi. Selain itu masing masing jurusan memiliki jenis bacaan favorit yang berbeda. Rekapnya dapat didownload melalui website kampus.')
    + `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => `<w:${x} w:val="single" w:sz="4" w:color="888888"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/></w:tblGrid>${br(['Jurusan', 'Jumlah responden', 'Prosentase rajin membaca'], '<w:b/>')}${br(['Ekonomi', '45', '62%'])}${br(['Sastra', '45', '71%'])}</w:tbl>`
    + p('') + h('4. Kesimpulan', 2)
    + b('Kebiasaan membaca berpengaruh baik terhadp nilai. Apapun jurusannya, minat baca perlu dijaga agar kegagalan bias dicegah.');
  const gaya = `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[1, 2].map(n => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/>${n === 1 ? '<w:jc w:val="center"/>' : ''}<w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${n === 1 ? 32 : 26}"/></w:rPr></w:style>`).join('')}</w:styles>`;
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', z = new JSZip();
  z.file('[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file('_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/_rels/document.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file('word/styles.xml', X + gaya);
  z.file('word/document.xml', X + `<w:document ${W}><w:body>${badan}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1701" w:right="1701" w:bottom="1701" w:left="2268" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return new File([await z.generateAsync({ type: 'blob', compression: 'DEFLATE' })], 'Contoh laporan.docx');
}

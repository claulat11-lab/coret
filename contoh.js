/* Dokumen contoh (.docx) yang dirakit di peramban. Isinya rekaan. */
async function buatContoh() {
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
  const r = (t, x = '') => `<w:r>${x ? `<w:rPr>${x}</w:rPr>` : ''}<w:t xml:space="preserve">${t}</w:t></w:r>`;
  const p = (isi, x = '') => `<w:p>${x ? `<w:pPr>${x}</w:pPr>` : ''}${isi}</w:p>`;
  const h = (t, n = 1) => p(r(t), `<w:pStyle w:val="Heading${n}"/>`), b = t => p(r(t), '<w:jc w:val="both"/>');
  const mr = t => `<m:r><m:t>${t}</m:t></m:r>`, f = (a, c) => `<m:f><m:num>${a}</m:num><m:den>${c}</m:den></m:f>`, rm = x => p(`<m:oMath>${x}</m:oMath>`, '<w:jc w:val="center"/>');
  const sel = (t, x) => `<w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>${p(r(t, x))}</w:tc>`, br = (a, x) => `<w:tr>${a.map(t => sel(t, x)).join('')}</w:tr>`;
  const badan = h('Analisa Laju Korosi Baja Galvanis') + h('1. Pendahuluan', 2)
    + b('Baja galvanis banyak di gunakan pada industri otomotif, dimana lapisan seng melindungi baja dari korosi. Pemilihan coating yang tepat dapat mempengaruhi umur pakai komponen dan menurunkan resiko kegagalan.')
    + b('Penelitain ini bertujuan untuk membandingkan ketahanan korosi dua jenis lapisan , yaitu hot dip galvanizing dan electroplating. Hasilnya diharapkan bermanfaat bagi kerjasama antar perusahaan di indonesia.')
    + h('2. Metode', 2)
    + p(r('Sampel dipotong dengan ukuran 50 mm × 50 mm, lalu di rendam didalam larutan NaCl 3,5% selama ') + r('72 jam', '<w:b/>') + r('. Setiap sampel yang yang telah direndam dibersihkan dan ditimbang kembali.'), '<w:jc w:val="both"/>')
    + b('Laju korosi dihitung dari kehilangan massa, dengan K konstanta, W massa yang hilang, A luas permukaan, T waktu perendaman, dan D massa jenis logam:')
    + rm(mr('CR=') + f(mr('K×W×D'), mr('A×T')))
    + b('Faktor intensitas tegangan pada ujung retak, dengan Y faktor geometri, σ tegangan, dan a panjang retak:')
    + rm(`<m:sSub><m:e>${mr('K')}</m:e><m:sub>${mr('I')}</m:sub></m:sSub>` + mr('=Yσπa'))
    + b('Untuk beban 12000 N pada penampang 40 mm × 3 mm, tegangan yang bekerja adalah:')
    + rm(mr('σ=') + f(mr('12000'), mr('40×3')) + mr('=120 MPa'))
    + h('3. Hasil', 2)
    + b('Hasil pengujian menunjukan bahwa lapisan yang lebih tebal memiliki laju korosi lebih rendah. Selain itu masing masing lapisan menghasilkan produk korosi yang berbeda. Data dapat didownload melalui website laboratorium.')
    + `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => `<w:${x} w:val="single" w:sz="4" w:color="888888"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/></w:tblGrid>${br(['Jenis lapisan', 'Ketebalan', 'Prosentase massa hilang'], '<w:b/>')}${br(['Celup panas', '20 µm', '0,8%'])}${br(['Elektroplating', '8 µm', '2,1%'])}</w:tbl>`
    + p('') + h('4. Kesimpulan', 2)
    + b('Lapisan celup panas lebih tahan terhadp korosi. Apapun jenis lapisannya, inspeksi berkala tetap diperlukan agar kegagalan bias dicegah.');
  const gaya = `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[1, 2].map(n => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/>${n === 1 ? '<w:jc w:val="center"/>' : ''}<w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${n === 1 ? 32 : 26}"/></w:rPr></w:style>`).join('')}</w:styles>`;
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', z = new JSZip();
  z.file('[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file('_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/_rels/document.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file('word/styles.xml', X + gaya);
  z.file('word/document.xml', X + `<w:document ${W}><w:body>${badan}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1701" w:right="1701" w:bottom="1701" w:left="2268" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return new File([await z.generateAsync({ type: 'blob', compression: 'DEFLATE' })], 'Contoh laporan korosi.docx');
}

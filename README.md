# Coret

Aplikasi web pemeriksa ejaan bahasa Indonesia. Unggah naskah, lihat coretannya, lalu unduh lagi dengan tata letak yang sama. Dipandu Si Coret, pensil merah yang tidak tahan melihat "dimana".

[![Tonton video Si Coret](video/sampul.jpg)](video/si-coret.mp4)

Setelah GitHub Pages dinyalakan:

- Aplikasi: `https://claulat11-lab.github.io/coret/`
- Video: `https://claulat11-lab.github.io/coret/video.html`

## Yang diperiksa

- **Salah ketik**, misalnya "penelitain" dan "menunjukan".
- **Pisah dan gabung**, misalnya "dimana" menjadi "di mana" dan "di lakukan" menjadi "dilakukan".
- **Kata tidak baku**, misalnya "resiko" menjadi "risiko".
- **Istilah asing** yang belum miring, dengan padanan Indonesianya untuk istilah umum.
- **Tanda baca dan spasi.**
- **Rumus.** Hanya diberi catatan, tidak pernah diubah.

Ada dua cara: *Perbaiki langsung*, atau *Beri tahu saja* yang memunculkan checklist.

## Berkas yang didukung

| Berkas | Hasil |
|---|---|
| Word (`.docx`), PowerPoint (`.pptx`) | Dibetulkan di berkasnya. XML asli hanya ditambal di kata yang berubah, bagian lain disalin utuh |
| PDF | Distabilo dan diberi catatan. Isi halaman tidak berubah. PDF hasil pindai belum bisa dibaca |
| `.txt`, `.md` | Dibetulkan langsung |

Bagian daftar isi dan isi daftar pustaka dilewati.

## Privasi

Tidak ada server. Berkas dibaca di peramban pengguna dan tidak dikirim ke mana pun. Pustaka dan huruf diambil dari cdnjs, jsDelivr, dan Google Fonts.

## Bedanya dengan versi di Claude

Pembacaan ulang oleh Claude, yang menangkap kekeliruan makna dan mencocokkan rumus dengan rumus baku, hanya jalan saat aplikasi dibuka sebagai artifact di Claude. Di GitHub Pages, tombol itu mati sendiri, dan yang dicek dari rumus hanya hitungan angkanya, misalnya (80+75+90)/3 yang ditulis 85.

## Menyalakan web (GitHub Pages)

1. Buka **Settings**, lalu **Pages**.
2. Pada **Source** pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu simpan.

Untuk mencoba di komputer sendiri: `python3 -m http.server`, lalu buka `http://localhost:8000`.

## Isi folder

| Berkas | Isi |
|---|---|
| `index.html`, `app.js` | Tampilan dan alur aplikasi |
| `mesin.js`, `aturan.js` | Mesin pemeriksa, serta daftar kata tidak baku, frasa, dan padanan |
| `berkas.js`, `pdf.js` | Membaca dan menulis Word, PowerPoint, teks, dan PDF |
| `claude.js` | Pembacaan ulang oleh Claude |
| `maskot.js`, `contoh.js` | Si Coret dan permainannya, serta dokumen contoh |
| `kamus-*.csv`, `nama.csv` | Daftar kata, dibuat oleh `alat/bangun_kamus.py` |
| `uji/` | Tes mesin: `node uji/uji.js` |
| `video/` | Video dan sumber animasinya |

Menambah kata tidak baku cukup dengan menulis `salah:benar` di `aturan.js`.

## Batasnya

Mesin ini memakai kamus dan kaidah, jadi tidak menangkap salah ketik yang kebetulan menjadi kata lain ("bias" untuk "bisa"). Istilah yang sangat khusus bisa ditandai keliru. Baca lagi hasilnya sebelum dikumpulkan.

## Pembuat dan lisensi

Dibuat oleh [claulat11-lab](https://github.com/claulat11-lab) bersama Claude. Kodenya berlisensi [MIT](LICENSE): boleh dipakai dan diubah, asalkan keterangan hak ciptanya tetap disertakan.

## Sumber data dan komponen

Daftar kata punya lisensi sendiri, lihat [LISENSI-DATA.md](LISENSI-DATA.md).

- [JSZip](https://stuk.github.io/jszip/), [KaTeX](https://katex.org), [PDF.js](https://mozilla.github.io/pdf.js/), [pdf-lib](https://pdf-lib.js.org).
- Huruf [Grandstander](https://github.com/Etcetera-Type-Co/Grandstander), [Figtree](https://github.com/erikdkennedy/figtree), [Shantell Sans](https://github.com/arrowtype/shantell-sans), dan Tinos (SIL Open Font License atau Apache 2.0).
- Suara video: suara komputer [Supertonic 3](https://github.com/supertone-inc/supertonic) buatan Supertone. Musik dan efek suaranya dibuat sendiri dengan kode.

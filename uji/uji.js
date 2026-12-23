// Jalankan: node uji/uji.js
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..'), M = require(A + '/mesin.js'), r = f => fs.readFileSync(path.join(A, f), 'utf8');
M.muat(r('kamus-id.csv'), r('kamus-en.csv'), r('nama.csv'));
const O = { ketik: 1, ejaan: 1, baku: 1, asing: 1, baca: 1 }, periksa = f => r('uji/' + f).split('\n').filter(Boolean).flatMap((teks, i) => M.periksaParagraf({ i, teks }, O));
let gagal = 0; const cek = (n, ok) => { console.log(ok ? 'ok   ' : 'GAGAL', n); if (!ok) gagal++; };
cek('naskah bersih: tidak ada salah ketik palsu', !periksa('benar.txt').some(f => f.jenis !== 'asing'));
const S = periksa('salah.txt'), ada = (a, b) => S.some(f => f.dari === a && f.ke === b);
for (const [a, b] of [['penelitan', 'penelitian'], ['menunjukan', 'menunjukkan'], ['mempengaruhi', 'memengaruhi'], ['labolatorium', 'laboratorium'], ['non destruktif', 'nondestruktif'], ['di tempatkan', 'ditempatkan'], ['januari', 'Januari'], ['standard', 'standar']]) cek(`${a} > ${b}`, ada(a, b));
cek('hitungan salah ketahuan', M.hitungSalah('12000/(40*3) = 120')?.benar === '100'); cek('hitungan benar dibiarkan', M.hitungSalah('100/20 = 5') === null);
process.exit(gagal ? 1 : 0);

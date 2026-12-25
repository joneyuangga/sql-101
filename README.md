# Belajar SQL dari nol

Panduan SQL berbahasa Indonesia untuk yang belum pernah memprogram. Mulainya dari apa itu tabel, dan di bab terakhir pembaca merancang catatan pembelian untuk sebuah toko.

**[Baca panduannya](https://joneyuangga.github.io/sql-101/)**

Isinya 23 bab, 29 latihan, 23 kuis, dan 11 animasi pendek. Ke-177 contohnya dijalankan setiap kali halaman disusun, dan hasil serta pesan error di halaman diambil langsung dari SQLite 3.49.1.

## Cara membaca

Buka <https://joneyuangga.github.io/sql-101/> di browser, di komputer atau HP.

Untuk membaca tanpa internet, klik **Code**, pilih **Download ZIP**, ekstrak, lalu buka `index.html`.

Kalau animasi atau tombol **Jalankan** tidak bekerja, jalankan `python3 -m http.server 8791` dari folder ini, lalu buka <http://localhost:8791>.

Query di halaman bisa diubah dan dijalankan langsung di browser, tanpa memasang apa pun. Datanya selalu kembali seperti semula, jadi aman untuk dicoba-coba.

## Daftar bab

| Bagian | Isi |
| --- | --- |
| Mulai | Database dan tabel, menyiapkan alat (Bab 1) |
| Mengambil data | `SELECT`, `WHERE`, `ORDER BY`, `NULL`, fungsi, `CASE`, proyek katalog toko (Bab 2-7) |
| Menggabungkan data | `GROUP BY`, relasi, `JOIN`, `UNION`, subquery, CTE, proyek laporan bulanan (Bab 8-14) |
| Mengubah data | `INSERT`, `UPDATE`, `DELETE`, membuat tabel, normalisasi, transaksi (Bab 15-18) |
| Lanjutan | Index, view dan trigger, window function, keamanan (Bab 19-22) |
| Berkarya | Proyek catatan pembelian (Bab 23) |
| Rujukan | Pesan error, beda SQLite, PostgreSQL, dan MySQL, contekan, glosarium |

## Mengubah isinya

Naskahnya ada di `materi-1.md` sampai `materi-4.md`, tampilannya di `template.html`, dan data tokonya di `toko.sql`. Setelah mengubah salah satunya, jalankan:

```sh
python3 build.py
```

Skrip ini menjalankan semua contoh, lalu menyusun ulang `index.html` dan `mesin.js`. Kalau ada contoh yang bermasalah, keduanya dibiarkan seperti semula. Yang diperlukan: Python 3, Node.js, dan `sqlite3`.

| Folder | Isi |
| --- | --- |
| `video/` | Animasi dan gambar sampulnya |
| `animasi/` | Kode sumber animasi untuk Remotion, tanpa berkas proyeknya |
| `pustaka/` | sql.js 1.14.1, SQLite yang bisa berjalan di browser, beserta lisensinya |

## Penulis

Experiment One

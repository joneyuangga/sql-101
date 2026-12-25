# Berkarya

## proyek | Bab 23. Proyek akhir: catatan pembelian

:: Di proyek ini
- Merancang tabel baru yang menyatu dengan Toko Senja
- Menerima barang dengan transaksi
- Membuat view dan laporan laba

Cokelat Batang habis dan tidak ada yang tahu sampai ada pembeli yang bertanya. Pemilik toko minta dibuatkan catatan pembelian barang ke pemasok. Keinginannya:

- Tahu barang apa dibeli dari siapa, kapan, dan berapa harganya.
- Stok bertambah saat barangnya **diterima**, bukan saat dipesan.
- Ada daftar barang yang stoknya menipis, lengkap dengan yang sedang dalam perjalanan.
- Tahu laba setiap produk.

Khusus di bab ini, setiap kotak **melanjutkan kotak sebelumnya**. Halaman ini menjalankan langkah-langkah terdahulu lebih dulu tanpa menampilkannya.

### Rancangan

Pembelian mirip dengan pesanan, hanya arahnya terbalik. Jadi bentuk tabelnya juga mirip:

| Tabel | Satu baris berarti | Menunjuk ke |
|---|---|---|
| `pemasok` | Satu tempat membeli barang | |
| `pembelian` | Satu kali memesan ke pemasok | `pemasok` |
| `item_pembelian` | Satu jenis barang di sebuah pembelian | `pembelian`, `produk` |

### Langkah 1: buat tabelnya

```sql +
CREATE TABLE pemasok (
  id   INTEGER PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE,
  kota TEXT NOT NULL
);

CREATE TABLE pembelian (
  id         INTEGER PRIMARY KEY,
  pemasok_id INTEGER NOT NULL REFERENCES pemasok(id),
  tanggal    TEXT NOT NULL,
  diterima   INTEGER NOT NULL DEFAULT 0
             CHECK (diterima IN (0, 1))
);

CREATE TABLE item_pembelian (
  pembelian_id INTEGER NOT NULL REFERENCES pembelian(id),
  produk_id    INTEGER NOT NULL REFERENCES produk(id),
  jumlah       INTEGER NOT NULL CHECK (jumlah > 0),
  harga_beli   INTEGER NOT NULL CHECK (harga_beli > 0),
  PRIMARY KEY (pembelian_id, produk_id)
);
```

`diterima` berisi 0 atau 1, dan nilai bawaannya 0. Barang yang baru dipesan otomatis dianggap belum sampai.

### Langkah 2: isi datanya

Isi yang ditunjuk dulu, baru yang menunjuk: `pemasok`, lalu `pembelian`, lalu `item_pembelian`. Kalau dibalik, foreign key akan menolak.

```sql +
INSERT INTO pemasok (id, nama, kota) VALUES
  (1, 'Kebun Rakyat', 'Takengon'),
  (2, 'Cokelat Nusantara', 'Jember');

INSERT INTO pembelian (id, pemasok_id, tanggal) VALUES
  (1, 1, '2026-06-21'),
  (2, 2, '2026-06-22');

INSERT INTO item_pembelian
  (pembelian_id, produk_id, jumlah, harga_beli)
VALUES
  (1, 1, 10, 60000),
  (1, 2, 10, 68000),
  (2, 8, 40, 16000);

SELECT b.id, ps.nama AS pemasok, p.nama AS produk, i.jumlah
FROM pembelian b
JOIN pemasok ps       ON ps.id = b.pemasok_id
JOIN item_pembelian i ON i.pembelian_id = b.id
JOIN produk p         ON p.id = i.produk_id
ORDER BY b.id, p.id;
```

### Langkah 3: terima barangnya

Pembelian nomor 1 sudah sampai. Ada dua perubahan yang harus terjadi bersama: stok bertambah, dan pembelian ditandai diterima. Itu tugas transaksi.

```sql +
BEGIN;

UPDATE produk
SET stok = stok + (
  SELECT i.jumlah
  FROM item_pembelian i
  WHERE i.pembelian_id = 1
    AND i.produk_id = produk.id
)
WHERE id IN (
  SELECT produk_id
  FROM item_pembelian
  WHERE pembelian_id = 1
);

UPDATE pembelian
SET diterima = 1
WHERE id = 1;

COMMIT;

SELECT id, nama, stok FROM produk WHERE id IN (1, 2);
```

`UPDATE` yang pertama punya dua subquery:

- Yang di `WHERE` memilih produk mana yang diubah, yaitu nomor 1 dan 2.
- Yang di `SET` mencari jumlah untuk produk yang sedang diubah. `produk.id` menunjuk ke produk itu, jadi Kopi Gayo mendapat jumlahnya sendiri, begitu juga Kopi Toraja.

Bagian `WHERE id IN (...)` tidak boleh ketinggalan. Tanpa itu, produk lain ikut diperbarui, dan karena subquery-nya tidak menemukan apa-apa, stoknya menjadi `NULL`. Untungnya kolom `stok` punya `NOT NULL`, jadi database akan menolak.

### Langkah 4: daftar yang menipis

Pemilik toko akan membuka daftar ini setiap pagi, jadi simpan sebagai view. Barang yang sudah dipesan tetapi belum sampai ikut ditampilkan, supaya tidak dipesan dua kali.

```sql +
CREATE VIEW stok_menipis AS
WITH belum_sampai AS (
  SELECT i.produk_id, SUM(i.jumlah) AS jumlah
  FROM item_pembelian i
  JOIN pembelian b ON b.id = i.pembelian_id
  WHERE b.diterima = 0
  GROUP BY i.produk_id
)
SELECT
  p.nama,
  p.stok,
  COALESCE(d.jumlah, 0) AS di_jalan
FROM produk p
LEFT JOIN belum_sampai d ON d.produk_id = p.id
WHERE p.stok < 20;

SELECT * FROM stok_menipis
ORDER BY stok;
```

CTE `belum_sampai` menjumlahkan barang yang sudah dipesan tetapi belum diterima. `LEFT JOIN` menjaga barang yang tidak sedang dipesan tetap muncul, dan `COALESCE` mengganti `NULL`-nya dengan 0.

Kopi Toraja yang tadinya 12 sudah tidak ada di daftar, karena stoknya kini 22.

### Langkah 5: laba per produk

Laba satu barang adalah harga saat dibeli pelanggan dikurangi harga beli dari pemasok. Kopi Gayo yang dijual 80000 dan dibeli 60000 memberi laba 20000 per bungkus. Laporan ini menyederhanakan satu hal: harga belinya diambil dari rata-rata semua pembelian.

```sql +
WITH modal AS (
  SELECT produk_id, AVG(harga_beli) AS harga_beli
  FROM item_pembelian
  GROUP BY produk_id
)
SELECT
  p.nama,
  SUM(ip.jumlah) AS terjual,
  SUM(ip.jumlah * (ip.harga - m.harga_beli)) AS laba
FROM item_pesanan ip
JOIN pesanan ps ON ps.id = ip.pesanan_id
JOIN produk p   ON p.id = ip.produk_id
JOIN modal m    ON m.produk_id = p.id
WHERE ps.status <> 'batal'
GROUP BY p.id, p.nama
ORDER BY laba DESC;
```

Cokelat Batang tidak muncul karena satu-satunya pesanannya dibatalkan. Produk lain tidak muncul karena harga belinya belum pernah dicatat. Laporan yang baik menyebutkan batasan seperti ini.

### Langkah 6: index untuk foreign key

```sql +
CREATE INDEX idx_pembelian_pemasok
ON pembelian (pemasok_id);

CREATE INDEX idx_item_pembelian_produk
ON item_pembelian (produk_id);

EXPLAIN QUERY PLAN
SELECT * FROM item_pembelian
WHERE produk_id = 8;
```

Kolom `pembelian_id` tidak perlu index sendiri, karena sudah menjadi kolom pertama di primary key.

?> Pembelian nomor 2 baru saja sampai. Terima barangnya seperti di langkah 3, lalu tampilkan `nama` dan `stok` produk nomor 8. Tabel dan data dari langkah 1 sampai 6 sudah tersedia di kotak ini.

<details><summary>Lihat jawaban</summary>

```sql =
BEGIN;

UPDATE produk
SET stok = stok + (
  SELECT i.jumlah
  FROM item_pembelian i
  WHERE i.pembelian_id = 2
    AND i.produk_id = produk.id
)
WHERE id IN (
  SELECT produk_id
  FROM item_pembelian
  WHERE pembelian_id = 2
);

UPDATE pembelian
SET diterima = 1
WHERE id = 2;

COMMIT;

SELECT nama, stok
FROM produk
WHERE id = 8;
```

</details>

### Kembangkan sendiri

Kalau sudah jalan, coba tambahkan sesuatu. Urutannya dari yang mudah:

- Tambahkan kolom `telepon` di `pemasok`.
- Tampilkan total uang yang dibayarkan ke setiap pemasok.
- Tampilkan pemasok termurah untuk setiap produk dengan `ROW_NUMBER`.
- Cegah pembelian yang sama diterima dua kali. Petunjuk: tambahkan `AND diterima = 0`, lalu periksa jumlah baris yang berubah.
- Tambahkan batas minimum stok yang berbeda untuk setiap produk, lalu pakai di `stok_menipis`.

:: Ringkasan
- Mulai dari kebutuhan, lalu tentukan arti satu baris di setiap tabel.
- Perubahan yang harus terjadi bersama dibungkus transaksi.
- Laporan disertai batasannya.

# Rujukan

## membaca-error | Membaca pesan error

Pesan error database pendek, dan biasanya menyebut kata yang bermasalah. Contohnya:

```gagal syntax error
SELECT nama, harga
FROM produk
WHERE harga > 20000
AND
ORDER BY harga;
```

`near "ORDER"` berarti database masih mengerti sampai tepat sebelum kata `ORDER`. Jadi yang bermasalah biasanya **sebelum** kata itu, di sini `AND` yang tidak punya lanjutan.

| Pesan | Artinya | Yang biasanya menolong |
|---|---|---|
| `near "X": syntax error` | Susunannya tidak dikenali | Periksa kata tepat sebelum X: koma, kurung, `END` |
| `incomplete input` | Query terputus | Ada kurung atau kutip yang belum ditutup |
| `unrecognized token` | Ada tanda yang asing | Kutip melengkung hasil salinan dari Word, atau kutip yang tidak ditutup |
| `no such table: X` | Tabelnya tidak ada | Cek ejaan, atau kamu membuka berkas database yang salah |
| `no such column: X` | Kolomnya tidak ada | Cek ejaan. Kalau maksudmu teks, beri kutip tunggal. |
| `ambiguous column name: X` | Kolomnya ada di dua tabel | Tulis `tabel.kolom` |
| `misuse of aggregate` | Agregat dipakai di `WHERE` | Pindahkan ke `HAVING` |
| `UNIQUE constraint failed` | Nilainya sudah ada | Pakai nilai lain, atau `ON CONFLICT` |
| `NOT NULL constraint failed` | Kolom wajib kosong | Isi kolomnya |
| `CHECK constraint failed` | Nilainya di luar aturan | Baca syarat yang disebut di pesannya |
| `FOREIGN KEY constraint failed` | Baris yang ditunjuk tidak ada, atau masih ada yang menunjuk ke baris yang dihapus | Saat menambah, isi yang ditunjuk dulu. Saat menghapus, hapus yang menunjuk dulu. |

### Kalau tidak ada error, tetapi hasilnya salah

Ini lebih sulit ditemukan, karena tidak ada pesan yang memperingatkanmu. Periksa dengan urutan ini:

- Hitung barisnya dengan `COUNT(*)`. Lebih banyak dari perkiraan berarti `JOIN`-nya menggandakan baris. Lebih sedikit berarti ada yang terbuang.
- Curigai `NULL` di kolom yang dipakai di `WHERE`, `JOIN`, dan `NOT IN`.
- Ganti `SELECT` menjadi `SELECT *` dan lihat baris mentahnya sebelum dijumlahkan.
- Ambil satu contoh kecil, misalnya satu pesanan, lalu hitung sendiri di kertas.

## dialek | Beda logat: SQLite, PostgreSQL, MySQL

Dasar SQL sama di mana-mana. Yang berbeda sebagian besar ada di tabel ini.

| Mau apa | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Nomor otomatis | `INTEGER PRIMARY KEY` | `GENERATED ALWAYS AS IDENTITY` | `AUTO_INCREMENT` |
| Menyambung teks | `a \|\| b` | `a \|\| b` | `CONCAT(a, b)` |
| `7 / 2` | 3 | 3 | 3.5 |
| `LIKE` membedakan huruf besar | Tidak | Ya, pakai `ILIKE` | Biasanya tidak |
| Teks dalam kutip ganda | Kadang diterima | Ditolak | Diterima |
| Tanggal hari ini | `date('now')` | `CURRENT_DATE` | `CURDATE()` |
| Menggabungkan nama per kelompok | `group_concat(a, ', ')` | `string_agg(a, ', ')` | `GROUP_CONCAT(a SEPARATOR ', ')` |
| Kalau data bentrok | `ON CONFLICT` | `ON CONFLICT` | `ON DUPLICATE KEY UPDATE` |
| `RETURNING` | Ada | Ada | Tidak ada |
| `FULL JOIN` | Ada sejak 3.39 | Ada | Tidak ada |
| Tipe dijaga ketat | Hanya dengan `STRICT` | Ya | Ya |
| Foreign key diperiksa | Harus dinyalakan | Ya | Ya |
| Akun dan izin | Tidak ada | `GRANT` | `GRANT` |

### Mana yang dipakai?

- **SQLite** untuk belajar, aplikasi di HP atau desktop, dan situs kecil. Databasenya satu berkas, tanpa server. **Server** adalah program yang terus menyala dan melayani banyak komputer sekaligus.
- **PostgreSQL** untuk aplikasi baru yang dipakai banyak orang. Fiturnya paling lengkap di antara ketiganya.
- **MySQL** kalau tempat kerja atau penyedia hosting-mu sudah memakainya.

## contekan | Contekan

Buka bagian ini saat lupa cara menulis sesuatu.

| Mau apa | Tulis |
|---|---|
| Semua kolom | `SELECT * FROM produk;` |
| Beberapa kolom | `SELECT nama, harga FROM produk;` |
| Menyaring | `WHERE harga > 20000 AND stok > 0` |
| Salah satu dari daftar | `WHERE kota IN ('Bandung', 'Malang')` |
| Mengandung teks | `WHERE nama LIKE '%kopi%'` |
| Yang kosong | `WHERE email IS NULL` |
| Nilai cadangan | `COALESCE(email, 'belum ada')` |
| Mengurutkan dan mengambil 3 | `ORDER BY harga DESC LIMIT 3` |
| Tanpa kembaran | `SELECT DISTINCT kota FROM pelanggan;` |
| Label menurut syarat | `CASE WHEN stok = 0 THEN 'habis' ELSE 'ada' END` |
| Rekap per kelompok | `SELECT kota, COUNT(*) FROM pelanggan GROUP BY kota` |
| Menyaring kelompok | `HAVING COUNT(*) >= 2` |
| Yang berpasangan saja | `FROM a JOIN b ON b.a_id = a.id` |
| Semua dari kiri | `FROM a LEFT JOIN b ON b.a_id = a.id` |
| Yang tidak punya pasangan | `LEFT JOIN` ditambah `WHERE b.id IS NULL` |
| Langkah bernama | `WITH nama AS (SELECT ...) SELECT ... FROM nama` |
| Peringkat | `RANK() OVER (ORDER BY total DESC)` |
| Total berjalan | `SUM(total) OVER (ORDER BY tanggal)` |

| Mengubah data | Tulis |
|---|---|
| Menambah | `INSERT INTO kategori (nama) VALUES ('Sirup');` |
| Mengubah | `UPDATE produk SET stok = 5 WHERE id = 8;` |
| Menghapus | `DELETE FROM pelanggan WHERE id = 8;` |
| Membungkus beberapa langkah | `BEGIN;` ... `COMMIT;` atau `ROLLBACK;` |
| Membuat tabel | `CREATE TABLE t (id INTEGER PRIMARY KEY, nama TEXT NOT NULL);` |
| Menambah kolom | `ALTER TABLE t ADD COLUMN catatan TEXT;` |
| Membuat index | `CREATE INDEX idx_t_nama ON t (nama);` |
| Melihat rencana | `EXPLAIN QUERY PLAN SELECT ...` |

Urutan menulis bagian-bagian query:

```text
WITH ... AS ( ... )
SELECT   kolom
FROM     tabel
JOIN     tabel lain ON syarat bertemu
WHERE    syarat baris
GROUP BY kelompok
HAVING   syarat kelompok
ORDER BY urutan
LIMIT    jumlah
```

| Perintah di `sqlite3` | Gunanya |
|---|---|
| `.tables` | Daftar tabel |
| `.schema produk` | Perintah pembuat tabel produk |
| `.mode box` | Menampilkan hasil dalam kotak |
| `.read berkas.sql` | Menjalankan isi berkas |
| `.backup cadangan.db` | Membuat cadangan |
| `.quit` | Keluar |

## glosarium | Glosarium

Istilah database hampir selalu berbahasa Inggris, jadi ada baiknya kamu hafal bentuk aslinya.

| Istilah | Artinya |
|---|---|
| Aggregate | Fungsi yang meringkas banyak baris menjadi satu nilai |
| Alias | Nama pengganti untuk kolom atau tabel, ditulis dengan `AS` |
| Backup | Salinan cadangan |
| Column | Kolom, satu jenis keterangan |
| Commit | Menyimpan perubahan transaksi secara permanen |
| Constraint | Aturan yang dijaga database |
| CTE | Langkah bernama di dalam query, ditulis dengan `WITH` |
| Database | Tempat menyimpan data yang tersusun |
| Dialect | Variasi SQL di setiap database |
| Foreign key | Kolom yang menunjuk ke baris di tabel lain |
| Function | Pengolah nilai, misalnya `UPPER` |
| Index | Daftar terurut supaya pencarian cepat |
| Injection | Serangan yang menyisipkan perintah lewat ketikan pengguna |
| Join | Menggabungkan baris dari beberapa tabel |
| Many-to-many | Hubungan banyak ke banyak, memakai tabel perantara |
| Normalization | Memecah tabel supaya setiap fakta tersimpan sekali |
| NULL | Tanda bahwa nilainya tidak diketahui |
| Parameter | Tempat kosong di query yang nilainya dikirim terpisah |
| Primary key | Pengenal unik setiap baris |
| Query | Perintah atau pertanyaan yang ditulis dengan SQL |
| Query plan | Cara yang dipilih database untuk mengerjakan query |
| Record | Sebutan lain untuk baris |
| Recursive | Memanggil dirinya sendiri |
| Rollback | Membatalkan transaksi |
| Row | Baris, satu data utuh |
| Schema | Rancangan tabel dan hubungannya |
| Subquery | Query di dalam query |
| Table | Tabel |
| Transaction | Beberapa perintah yang berhasil atau batal bersama |
| Trigger | Perintah yang berjalan otomatis saat data berubah |
| Upsert | Menambah, atau memperbarui kalau sudah ada |
| View | Query yang disimpan dengan nama |
| Window function | Fungsi yang menghitung dari beberapa baris tanpa meringkasnya |

## lanjut | Setelah ini

Pilih satu sumber saja dulu, lalu kerjakan satu proyek sambil jalan.

| Sumber | Cocok untuk |
|---|---|
| [SQLBolt](https://sqlbolt.com) | Latihan singkat di browser untuk mengulang dasar |
| [PostgreSQL Exercises](https://pgexercises.com) | Soal bertingkat dengan satu database contoh |
| [Tutorial PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html) | Pindah dari SQLite ke PostgreSQL |
| [Dokumentasi SQLite](https://sqlite.org/lang.html) | Mencari aturan penulisan setiap perintah |
| [Use The Index, Luke](https://use-the-index-luke.com) | Memahami index lebih dalam |

Sumber di atas berbahasa Inggris. Ide proyek berikutnya menurut minat:

- **Catatan pribadi:** pengeluaran bulanan, koleksi buku, atau catatan olahraga. Mulai dari dua atau tiga tabel.
- **Analisis data:** ubah berkas CSV, yaitu tabel yang disimpan sebagai teks dengan pemisah koma, menjadi tabel database dengan `.mode csv` dan `.import` di `sqlite3`, lalu jawab lima pertanyaan tentang isinya.
- **Aplikasi:** sambungkan SQLite ke Python, JavaScript, atau bahasa lain yang kamu suka. Selalu pakai parameter.

Topik lanjutan yang belum dibahas di sini: data JSON di dalam kolom, pencarian kata di teks panjang (*full-text search*), pengaturan transaksi yang berjalan bersamaan (*isolation level*), dan penyalinan database ke beberapa komputer (*replication*). Cari saat kamu memang membutuhkannya.

Sebelum lanjut, coba jawab tanpa membuka catatan. Kalau ada yang macet, kembali ke babnya:

- Kenapa `= NULL` tidak pernah menemukan apa pun?
- Apa beda `WHERE` dan `HAVING`?
- Kapan memakai `LEFT JOIN`, dan di mana syarat tentang tabel kanan ditulis?
- Apa yang terjadi kalau `UPDATE` dijalankan tanpa `WHERE`?
- Kenapa ketikan pengguna tidak boleh ditempel ke dalam query?

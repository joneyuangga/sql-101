# Mengubah data

## ubah | Bab 15. INSERT, UPDATE, DELETE

:: Di bab ini
- Menambah, mengubah, dan menghapus baris
- Memeriksa dulu sebelum mengubah
- Menangani data yang sudah ada

Sejauh ini kamu hanya membaca. Mulai bab ini isi tabel benar-benar berubah. Di halaman ini aman, karena setiap contoh memakai salinan database yang baru. Di database sungguhan, yang terhapus belum tentu bisa kembali.

### Menambah baris

```sql
INSERT INTO pelanggan (nama, kota, tanggal_daftar)
VALUES ('Indah Permata', 'Semarang', '2026-06-25');

SELECT * FROM pelanggan WHERE nama = 'Indah Permata';
```

- Sebutkan kolomnya, lalu nilainya dengan urutan yang sama.
- Nama kolom boleh tidak ditulis kalau **semua** kolom diisi berurutan. Lebih aman tetap ditulis, supaya query-nya tidak rusak saat ada kolom baru.
- `id` tidak perlu diisi. SQLite memberinya nomor berikutnya.
- `email` tidak disebut, jadi isinya `NULL`.

Beberapa baris sekaligus dipisahkan koma:

```sql
INSERT INTO produk (nama, kategori_id, harga, stok)
VALUES
  ('Teh Rosela', 2, 28000, 20),
  ('Kopi Flores', 1, 88000, 10);

SELECT id, nama, harga FROM produk WHERE id > 12;
```

### Mengubah baris

```sql
UPDATE produk
SET stok = stok + 30
WHERE nama = 'Cokelat Batang';

SELECT nama, stok FROM produk WHERE id = 8;
```

`SET` menyebut kolom yang diubah. Nilai barunya boleh dihitung dari nilai lama. Beberapa kolom dipisahkan koma, misalnya `SET harga = 27000, stok = 30`.

### Menghapus baris

```sql
DELETE FROM pelanggan
WHERE id = 8;

SELECT COUNT(*) AS sisa FROM pelanggan;
```

`DELETE` menghapus seluruh baris. Untuk mengosongkan satu kolom saja, pakai `UPDATE ... SET email = NULL`.

### Tanpa WHERE, semuanya kena

```sql
UPDATE produk
SET harga = 1000;

SELECT nama, harga FROM produk LIMIT 4;
```

Perhatikan tulisan `UPDATE: 12 baris`. Semua harga sekarang 1000, dan tidak ada pertanyaan "apakah kamu yakin?".

Biasakan menulis `SELECT` dulu dengan `WHERE` yang sama. Kalau barisnya sudah tepat, salin `WHERE`-nya ke `UPDATE` atau `DELETE`. Misalnya sebelum menambah stok barang yang habis:

```sql
SELECT id, nama, stok
FROM produk
WHERE stok = 0;
```

Yang muncul hanya Cokelat Batang, sesuai maksudmu. Baru tulis `UPDATE produk SET stok = 30 WHERE stok = 0;`.

### Melihat hasil perubahan dengan RETURNING

`RETURNING` menampilkan baris yang baru saja diubah, jadi kamu tidak perlu menulis `SELECT` setelahnya:

```sql
UPDATE produk
SET harga = harga + 2000
WHERE kategori_id = 2
RETURNING nama, harga;
```

PostgreSQL dan SQLite mendukungnya. MySQL tidak.

### Kalau datanya sudah ada

Kategori Teh sudah terdaftar, dan namanya harus unik. Dengan `ON CONFLICT` kamu menentukan apa yang terjadi kalau bentrok. Di dalam kurungnya ditulis kolom unik yang diperiksa, di sini `nama`:

```sql
INSERT INTO kategori (nama)
VALUES ('Teh'), ('Sirup')
ON CONFLICT (nama) DO NOTHING;

SELECT * FROM kategori;
```

`DO NOTHING` melewati yang bentrok. `DO UPDATE` memperbaruinya, dan `excluded` berisi nilai yang tadinya mau dimasukkan. Pola ini disebut *upsert*.

```sql
INSERT INTO produk (id, nama, harga, stok)
VALUES (4, 'Teh Melati', 16000, 25)
ON CONFLICT (id) DO UPDATE
SET harga = excluded.harga,
    stok  = stok + excluded.stok;

SELECT id, nama, harga, stok FROM produk WHERE id = 4;
```

Produk nomor 4 sudah ada, jadi yang terjadi adalah pembaruan. Harganya diganti menjadi 16000. Stoknya dijumlahkan: 60 yang lama ditambah 25 dari `excluded.stok` menjadi 85.

Di MySQL tulisannya `ON DUPLICATE KEY UPDATE`.

### Mengisi tabel dari query

`INSERT` boleh diikuti `SELECT` sebagai pengganti `VALUES`:

```sql
CREATE TABLE arsip_pesanan (id INTEGER, tanggal TEXT);

INSERT INTO arsip_pesanan (id, tanggal)
SELECT id, tanggal
FROM pesanan
WHERE tanggal < '2026-05-01';

SELECT * FROM arsip_pesanan;
```

### Yang sering keliru

Data yang masih ditunjuk baris lain tidak bisa dihapus:

```gagal FOREIGN KEY constraint failed
DELETE FROM pelanggan
WHERE id = 1;
```

Ani masih punya pesanan. Hapus pesanannya dulu, atau lebih baik jangan dihapus. Banyak aplikasi cukup menandainya tidak aktif supaya riwayatnya tetap utuh.

| Yang muncul | Penyebab dan solusinya |
|---|---|
| `NOT NULL constraint failed: pelanggan.kota` | Kolom wajib belum diisi. |
| `UNIQUE constraint failed: pelanggan.email` | Emailnya sudah dipakai orang lain. |
| `CHECK constraint failed` | Nilainya melanggar aturan tabel, misalnya stok jadi minus. |
| `2 values for 3 columns` | Jumlah nilai tidak sama dengan jumlah kolom. |

?> Naikkan harga semua produk kategori 3 sebesar 1000, lalu tampilkan `nama` dan `harga` produk kategori 3 menurut `id`.

<details><summary>Lihat jawaban</summary>

```sql
UPDATE produk
SET harga = harga + 1000
WHERE kategori_id = 3;

SELECT nama, harga
FROM produk
WHERE kategori_id = 3
ORDER BY id;
```

</details>

?> Tambahkan kategori bernama `Sirup`, lalu tampilkan semua nama kategori menurut abjad.

<details><summary>Lihat jawaban</summary>

```sql
INSERT INTO kategori (nama)
VALUES ('Sirup');

SELECT nama
FROM kategori
ORDER BY nama;
```

</details>

?? Apa yang sebaiknya dilakukan sebelum menjalankan `DELETE`?
(x) Menjalankan `SELECT` dengan `WHERE` yang sama | Benar. Kamu melihat persis baris mana yang akan hilang.
( ) Menambahkan `LIMIT` | `LIMIT` di `DELETE` tidak didukung di banyak database, dan tidak memastikan barisnya tepat.
( ) Menghapus `WHERE` supaya cepat | Itu menghapus semua baris.

:: Ringkasan
- `INSERT INTO ... VALUES`, `UPDATE ... SET ... WHERE`, `DELETE FROM ... WHERE`.
- `UPDATE` dan `DELETE` tanpa `WHERE` mengenai semua baris.
- Coba dengan `SELECT` dulu.
- `ON CONFLICT` mengatur data yang bentrok.

## tabel | Bab 16. Membuat tabel

:: Di bab ini
- Membuat tabel dengan CREATE TABLE
- Memilih tipe data
- Menjaga data dengan constraint

```sql
CREATE TABLE ulasan (
  id        INTEGER PRIMARY KEY,
  produk_id INTEGER NOT NULL REFERENCES produk(id),
  bintang   INTEGER NOT NULL CHECK (bintang BETWEEN 1 AND 5),
  isi       TEXT,
  dibuat    TEXT NOT NULL DEFAULT '2026-06-25'
);

INSERT INTO ulasan (produk_id, bintang, isi)
VALUES (1, 5, 'Harum sekali');

SELECT * FROM ulasan;
```

Setiap baris di dalam kurung menjelaskan satu kolom: namanya, tipenya, lalu aturannya. Ambil contoh kolom `bintang`: isinya bilangan bulat (`INTEGER`), wajib diisi (`NOT NULL`), dan harus antara 1 dan 5 (`CHECK`).

Kolom `dibuat` tidak ikut diisi, jadi memakai nilai bawaan dari `DEFAULT`. Di sini tanggalnya dibuat tetap supaya hasil contohnya selalu sama. Di tabel sungguhan, tulis `DEFAULT CURRENT_DATE` supaya terisi tanggal hari itu.

### Tipe data

| Isi | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Bilangan bulat | `INTEGER` | `INTEGER`, `BIGINT` | `INT`, `BIGINT` |
| Desimal kira-kira | `REAL` | `DOUBLE PRECISION` | `DOUBLE` |
| Desimal tepat | tidak ada | `NUMERIC(12,2)` | `DECIMAL(12,2)` |
| Teks | `TEXT` | `TEXT`, `VARCHAR(100)` | `TEXT`, `VARCHAR(100)` |
| Tanggal | `TEXT` | `DATE`, `TIMESTAMP` | `DATE`, `DATETIME` |
| Benar atau salah | `INTEGER` berisi 0 atau 1 | `BOOLEAN` | `BOOLEAN` |

`VARCHAR(100)` berarti teks paling panjang 100 huruf. `NUMERIC(12,2)` berarti paling banyak 12 angka, dan 2 di antaranya di belakang koma.

Jangan simpan uang sebagai desimal kira-kira. Komputer tidak bisa menyimpan 0.1 dengan tepat:

```sql
SELECT
  0.1 + 0.2       AS tampak_benar,
  0.1 + 0.2 = 0.3 AS sama;
```

Nilainya terlihat 0.3, tetapi saat dibandingkan jawabannya 0, alias tidak sama. Simpan rupiah sebagai bilangan bulat, atau pakai `NUMERIC` di PostgreSQL.

Nomor telepon dan kode pos disimpan sebagai teks, karena angka 0 di depannya akan hilang kalau disimpan sebagai angka.

### Aturan kolom (constraint)

**Constraint** adalah aturan yang dijaga oleh database, siapa pun yang mengisi datanya.

| Constraint | Artinya |
|---|---|
| `PRIMARY KEY` | Pengenal baris, unik |
| `NOT NULL` | Wajib diisi |
| `UNIQUE` | Tidak boleh ada yang sama |
| `DEFAULT nilai` | Nilai yang dipakai kalau tidak diisi |
| `CHECK (syarat)` | Isinya harus memenuhi syarat |
| `REFERENCES tabel(kolom)` | Harus menunjuk ke baris yang ada |

Aturan ini langsung bekerja:

```gagal CHECK constraint failed
UPDATE produk
SET stok = -5
WHERE id = 1;
```

Lebih baik database menolaknya sekarang daripada berbulan-bulan kemudian kamu baru sadar ada stok yang minus.

### Kalau yang ditunjuk dihapus

Baris yang ditunjuk disebut **induk**, dan baris yang menunjuk disebut **anak**. Di contoh ini, album adalah induk dan foto adalah anaknya. `REFERENCES` boleh diberi aturan tambahan tentang apa yang terjadi saat induknya dihapus:

- Tanpa aturan tambahan, penghapusannya ditolak.
- `ON DELETE CASCADE` ikut menghapus anaknya.
- `ON DELETE SET NULL` mengosongkan penunjuknya.

```sql
CREATE TABLE album (id INTEGER PRIMARY KEY, judul TEXT);
CREATE TABLE foto (
  id       INTEGER PRIMARY KEY,
  album_id INTEGER REFERENCES album(id) ON DELETE CASCADE
);
INSERT INTO album (id, judul) VALUES (1, 'Liburan');
INSERT INTO foto (album_id) VALUES (1), (1), (1);

DELETE FROM album WHERE id = 1;

SELECT COUNT(*) AS sisa_foto FROM foto;
```

Yang dihapus hanya albumnya, tetapi ketiga fotonya ikut hilang. Pakai `CASCADE` hanya kalau anaknya memang tidak berarti tanpa induknya.

### SQLite longgar soal tipe

SQLite menerima teks di kolom angka tanpa protes:

```sql
CREATE TABLE coba (jumlah INTEGER);
INSERT INTO coba VALUES (5), ('lima');
SELECT jumlah, typeof(jumlah) AS tipe FROM coba;
```

Fungsi `typeof` menunjukkan tipe yang benar-benar tersimpan. Kata `lima` masuk sebagai teks ke kolom yang seharusnya angka.

Tambahkan `STRICT` di akhir supaya tipenya benar-benar dijaga. PostgreSQL dan MySQL sudah ketat sejak awal.

```gagal cannot store TEXT value in INTEGER column
CREATE TABLE coba (jumlah INTEGER) STRICT;
INSERT INTO coba VALUES ('lima');
```

### Mengubah dan menghapus tabel

```sql
ALTER TABLE pelanggan ADD COLUMN telepon TEXT;
ALTER TABLE pelanggan RENAME COLUMN kota TO kota_asal;

SELECT nama, kota_asal, telepon FROM pelanggan LIMIT 2;
```

`DROP TABLE nama_tabel;` menghapus tabel beserta seluruh isinya. `CREATE TABLE IF NOT EXISTS` membuat tabel hanya kalau belum ada, jadi aman dijalankan berulang.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `near ")": syntax error` | Ada koma setelah kolom terakhir. |
| `table ulasan already exists` | Tabelnya sudah ada. Pakai `IF NOT EXISTS`, atau hapus dulu. |
| `Cannot add a NOT NULL column with default value NULL` | Baris lama tidak punya isinya. Beri `DEFAULT`. |
| Nama tabel kadang tunggal kadang jamak | Pilih satu gaya. Panduan ini memakai bentuk tunggal. |

?> Buat tabel `pemasok` dengan kolom `id` sebagai primary key, `nama` yang wajib diisi, dan `kota` yang nilai bawaannya `'Bandung'`. Tambahkan pemasok bernama `Kebun Rakyat` tanpa menyebut kotanya, lalu tampilkan `nama` dan `kota` dari tabel itu.

<details><summary>Lihat jawaban</summary>

```sql
CREATE TABLE pemasok (
  id   INTEGER PRIMARY KEY,
  nama TEXT NOT NULL,
  kota TEXT NOT NULL DEFAULT 'Bandung'
);

INSERT INTO pemasok (nama)
VALUES ('Kebun Rakyat');

SELECT nama, kota FROM pemasok;
```

</details>

?? Tipe apa yang cocok untuk nomor telepon `081234567890`?
( ) `INTEGER` | Angka 0 di depan akan hilang, dan nomor telepon tidak pernah dijumlahkan.
( ) `REAL` | Lebih buruk lagi. Angkanya bisa dibulatkan.
(x) `TEXT` | Benar. Kalau tidak dipakai berhitung, simpan sebagai teks.

:: Ringkasan
- `CREATE TABLE` menentukan kolom, tipe, dan aturannya.
- Uang disimpan sebagai bilangan bulat atau desimal tepat.
- Constraint menjaga data dari semua arah.
- `STRICT` membuat SQLite memeriksa tipe.

## normalisasi | Bab 17. Normalisasi: merapikan rancangan

:: Di bab ini
- Mengenali tabel yang rancangannya bermasalah
- Memecah tabel dengan tiga pertanyaan
- Tahu kapan boleh menyimpan data dobel

**Normalisasi** adalah memecah tabel sampai setiap fakta hanya tersimpan di satu tempat. Istilahnya menakutkan, tetapi kamu sudah melihat hasilnya: Toko Senja sudah ternormalisasi.

### Tabel yang bermasalah

Seandainya semua dicatat di satu tabel, bentuknya begini:

```sql
CREATE TABLE catatan (
  pesanan INTEGER, pembeli TEXT, kota TEXT, barang TEXT
);
INSERT INTO catatan VALUES
  (101, 'Ani', 'Bandung', 'Kopi Gayo, Teh Melati'),
  (102, 'Budi', 'Jakarta', 'Kopi Susu, Keripik'),
  (103, 'Ani', 'Bandung', 'Gelas Keramik');

UPDATE catatan SET kota = 'Bogor' WHERE pesanan = 103;

SELECT DISTINCT pembeli, kota
FROM catatan
WHERE pembeli = 'Ani';
```

Sekarang Ani tinggal di dua kota. Kesalahan ini terjadi karena faktanya tersimpan dua kali dan hanya satu yang diperbarui. Masalah lainnya:

- Pelanggan baru tidak bisa dicatat sebelum ia memesan.
- Kalau pesanan 102 dihapus, data Budi ikut hilang.
- Pertanyaan "berapa kali Kopi Gayo terjual?" sulit dijawab, karena beberapa barang digabung dalam satu kolom.

@@VIDEO normal | Animasi: tabel dengan nama dan kota berulang dipecah menjadi tabel pelanggan dan pesanan | Nama dan kota Ani yang tadinya tertulis dua kali cukup disimpan sekali. Pesanannya hanya mencatat nomor Ani.

### Tiga pertanyaan

Para perancang database menyebutnya bentuk normal pertama, kedua, dan ketiga. Dalam bahasa sehari-hari:

| Pertanyaan | Kalau jawabannya ya |
|---|---|
| Ada kolom yang berisi beberapa nilai sekaligus? | Pecah menjadi beberapa baris |
| Ada kolom yang hanya bergantung pada sebagian kunci? | Pindahkan ke tabel milik bagian itu |
| Ada kolom yang bergantung pada kolom lain, bukan pada kuncinya? | Buat tabel baru untuk kolom itu |

"Bergantung" di sini artinya bisa dipastikan. Kalau kamu tahu nomor produknya, kamu pasti tahu namanya, jadi nama produk bergantung pada nomor produk.

Contoh pertanyaan pertama: kolom `barang` di tabel `catatan` berisi `Kopi Gayo, Teh Melati`. Pecah menjadi dua baris, satu untuk setiap barang.

Contoh pertanyaan kedua: di `item_pesanan` kuncinya pasangan pesanan dan produk. Nama produk hanya bergantung pada produknya, jadi tempatnya di `produk`.

Contoh pertanyaan ketiga: di tabel pesanan, kota bergantung pada pembelinya, bukan pada nomor pesanannya. Jadi kota pindah ke `pelanggan`.

### Memecah tabel yang sudah terisi

Pemecahannya bisa dikerjakan dengan SQL. Ambil pembeli yang unik, lalu ganti namanya dengan nomor:

```sql
CREATE TABLE catatan (pesanan INTEGER, pembeli TEXT, kota TEXT);
INSERT INTO catatan VALUES
  (101, 'Ani', 'Bandung'),
  (102, 'Budi', 'Jakarta'),
  (103, 'Ani', 'Bandung');

CREATE TABLE orang (
  id INTEGER PRIMARY KEY, nama TEXT, kota TEXT
);
INSERT INTO orang (nama, kota)
SELECT DISTINCT pembeli, kota FROM catatan ORDER BY pembeli;

SELECT c.pesanan, o.id AS orang_id
FROM catatan c
JOIN orang o ON o.nama = c.pembeli AND o.kota = c.kota
ORDER BY c.pesanan;
```

`SELECT DISTINCT` mengambil Ani sekali saja, lalu tabel `orang` memberinya nomor 1. `JOIN` di akhir mencocokkan nama dan kota untuk menukar tulisan `Ani` dengan nomor itu. Hasilnya adalah isi tabel pesanan yang baru: pesanan 101 dan 103 sama-sama menunjuk ke orang nomor 1.

### Kapan data dobel dibolehkan

Lihat `item_pesanan.harga`. Harga juga ada di `produk`, jadi sekilas ini dobel. Sebenarnya keduanya fakta yang berbeda: yang satu harga **sekarang**, yang lain harga **saat dibeli**. Kalau kolom itu tidak ada, struk lama ikut berubah setiap kali harga naik.

```sql
SELECT ip.pesanan_id, ip.harga AS saat_dibeli, p.harga AS sekarang
FROM item_pesanan ip
JOIN produk p ON p.id = ip.produk_id
WHERE ip.harga <> p.harga;
```

Ada juga yang sengaja menyimpan data dobel supaya laporan lebih cepat. Lakukan itu hanya setelah terbukti lambat, dan pastikan ada yang memperbaruinya.

### Yang sering keliru

| Rancangan | Masalahnya |
|---|---|
| Kolom `telepon1`, `telepon2`, `telepon3` | Yang keempat tidak punya tempat. Buat tabel `telepon`. |
| Tabel `penjualan_april`, `penjualan_mei` | Setiap bulan harus membuat tabel baru. Pakai satu tabel dengan kolom tanggal. |
| Kolom `umur` | Berubah setiap tahun. Simpan tanggal lahir. |
| Kolom `total` di `pesanan` | Bisa berbeda dari jumlah itemnya. Hitung saat diperlukan. |

?- Sebuah perpustakaan mencatat peminjaman di satu tabel: `nama_anggota`, `alamat`, `judul_buku`, `pengarang`, `tanggal_pinjam`. Pecah menjadi beberapa tabel. Tulis nama tabel dan kolomnya di kertas sebelum melihat jawaban.

<details><summary>Lihat jawaban</summary>

```sql
CREATE TABLE anggota (
  id     INTEGER PRIMARY KEY,
  nama   TEXT NOT NULL,
  alamat TEXT
);
CREATE TABLE buku (
  id        INTEGER PRIMARY KEY,
  judul     TEXT NOT NULL,
  pengarang TEXT NOT NULL
);
CREATE TABLE peminjaman (
  id             INTEGER PRIMARY KEY,
  anggota_id     INTEGER NOT NULL REFERENCES anggota(id),
  buku_id        INTEGER NOT NULL REFERENCES buku(id),
  tanggal_pinjam TEXT NOT NULL
);
```

Kalau satu buku bisa ditulis beberapa pengarang, `pengarang` juga menjadi tabel sendiri dengan tabel perantara.

</details>

?? Kenapa `kota` disimpan di `pelanggan`, bukan di `pesanan`?
( ) Supaya query lebih pendek | Justru query-nya butuh `JOIN`.
(x) Karena kota adalah keterangan tentang orangnya, bukan tentang pesanannya | Benar. Saat orangnya pindah, cukup satu baris yang diubah.
( ) Karena `pesanan` sudah terlalu banyak kolom | Jumlah kolom bukan alasannya.

:: Ringkasan
- Simpan setiap fakta di satu tempat.
- Satu kolom berisi satu nilai.
- Harga saat dibeli dan harga sekarang adalah dua fakta berbeda.

## transaksi | Bab 18. Transaksi: semua atau tidak sama sekali

:: Di bab ini
- Mengelompokkan beberapa perubahan jadi satu
- Membatalkan perubahan yang belum selesai
- Tahu arti ACID

Mencatat penjualan butuh beberapa langkah: buat pesanan, isi barangnya, kurangi stok. Bagaimana kalau listrik padam setelah langkah kedua? Pesanan tercatat, tetapi stoknya masih utuh.

**Transaksi** membungkus beberapa perintah menjadi satu paket. Semuanya berhasil, atau semuanya batal.

```sql
BEGIN;

INSERT INTO pesanan (id, pelanggan_id, tanggal)
VALUES (113, 5, '2026-06-25');

INSERT INTO item_pesanan (pesanan_id, produk_id, jumlah, harga)
VALUES (113, 2, 1, 95000);

UPDATE produk
SET stok = stok - 1
WHERE id = 2;

COMMIT;

SELECT nama, stok FROM produk WHERE id = 2;
```

- `BEGIN` memulai transaksi.
- `COMMIT` menyimpan semuanya secara permanen.
- `ROLLBACK` membatalkan semuanya sejak `BEGIN`.

### Membatalkan dengan ROLLBACK

```sql
BEGIN;

DELETE FROM item_pesanan;
SELECT COUNT(*) AS setelah_dihapus FROM item_pesanan;

ROLLBACK;

SELECT COUNT(*) AS setelah_rollback FROM item_pesanan;
```

Semua baris kembali. Karena itu, perubahan besar sebaiknya dimulai dengan `BEGIN`. Periksa hasilnya, lalu pilih `COMMIT` atau `ROLLBACK`.

@@VIDEO transaksi | Animasi: pesanan tercatat, pengurangan stok gagal, lalu semua perubahan dibatalkan | Langkah kedua gagal karena stoknya tidak cukup. `ROLLBACK` ikut membatalkan langkah pertama, jadi tidak ada data setengah jadi.

### Saat ada langkah yang gagal

Cokelat Batang stoknya 0. Pengurangannya ditolak oleh `CHECK`:

```gagal CHECK constraint failed
BEGIN;

INSERT INTO pesanan (id, pelanggan_id, tanggal)
VALUES (113, 5, '2026-06-25');

UPDATE produk
SET stok = stok - 1
WHERE id = 8;

COMMIT;
```

Di titik ini pesanannya belum permanen, karena `COMMIT` tidak pernah tercapai. Tugas aplikasi adalah menjalankan `ROLLBACK` begitu menerima error. Di SQLite dan MySQL, transaksi tetap terbuka sampai kamu menutupnya. PostgreSQL menolak perintah apa pun sampai ada `ROLLBACK`.

### Tanpa BEGIN

Kalau kamu tidak menulis `BEGIN`, setiap perintah menjadi transaksi kecil sendiri dan langsung tersimpan. Karena itu `DELETE` yang keliru di luar transaksi tidak bisa dibatalkan.

### Empat janji: ACID

| Huruf | Kepanjangan | Janjinya |
|---|---|---|
| A | *Atomicity* | Semua langkah terjadi, atau tidak satu pun |
| C | *Consistency* | Aturan tabel tidak pernah dilanggar |
| I | *Isolation* | Transaksi yang berjalan bersamaan tidak saling melihat pekerjaan yang setengah jadi |
| D | *Durability* | Yang sudah di-`COMMIT` tidak hilang walaupun listrik padam |

### Dua orang membeli barang terakhir

Stok tinggal 1. Dua kasir sama-sama melihat angka itu, lalu keduanya menjual. Supaya tidak terjadi, periksa stok di perintah yang sama dengan pengurangannya.

Database mengerjakan perubahan pada satu baris secara bergiliran. Kasir pertama berhasil, dan stoknya menjadi 0. Saat giliran kasir kedua, keadaannya seperti Cokelat Batang di bawah ini, yang stoknya sudah 0:

```sql
UPDATE produk
SET stok = stok - 1
WHERE id = 8
  AND stok >= 1;
```

Hasilnya `UPDATE: 0 baris`, artinya stok tidak cukup dan tidak ada yang berubah. Aplikasi cukup melihat jumlah baris itu untuk tahu penjualannya berhasil atau tidak.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| Perubahan hilang setelah aplikasi ditutup | `COMMIT` belum dijalankan. |
| `cannot start a transaction within a transaction` | Ada `BEGIN` sebelumnya yang belum ditutup. |
| `database is locked` di SQLite | Ada transaksi lain yang masih menulis. Buat transaksi sesingkat mungkin. |

?> Dalam satu transaksi, ubah status pesanan 110 dan 111 menjadi `selesai`, lalu `COMMIT`. Setelah itu tampilkan jumlah pesanan yang berstatus `selesai`.

<details><summary>Lihat jawaban</summary>

```sql
BEGIN;

UPDATE pesanan
SET status = 'selesai'
WHERE id IN (110, 111);

COMMIT;

SELECT COUNT(*) AS jumlah
FROM pesanan
WHERE status = 'selesai';
```

</details>

?? Kapan perubahan di dalam transaksi menjadi permanen?
( ) Setiap kali satu perintah selesai | Itu yang terjadi tanpa `BEGIN`.
(x) Saat `COMMIT` | Benar. Sebelum itu, `ROLLBACK` masih bisa membatalkan semuanya.
( ) Saat database ditutup | Tidak. Transaksi yang belum di-`COMMIT` justru dibatalkan.

:: Ringkasan
- `BEGIN`, lalu `COMMIT` untuk menyimpan atau `ROLLBACK` untuk membatalkan.
- Pakai transaksi kalau beberapa perubahan harus terjadi bersama.
- Periksa syarat dan ubah data dalam satu perintah.

# Lanjutan

## index | Bab 19. Index dan rencana query

:: Di bab ini
- Tahu kenapa query bisa lambat
- Membuat index
- Membaca rencana kerja database

Bayangkan mencari kata "transaksi" di buku setebal 500 halaman. Tanpa daftar indeks di belakang, kamu membuka halaman satu per satu. Database juga begitu.

**Index** adalah daftar terurut yang menunjuk ke letak barisnya. Karena terurut, yang dicari ketemu dalam beberapa lompatan.

@@VIDEO index | Animasi: tanpa index delapan baris dibaca satu per satu, dengan index yang dicari ketemu dalam tiga langkah | Tanpa index, database membaca dari awal sampai akhir. Dengan daftar terurut, setiap langkah membuang separuh dari sisanya.

### Melihat rencana kerja

`EXPLAIN QUERY PLAN` di depan query menampilkan **cara** database mengerjakannya, tanpa menjalankannya:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM pesanan
WHERE pelanggan_id = 1;
```

Lihat kolom `detail`. `SCAN pesanan` berarti seluruh tabel dibaca.

### Membuat index

```sql
CREATE INDEX idx_pesanan_pelanggan
ON pesanan (pelanggan_id);

EXPLAIN QUERY PLAN
SELECT * FROM pesanan
WHERE pelanggan_id = 1;
```

Sekarang tertulis `SEARCH ... USING INDEX`. Database langsung melompat ke baris yang dicari. Hasil query-nya tetap sama, yang berubah hanya cara mencarinya.

Untuk 12 baris kamu tidak akan merasakan bedanya. Untuk sejuta baris, membaca semuanya butuh sejuta langkah. Pencarian di daftar terurut cukup sekitar 20, karena setiap langkah membuang separuh dari sisanya: sejuta, lima ratus ribu, dua ratus lima puluh ribu, dan seterusnya sampai tinggal satu.

### Kapan membuat index

Index cocok untuk kolom yang sering muncul di `WHERE`, `JOIN ... ON`, dan `ORDER BY`. Primary key dan kolom `UNIQUE` sudah punya index sendiri. Foreign key **tidak** otomatis punya di SQLite dan PostgreSQL, padahal hampir selalu dipakai untuk `JOIN`.

Index juga ada biayanya:

- Memakan tempat penyimpanan.
- Setiap `INSERT`, `UPDATE`, dan `DELETE` harus ikut memperbaruinya.

Jadi jangan membuat index untuk semua kolom. Mulai dari query yang terbukti lambat.

### Index beberapa kolom

```sql
CREATE INDEX idx_status_tanggal
ON pesanan (status, tanggal);

EXPLAIN QUERY PLAN
SELECT id FROM pesanan
WHERE status = 'selesai'
  AND tanggal >= '2026-06-01';
```

Urutan kolomnya penting, seperti buku telepon yang diurutkan menurut nama belakang lalu nama depan. Index ini menolong pencarian menurut status, atau status dan tanggal. Untuk mencari tanggal saja, index ini umumnya tidak menolong.

### Index yang tidak terpakai

```sql
CREATE INDEX idx_tanggal ON pesanan (tanggal);

EXPLAIN QUERY PLAN
SELECT id FROM pesanan
WHERE strftime('%Y-%m', tanggal) = '2026-06';

EXPLAIN QUERY PLAN
SELECT id FROM pesanan
WHERE tanggal >= '2026-06-01'
  AND tanggal < '2026-07-01';
```

Kedua query mencari bulan Juni. Yang pertama membungkus kolomnya dengan fungsi, jadi harus dibaca semua. Tulisannya `SCAN`, walaupun yang dibaca adalah indexnya. Yang kedua membandingkan kolomnya langsung, jadi bisa melompat dengan `SEARCH`.

| Syarat | Index terpakai? |
|---|---|
| `tanggal >= '2026-06-01'` | Ya |
| `nama LIKE '%kopi%'` | Tidak, karena awalnya tidak diketahui |
| `strftime('%m', tanggal) = '06'` | Tidak, kolomnya dibungkus fungsi |
| `harga * 2 > 50000` | Tidak. Tulis `harga > 25000`. |

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| Sudah dibuat index, tetap `SCAN` | Kolomnya dibungkus fungsi, atau tabelnya terlalu kecil. |
| Menambah data jadi lambat | Terlalu banyak index. Hapus yang tidak dipakai dengan `DROP INDEX`. |
| Hanya beberapa query yang lambat | Periksa rencananya satu per satu, jangan menebak. |

Di PostgreSQL dan MySQL perintahnya `EXPLAIN`. Tambahkan `ANALYZE` untuk menjalankannya sekaligus mengukur waktunya.

?> Buat index untuk kolom `kota` di `pelanggan`, lalu tampilkan rencana query untuk mencari semua kolom pelanggan dari Bandung. Beri nama indexnya `idx_kota`.

<details><summary>Lihat jawaban</summary>

```sql
CREATE INDEX idx_kota
ON pelanggan (kota);

EXPLAIN QUERY PLAN
SELECT * FROM pelanggan
WHERE kota = 'Bandung';
```

</details>

?? Kenapa tidak semua kolom diberi index?
( ) Karena SQL membatasi satu index per tabel | Tidak ada batas seperti itu.
(x) Karena setiap index memperlambat penambahan dan perubahan data | Benar. Index juga memakan tempat.
( ) Karena index mengubah hasil query | Tidak. Hasilnya tetap sama.

:: Ringkasan
- Tanpa index, database membaca seluruh tabel.
- `EXPLAIN QUERY PLAN` memperlihatkan `SCAN` atau `SEARCH`.
- Beri index pada kolom yang sering dicari dan foreign key.
- Jangan membungkus kolom dengan fungsi di `WHERE`.

## view | Bab 20. View dan trigger

:: Di bab ini
- Menyimpan query supaya bisa dipakai ulang
- Menjalankan perintah otomatis saat data berubah

### View: query yang diberi nama

Nilai setiap pesanan sering dibutuhkan. Daripada menulis ulang `JOIN`-nya, simpan sebagai **view**:

```sql
CREATE VIEW ringkasan_pesanan AS
SELECT
  ps.id,
  ps.tanggal,
  ps.status,
  COALESCE(pl.nama, 'tanpa akun') AS pembeli,
  SUM(ip.jumlah * ip.harga)       AS total
FROM pesanan ps
LEFT JOIN pelanggan pl ON pl.id = ps.pelanggan_id
JOIN item_pesanan ip   ON ip.pesanan_id = ps.id
GROUP BY ps.id;

SELECT id, pembeli, total
FROM ringkasan_pesanan
WHERE total > 125000;
```

Setelah dibuat, view dipakai seperti tabel. Yang disimpan hanya query-nya, bukan hasilnya, jadi isinya selalu mengikuti data terbaru.

View berguna untuk:

- Menyembunyikan `JOIN` yang rumit.
- Memastikan semua orang memakai rumus omzet yang sama.
- Memperlihatkan sebagian kolom saja, misalnya data pegawai tanpa gaji.

View tidak membuat query lebih cepat, karena query di dalamnya tetap dikerjakan setiap kali. PostgreSQL punya *materialized view* yang menyimpan hasilnya dan diperbarui saat diminta.

### CTE atau view?

CTE hanya berlaku untuk satu query. View tersimpan di database dan bisa dipakai siapa saja. Mulai dari CTE, lalu jadikan view kalau ternyata dipakai berulang.

### Trigger: reaksi otomatis

**Trigger** menjalankan perintah saat baris ditambah, diubah, atau dihapus. Ini mencatat setiap perubahan harga:

```sql
CREATE TABLE riwayat_harga (
  produk_id INTEGER, lama INTEGER, baru INTEGER
);

CREATE TRIGGER catat_harga
AFTER UPDATE OF harga ON produk
WHEN OLD.harga <> NEW.harga
BEGIN
  INSERT INTO riwayat_harga
  VALUES (OLD.id, OLD.harga, NEW.harga);
END;

UPDATE produk SET harga = 98000 WHERE id = 2;
UPDATE produk SET stok = 11 WHERE id = 2;

SELECT * FROM riwayat_harga;
```

Bacanya: "setelah kolom `harga` di `produk` diubah, dan harga lamanya berbeda dari harga barunya, jalankan perintah di antara `BEGIN` dan `END`". `BEGIN` di sini hanya pembuka isi trigger, bukan awal transaksi.

`OLD` berisi baris sebelum diubah, `NEW` sesudahnya. Perubahan stok tidak ikut tercatat, karena trigger ini hanya menunggu kolom `harga`.

Pakai trigger seperlunya. Kerjanya tidak terlihat dari query yang ditulis, jadi orang lain bisa bingung kenapa data berubah sendiri. Cara menulisnya juga berbeda di setiap database.

### Yang sering keliru

```gagal cannot modify
CREATE VIEW produk_murah AS
SELECT id, nama, harga FROM produk WHERE harga < 20000;

UPDATE produk_murah SET harga = 1 WHERE id = 4;
```

View di SQLite hanya bisa dibaca. Ubah tabel aslinya. PostgreSQL dan MySQL mengizinkan perubahan lewat view yang sederhana.

?> Buat view `pegawai_umum` berisi `nama` dan `jabatan` saja, lalu tampilkan seluruh isinya menurut `nama`.

<details><summary>Lihat jawaban</summary>

```sql
CREATE VIEW pegawai_umum AS
SELECT nama, jabatan
FROM pegawai;

SELECT * FROM pegawai_umum
ORDER BY nama;
```

</details>

?? Harga sebuah produk berubah. Apa yang terjadi pada view yang menampilkannya?
( ) View harus dibuat ulang | Tidak. View menyimpan query-nya, bukan hasilnya.
(x) View langsung menampilkan harga baru | Benar. Query di dalamnya dijalankan setiap kali dipakai.
( ) View tetap menampilkan harga lama | Itu sifat *materialized view* sebelum diperbarui.

:: Ringkasan
- View adalah query yang disimpan dengan nama.
- Isinya selalu mengikuti tabel asli, dan kecepatannya sama seperti query biasa.
- Trigger bereaksi otomatis. Pakai seperlunya.

## window | Bab 21. Window function

:: Di bab ini
- Menghitung agregat tanpa meringkas baris
- Membuat peringkat
- Menghitung total berjalan dan membandingkan dengan baris sebelumnya

`GROUP BY` meringkas baris menjadi satu per kelompok. Kadang kamu ingin angkanya **dan** semua barisnya. Untuk itu ada **window function**, yaitu fungsi yang diikuti `OVER`.

```sql
SELECT
  nama,
  kategori_id,
  harga,
  AVG(harga) OVER (PARTITION BY kategori_id)
    AS rata_kategori
FROM produk
WHERE kategori_id IN (1, 2);
```

Kelima baris tetap ada, dan masing-masing membawa rata-rata kelompoknya. `PARTITION BY` membagi kelompok seperti `GROUP BY`, tetapi barisnya tidak dilebur.

*Window* berarti jendela, yaitu baris mana saja yang ikut dihitung. Isi kurung setelah `OVER` yang mengaturnya:

| Tulisan | Baris yang ikut dihitung |
|---|---|
| `OVER ()` | Semua baris hasil |
| `OVER (PARTITION BY kategori_id)` | Baris yang kategorinya sama |
| `OVER (ORDER BY tanggal)` | Dari baris pertama sampai baris ini, menurut tanggal |

### Peringkat

Untuk peringkat, `ORDER BY` di dalam `OVER` menentukan siapa yang nomor satu. Di sini gaji terbesar di atas:

```sql
SELECT
  nama,
  gaji,
  ROW_NUMBER() OVER (ORDER BY gaji DESC, id) AS nomor,
  RANK()       OVER (ORDER BY gaji DESC)     AS peringkat,
  DENSE_RANK() OVER (ORDER BY gaji DESC)     AS padat
FROM pegawai;
```

Umar dan Vina bergaji sama. `ROW_NUMBER` tetap memberi nomor berbeda, sedangkan `RANK` dan `DENSE_RANK` memberi peringkat yang sama. Kalau ada peringkat setelah yang seri, `RANK` melompatinya dan `DENSE_RANK` tidak:

| Nilai | `ROW_NUMBER` | `RANK` | `DENSE_RANK` |
|---|---|---|---|
| 90 | 1 | 1 | 1 |
| 80 | 2 | 2 | 2 |
| 80 | 3 | 2 | 2 |
| 70 | 4 | 4 | 3 |

### Yang teratas di setiap kelompok

Dua produk termahal di setiap kategori. Peringkatnya dihitung dulu di CTE, baru disaring, karena window function tidak boleh dipakai di `WHERE`:

```sql
WITH urutan AS (
  SELECT
    nama, kategori_id, harga,
    ROW_NUMBER() OVER (
      PARTITION BY kategori_id
      ORDER BY harga DESC
    ) AS nomor
  FROM produk
  WHERE kategori_id IS NOT NULL
)
SELECT kategori_id, nama, harga
FROM urutan
WHERE nomor <= 2
ORDER BY kategori_id, nomor;
```

### Total berjalan

Kalau `ORDER BY` ditulis di dalam `OVER`, `SUM` menjumlahkan dari baris pertama sampai baris yang sedang dihitung:

```sql
WITH nilai AS (
  SELECT ps.id, ps.tanggal,
         SUM(ip.jumlah * ip.harga) AS total
  FROM pesanan ps
  JOIN item_pesanan ip ON ip.pesanan_id = ps.id
  WHERE ps.tanggal < '2026-05-01'
  GROUP BY ps.id
)
SELECT
  tanggal,
  total,
  SUM(total) OVER (ORDER BY tanggal) AS berjalan
FROM nilai;
```

@@VIDEO window | Animasi: jendela melebar baris demi baris dan total berjalan bertambah | Jendelanya melebar satu baris setiap kali. Setiap baris mendapat total dari awal sampai dirinya sendiri, dan tidak ada baris yang hilang.

Kalau ada dua baris dengan tanggal yang sama, keduanya mendapat total yang sama. Tambahkan kolom penentu, misalnya `ORDER BY tanggal, id`, supaya dihitung satu per satu.

### Membandingkan dengan baris sebelumnya

`LAG` mengambil nilai dari baris sebelumnya, `LEAD` dari baris sesudahnya:

```sql
WITH bulanan AS (
  SELECT
    strftime('%Y-%m', ps.tanggal) AS bulan,
    SUM(ip.jumlah * ip.harga)     AS omzet
  FROM pesanan ps
  JOIN item_pesanan ip ON ip.pesanan_id = ps.id
  WHERE ps.status <> 'batal'
  GROUP BY bulan
)
SELECT
  bulan,
  omzet,
  omzet - LAG(omzet) OVER (ORDER BY bulan) AS selisih
FROM bulanan;
```

Bulan pertama tidak punya pembanding, jadi selisihnya `NULL`.

### Yang sering keliru

```gagal misuse of window function
SELECT nama, harga
FROM produk
WHERE ROW_NUMBER() OVER (ORDER BY harga) <= 3;
```

Window function dikerjakan setelah `WHERE`. Bungkus dengan CTE seperti contoh di atas.

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| Semua baris mendapat total yang sama | `ORDER BY` di dalam `OVER` tidak ditulis. |
| Urutan hasil berantakan | `ORDER BY` di `OVER` hanya mengatur perhitungan. Tulis juga `ORDER BY` di akhir query. |

?> Tampilkan `nama`, `kota`, dan `urutan` semua pelanggan. `urutan` adalah nomor urut pendaftaran di dalam kotanya masing-masing, mulai dari yang paling awal mendaftar. Urutkan hasil menurut kota, lalu nomor urutnya.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  nama,
  kota,
  ROW_NUMBER() OVER (
    PARTITION BY kota
    ORDER BY tanggal_daftar
  ) AS urutan
FROM pelanggan
ORDER BY kota, urutan;
```

</details>

?? Tabel berisi 12 baris. Berapa baris hasil `SELECT SUM(harga) OVER () FROM produk`?
( ) Satu | Itu yang terjadi tanpa `OVER`.
(x) Dua belas | Benar. Window function tidak meringkas baris.
( ) Sebanyak kategorinya | Tidak. Itu hasil `GROUP BY kategori_id`.

:: Ringkasan
- `OVER` membuat agregat tanpa melebur baris.
- `PARTITION BY` membagi kelompok, `ORDER BY` di dalamnya mengatur urutan hitung.
- `ROW_NUMBER` dan `RANK` untuk peringkat, `LAG` untuk baris sebelumnya.
- Saring hasilnya lewat CTE.

## keamanan | Bab 22. Keamanan

:: Di bab ini
- Melihat bagaimana SQL injection terjadi
- Mencegahnya dengan parameter
- Mengenal kebiasaan aman lainnya

Pengguna biasanya tidak menulis SQL sendiri. Aplikasinya yang menyusun query dari ketikan mereka, dan cara menyusunnya bisa berbahaya. Contoh di bab ini memakai Python, tetapi masalahnya sama di semua bahasa. Kamu tidak perlu bisa Python untuk mengikutinya.

### SQL injection

Aplikasi ini mencari pesanan menurut email, dengan menempelkan ketikan pengguna ke dalam query:

```py
import sqlite3
db = sqlite3.connect("toko.db")

def cari(email):
    # BERBAHAYA: ketikan pengguna menjadi bagian dari SQL
    sql = "SELECT nama FROM pelanggan WHERE email = '" + email + "'"
    print(sql)
    print(db.execute(sql).fetchall())

cari("ani@example.com")
cari("' OR 1=1 --")
```

`connect` membuka database, `execute` menjalankan query, dan `fetchall` mengambil semua barisnya. Baris hasil yang diawali `SELECT` adalah query yang benar-benar dikirim, jadi kamu bisa melihat bentuk akhirnya.

Yang kedua bukan email. Tanda kutip di awalnya menutup teks lebih cepat, lalu `OR 1=1` membuat syaratnya selalu benar. Dua tanda hubung mengubah sisanya menjadi komentar. Akibatnya semua pelanggan bocor.

Serangan ini disebut **SQL injection**. Dengan cara serupa, penyerang bisa masuk tanpa kata sandi atau mengambil isi tabel lain.

### Pencegahannya: parameter

Tulis tanda tanya di tempat nilainya, lalu kirim nilainya terpisah:

```py
import sqlite3
db = sqlite3.connect("toko.db")

def cari(email):
    sql = "SELECT nama FROM pelanggan WHERE email = ?"
    print(db.execute(sql, (email,)).fetchall())

cari("ani@example.com")
cari("' OR 1=1 --")
```

Database menerima query dan nilainya lewat jalan yang berbeda. Ketikan pengguna selalu diperlakukan sebagai teks, seaneh apa pun isinya. Tidak ada pelanggan dengan email `' OR 1=1 --`, jadi hasilnya kosong.

@@VIDEO injeksi | Animasi: ketikan pengguna menyatu dengan query, lalu versi parameter memperlakukannya sebagai satu nilai | Kalau ditempel, ketikan pengguna ikut dibaca sebagai perintah. Dengan parameter, ia tetap menjadi satu nilai yang dibandingkan.

Tanda parameternya bergantung pada bahasa dan pustakanya: `?`, `%s`, `$1`, atau `:nama`. Jangan mengganti cara ini dengan membersihkan tanda kutip sendiri, karena selalu ada celah yang terlewat.

### Nama kolom tidak bisa jadi parameter

Parameter hanya untuk nilai. Kalau pengguna boleh memilih kolom pengurutan, cocokkan pilihannya dengan daftar yang kamu buat sendiri:

```py
import sqlite3
db = sqlite3.connect("toko.db")
boleh = {"nama": "nama", "termurah": "harga"}

def daftar(urut):
    kolom = boleh.get(urut, "nama")
    sql = f"SELECT nama FROM produk ORDER BY {kolom} LIMIT 2"
    print(db.execute(sql).fetchall())

daftar("termurah")
daftar("harga; DROP TABLE produk")
```

Pilihan yang tidak dikenal kembali ke urutan nama.

### Hak akses secukupnya

PostgreSQL dan MySQL punya akun dengan izin masing-masing. Aplikasi laporan cukup diberi izin membaca:

```text
CREATE USER laporan WITH PASSWORD '...';
GRANT SELECT ON pesanan, item_pesanan TO laporan;
```

Kalau akun itu bocor, pencurinya tidak bisa menghapus apa pun. Contoh di atas memakai tulisan PostgreSQL. SQLite tidak punya akun, karena databasenya berupa berkas. Izinnya mengikuti izin berkas di komputermu.

### Kebiasaan lain

- Jangan menyimpan kata sandi apa adanya. Simpan hasil *hash*, yaitu teks acak yang tidak bisa dikembalikan menjadi kata sandi aslinya. Pakai pustaka yang memang dibuat untuk kata sandi, misalnya Argon2 atau bcrypt.
- Buat cadangan secara rutin, lalu coba pulihkan. Cadangan yang belum pernah dicoba belum tentu bisa dipakai. Di `sqlite3`, perintahnya `.backup cadangan.db`.
- Jangan menampilkan pesan error database ke pengguna. Catat untuk dirimu, dan tampilkan pesan umum.
- Jangan mencoba query di database yang sedang dipakai pelanggan. Pakai salinannya.

?? Mana cara yang aman untuk memasukkan ketikan pengguna ke query?
( ) Menghapus semua tanda kutip dari ketikannya | Tidak cukup. Masih banyak cara lain untuk menyisipkan perintah, dan nama seperti Jum'at jadi rusak.
(x) Memakai parameter, misalnya `?` | Benar. Nilainya dikirim terpisah dari perintahnya.
( ) Membatasi panjang ketikan | Tidak. Serangan bisa sangat pendek.

:: Ringkasan
- Jangan pernah menempelkan ketikan pengguna ke dalam teks SQL.
- Pakai parameter untuk nilai, dan daftar pilihan untuk nama kolom.
- Beri izin secukupnya dan simpan cadangan.

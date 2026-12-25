# Menggabungkan data

## agregat | Bab 8. Merangkum dengan GROUP BY

:: Di bab ini
- Menghitung jumlah, total, dan rata-rata
- Membuat rekap per kelompok
- Menyaring kelompok dengan HAVING

Sampai sini, setiap baris tabel menghasilkan satu baris hasil. **Fungsi agregat** lain: banyak baris masuk, satu nilai keluar.

```sql
SELECT
  COUNT(*)   AS jumlah_produk,
  SUM(stok)  AS total_stok,
  AVG(harga) AS rata_harga,
  MIN(harga) AS termurah,
  MAX(harga) AS termahal
FROM produk;
```

Dua belas produk diringkas menjadi satu baris.

### Tiga cara menghitung

```sql
SELECT
  COUNT(*)             AS semua_baris,
  COUNT(email)         AS punya_email,
  COUNT(DISTINCT kota) AS macam_kota
FROM pelanggan;
```

- `COUNT(*)` menghitung baris.
- `COUNT(kolom)` menghitung baris yang kolomnya tidak `NULL`.
- `COUNT(DISTINCT kolom)` menghitung nilai yang berbeda.

Fungsi agregat lain juga melewati `NULL`. Rata-rata dari 10, 20, dan `NULL` adalah 15, karena 30 dibagi 2 nilai yang ada, bukan dibagi 3.

### Mengelompokkan dengan GROUP BY

Berapa pelanggan di setiap kota? `GROUP BY` memisahkan baris ke dalam kelompok, lalu agregatnya dihitung untuk tiap kelompok.

```sql
SELECT kota, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY kota
ORDER BY jumlah DESC, kota;
```

@@VIDEO group | Animasi: enam baris item pesanan terkumpul menurut produknya lalu jumlahnya dijumlahkan | Baris dengan nilai yang sama berkumpul di satu kelompok. Setelah itu `SUM` meringkas setiap kelompok menjadi satu baris.

Penjualan per produk bisa dihitung dari `item_pesanan`. **Omzet** adalah total uang dari penjualan, yaitu jumlah barang dikali harganya:

```sql
SELECT
  produk_id,
  SUM(jumlah)         AS terjual,
  SUM(jumlah * harga) AS omzet
FROM item_pesanan
GROUP BY produk_id
ORDER BY omzet DESC
LIMIT 5;
```

Kita baru punya nomor produknya, belum namanya. Nama ada di tabel lain, dan cara mengambilnya dibahas di Bab 10.

### Lebih dari satu kolom

Kelompoknya bisa berupa pasangan nilai. Ini jumlah pesanan per bulan dan status:

```sql
SELECT
  strftime('%Y-%m', tanggal) AS bulan,
  status,
  COUNT(*) AS jumlah
FROM pesanan
GROUP BY bulan, status
ORDER BY bulan, status;
```

Memakai alias di `GROUP BY` boleh di SQLite, PostgreSQL, dan MySQL. Di beberapa database lain kamu harus mengulang rumusnya.

### Menyaring kelompok dengan HAVING

`WHERE` menyaring **baris** sebelum dikelompokkan. `HAVING` menyaring **kelompok** sesudahnya.

```sql
SELECT kota, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY kota
HAVING COUNT(*) >= 2;
```

Keduanya boleh dipakai bersama. Query ini hanya menghitung pesanan yang tidak batal, lalu menampilkan pelanggan yang memesan minimal dua kali:

```sql
SELECT pelanggan_id, COUNT(*) AS jumlah
FROM pesanan
WHERE status <> 'batal'
GROUP BY pelanggan_id
HAVING COUNT(*) >= 2;
```

### Urutan pengerjaan

Kamu menulis `SELECT` paling atas, tetapi database mengerjakannya hampir paling akhir:

| Urutan | Bagian | Yang terjadi |
|---|---|---|
| 1 | `FROM` | Baris diambil dari tabel |
| 2 | `WHERE` | Baris disaring |
| 3 | `GROUP BY` | Baris dikelompokkan |
| 4 | `HAVING` | Kelompok disaring |
| 5 | `SELECT` | Kolom dan hitungan disusun |
| 6 | `ORDER BY` | Hasil diurutkan |
| 7 | `LIMIT` | Diambil sebagian |

@@VIDEO urutan | Animasi: sebuah query dikerjakan mulai dari FROM, WHERE, GROUP BY, SELECT, lalu ORDER BY | Urutan mengerjakannya berbeda dari urutan menulisnya. Dari 12 pesanan, 11 lolos `WHERE`, lalu dikelompokkan menjadi 7.

Urutan ini menjawab banyak kebingungan. `WHERE COUNT(*) > 2` ditolak karena saat `WHERE` dikerjakan, kelompoknya belum ada.

Alias juga baru ada di langkah 5. Karena itu `ORDER BY` boleh memakainya, sedangkan `WHERE` tidak. Di `WHERE`, ulangi rumusnya: `WHERE harga * stok > 500000`, bukan `WHERE nilai_stok > 500000`. SQLite memaafkan yang kedua, tetapi PostgreSQL dan MySQL menolaknya. Alias di `GROUP BY` yang kamu lihat tadi adalah kelonggaran dari ketiga database itu.

### Yang sering keliru

```gagal misuse of aggregate
SELECT kota, COUNT(*)
FROM pelanggan
WHERE COUNT(*) >= 2
GROUP BY kota;
```

Kesalahan berikutnya lebih sulit disadari, karena SQLite tidak menolaknya:

```sql
SELECT kota, nama, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY kota;
```

Bandung berisi tiga orang, tetapi yang tampil hanya satu nama. SQLite memilihnya sembarang. PostgreSQL menolak query ini, begitu juga MySQL dengan pengaturan bawaannya. Pegang aturan ini: **kolom di `SELECT` harus ada di `GROUP BY` atau dibungkus fungsi agregat**.

Kalau kamu memang ingin semua namanya, gabungkan dengan `group_concat`. Di PostgreSQL namanya `string_agg`.

```sql
SELECT kota, group_concat(nama, ', ') AS siapa
FROM pelanggan
GROUP BY kota;
```

?> Tampilkan `kategori_id`, jumlah produk, dan harga termahal di setiap kategori. Abaikan produk tanpa kategori. Urutkan menurut `kategori_id`.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  kategori_id,
  COUNT(*)   AS jumlah_produk,
  MAX(harga) AS termahal
FROM produk
WHERE kategori_id IS NOT NULL
GROUP BY kategori_id
ORDER BY kategori_id;
```

</details>

?> Tampilkan `pesanan_id` dan total belanja setiap pesanan, tetapi hanya yang totalnya di atas 120000. Urutkan dari total terbesar.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  pesanan_id,
  SUM(jumlah * harga) AS total
FROM item_pesanan
GROUP BY pesanan_id
HAVING SUM(jumlah * harga) > 120000
ORDER BY total DESC;
```

</details>

?? Kamu ingin rekap penjualan bulan Mei saja. Di mana syarat bulannya ditulis?
(x) Di `WHERE` | Benar. Baris bulan lain dibuang sebelum dikelompokkan.
( ) Di `HAVING` | Kurang tepat. `HAVING` untuk syarat tentang kelompok, misalnya totalnya di atas 100000.
( ) Di `ORDER BY` | Tidak. `ORDER BY` hanya mengatur urutan.

:: Ringkasan
- `COUNT`, `SUM`, `AVG`, `MIN`, dan `MAX` meringkas banyak baris.
- `GROUP BY` membuat satu baris untuk setiap kelompok.
- `WHERE` menyaring baris, `HAVING` menyaring kelompok.

## relasi | Bab 9. Relasi dan kunci

:: Di bab ini
- Tahu kenapa data dipisah ke beberapa tabel
- Mengenal primary key dan foreign key
- Membaca hubungan antar-tabel

### Kenapa tidak satu tabel saja?

Bayangkan setiap pesanan mencatat nama, kota, dan email pembelinya. Ani memesan tiga kali, jadi datanya tertulis tiga kali. Saat Ani pindah ke Bogor, ketiganya harus diganti. Kalau satu terlewat, database punya dua jawaban untuk pertanyaan "Ani tinggal di mana?".

Jalan keluarnya, data Ani disimpan sekali di `pelanggan`. Tabel `pesanan` cukup mencatat **nomornya**:

```sql
SELECT id, pelanggan_id, tanggal
FROM pesanan
WHERE pelanggan_id = 1;
```

### Primary key: nomor pengenal

**Primary key** (kunci utama) adalah kolom yang nilainya unik untuk setiap baris dan tidak boleh kosong. Di Toko Senja, itu kolom `id`. Nama orang bisa kembar dan bisa berganti, sedangkan nomor pengenal tidak berubah.

Database menolak kalau nomornya dipakai dua kali. Kata *constraint* di pesannya berarti aturan, dan di sini yang dilanggar adalah aturan "harus unik":

```gagal UNIQUE constraint failed
INSERT INTO kategori (id, nama)
VALUES (1, 'Sirup');
```

`INSERT` menambah baris dan baru dibahas di Bab 15. Di sini cukup lihat penolakannya.

### Foreign key: penunjuk ke tabel lain

**Foreign key** (kunci asing) adalah kolom yang isinya menunjuk ke primary key di tabel lain. `pesanan.pelanggan_id` menunjuk ke `pelanggan.id`. Database memastikan yang ditunjuk memang ada:

```gagal FOREIGN KEY constraint failed
INSERT INTO pesanan (pelanggan_id, tanggal)
VALUES (99, '2026-06-25');
```

Tidak ada pelanggan nomor 99, jadi pesanannya ditolak.

SQLite punya satu keanehan: pemeriksaan foreign key **mati** kalau tidak dinyalakan. Di halaman ini sudah dinyalakan. Di komputermu, jalankan `PRAGMA foreign_keys = ON;` setiap kali membuka database. `PRAGMA` adalah perintah pengaturan milik SQLite. PostgreSQL dan MySQL selalu memeriksanya.

### Peta Toko Senja

| Kolom | Menunjuk ke | Artinya |
|---|---|---|
| `produk.kategori_id` | `kategori.id` | Setiap produk masuk ke satu kategori, atau belum punya |
| `pesanan.pelanggan_id` | `pelanggan.id` | Setiap pesanan milik satu pelanggan, atau pembelinya tanpa akun |
| `item_pesanan.pesanan_id` | `pesanan.id` | Setiap item bagian dari satu pesanan |
| `item_pesanan.produk_id` | `produk.id` | Setiap item menyebut satu produk |
| `pegawai.atasan_id` | `pegawai.id` | Atasan juga seorang pegawai. Pemilik tidak punya atasan |

### Tiga bentuk hubungan

- **Satu ke banyak.** Satu pelanggan bisa punya banyak pesanan, dan setiap pesanan milik satu pelanggan. Foreign key ditaruh di sisi "banyak", yaitu `pesanan`.
- **Banyak ke banyak.** Satu pesanan berisi banyak produk, dan satu produk muncul di banyak pesanan. Ini butuh tabel perantara, yaitu `item_pesanan`.
- **Satu ke satu.** Satu baris berpasangan dengan tepat satu baris lain, misalnya pengguna dan fotonya. Bentuk ini jarang diperlukan.

Tabel perantara juga menyimpan keterangan tentang pasangannya. Di `item_pesanan` ada `jumlah` dan `harga` saat dibeli.

```sql
SELECT *
FROM item_pesanan
WHERE pesanan_id = 102;
```

Primary key-nya gabungan dua kolom, `pesanan_id` dan `produk_id`. Masing-masing boleh berulang, tetapi pasangannya tidak.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `FOREIGN KEY constraint failed` saat menambah | Baris yang ditunjuk belum ada. Tambahkan baris itu dulu. |
| `FOREIGN KEY constraint failed` saat menghapus | Masih ada baris lain yang menunjuk ke sana. |
| Foreign key tidak berpengaruh di SQLite | Belum dinyalakan dengan `PRAGMA foreign_keys = ON;`. |
| Daftar nomor disimpan di satu kolom, misalnya `'1,4,6'` | Sulit dicari dan tidak bisa diperiksa. Buat tabel perantara. |

?> Pesanan nomor 107 berisi produk apa saja? Tampilkan `produk_id` dan `jumlah` dari tabel yang tepat.

<details><summary>Lihat jawaban</summary>

```sql
SELECT produk_id, jumlah
FROM item_pesanan
WHERE pesanan_id = 107;
```

</details>

?? Satu buku bisa ditulis beberapa orang, dan satu orang bisa menulis beberapa buku. Bagaimana menyimpannya?
( ) Kolom `penulis_id` di tabel buku | Kurang. Setiap buku hanya bisa punya satu penulis.
( ) Kolom `penulis` berisi beberapa nama dipisah koma | Bisa disimpan, tetapi sulit dicari dan tidak terjaga.
(x) Tabel perantara berisi `buku_id` dan `penulis_id` | Benar. Satu baris untuk setiap pasangan buku dan penulis.

:: Ringkasan
- Simpan setiap fakta satu kali, lalu tunjuk dengan nomornya.
- Primary key mengenali baris, foreign key menunjuk ke baris di tabel lain.
- Hubungan banyak ke banyak memerlukan tabel perantara.

## join | Bab 10. JOIN: menggabungkan tabel

:: Di bab ini
- Menggabungkan dua tabel lewat kuncinya
- Memberi nama pendek pada tabel
- Menggabungkan tiga tabel atau lebih

`JOIN` mempertemukan baris dari dua tabel. Kamu yang menentukan syarat bertemunya di `ON`.

```sql
SELECT pesanan.id, pelanggan.nama, pesanan.tanggal
FROM pesanan
JOIN pelanggan
  ON pelanggan.id = pesanan.pelanggan_id
LIMIT 5;
```

Tulisan `pesanan.id` berarti "kolom `id` milik tabel `pesanan`". Nama tabelnya ditulis di depan, lalu titik.

Bacanya: "untuk setiap pesanan, cari pelanggan yang `id`-nya sama dengan `pelanggan_id` di pesanan itu". Pesanan 102 misalnya, punya `pelanggan_id` 2. Pelanggan nomor 2 adalah Budi, jadi keduanya ditampilkan sebagai satu baris.

Coba peraga ini. Pilih pelanggan di kiri dan lihat pesanan mana yang cocok.

<div id="tempat-alat"></div>

@@VIDEO join | Animasi: dua pelanggan dipasangkan dengan tiga pesanan, dan Ani muncul dua kali di hasil | Ani punya dua pesanan, jadi namanya muncul di dua baris. Jumlah baris hasil mengikuti banyaknya **pasangan**, bukan banyaknya pelanggan.

### Nama pendek untuk tabel

Menulis `pelanggan.` berulang-ulang cepat melelahkan. Beri nama pendek setelah nama tabel:

```sql
SELECT ps.id, pl.nama, ps.status
FROM pesanan ps
JOIN pelanggan pl ON pl.id = ps.pelanggan_id
WHERE pl.kota = 'Bandung';
```

`FROM pesanan ps` sama dengan `FROM pesanan AS ps`. Nama pendek itu sudah bisa dipakai di `SELECT` walaupun tulisannya di bawah, karena `FROM` dikerjakan lebih dulu. Setelah diberi nama pendek, nama aslinya tidak berlaku lagi di query itu.

Awalan `ps.` dan `pl.` wajib kalau nama kolomnya ada di kedua tabel, misalnya `id`. Untuk kolom lain boleh dilewati, tetapi menuliskannya memudahkan pembaca.

### Tiga tabel atau lebih

Sambung terus dengan `JOIN` berikutnya. Setiap `JOIN` membawa `ON`-nya sendiri.

```sql
SELECT
  ps.id    AS pesanan,
  pr.nama  AS produk,
  ip.jumlah,
  ip.jumlah * ip.harga AS subtotal
FROM pesanan ps
JOIN item_pesanan ip ON ip.pesanan_id = ps.id
JOIN produk pr       ON pr.id = ip.produk_id
WHERE ps.pelanggan_id = 1
ORDER BY ps.id, pr.nama;
```

Supaya tidak tersesat, ikuti petanya: dari `pesanan` ke `item_pesanan`, lalu ke `produk`.

### JOIN dan GROUP BY

Sekarang laporan penjualan di Bab 8 bisa memakai nama produk:

```sql
SELECT
  pr.nama,
  SUM(ip.jumlah)            AS terjual,
  SUM(ip.jumlah * ip.harga) AS omzet
FROM item_pesanan ip
JOIN produk pr  ON pr.id = ip.produk_id
JOIN pesanan ps ON ps.id = ip.pesanan_id
WHERE ps.status <> 'batal'
GROUP BY pr.id, pr.nama
ORDER BY omzet DESC
LIMIT 5;
```

Kelompokkan menurut `pr.id`, bukan hanya nama, karena dua produk bisa saja bernama sama.

### Baris yang berlipat ganda

Satu pesanan bisa berisi beberapa barang. Begitu `pesanan` digabung dengan `item_pesanan`, pesanan itu muncul sebanyak barangnya, dan hitunganmu ikut membengkak:

```sql
SELECT
  COUNT(ps.id)          AS baris_gabungan,
  COUNT(DISTINCT ps.id) AS jumlah_pesanan
FROM pesanan ps
JOIN item_pesanan ip ON ip.pesanan_id = ps.id;
```

Pesanannya tetap 12, tetapi baris gabungannya 21. Kalau yang ingin kamu hitung pesanannya, pakai `COUNT(DISTINCT ps.id)`.

### Baris yang tidak punya pasangan

`JOIN` hanya menampilkan baris yang bertemu pasangannya. Ada 12 pesanan, tetapi:

```sql
SELECT COUNT(*) AS jumlah
FROM pesanan ps
JOIN pelanggan pl ON pl.id = ps.pelanggan_id;
```

Pesanan 112 hilang karena `pelanggan_id`-nya `NULL`. Karena sifat ini, `JOIN` biasa punya nama lengkap `INNER JOIN`: hanya bagian dalam, yang ada di kedua sisi. Bab berikutnya membahas cara mempertahankan baris yang sendirian.

### Yang sering keliru

```gagal ambiguous column name
SELECT id, nama
FROM pesanan
JOIN pelanggan ON pelanggan.id = pesanan.pelanggan_id;
```

*Ambiguous* berarti rancu: ada `id` di kedua tabel, dan database tidak tahu yang mana.

Lupa menulis `ON` lebih berbahaya karena tidak menimbulkan error di SQLite. Setiap baris dipasangkan dengan semua baris:

```sql
SELECT COUNT(*) AS jumlah
FROM pesanan
JOIN pelanggan;
```

12 pesanan dikali 8 pelanggan menjadi 96 baris. Dengan tabel berisi ribuan baris, query seperti ini bisa membuat komputer macet. Kalau hasilnya tiba-tiba jauh lebih banyak dari perkiraanmu, periksa `ON`.

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `ambiguous column name: id` | Tulis nama tabelnya, misalnya `ps.id`. |
| `no such column: pesanan.id` | Tabelnya sudah diberi nama pendek. Pakai `ps.id`. |
| Baris hasil membengkak | `ON` tidak ada atau kolomnya salah. |
| Total jadi dua kali lipat | Satu baris bertemu beberapa pasangan, jadi nilainya dijumlahkan berkali-kali. Lihat baris mentahnya dulu tanpa `SUM`. |

?> Tampilkan nama produk dan nama kategorinya. Urutkan menurut nama produk.

<details><summary>Lihat jawaban</summary>

```sql
SELECT p.nama, k.nama AS kategori
FROM produk p
JOIN kategori k ON k.id = p.kategori_id
ORDER BY p.nama;
```

Kartu Ucapan tidak muncul karena belum punya kategori.

</details>

?> Tampilkan nama pelanggan dan total belanjanya dari pesanan yang berstatus `selesai`. Urutkan dari total terbesar.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  pl.nama,
  SUM(ip.jumlah * ip.harga) AS total
FROM pelanggan pl
JOIN pesanan ps      ON ps.pelanggan_id = pl.id
JOIN item_pesanan ip ON ip.pesanan_id = ps.id
WHERE ps.status = 'selesai'
GROUP BY pl.id, pl.nama
ORDER BY total DESC;
```

</details>

?? Ani punya 3 pesanan. Berapa kali nama Ani muncul di hasil `pelanggan JOIN pesanan`?
( ) Satu kali | Tidak. Ani dipasangkan dengan setiap pesanannya.
(x) Tiga kali | Benar. Satu baris untuk setiap pasangan.
( ) Dua belas kali | Itu terjadi kalau `ON` lupa ditulis.

:: Ringkasan
- `JOIN ... ON ...` mempertemukan baris yang kuncinya sama.
- Satu baris bisa muncul berkali-kali kalau pasangannya banyak.
- Baris tanpa pasangan tidak ikut di `INNER JOIN`.
- Selalu tulis `ON`, dan sebut nama tabel untuk kolom yang kembar.

## left-join | Bab 11. LEFT JOIN dan JOIN lainnya

:: Di bab ini
- Mempertahankan baris yang tidak punya pasangan
- Mencari data yang belum pernah dipakai
- Menggabungkan tabel dengan dirinya sendiri

### LEFT JOIN

`LEFT JOIN` menampilkan **semua** baris dari tabel kiri, yaitu tabel yang ditulis setelah `FROM`. Kalau tidak ada pasangannya, kolom dari tabel kanan diisi `NULL`.

```sql
SELECT pl.nama, ps.id AS pesanan
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id
ORDER BY pl.id, ps.id;
```

Eka dan Hadi tetap muncul walaupun belum pernah memesan.

@@VIDEO leftjoin | Animasi: Eka tidak punya pesanan, hilang di INNER JOIN, tetapi muncul dengan NULL di LEFT JOIN | `INNER JOIN` membuang Eka. `LEFT JOIN` mempertahankannya dan mengisi bagian yang kosong dengan `NULL`.

### Mencari yang belum pernah

Baris yang kolom kanannya `NULL` adalah baris tanpa pasangan. Dengan pola ini kamu bisa mencari pelanggan yang belum pernah memesan:

```sql
SELECT pl.nama
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id
WHERE ps.id IS NULL;
```

Yang diperiksa harus kolom yang tidak mungkin `NULL` di tabel aslinya, dan primary key paling aman. Kalau kolomnya memang boleh kosong, kamu tidak bisa membedakan "tidak punya pasangan" dari "punya pasangan, tetapi kolomnya belum diisi".

### Menghitung termasuk yang nol

```sql
SELECT
  k.nama,
  COUNT(p.id) AS jumlah_produk
FROM kategori k
LEFT JOIN produk p ON p.kategori_id = k.id
GROUP BY k.id, k.nama
ORDER BY k.id;
```

Kategori Hadiah muncul dengan angka 0. Kuncinya ada di `COUNT(p.id)`. Kalau kamu memakai `COUNT(*)`, Hadiah mendapat angka 1, karena barisnya tetap ada walaupun isinya `NULL`.

### Syarat di ON atau di WHERE?

Untuk `LEFT JOIN`, tempatnya menentukan hasil. Kita ingin semua pelanggan beserta jumlah pesanan yang masih dikirim. Bandingkan dua query ini:

```sql
SELECT pl.nama, COUNT(ps.id) AS dikirim
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id
WHERE ps.status = 'dikirim'
GROUP BY pl.id, pl.nama;
```

Hanya dua orang yang muncul. Sekarang syaratnya dipindah ke `ON`:

```sql
SELECT pl.nama, COUNT(ps.id) AS dikirim
FROM pelanggan pl
LEFT JOIN pesanan ps
  ON ps.pelanggan_id = pl.id
 AND ps.status = 'dikirim'
GROUP BY pl.id, pl.nama;
```

Kedelapan pelanggan muncul, termasuk yang angkanya 0.

`ON` menentukan pesanan mana yang boleh menjadi pasangan. Pelanggan yang tidak mendapat pasangan tetap ditampilkan. `WHERE` bekerja sesudahnya dan membuang setiap baris yang statusnya bukan `dikirim`, termasuk pelanggan yang statusnya `NULL`. Akibatnya `LEFT JOIN`-nya percuma.

Jadi syarat tentang tabel kanan ditulis di `ON`. Pengecualiannya `IS NULL` untuk mencari yang tidak punya pasangan, seperti contoh sebelumnya. Itu memang harus di `WHERE`.

### RIGHT, FULL, dan CROSS JOIN

| Jenis | Yang ditampilkan |
|---|---|
| `INNER JOIN` | Hanya yang berpasangan |
| `LEFT JOIN` | Semua dari kiri, ditambah pasangannya |
| `RIGHT JOIN` | Semua dari kanan, ditambah pasangannya |
| `FULL JOIN` | Semua dari kedua sisi |
| `CROSS JOIN` | Setiap baris kiri dengan setiap baris kanan |

`RIGHT JOIN` jarang dipakai, karena kamu bisa menukar urutan tabel dan memakai `LEFT JOIN`. `FULL JOIN` berguna saat mencocokkan dua daftar:

```sql
SELECT pl.nama, ps.id AS pesanan
FROM pelanggan pl
FULL JOIN pesanan ps ON ps.pelanggan_id = pl.id
WHERE pl.id IS NULL OR ps.id IS NULL;
```

Hasilnya semua yang tidak bertemu: dua pelanggan tanpa pesanan dan satu pesanan tanpa pelanggan. SQLite mengenal `RIGHT` dan `FULL JOIN` sejak versi 3.39. MySQL belum punya `FULL JOIN`.

### Tabel yang bertemu dirinya sendiri

Atasan seorang pegawai juga ada di tabel `pegawai`. Pakai tabel yang sama dua kali dengan dua nama pendek. Ini disebut **self join**.

```sql
SELECT
  p.nama,
  p.jabatan,
  COALESCE(a.nama, 'tidak ada') AS atasan
FROM pegawai p
LEFT JOIN pegawai a ON a.id = p.atasan_id;
```

Anggap saja ada dua salinan: `p` untuk pegawainya, `a` untuk atasannya. Umar punya `atasan_id` 2. Di salinan `a`, nomor 2 adalah Sandi, jadi Sandi atasannya. Rina tidak punya atasan, dan `LEFT JOIN` membuatnya tetap muncul.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `LEFT JOIN` berperilaku seperti `INNER JOIN` | Ada syarat tentang tabel kanan di `WHERE`. Pindahkan ke `ON`. |
| Yang nol terhitung 1 | Ganti `COUNT(*)` dengan `COUNT(kolom_kanan)`. |
| Total berisi `NULL` | Bungkus dengan `COALESCE(SUM(...), 0)`. |

?> Tampilkan nama produk yang belum pernah ada di pesanan mana pun.

<details><summary>Lihat jawaban</summary>

```sql
SELECT p.nama
FROM produk p
LEFT JOIN item_pesanan ip ON ip.produk_id = p.id
WHERE ip.produk_id IS NULL;
```

</details>

?> Tampilkan nama semua pelanggan dan jumlah pesanannya, termasuk yang nol. Urutkan dari yang terbanyak, lalu menurut nama.

<details><summary>Lihat jawaban</summary>

```sql
SELECT pl.nama, COUNT(ps.id) AS jumlah
FROM pelanggan pl
LEFT JOIN pesanan ps ON ps.pelanggan_id = pl.id
GROUP BY pl.id, pl.nama
ORDER BY jumlah DESC, pl.nama;
```

</details>

?? Kamu butuh daftar semua kategori, termasuk yang belum punya produk. Mana yang tepat?
( ) `produk LEFT JOIN kategori` | Itu mempertahankan semua produk, bukan semua kategori.
(x) `kategori LEFT JOIN produk` | Benar. Tabel yang ingin utuh ditulis di kiri.
( ) `kategori JOIN produk` | Tidak. Kategori tanpa produk akan hilang.

:: Ringkasan
- `LEFT JOIN` menjaga semua baris di tabel kiri.
- `LEFT JOIN` ditambah `IS NULL` menemukan yang tidak punya pasangan.
- Syarat tentang tabel kanan ditulis di `ON`, kecuali `IS NULL` untuk mencari yang tidak punya pasangan.
- Tabel boleh digabungkan dengan dirinya sendiri.

## union | Bab 12. UNION: menumpuk hasil

:: Di bab ini
- Menumpuk hasil beberapa query
- Mencari irisan dan selisih dua daftar

`JOIN` menambah kolom ke samping. `UNION` menambah baris ke bawah. Ini buku telepon berisi pelanggan dan pegawai sekaligus:

```sql
SELECT nama, 'pelanggan' AS sebagai
FROM pelanggan
WHERE kota = 'Bandung'
UNION ALL
SELECT nama, 'pegawai'
FROM pegawai
ORDER BY nama;
```

`'pelanggan'` dan `'pegawai'` di sini teks tetap, bukan nama kolom. Isinya sama di setiap baris, jadi kamu tahu nama itu berasal dari tabel mana.

Aturannya:

- Jumlah kolom di setiap `SELECT` harus sama.
- Kolom dipasangkan menurut urutannya, bukan namanya. Kolom pertama bertumpuk dengan kolom pertama, dan seterusnya.
- Judul kolom diambil dari `SELECT` yang pertama.
- `ORDER BY` ditulis satu kali di paling akhir, dan berlaku untuk seluruh hasil.

### UNION atau UNION ALL?

`UNION` membuang baris yang kembar. `UNION ALL` membiarkannya, jadi lebih cepat. Pakai `UNION ALL` kalau kembarannya memang tidak mungkin ada atau tidak mengganggu.

Ini kategori yang punya produk di atas Rp80.000, ditambah kategori yang punya produk dengan stok di bawah 15:

```sql
SELECT kategori_id FROM produk WHERE harga > 80000
UNION
SELECT kategori_id FROM produk WHERE stok < 15;
```

Kategori 1 dan 4 memenuhi kedua syarat, tetapi masing-masing hanya muncul sekali. Coba ganti `UNION` dengan `UNION ALL`, dan hasilnya menjadi enam baris.

### Baris total di bawah laporan

```sql
SELECT nama, stok FROM produk WHERE kategori_id = 1
UNION ALL
SELECT 'TOTAL', SUM(stok) FROM produk WHERE kategori_id = 1;
```

Baris TOTAL kebetulan ada di bawah. Tanpa `ORDER BY`, letaknya tidak dijamin. Mengurutkan menurut nama juga belum aman, karena produk berawalan U sampai Z akan muncul di bawah TOTAL. Jalan keluarnya, tambahkan kolom angka: 1 untuk produk, 2 untuk total, lalu urutkan menurut angka itu dulu.

```sql
SELECT 1 AS urutan, nama, stok
FROM produk
WHERE kategori_id = 1
UNION ALL
SELECT 2, 'TOTAL', SUM(stok)
FROM produk
WHERE kategori_id = 1
ORDER BY urutan, nama;
```

### Irisan dan selisih

`INTERSECT` mengambil yang ada di kedua hasil. `EXCEPT` mengambil yang ada di hasil pertama tetapi tidak di hasil kedua.

```sql
SELECT id FROM pelanggan
EXCEPT
SELECT pelanggan_id FROM pesanan;
```

Itu nomor pelanggan yang belum pernah memesan, sama seperti hasil `LEFT JOIN` di Bab 11.

### Yang sering keliru

```gagal do not have the same number of result columns
SELECT nama, kota FROM pelanggan
UNION
SELECT nama FROM pegawai;
```

Kalau salah satu tabel tidak punya kolom itu, isi dengan `NULL` atau teks tetap, misalnya `SELECT nama, NULL FROM pegawai`.

?> Buat satu daftar berisi nama semua kategori dan nama semua produk dalam satu kolom bernama `nama`. Urutkan menurut abjad.

<details><summary>Lihat jawaban</summary>

```sql
SELECT nama FROM kategori
UNION ALL
SELECT nama FROM produk
ORDER BY nama;
```

</details>

?? Apa beda `UNION` dan `UNION ALL`?
(x) `UNION` membuang baris kembar | Benar. Karena harus memeriksa kembaran, ia juga lebih lambat.
( ) `UNION ALL` bisa menggabungkan jumlah kolom yang berbeda | Tidak. Keduanya butuh jumlah kolom yang sama.
( ) `UNION` menambah kolom, `UNION ALL` menambah baris | Tidak. Keduanya menambah baris.

:: Ringkasan
- `UNION ALL` menumpuk hasil, `UNION` sekaligus membuang kembaran.
- `INTERSECT` untuk irisan, `EXCEPT` untuk selisih.
- Jumlah kolomnya harus sama.

## subquery | Bab 13. Subquery

:: Di bab ini
- Memakai hasil query di dalam query lain
- Memeriksa keberadaan data dengan EXISTS
- Menghindari jebakan NOT IN

Produk mana yang harganya di atas rata-rata? Kamu perlu dua langkah: hitung rata-ratanya, lalu bandingkan. **Subquery** adalah query di dalam kurung yang mengerjakan langkah pertama.

```sql
SELECT nama, harga
FROM produk
WHERE harga > (SELECT AVG(harga) FROM produk)
ORDER BY harga;
```

Yang di dalam kurung dikerjakan dulu dan menghasilkan satu angka. Angka itu lalu dipakai oleh query luar.

### Subquery yang menghasilkan daftar

Dengan `IN`, subquery boleh menghasilkan banyak baris asalkan hanya satu kolom. Di sini yang di dalam kurung menghasilkan daftar nomor 3 dan 7, lalu query luar mencari nama pemilik nomor itu. Mereka pelanggan yang pesanannya masih di jalan:

```sql
SELECT nama
FROM pelanggan
WHERE id IN (
  SELECT pelanggan_id
  FROM pesanan
  WHERE status = 'dikirim'
);
```

### EXISTS: ada atau tidak

`EXISTS` hanya bertanya "apakah ada minimal satu baris?", dan `NOT EXISTS` kebalikannya. Subquery-nya boleh melihat baris dari query luar, di sini `k.id`. Ini kategori yang belum punya produk:

```sql
SELECT k.nama
FROM kategori k
WHERE NOT EXISTS (
  SELECT 1
  FROM produk p
  WHERE p.kategori_id = k.id
);
```

Database mengambil satu kategori, lalu mencari produk dengan nomor kategori itu. Untuk Kopi ketemu, jadi dilewati. Untuk Hadiah tidak ada, jadi ditampilkan. Angka 1 di `SELECT 1` tidak berarti apa-apa, karena yang dilihat hanya ada atau tidaknya baris. Subquery yang bergantung pada query luar seperti ini disebut *correlated subquery*.

### Subquery sebagai tabel

Hasil subquery bisa diperlakukan sebagai tabel di `FROM`. Berapa rata-rata nilai satu pesanan? Totalnya dihitung dulu per pesanan, baru dirata-rata:

```sql
SELECT ROUND(AVG(total)) AS rata_pesanan
FROM (
  SELECT SUM(jumlah * harga) AS total
  FROM item_pesanan
  GROUP BY pesanan_id
) t;
```

Huruf `t` adalah nama untuk tabel sementara itu. SQLite tidak mewajibkannya, tetapi MySQL mewajibkan, jadi biasakan menulisnya.

### Jebakan NOT IN

Query ini terlihat benar: cari pelanggan yang nomornya tidak ada di daftar pemesan.

```sql
SELECT nama
FROM pelanggan
WHERE id NOT IN (
  SELECT pelanggan_id FROM pesanan
);
```

Hasilnya kosong, padahal Eka dan Hadi belum pernah memesan. Penyebabnya pesanan 112 yang `pelanggan_id`-nya `NULL`. Nomor Eka 5. Untuk meloloskannya, database harus yakin bahwa 5 tidak ada di daftar. Padahal satu isinya tidak diketahui, dan bisa saja itu 5. Jawabannya jadi "tidak tahu", dan barisnya dibuang.

Ada dua cara memperbaikinya. Yang pertama, buang `NULL` dari daftar:

```sql
SELECT nama
FROM pelanggan
WHERE id NOT IN (
  SELECT pelanggan_id
  FROM pesanan
  WHERE pelanggan_id IS NOT NULL
);
```

Yang kedua, pakai `NOT EXISTS`. Hasilnya sama, dan `NULL` tidak perlu dipikirkan:

```sql
SELECT pl.nama
FROM pelanggan pl
WHERE NOT EXISTS (
  SELECT 1
  FROM pesanan ps
  WHERE ps.pelanggan_id = pl.id
);
```

### Subquery atau JOIN?

Sering kali keduanya bisa. Pilih yang paling mudah dibaca:

- Butuh kolom dari kedua tabel, pakai `JOIN`.
- Hanya perlu tahu ada atau tidak, pakai `EXISTS` atau `IN`.
- Perlu satu angka pembanding, pakai subquery.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `NOT IN` selalu kosong | Ada `NULL` di daftarnya. Buang, atau pakai `NOT EXISTS`. |
| `sub-select returns 2 columns - expected 1` | Subquery setelah `=` atau `IN` hanya boleh satu kolom. |
| Subquery setelah `=` menghasilkan banyak baris | SQLite diam-diam memakai baris pertama, PostgreSQL dan MySQL menolak. Pakai `IN`. |

```gagal returns 2 columns
SELECT nama
FROM produk
WHERE id IN (SELECT id, harga FROM produk);
```

?> Tampilkan nama dan gaji pegawai yang gajinya di bawah rata-rata gaji semua pegawai. Urutkan menurut nama.

<details><summary>Lihat jawaban</summary>

```sql
SELECT nama, gaji
FROM pegawai
WHERE gaji < (SELECT AVG(gaji) FROM pegawai)
ORDER BY nama;
```

</details>

?? Kenapa `NOT EXISTS` lebih aman daripada `NOT IN`?
( ) Karena selalu lebih cepat | Tidak selalu. Kecepatannya bergantung pada data dan indexnya.
(x) Karena tidak terganggu oleh `NULL` di daftar | Benar. `EXISTS` hanya melihat ada atau tidaknya baris.
( ) Karena bisa mengembalikan banyak kolom | Kolomnya bahkan tidak dilihat sama sekali.

:: Ringkasan
- Subquery adalah query di dalam kurung.
- Bisa menghasilkan satu nilai, satu daftar, atau satu tabel.
- Hindari `NOT IN` kalau daftarnya bisa mengandung `NULL`.

## cte | Bab 14. CTE: query yang dibaca berurutan

:: Di bab ini
- Memberi nama pada langkah perantara dengan WITH
- Menyusun query panjang supaya mudah dibaca
- Menelusuri data bertingkat

Subquery di dalam subquery sulit diikuti, karena harus dibaca dari dalam ke luar. **CTE** (*Common Table Expression*) memberi nama pada setiap langkah, sehingga query bisa dibaca dari atas ke bawah.

```sql
WITH total_pesanan AS (
  SELECT
    pesanan_id,
    SUM(jumlah * harga) AS total
  FROM item_pesanan
  GROUP BY pesanan_id
)
SELECT pesanan_id, total
FROM total_pesanan
WHERE total > 120000
ORDER BY total DESC;
```

`WITH nama AS ( ... )` membuat tabel sementara bernama `total_pesanan`. Tabel itu hanya ada selama query ini berjalan, dan tidak disimpan ke database.

### Beberapa langkah

Pisahkan dengan koma. Langkah berikutnya boleh memakai langkah sebelumnya. Kata `WITH` cukup satu kali.

```sql
WITH total_pesanan AS (
  SELECT
    pesanan_id,
    SUM(jumlah * harga) AS total
  FROM item_pesanan
  GROUP BY pesanan_id
),
belanja AS (
  SELECT
    ps.pelanggan_id,
    COUNT(*)     AS kali,
    SUM(t.total) AS total
  FROM pesanan ps
  JOIN total_pesanan t ON t.pesanan_id = ps.id
  WHERE ps.status <> 'batal'
  GROUP BY ps.pelanggan_id
)
SELECT pl.nama, b.kali, b.total
FROM belanja b
JOIN pelanggan pl ON pl.id = b.pelanggan_id
ORDER BY b.total DESC;
```

Langkah pertama menghitung nilai setiap pesanan. Langkah kedua menjumlahkannya per pelanggan. Bagian terakhir mengambil namanya.

Untuk memeriksa langkah tengah, ganti bagian terakhir dengan `SELECT * FROM total_pesanan;`. Coba tekan **Ubah** dan lakukan itu.

### CTE rekursif: data bertingkat

CTE boleh memanggil dirinya sendiri. Bentuknya selalu sama: baris awal, `UNION ALL`, lalu aturan untuk membuat baris berikutnya. Contoh paling kecilnya adalah berhitung:

```sql
WITH RECURSIVE hitung(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM hitung WHERE n < 5
)
SELECT n FROM hitung;
```

`hitung(n)` berarti tabel sementara bernama `hitung` dengan satu kolom bernama `n`. Jalannya begini:

- `SELECT 1` membuat baris awal, yaitu 1.
- Bagian setelah `UNION ALL` mengambil baris yang baru dibuat dan menambah 1. Dari 1 lahir 2, dari 2 lahir 3, dan seterusnya.
- Saat `n` sudah 5, syarat `n < 5` tidak terpenuhi. Tidak ada baris baru, jadi prosesnya berhenti.

Kalau `WHERE n < 5` dihapus, query itu tidak pernah selesai. Halaman ini akan menghentikannya setelah 5 detik.

Gunanya terasa untuk data bertingkat, misalnya susunan pegawai:

```sql
WITH RECURSIVE susunan AS (
  SELECT id, nama, 0 AS tingkat, nama AS jalur
  FROM pegawai
  WHERE atasan_id IS NULL
  UNION ALL
  SELECT p.id, p.nama, s.tingkat + 1,
         s.jalur || ' > ' || p.nama
  FROM pegawai p
  JOIN susunan s ON p.atasan_id = s.id
)
SELECT nama, tingkat, jalur
FROM susunan
ORDER BY jalur;
```

Mulai dari Rina yang tidak punya atasan, lalu cari bawahannya, lalu bawahan dari bawahannya, sampai habis. Setiap turun satu lapis, `tingkat` bertambah 1 dan `jalur` disambung dengan nama berikutnya.

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `near "WITH": syntax error` | `WITH` ditulis dua kali. Cukup sekali, lalu pisahkan dengan koma. |
| `no such table: total_pesanan` | CTE hanya berlaku untuk satu query, sampai titik koma. |
| Query tidak selesai-selesai | CTE rekursif tanpa syarat berhenti. |

?> Pakai CTE untuk menghitung jumlah terjual setiap produk, lalu tampilkan nama produk yang terjual minimal 4 buah beserta jumlahnya. Hitung semua pesanan, termasuk yang batal. Urutkan dari yang terbanyak, lalu menurut nama.

<details><summary>Lihat jawaban</summary>

```sql
WITH terjual AS (
  SELECT produk_id, SUM(jumlah) AS jumlah
  FROM item_pesanan
  GROUP BY produk_id
)
SELECT p.nama, t.jumlah
FROM terjual t
JOIN produk p ON p.id = t.produk_id
WHERE t.jumlah >= 4
ORDER BY t.jumlah DESC, p.nama;
```

</details>

?? Berapa lama sebuah CTE bertahan?
( ) Sampai database ditutup | Tidak. Itu sifat tabel sementara, `CREATE TEMP TABLE`.
(x) Hanya selama satu query | Benar. Setelah titik koma, namanya tidak dikenal lagi.
( ) Selamanya, seperti tabel biasa | Tidak. Yang tersimpan permanen adalah tabel dan view.

:: Ringkasan
- `WITH nama AS (...)` memberi nama pada langkah perantara.
- Beberapa langkah dipisahkan koma dan dibaca dari atas.
- `WITH RECURSIVE` untuk data bertingkat, dan harus punya syarat berhenti.

## laporan | Proyek latihan: laporan bulanan

:: Di proyek ini
- Memakai JOIN, GROUP BY, CASE, dan CTE bersama-sama
- Memeriksa angka laporan dengan cara lain

Pemilik Toko Senja ingin satu tabel: untuk setiap bulan, berapa pesanan yang berhasil, berapa yang batal, dan berapa omzetnya. Pesanan yang batal tidak masuk omzet.

### Langkah 1: nilai setiap pesanan

```sql
SELECT
  ps.id,
  strftime('%Y-%m', ps.tanggal) AS bulan,
  ps.status,
  SUM(ip.jumlah * ip.harga) AS total
FROM pesanan ps
JOIN item_pesanan ip ON ip.pesanan_id = ps.id
GROUP BY ps.id
ORDER BY ps.id;
```

Satu baris untuk satu pesanan. Bentuk ini mudah diperiksa: hitung sendiri pesanan 101, yaitu 80000 ditambah 2 kali 15000.

`GROUP BY ps.id` saja sudah cukup di sini, karena `id` adalah primary key sehingga tanggal dan statusnya pasti satu. PostgreSQL dan MySQL juga menerimanya.

### Langkah 2: rekap per bulan

Taruh langkah 1 di dalam CTE. `CASE` di dalam `SUM` membuat hanya baris yang memenuhi syarat yang dihitung. Baris yang cocok bernilai 1 dan lainnya 0, jadi jumlahnya sama dengan banyaknya baris yang cocok. Untuk omzet, angka 1 diganti dengan `total`:

```sql
WITH nilai AS (
  SELECT
    ps.id,
    strftime('%Y-%m', ps.tanggal) AS bulan,
    ps.status,
    SUM(ip.jumlah * ip.harga) AS total
  FROM pesanan ps
  JOIN item_pesanan ip ON ip.pesanan_id = ps.id
  GROUP BY ps.id
)
SELECT
  bulan,
  SUM(CASE WHEN status <> 'batal' THEN 1 ELSE 0 END)
    AS berhasil,
  SUM(CASE WHEN status = 'batal' THEN 1 ELSE 0 END)
    AS batal,
  SUM(CASE WHEN status <> 'batal' THEN total ELSE 0 END)
    AS omzet
FROM nilai
GROUP BY bulan
ORDER BY bulan;
```

### Langkah 3: periksa dengan cara lain

Laporan yang salah tidak menampilkan pesan error. Karena itu, hitung totalnya lewat jalan yang berbeda dan cocokkan:

```sql
SELECT SUM(jumlah * harga) AS omzet
FROM item_pesanan
WHERE pesanan_id IN (
  SELECT id FROM pesanan WHERE status <> 'batal'
);
```

Jumlahkan kolom `omzet` dari langkah 2. Kalau angkanya sama, kemungkinan besar laporannya benar.

?> Buat laporan omzet per kategori dari pesanan yang tidak batal: nama kategori dan omzetnya. Kategori tanpa penjualan tetap muncul dengan angka 0. Urutkan dari omzet terbesar.

<details><summary>Lihat jawaban</summary>

```sql
WITH terjual AS (
  SELECT
    p.kategori_id,
    SUM(ip.jumlah * ip.harga) AS omzet
  FROM item_pesanan ip
  JOIN pesanan ps ON ps.id = ip.pesanan_id
  JOIN produk p   ON p.id = ip.produk_id
  WHERE ps.status <> 'batal'
  GROUP BY p.kategori_id
)
SELECT k.nama, COALESCE(t.omzet, 0) AS omzet
FROM kategori k
LEFT JOIN terjual t ON t.kategori_id = k.id
ORDER BY omzet DESC;
```

</details>

:: Ringkasan
- `SUM(CASE WHEN ... THEN ... ELSE 0 END)` menghitung beberapa hal dalam satu kali jalan.
- Hitung per pesanan dulu, baru per bulan.
- Cocokkan angka laporan dengan query lain sebelum dibagikan.

# Mulai

## cara-belajar | Cara memakai panduan ini

SQL adalah bahasa untuk bertanya kepada database. Kamu menulis "tampilkan pelanggan dari Bandung", tentu dengan tata bahasa tertentu, lalu database mencarikan datanya. SQL dipakai di balik toko online, aplikasi kasir, dan sistem rumah sakit, juga oleh orang yang sehari-hari membuat laporan. Kamu tidak perlu pernah memprogram untuk mengikuti panduan ini.

Semua contoh memakai satu database yang sama: **Toko Senja**, toko kopi dan teh kecil yang datanya karangan. Pelanggan dan produknya itu-itu saja sampai bab terakhir, jadi kamu cukup menghafal satu cerita.

Beberapa saran sebelum mulai:

- Tebak dulu hasilnya, baru tekan **Jalankan**. Tebakan yang meleset menunjukkan bagian mana yang belum kamu pahami.
- Setelah contohnya jalan, tekan **Ubah** dan ganti satu hal kecil. Ganti kotanya, balik tandanya, buang satu baris.
- Jangan takut merusak. Setiap kali contoh dijalankan, database-nya kembali seperti semula.

Kalau kamu punya 3 sampai 4 jam seminggu, kira-kira begini jadwalnya:

| Minggu | Bab | Setelah itu kamu bisa |
|---|---|---|
| 1 | Sebelum mulai, 1, 2 | Mengambil kolom yang kamu mau dari sebuah tabel |
| 2 | 3 dan 4 | Menyaring dan mengurutkan data |
| 3 | 5, 6, 7, katalog | Merapikan data yang kosong atau berantakan |
| 4 | 8 | Membuat rekap penjualan |
| 5 | 9, 10, 11 | Menggabungkan beberapa tabel |
| 6 | 12, 13, 14, laporan | Memecah pertanyaan rumit menjadi langkah kecil |
| 7 | 15 dan 16 | Mengubah data dan membuat tabel sendiri |
| 8 | 17 dan 18 | Merancang database yang tidak mudah kacau |
| 9 | 19, 20, 21 | Mempercepat query dan membuat peringkat |
| 10 | 22 dan 23 | Menyelesaikan proyek akhir |

### Isi setiap bab

Semua bab disusun dengan urutan yang sama, jadi kamu selalu tahu sedang di mana:

- **Di bab ini** memberi tahu apa yang akan kamu bisa.
- Penjelasan dan contoh, lengkap dengan hasilnya.
- **Yang sering keliru** berisi kesalahan yang hampir pasti kamu temui.
- **Latihan** untuk dikerjakan sendiri. Tulis query-mu di kotaknya, dan halaman ini memeriksa apakah hasilnya sudah benar.
- **Cek pemahaman** berupa kuis singkat, lalu **Ringkasan**.

Lingkaran di samping nama bab menandai bab yang sudah selesai. Catatan itu hanya tersimpan di browser yang kamu pakai.

### Kalau macet

Lakukan berurutan, dan berhenti begitu masalahnya selesai:

- Baca pesan error-nya. Biasanya ada nama kolom atau kata yang membuat database bingung.
- Bandingkan query-mu dengan contoh. Cek koma, tanda kutip, dan kurung.
- Kecilkan query. Buang baris dari bawah sampai jalan lagi, lalu tambahkan satu per satu.
- Lihat isi tabelnya di [papan latihan](#toko). Bisa jadi datanya memang tidak seperti yang kamu bayangkan.

## apa-itu-database | Sebelum mulai: database dan tabel

:: Di bab ini
- Tahu apa itu database, tabel, baris, dan kolom
- Tahu beda database dan lembar kerja seperti Excel
- Menjalankan query pertamamu

### Apa itu database?

**Database** adalah tempat menyimpan data yang tersusun rapi supaya mudah dicari dan sulit rusak. Bayangkan lemari arsip di kantor. Tiap laci berisi satu jenis berkas, dan setiap berkas memakai formulir yang sama.

Laci itu disebut **tabel**. Toko Senja punya tabel `pelanggan`, tabel `produk`, tabel `pesanan`, dan beberapa lagi. Ini isi tabel kategorinya:

```sql
SELECT * FROM kategori;
```

Perintah di kotak itu berarti "tampilkan semua kolom dari tabel `kategori`". Tanda bintang mewakili "semua kolom". Kata-katanya dibahas satu per satu di Bab 1 dan 2, jadi sekarang cukup lihat hasilnya.

Tabel terdiri dari dua arah:

- **Kolom** adalah jenis keterangan, misalnya `id` dan `nama`. Kolom dibaca dari atas ke bawah.
- **Baris** adalah satu data lengkap, misalnya kategori nomor 1 yang bernama Kopi. Baris dibaca dari kiri ke kanan.

Kolom `id` berisi nomor unik. Tidak ada dua kategori dengan nomor yang sama, jadi nomor ini aman dipakai untuk menunjuk satu baris.

### Apa itu SQL?

SQL singkatan dari *Structured Query Language*. Ada yang membacanya "es-kiu-el", ada juga yang "sikuel". Perintah yang kamu tulis dengan SQL disebut **query**, artinya pertanyaan.

Di SQL kamu menulis **apa** yang kamu mau, bukan **bagaimana** mencarinya. Mirip memesan di warung: kamu bilang "nasi goreng tanpa sambal", dan urusan menyalakan kompor milik dapur.

Coba ubah contoh di atas. Tekan **Ubah**, ganti kata `kategori` menjadi `pegawai`, lalu tekan **Jalankan**.

### Kenapa bukan Excel saja?

Untuk daftar belanja, Excel cukup. Database mulai terasa gunanya saat datanya banyak dan dipakai beberapa orang atau program sekaligus.

| | Lembar kerja | Database |
|---|---|---|
| Isi kolom | Bebas, angka dan teks bisa tercampur | Bisa dibatasi, misalnya harga harus lebih dari 0 |
| Jumlah data | Mulai berat di ratusan ribu baris | Jutaan baris masih wajar |
| Dipakai bersamaan | Mudah saling menimpa | Diatur supaya tidak saling merusak |
| Data yang saling terkait | Disalin berulang-ulang | Dihubungkan lewat nomor `id` |

### Yang mengurus database

Program yang menyimpan dan mencarikan data disebut **sistem manajemen database**. Yang banyak dipakai antara lain PostgreSQL, MySQL, dan SQLite. Ketiganya mengerti SQL, dengan sedikit perbedaan logat.

Panduan ini memakai **SQLite** karena gratis dan seluruh databasenya hanya satu berkas. SQLite juga cukup kecil untuk berjalan di dalam halaman ini. Hampir semua yang kamu pelajari berlaku juga di PostgreSQL dan MySQL. Kalau ada yang berbeda, catatannya ditulis di tempat itu dan dirangkum di [Beda logat](#dialek).

?? Di tabel `kategori`, apa yang dimaksud dengan satu baris?
( ) Semua nama kategori | Bukan. Itu satu kolom, yaitu kolom `nama`.
(x) Satu kategori lengkap dengan nomor dan namanya | Benar. Baris berisi satu data utuh.
( ) Nama tabelnya | Bukan. Nama tabel hanya label untuk seluruh isinya.

:: Ringkasan
- Database berisi tabel, tabel berisi baris dan kolom.
- Query adalah pertanyaan yang ditulis dengan SQL.
- Kamu menulis apa yang dicari, database yang menentukan caranya.

## toko | Database contoh dan papan latihan

Ini halaman yang akan sering kamu datangi lagi. Di sini ada semua tabel Toko Senja dan tempat bebas untuk mencoba query.

| Tabel | Isinya | Jumlah baris |
|---|---|---|
| `kategori` | Jenis produk, misalnya Kopi dan Teh | 5 |
| `produk` | Barang yang dijual, harganya, dan stoknya | 12 |
| `pelanggan` | Pembeli yang terdaftar | 8 |
| `pesanan` | Satu baris untuk satu kali belanja | 12 |
| `item_pesanan` | Barang apa saja yang ada di tiap pesanan | 21 |
| `pegawai` | Orang yang bekerja di toko dan atasannya | 5 |

Kolom setiap tabel ada di sini. Daftar yang sama juga muncul di bawah setiap latihan. Kolom yang berakhiran `_id` berisi nomor dari tabel lain. Contohnya, `kategori_id` di `produk` berisi nomor kategorinya: angka 2 berarti Teh.

@@SKEMA@@

### Papan latihan

Berbeda dari contoh lain, perubahan di papan ini **bertahan** selama halaman terbuka. Data yang kamu tambah atau hapus akan tetap begitu sampai kamu menekan **Kembalikan data** atau memuat ulang halaman.

@@PAPAN@@

Kamu juga bisa menjalankan query dengan Ctrl+Enter, atau Cmd+Enter di Mac.

### Beberapa hal tentang datanya

- Harga ditulis dalam rupiah tanpa titik, jadi `85000` berarti Rp85.000.
- Tanggal ditulis `tahun-bulan-hari`, misalnya `2026-04-02`.
- Tulisan `NULL` berarti datanya tidak ada. Bab 5 membahasnya.
- Kolom `harga` di `item_pesanan` adalah harga **saat dibeli**. Kopi Gayo dulu 80000 dan sekarang 85000, jadi pesanan lama tetap mencatat 80000.

## alat | Bab 1. Menyiapkan alat dan query pertama

:: Di bab ini
- Memilih tempat menjalankan SQL
- Membuat database Toko Senja di komputermu
- Mengenal bentuk dasar sebuah query

### Pilihan paling cepat: halaman ini

Kamu bisa menyelesaikan seluruh panduan tanpa memasang apa pun. Setiap contoh punya tiga tombol:

- **Ubah** membuka kotak supaya query-nya bisa kamu ganti. **Batalkan** mengembalikannya.
- **Salin** menyalin query ke papan klip.
- **Jalankan** mengirim query ke SQLite yang bekerja di dalam browser-mu.

Kalau kamu ingin punya database sendiri di komputer, lanjutkan ke bawah. Kalau belum, lompat ke bagian "Bentuk dasar query".

### Memakai aplikasi berjendela

[DB Browser for SQLite](https://sqlitebrowser.org) gratis dan tersedia untuk Windows, macOS, dan Linux. Kamu bisa melihat tabel seperti lembar kerja sekaligus menulis query. Setelah terpasang:

- Buka teks database contoh di bawah, lalu salin semuanya.
- Di DB Browser, pilih New Database dan simpan dengan nama `toko.db`. Kalau muncul jendela untuk membuat tabel, tekan Cancel, karena tabelnya akan dibuat oleh teks tadi.
- Buka tab Execute SQL, tempel teks tadi, jalankan, lalu tekan Write Changes.

@@TOKO@@

### Memakai terminal

**Terminal** adalah jendela tempat kamu mengetik perintah. Di macOS, `sqlite3` sudah terpasang. Di Ubuntu atau Debian, pasang dengan `sudo apt install sqlite3`. Di Windows, unduh berkas bernama `sqlite-tools` dari [sqlite.org/download.html](https://sqlite.org/download.html), lalu ekstrak. Di dalamnya ada `sqlite3.exe`.

Buat satu folder, lalu simpan teks database contoh di sana sebagai berkas `toko.sql`. Di Windows, taruh juga `sqlite3.exe` di folder itu. Sekarang buka terminal **di folder tersebut**:

- Windows: buka foldernya di File Explorer, klik kotak alamat di atas, ketik `cmd`, lalu Enter.
- macOS dan Linux: buka Terminal, ketik `cd` diikuti spasi, seret foldernya ke jendela Terminal, lalu Enter.

Setelah itu ketik:

```sh
sqlite3 toko.db
```

Perintah itu membuka database `toko.db`, atau membuatnya kalau belum ada. Tulisan `sqlite>` berarti `sqlite3` menunggu ketikanmu. Sekarang isi databasenya, lihat daftar tabelnya, dan jalankan satu query:

```cli
.read toko.sql
.tables
.mode box
SELECT id, nama, kota FROM pelanggan LIMIT 3;
```

- `.read toko.sql` menjalankan semua perintah di dalam berkas itu. Cukup sekali, karena isinya tersimpan di `toko.db`.
- `.tables` menampilkan daftar tabel.
- `.mode box` membuat hasilnya tampil dalam kotak yang rapi.
- `LIMIT 3` di baris terakhir mengambil tiga baris saja. Bab 4 membahasnya.

Perintah yang diawali titik adalah perintah khusus alat `sqlite3`. Itu bukan SQL, jadi tidak berlaku di tempat lain. Ketik `.quit` untuk keluar.

### Bentuk dasar query

```sql
SELECT nama, harga
FROM produk;
```

Baca dari atas: "tampilkan `nama` dan `harga` dari tabel `produk`".

- `SELECT` diikuti kolom yang ingin kamu lihat, dipisahkan koma.
- `FROM` diikuti nama tabelnya.
- Titik koma `;` menandai akhir query. Kalau hanya ada satu query, titik koma boleh tidak ditulis, tetapi biasakan saja.

SQL tidak peduli huruf besar atau kecil pada kata kuncinya, jadi `select` dan `SELECT` sama saja. Panduan ini memakai huruf besar supaya kata kunci mudah dibedakan dari nama tabel. Baris baru dan spasi tambahan juga tidak berpengaruh.

### Komentar

Teks setelah dua tanda hubung diabaikan database. Pakai untuk catatan bagi dirimu sendiri.

```sql
-- Daftar pegawai untuk papan pengumuman
SELECT nama, jabatan
FROM pegawai;  -- gaji sengaja tidak ikut
```

### Yang sering keliru

Kamu akan sering salah ketik. Pesan error menunjukkan kata yang membuat database bingung. *Near* berarti "di dekat", dan *syntax error* berarti susunan kalimatnya salah:

```gagal syntax error
SELCT nama FROM produk;
```

```gagal no such table
SELECT nama FROM barang;
```

| Yang muncul | Penyebab dan solusinya |
|---|---|
| `near "SELCT": syntax error` | Kata kunci salah ketik. Lihat kata di dalam tanda kutip. |
| `no such table: barang` | Nama tabelnya tidak ada. Cek lagi daftar tabel. |
| `no such column: nma` | Nama kolomnya tidak ada. Cek ejaannya. |
| Terminal menampilkan `...>` dan diam | Titik koma belum diketik. Ketik `;` lalu Enter. |
| `command not found: sqlite3` | Alatnya belum terpasang, atau terminal perlu dibuka ulang. Di Windows bunyinya `'sqlite3' is not recognized`, artinya `sqlite3.exe` tidak ada di folder itu. |

?> Tampilkan nama dan kota semua pelanggan.

<details><summary>Lihat jawaban</summary>

```sql
SELECT nama, kota
FROM pelanggan;
```

</details>

?? Apa arti `FROM produk` dalam sebuah query?
( ) Hasilnya disimpan ke tabel produk | Bukan. `SELECT` hanya membaca, tidak menyimpan apa pun.
(x) Datanya diambil dari tabel produk | Benar. `FROM` menyebut sumber datanya.
( ) Hanya produk yang bernama "produk" yang ditampilkan | Bukan. Menyaring isi baris adalah tugas `WHERE`, di Bab 3.

:: Ringkasan
- Kamu bisa belajar langsung di halaman ini, atau memakai DB Browser dan terminal.
- `SELECT` menyebut kolom, `FROM` menyebut tabel, `;` mengakhiri query.
- `--` memulai komentar.

# Mengambil data

## select | Bab 2. SELECT: memilih kolom

:: Di bab ini
- Memilih kolom, atau semuanya sekaligus
- Berhitung di dalam query
- Memberi nama pada kolom hasil
- Membuang baris yang kembar

### Semua kolom atau sebagian

Tanda bintang berarti "semua kolom". Praktis untuk mengintip isi tabel yang belum kamu kenal.

```sql
SELECT * FROM pelanggan;
```

Untuk query yang akan dipakai terus, sebutkan kolomnya satu per satu. Hasilnya lebih mudah dibaca, dan tidak berubah tiba-tiba saat seseorang menambah kolom baru. Urutan kolom di hasil mengikuti urutan yang kamu tulis:

```sql
SELECT kota, nama
FROM pelanggan;
```

### Berhitung

Kolom boleh dihitung. Ini nilai barang yang ada di rak untuk setiap produk:

```sql
SELECT nama, harga, stok, harga * stok
FROM produk;
```

Tandanya `+`, `-`, `*` untuk kali, `/` untuk bagi, dan `%` untuk sisa bagi. Kali dan bagi dikerjakan lebih dulu, jadi pakai kurung kalau urutannya penting. `SELECT` hanya menampilkan. Isi tabel aslinya tidak berubah.

### Memberi nama dengan AS

Judul kolom `harga * stok` kurang enak dibaca. Beri nama lain dengan `AS`. Nama pengganti ini disebut **alias**.

```sql
SELECT
  nama,
  harga * stok AS nilai_stok
FROM produk;
```

Pakai huruf kecil dan garis bawah untuk alias. Kalau harus memakai spasi, apit dengan kutip ganda, misalnya `AS "Nilai stok"`.

### Teks dan menyambung teks

Teks ditulis di antara **kutip tunggal**. Tanda `||` menyambung teks:

```sql
SELECT nama || ' dari ' || kota AS perkenalan
FROM pelanggan;
```

Di MySQL, tanda `||` punya arti lain. Di sana pakai `CONCAT(nama, ' dari ', kota)`.

### Membuang yang kembar dengan DISTINCT

Dari kota mana saja pelanggan kita? Tanpa `DISTINCT`, Bandung akan muncul tiga kali.

```sql
SELECT DISTINCT kota
FROM pelanggan;
```

`DISTINCT` berlaku untuk **seluruh baris hasil**, bukan hanya kolom pertama. `SELECT DISTINCT kota, nama` tetap menampilkan delapan baris, karena pasangan kota dan namanya memang berbeda semua.

### SELECT tanpa FROM

Untuk hitungan yang tidak butuh tabel, `FROM` boleh tidak ditulis:

```sql
SELECT
  85000 * 3 AS total,
  7 / 2     AS bagi_bulat,
  7 / 2.0   AS bagi_desimal;
```

Perhatikan `7 / 2`. Di SQLite dan PostgreSQL, bilangan bulat dibagi bilangan bulat menghasilkan bilangan bulat, dan sisanya dibuang. Tulis salah satunya sebagai desimal kalau kamu butuh koma. Di MySQL, `7 / 2` langsung menghasilkan 3.5.

### Yang sering keliru

Lupa koma di antara kolom tidak selalu menimbulkan error. Database mengira kata kedua adalah alias:

```sql
SELECT nama kota
FROM pelanggan
LIMIT 2;
```

Hasilnya satu kolom berjudul `kota` yang isinya nama orang. Kalau jumlah kolom di hasil lebih sedikit dari yang kamu tulis, cari koma yang hilang.

Koma berlebih sebelum `FROM` justru langsung ditolak:

```gagal syntax error
SELECT nama, harga,
FROM produk;
```

| Yang muncul | Penyebab dan solusinya |
|---|---|
| `near "FROM": syntax error` | Ada koma sebelum `FROM`. Hapus. |
| Kolomnya kurang satu | Ada koma yang tertinggal di antara dua kolom. |
| Hasil bagi selalu bulat | Bulat dibagi bulat. Pakai `2.0`. |

?> Tampilkan `nama` setiap produk dan harganya setelah naik 10 persen, dengan judul kolom `harga_baru`. Petunjuk: naik 10 persen sama dengan dikali 110 lalu dibagi 100.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  nama,
  harga * 110 / 100 AS harga_baru
FROM produk;
```

Mengalikan dulu baru membagi membuat hasilnya tepat walaupun semuanya bilangan bulat. Kalau ditulis `harga * (110 / 100)`, isi kurungnya menjadi 1 dan harganya tidak naik.

</details>

?? Apa hasil `SELECT DISTINCT kota FROM pelanggan` kalau ada tiga orang dari Bandung?
(x) Bandung muncul satu kali | Benar. Baris yang kembar cukup ditampilkan sekali.
( ) Bandung muncul tiga kali | Itu yang terjadi tanpa `DISTINCT`.
( ) Bandung tidak muncul | Bukan. Yang dibuang hanya kembarannya.

:: Ringkasan
- `*` untuk semua kolom, tetapi lebih baik sebutkan yang kamu butuhkan.
- `AS` memberi nama pada kolom hasil.
- `||` menyambung teks, dan teks memakai kutip tunggal.
- `DISTINCT` membuang baris hasil yang kembar.

## where | Bab 3. WHERE: menyaring baris

:: Di bab ini
- Mengambil hanya baris yang memenuhi syarat
- Menggabungkan beberapa syarat
- Mencari teks yang mirip

`SELECT` memilih kolom, `WHERE` memilih baris. Database memeriksa setiap baris satu per satu. Baris yang memenuhi syarat ikut ke hasil, sisanya dilewati.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota = 'Bandung';
```

@@VIDEO saring | Animasi: baris pelanggan diperiksa satu per satu dan hanya yang dari Bandung yang lolos | Setiap baris ditanya "apakah kotanya Bandung?". Ani dan Citra lolos, Budi dan Dimas tidak.

### Membandingkan

| Tanda | Artinya | Contoh |
|---|---|---|
| `=` | Sama dengan | `kota = 'Bandung'` |
| `<>` | Tidak sama dengan, boleh juga `!=` | `status <> 'batal'` |
| `<` dan `>` | Kurang dari, lebih dari | `harga > 50000` |
| `<=` dan `>=` | Paling banyak, paling sedikit | `stok <= 10` |

Angka ditulis apa adanya, teks dan tanggal memakai kutip tunggal. Tanggal yang ditulis `tahun-bulan-hari` bisa dibandingkan langsung. Teks dibandingkan dari kiri, jadi tahunnya dulu, lalu bulan, lalu hari. Ini pesanan mulai 1 Juni:

```sql
SELECT id, tanggal, status
FROM pesanan
WHERE tanggal >= '2026-06-01';
```

### Menggabungkan syarat: AND, OR, NOT

- `AND` berarti kedua syarat harus terpenuhi.
- `OR` berarti salah satu saja cukup.
- `NOT` membalik syarat. `NOT kota = 'Bandung'` berarti semua yang bukan Bandung.

Ini produk yang murah **dan** stoknya banyak:

```sql
SELECT nama, harga, stok
FROM produk
WHERE harga < 30000
  AND stok >= 40;
```

`AND` dikerjakan lebih dulu daripada `OR`. Kalau keduanya dipakai bersama, tulis kurung supaya maksudmu jelas. Coba jalankan query ini, lalu hapus kurungnya dan lihat bedanya:

```sql
SELECT nama, kategori_id, harga
FROM produk
WHERE (kategori_id = 1 OR kategori_id = 2)
  AND harga < 20000;
```

Tanpa kurung, database membacanya sebagai "kategori 1 berapa pun harganya, atau kategori 2 yang di bawah 20000".

### Daftar dan rentang: IN dan BETWEEN

`IN` menggantikan banyak `OR`. Query ini sama artinya dengan `kota = 'Bandung' OR kota = 'Malang'`. Untuk kebalikannya, tulis `NOT IN`.

```sql
SELECT nama, kota
FROM pelanggan
WHERE kota IN ('Bandung', 'Malang');
```

`BETWEEN` mengambil rentang, termasuk kedua ujungnya:

```sql
SELECT nama, harga
FROM produk
WHERE harga BETWEEN 20000 AND 45000;
```

Kue Nastar yang harganya tepat 45000 ikut terambil.

### Mencari teks yang mirip: LIKE

`LIKE` mencocokkan pola. Tanda `%` mewakili teks apa saja, sepanjang apa pun, termasuk kosong. Tanda `_` mewakili tepat satu huruf.

| Pola | Cocok dengan |
|---|---|
| `'Kopi%'` | Yang diawali "Kopi" |
| `'%a'` | Yang diakhiri huruf a |
| `'%teh%'` | Yang mengandung "teh" di mana saja |
| `'_ani%'` | Huruf pertama apa saja, lalu "ani" |

```sql
SELECT nama
FROM produk
WHERE nama LIKE '%teh%';
```

Di SQLite dan MySQL, `LIKE` biasanya tidak membedakan huruf besar dan kecil, jadi "Teh Melati" ikut ditemukan. Di PostgreSQL, `LIKE` membedakannya. Pakai `ILIKE` di sana.

### Yang sering keliru

Teks tanpa kutip dianggap nama kolom:

```gagal no such column
SELECT nama
FROM pelanggan
WHERE kota = Bandung;
```

| Yang ditulis | Masalahnya |
|---|---|
| `WHERE kota = "Bandung"` | Kutip ganda seharusnya untuk nama kolom. SQLite memaafkannya, PostgreSQL menolak. Pakai kutip tunggal. |
| `WHERE kota = 'bandung'` | Tidak ketemu, karena `=` membedakan huruf besar dan kecil di SQLite dan PostgreSQL. |
| `WHERE kategori_id = 1 AND 2` | Angka 2 dibaca sebagai syarat tersendiri, bukan sebagai kategori 2. Tulis lengkap: `kategori_id = 1 OR kategori_id = 2`, atau pakai `IN (1, 2)`. |
| `WHERE kota = 'Bandung' AND kota = 'Malang'` | Selalu kosong. Satu orang tidak mungkin punya dua kota di satu kolom. Pakai `OR`. |

Teks yang mengandung tanda kutip tunggal ditulis dengan dua kutip: `'Jum''at'`.

?> Tampilkan `nama` dan `harga` produk yang stoknya di bawah 20 dan harganya lebih dari 40000.

<details><summary>Lihat jawaban</summary>

```sql
SELECT nama, harga
FROM produk
WHERE stok < 20
  AND harga > 40000;
```

</details>

?> Tampilkan `id` dan `tanggal` pesanan bulan Mei 2026 yang tidak batal.

<details><summary>Lihat jawaban</summary>

```sql
SELECT id, tanggal
FROM pesanan
WHERE tanggal BETWEEN '2026-05-01' AND '2026-05-31'
  AND status <> 'batal';
```

</details>

?? Mana yang menemukan "Kopi Susu Botol"?
( ) `nama LIKE 'Susu'` | Tidak. Tanpa `%`, seluruh teksnya harus persis "Susu".
(x) `nama LIKE '%susu%'` | Benar. Boleh ada teks apa saja sebelum dan sesudahnya.
( ) `nama = '%Susu%'` | Tidak. Tanda `%` hanya berarti khusus di dalam `LIKE`.

:: Ringkasan
- `WHERE` menyaring baris sebelum ditampilkan.
- Pakai kurung saat `AND` dan `OR` bertemu.
- `IN` untuk daftar, `BETWEEN` untuk rentang, `LIKE` untuk teks yang mirip.

## urut | Bab 4. ORDER BY dan LIMIT

:: Di bab ini
- Mengurutkan hasil naik atau turun
- Mengambil beberapa baris teratas
- Membagi hasil menjadi halaman

Tanpa `ORDER BY`, urutan baris **tidak dijamin**. Hari ini mungkin terlihat urut, besok bisa berbeda. Kalau urutannya penting, tulis.

```sql
SELECT nama, harga
FROM produk
ORDER BY harga;
```

Urutan bawaannya naik, dari kecil ke besar atau dari A ke Z. Tambahkan `DESC` (dari *descending*) untuk urutan turun.

```sql
SELECT nama, harga
FROM produk
ORDER BY harga DESC;
```

### Lebih dari satu kolom

Kolom kedua dipakai hanya kalau kolom pertama nilainya sama. Di sini pelanggan diurutkan menurut kota, lalu di dalam kota yang sama diurutkan dari pendaftar terbaru:

```sql
SELECT kota, nama, tanggal_daftar
FROM pelanggan
ORDER BY kota, tanggal_daftar DESC;
```

`DESC` hanya berlaku untuk kolom yang ditulis tepat di sebelah kirinya, yaitu `tanggal_daftar`. Kolom `kota` tetap naik.

### Mengambil beberapa saja: LIMIT

Tiga produk termahal:

```sql
SELECT nama, harga
FROM produk
ORDER BY harga DESC
LIMIT 3;
```

`LIMIT` tanpa `ORDER BY` mengambil tiga baris sembarang. Itu cukup untuk mengintip isi tabel, tetapi bukan untuk mencari "tiga termahal".

### Halaman berikutnya: OFFSET

`OFFSET` melewati sejumlah baris dulu. Dengan 4 produk per halaman, halaman kedua melewati 4 baris:

```sql
SELECT id, nama
FROM produk
ORDER BY id
LIMIT 4 OFFSET 4;
```

Rumusnya: `OFFSET = (halaman - 1) * isi per halaman`.

### Mengurutkan menurut hitungan

Alias boleh dipakai di `ORDER BY`:

```sql
SELECT nama, harga * stok AS nilai_stok
FROM produk
ORDER BY nilai_stok DESC
LIMIT 5;
```

### Urutan menulis

Bagian-bagian query harus ditulis dengan urutan ini. Yang tidak dipakai boleh dilewati, tetapi urutannya tidak boleh ditukar.

```text
SELECT   kolom
FROM     tabel
WHERE    syarat
ORDER BY kolom
LIMIT    jumlah
```

### Yang sering keliru

```gagal syntax error
SELECT nama, harga
FROM produk
ORDER BY harga
WHERE stok > 0;
```

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `near "WHERE": syntax error` | `WHERE` ditulis setelah `ORDER BY`. Pindahkan ke atasnya. |
| Angka urut jadi 1, 10, 2 | Angkanya tersimpan sebagai teks. Ubah dengan `CAST(kolom AS INTEGER)`, dibahas di Bab 6. |
| Dua baris bernilai sama bertukar tempat | Tambahkan kolom penentu, misalnya `ORDER BY harga, id`. |

`LIMIT` berlaku di SQLite, PostgreSQL, dan MySQL. Di SQL Server tulisannya `SELECT TOP 3 ...`.

?> Tampilkan `nama` dan `stok` dari 3 produk dengan stok paling sedikit, tetapi yang stoknya masih ada. Urutkan dari yang paling sedikit.

<details><summary>Lihat jawaban</summary>

```sql
SELECT nama, stok
FROM produk
WHERE stok > 0
ORDER BY stok
LIMIT 3;
```

</details>

?? Kamu menulis `SELECT nama FROM produk LIMIT 1`. Produk mana yang muncul?
( ) Yang paling murah | Tidak ada yang meminta diurutkan menurut harga.
( ) Yang pertama menurut abjad | Tidak ada `ORDER BY nama` di sana.
(x) Tidak ada jaminan | Benar. Tanpa `ORDER BY`, database bebas memilih baris mana pun.

:: Ringkasan
- `ORDER BY` mengurutkan, `DESC` membaliknya.
- `LIMIT` membatasi jumlah baris, `OFFSET` melewati baris.
- Urutan menulisnya: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`.

## null | Bab 5. NULL: nilai yang tidak diketahui

:: Di bab ini
- Memahami arti `NULL`
- Mencari data yang kosong
- Mengganti `NULL` saat ditampilkan

Citra dan Eka tidak mengisi email saat mendaftar. Database mencatatnya sebagai `NULL`, artinya **tidak diketahui**.

```sql
SELECT nama, email
FROM pelanggan;
```

`NULL` bukan angka 0, dan bukan teks kosong `''`. Stok 0 berarti kita tahu barangnya habis. Stok `NULL` berarti belum ada yang menghitung.

### Membandingkan dengan NULL

Coba cari pelanggan tanpa email dengan tanda sama dengan:

```sql
SELECT nama
FROM pelanggan
WHERE email = NULL;
```

Hasilnya kosong, padahal ada dua orang. Sebabnya, "apakah nilai yang tidak diketahui sama dengan nilai yang tidak diketahui?" tidak bisa dijawab ya atau tidak. Jawabannya juga tidak diketahui, yaitu `NULL`. `WHERE` hanya meloloskan baris yang jawabannya benar.

@@VIDEO null | Animasi: tiga baris diperiksa dengan email = NULL dan semuanya tidak lolos, lalu diperiksa dengan IS NULL | Dengan `= NULL`, jawabannya selalu "tidak tahu", jadi tidak ada baris yang lolos. `IS NULL` bertanya "apakah kosong?", dan itu bisa dijawab.

Untuk mencari yang kosong, pakai `IS NULL`. Kebalikannya `IS NOT NULL`.

```sql
SELECT nama
FROM pelanggan
WHERE email IS NULL;
```

### Hitungan yang melibatkan NULL

Hampir semua hitungan yang melibatkan `NULL` menghasilkan `NULL`:

```sql
SELECT
  5 + NULL        AS tambah,
  'Halo ' || NULL AS sambung,
  NULL = NULL     AS sama,
  NULL IS NULL    AS kosong;
```

SQLite menampilkan benar sebagai 1 dan salah sebagai 0.

### Mengganti NULL dengan COALESCE

`COALESCE` mengambil nilai pertama yang tidak `NULL`. Cocok untuk memberi teks pengganti:

```sql
SELECT
  nama,
  COALESCE(email, 'belum ada') AS email
FROM pelanggan;
```

Isi tabelnya tidak berubah. Yang diganti hanya tampilannya.

### Baris yang diam-diam hilang

Jebakan ini mudah terlewat karena tidak ada pesan error. Kamu ingin semua produk selain kategori 1:

```sql
SELECT nama, kategori_id
FROM produk
WHERE kategori_id <> 1;
```

Kartu Ucapan tidak muncul. Kategorinya `NULL`, jadi "apakah kategorinya bukan 1?" dijawab tidak tahu, dan barisnya dibuang. Kalau kamu ingin baris itu ikut, tambahkan syaratnya:

```sql
SELECT nama, kategori_id
FROM produk
WHERE kategori_id <> 1
   OR kategori_id IS NULL;
```

### Yang sering keliru

| Yang ditulis | Seharusnya |
|---|---|
| `WHERE email = NULL` | `WHERE email IS NULL` |
| `WHERE email <> NULL` | `WHERE email IS NOT NULL` |
| `WHERE email = 'NULL'` | Itu mencari teks bertuliskan "NULL". Pakai `IS NULL`. |
| `WHERE email = ''` untuk mencari yang belum diisi | Teks kosong berbeda dari `NULL`. Periksa keduanya kalau datamu tercampur. |

Saat diurutkan, SQLite dan MySQL menaruh `NULL` paling awal, sedangkan PostgreSQL paling akhir. Kalau letaknya penting, tulis `ORDER BY email NULLS LAST`. MySQL tidak mengenal tulisan itu.

?> Tampilkan `id` dan `tanggal` pesanan yang tidak punya pelanggan terdaftar.

<details><summary>Lihat jawaban</summary>

```sql
SELECT id, tanggal
FROM pesanan
WHERE pelanggan_id IS NULL;
```

Pesanan 112 dibeli orang yang tidak punya akun, jadi `pelanggan_id`-nya kosong.

</details>

?? Kenapa `WHERE email = NULL` tidak menemukan siapa pun?
( ) Karena tidak ada pelanggan tanpa email | Ada dua: Citra dan Eka.
(x) Karena membandingkan dengan `NULL` hasilnya tidak diketahui, bukan benar | Benar. `WHERE` hanya meloloskan yang benar.
( ) Karena `NULL` harus ditulis di dalam kutip | Tidak. `'NULL'` adalah teks biasa.

:: Ringkasan
- `NULL` berarti tidak diketahui, bukan nol dan bukan teks kosong.
- Cari dengan `IS NULL` atau `IS NOT NULL`.
- `COALESCE(kolom, pengganti)` memberi nilai cadangan.
- Syarat `<>` ikut membuang baris yang nilainya `NULL`.

## fungsi | Bab 6. Fungsi teks, angka, dan tanggal

:: Di bab ini
- Merapikan teks
- Membulatkan angka
- Mengambil bulan atau menghitung selisih hari

**Fungsi** menerima nilai, mengolahnya, lalu mengembalikan hasil. Nilainya ditulis di dalam kurung. Kamu sudah memakai satu: `COALESCE`.

### Teks

```sql
SELECT
  nama,
  UPPER(nama)        AS besar,
  LENGTH(nama)       AS panjang,
  SUBSTR(nama, 1, 3) AS tiga_huruf
FROM pelanggan
LIMIT 3;
```

| Fungsi | Gunanya | Contoh | Hasil |
|---|---|---|---|
| `UPPER`, `LOWER` | Huruf besar, huruf kecil | `LOWER('Teh')` | teh |
| `LENGTH` | Jumlah huruf | `LENGTH('Teh')` | 3 |
| `TRIM` | Membuang spasi di ujung | `TRIM('  Teh ')` | Teh |
| `REPLACE` | Mengganti teks | `REPLACE('Teh Hijau', 'Teh', 'Matcha')` | Matcha Hijau |
| `SUBSTR` | Mengambil sebagian: teksnya, mulai huruf ke berapa, berapa huruf | `SUBSTR('Bandung', 1, 4)` | Band |
| `INSTR` | Letak teks yang dicari, 0 kalau tidak ada | `INSTR('a@b', '@')` | 2 |

Fungsi boleh ditumpuk. Yang paling dalam dikerjakan lebih dulu. Ini mengambil nama depan, yaitu teks sebelum spasi pertama:

```sql
SELECT
  nama,
  SUBSTR(nama, 1, INSTR(nama, ' ') - 1)
    AS nama_depan
FROM pelanggan
LIMIT 3;
```

Ikuti dengan `Ani Lestari`:

- `INSTR(nama, ' ')` mencari spasi pertama. Letaknya di urutan ke-4.
- Dikurangi 1 menjadi 3, supaya spasinya tidak ikut.
- `SUBSTR(nama, 1, 3)` mengambil 3 huruf mulai dari huruf ke-1, yaitu `Ani`.

### Angka

```sql
SELECT
  ROUND(17.456, 1)      AS bulat_1,
  ROUND(17.5)           AS bulat,
  ABS(-20)              AS tanpa_minus,
  CAST('25' AS INTEGER) AS jadi_angka;
```

Angka kedua di `ROUND` adalah jumlah angka di belakang koma. `ABS` membuang tanda minus. `CAST` mengubah tipe nilai, misalnya dari teks menjadi angka. Ini diperlukan kalau datanya berasal dari berkas yang semua isinya terbaca sebagai teks.

### Tanggal

SQLite tidak punya tipe khusus untuk tanggal. Tanggal disimpan sebagai teks `tahun-bulan-hari`, lalu diolah dengan fungsi. `strftime` mengambil bagian yang kamu mau:

```sql
SELECT
  id,
  tanggal,
  strftime('%Y', tanggal) AS tahun,
  strftime('%m', tanggal) AS bulan
FROM pesanan
LIMIT 3;
```

Kodenya `%Y` untuk tahun, `%m` untuk bulan, dan `%d` untuk hari. Boleh digabung, misalnya `'%Y-%m'` menghasilkan `2026-04`. Hasilnya teks, jadi bandingkan dengan teks juga: `strftime('%m', tanggal) = '04'`, bukan `= 4`.

Untuk menggeser tanggal, tambahkan keterangan di `date`. Untuk selisih hari, kurangkan dua `julianday`, yaitu tanggal yang diubah menjadi angka hari.

```sql
SELECT
  date('2026-04-02', '+7 days')
    AS seminggu_lagi,
  date('2026-04-02', 'start of month', '+1 month', '-1 day')
    AS akhir_bulan,
  julianday('2026-04-19') - julianday('2026-04-02')
    AS selisih_hari;
```

Keterangan di `date` dikerjakan dari kiri ke kanan. Untuk `akhir_bulan`: mundur ke tanggal 1 April, maju sebulan ke 1 Mei, lalu mundur sehari ke 30 April. Dengan cara ini kamu tidak perlu tahu bulan itu berisi 30 atau 31 hari.

`date('now')` memberi tanggal hari ini menurut waktu UTC, tujuh jam di belakang WIB. Pakai `date('now', '+7 hours')` untuk WIB.

Fungsi tanggal adalah bagian yang paling berbeda antar-database:

Huruf `t` di tabel ini mewakili kolom tanggalmu.

| Mau apa | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Hari ini | `date('now')` | `CURRENT_DATE` | `CURDATE()` |
| Tahun dan bulan | `strftime('%Y-%m', t)` | `to_char(t, 'YYYY-MM')` | `DATE_FORMAT(t, '%Y-%m')` |
| Tambah 7 hari | `date(t, '+7 days')` | `t + INTERVAL '7 days'` | `t + INTERVAL 7 DAY` |

### Yang sering keliru

| Yang terjadi | Penyebab dan solusinya |
|---|---|
| `no such function: LEFT` | Fungsi itu milik MySQL dan PostgreSQL. Di SQLite pakai `SUBSTR`. |
| `SUBSTR(nama, 0, 3)` kurang satu huruf | Hitungannya mulai dari 1, bukan 0. |
| Hasil `strftime` kosong atau `NULL` | Tanggalnya ditulis `02-04-2026`. SQLite hanya mengerti `2026-04-02`. |
| Pencarian tetap luput walau teksnya terlihat sama | Mungkin ada spasi di ujung. Bandingkan dengan `TRIM(kolom)`. |

?> Tampilkan `nama` dan `bulan_daftar` semua pelanggan. Isi `bulan_daftar` berbentuk seperti `2026-01`.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  nama,
  strftime('%Y-%m', tanggal_daftar)
    AS bulan_daftar
FROM pelanggan;
```

`SUBSTR(tanggal_daftar, 1, 7)` memberi hasil yang sama, karena tanggalnya memang teks.

</details>

?? Apa hasil `UPPER(TRIM('  teh '))`?
(x) `TEH` | Benar. Spasinya dibuang dulu, lalu hurufnya dibesarkan.
( ) `  TEH ` | Tidak. `TRIM` sudah membuang spasi di kedua ujung.
( ) Error, karena dua fungsi ditumpuk | Tidak. Hasil satu fungsi boleh langsung masuk ke fungsi lain.

:: Ringkasan
- Fungsi mengolah nilai per baris, dan boleh ditumpuk.
- `SUBSTR`, `TRIM`, `REPLACE` untuk teks. `ROUND` dan `CAST` untuk angka.
- `strftime`, `date`, dan `julianday` untuk tanggal di SQLite.

## kasus | Bab 7. CASE: memilih nilai

:: Di bab ini
- Memberi label menurut syarat
- Mengurutkan dengan aturan sendiri
- Menghindari pembagian dengan nol

`CASE` mirip "kalau begini, tampilkan itu". Syaratnya diperiksa dari atas, dan yang pertama benar dipakai.

```sql
SELECT
  nama,
  stok,
  CASE
    WHEN stok = 0  THEN 'habis'
    WHEN stok < 15 THEN 'menipis'
    ELSE 'aman'
  END AS keterangan
FROM produk;
```

- `WHEN ... THEN ...` adalah satu syarat dan hasilnya. Boleh sebanyak yang kamu perlukan.
- `ELSE` menampung sisanya. Kalau tidak ditulis, sisanya menjadi `NULL`.
- `END` menutup `CASE`. Bagian ini paling sering terlupa.

Urutan penting. Kalau `stok < 15` ditaruh paling atas, Cokelat Batang akan disebut "menipis" padahal sudah habis, karena 0 juga kurang dari 15.

### Bentuk pendek

Kalau yang dibandingkan selalu kolom yang sama, tulis kolomnya sekali:

```sql
SELECT
  id,
  CASE status
    WHEN 'selesai' THEN 'Sudah diterima'
    WHEN 'dikirim' THEN 'Di perjalanan'
    ELSE 'Dibatalkan'
  END AS keterangan
FROM pesanan
WHERE id >= 105;
```

### Mengurutkan dengan aturan sendiri

Status menurut abjad adalah batal, dikirim, selesai. Orang gudang ingin yang masih di jalan muncul dulu:

```sql
SELECT id, status
FROM pesanan
ORDER BY
  CASE status
    WHEN 'dikirim' THEN 1
    WHEN 'batal'   THEN 2
    ELSE 3
  END,
  id
LIMIT 5;
```

### Pembagian dengan nol

Di SQLite dan MySQL, pembagian dengan nol menghasilkan `NULL`. Di PostgreSQL, query-nya langsung gagal. Supaya aman di mana pun, pakai `NULLIF(stok, 0)`. Hasilnya `stok` seperti biasa, kecuali kalau stoknya 0, hasilnya `NULL`. Membagi dengan `NULL` tidak menimbulkan error, hanya menghasilkan `NULL`.

Misalnya ada dana promosi Rp100.000 per produk, dibagi rata ke setiap barang yang tersisa:

```sql
SELECT
  nama,
  stok,
  100000 / NULLIF(stok, 0) AS promosi_per_barang
FROM produk
WHERE stok < 15;
```

### Yang sering keliru

```gagal syntax error
SELECT
  nama,
  CASE WHEN stok = 0 THEN 'habis'
       ELSE 'ada'
FROM produk;
```

Pesannya menunjuk ke `FROM`, padahal yang kurang adalah `END` sebelum baris itu. Kalau kata yang ditunjuk terlihat baik-baik saja, periksa tepat **sebelum** kata itu.

?> Tampilkan `nama`, `harga`, dan `kelas` setiap produk. Kelasnya `murah` untuk harga di bawah 20000, `mahal` untuk harga 80000 ke atas, dan `sedang` untuk sisanya.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  nama,
  harga,
  CASE
    WHEN harga < 20000  THEN 'murah'
    WHEN harga >= 80000 THEN 'mahal'
    ELSE 'sedang'
  END AS kelas
FROM produk;
```

</details>

?? Apa yang muncul kalau tidak ada `WHEN` yang cocok dan `ELSE` tidak ditulis?
( ) Barisnya hilang dari hasil | Tidak. `CASE` memilih nilai, bukan menyaring baris.
( ) Pesan error | Tidak. Query tetap berjalan.
(x) `NULL` | Benar. Tulis `ELSE` kalau kamu ingin nilai lain.

:: Ringkasan
- `CASE WHEN ... THEN ... ELSE ... END` memilih nilai menurut syarat.
- Syarat diperiksa dari atas, jadi taruh yang paling khusus lebih dulu.
- `CASE` bisa dipakai di `SELECT`, `ORDER BY`, dan `WHERE`.

## katalog | Proyek latihan: katalog toko

:: Di proyek ini
- Menggabungkan Bab 2 sampai 7 dalam satu query
- Membangun query sedikit demi sedikit

Pemilik toko ingin daftar harga untuk ditempel di etalase. Permintaannya:

- Hanya barang yang stoknya masih ada.
- Harga ditulis seperti "Rp85.000".
- Barang dengan stok kurang dari 15 diberi tanda "sisa sedikit".
- Yang termurah di atas.

### Langkah 1: ambil barisnya dulu

```sql
SELECT nama, harga, stok
FROM produk
WHERE stok > 0
ORDER BY harga;
```

Pastikan jumlah barisnya masuk akal. Ada 12 produk dan 1 yang habis, jadi 11 baris sudah tepat.

### Langkah 2: rapikan harganya

SQLite punya `printf` untuk membentuk teks. Pola `%,d` berarti "tulis sebagai bilangan bulat dengan pemisah ribuan". Pemisahnya koma, jadi `REPLACE` menggantinya dengan titik: `85000` menjadi `85,000`, lalu `85.000`.

```sql
SELECT
  nama,
  'Rp' || REPLACE(printf('%,d', harga), ',', '.')
    AS harga
FROM produk
WHERE stok > 0
ORDER BY produk.harga
LIMIT 4;
```

Perhatikan `ORDER BY produk.harga`. Alias `harga` sekarang berisi teks "Rp5.000". Kalau diurutkan sebagai teks, "Rp12.000" muncul sebelum "Rp5.000". Dengan menyebut nama tabelnya, yang dipakai adalah kolom angka yang asli.

### Langkah 3: tambahkan keterangan

```sql
SELECT
  nama,
  'Rp' || REPLACE(printf('%,d', harga), ',', '.')
    AS harga,
  CASE
    WHEN stok < 15 THEN 'sisa sedikit'
    ELSE ''
  END AS keterangan
FROM produk
WHERE stok > 0
ORDER BY produk.harga;
```

Query panjang jarang ditulis sekali jadi. Mulai dari yang paling sederhana, jalankan, lalu tambah satu hal.

?> Buat daftar kontak pelanggan berisi `nama` dan `kontak`. Isi `kontak` adalah email dengan huruf besar semua, atau `TIDAK ADA` kalau emailnya kosong. Urutkan menurut `nama`.

<details><summary>Lihat jawaban</summary>

```sql
SELECT
  nama,
  UPPER(COALESCE(email, 'tidak ada'))
    AS kontak
FROM pelanggan
ORDER BY nama;
```

</details>

:: Ringkasan
- Bangun query bertahap dan periksa hasilnya di setiap langkah.
- Alias yang namanya sama dengan kolom asli bisa mengubah urutan. Sebut nama tabelnya kalau perlu.

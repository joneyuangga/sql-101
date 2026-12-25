-- Database contoh "Toko Senja". Semua nama dan angka fiktif.
PRAGMA foreign_keys = ON;

CREATE TABLE kategori (
  id   INTEGER PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);

CREATE TABLE produk (
  id          INTEGER PRIMARY KEY,
  nama        TEXT NOT NULL,
  kategori_id INTEGER REFERENCES kategori(id),
  harga       INTEGER NOT NULL CHECK (harga > 0),
  stok        INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0)
);

CREATE TABLE pelanggan (
  id             INTEGER PRIMARY KEY,
  nama           TEXT NOT NULL,
  kota           TEXT NOT NULL,
  email          TEXT UNIQUE,
  tanggal_daftar TEXT NOT NULL
);

CREATE TABLE pesanan (
  id           INTEGER PRIMARY KEY,
  pelanggan_id INTEGER REFERENCES pelanggan(id),
  tanggal      TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'dikirim'
               CHECK (status IN ('dikirim', 'selesai', 'batal'))
);

CREATE TABLE item_pesanan (
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id),
  produk_id  INTEGER NOT NULL REFERENCES produk(id),
  jumlah     INTEGER NOT NULL CHECK (jumlah > 0),
  harga      INTEGER NOT NULL,
  PRIMARY KEY (pesanan_id, produk_id)
);

CREATE TABLE pegawai (
  id        INTEGER PRIMARY KEY,
  nama      TEXT NOT NULL,
  jabatan   TEXT NOT NULL,
  gaji      INTEGER NOT NULL,
  atasan_id INTEGER REFERENCES pegawai(id)
);

INSERT INTO kategori (id, nama) VALUES
  (1, 'Kopi'), (2, 'Teh'), (3, 'Camilan'), (4, 'Peralatan'), (5, 'Hadiah');

INSERT INTO produk (id, nama, kategori_id, harga, stok) VALUES
  (1,  'Kopi Gayo',         1,    85000,  20),
  (2,  'Kopi Toraja',       1,    95000,  12),
  (3,  'Kopi Susu Botol',   1,    18000,  40),
  (4,  'Teh Melati',        2,    15000,  60),
  (5,  'Teh Hijau',         2,    22000,  35),
  (6,  'Keripik Singkong',  3,    12000,  80),
  (7,  'Kue Nastar',        3,    45000,  15),
  (8,  'Cokelat Batang',    3,    25000,  0),
  (9,  'Gelas Keramik',     4,    35000,  25),
  (10, 'Saringan Teh',      4,    20000,  18),
  (11, 'Teko Kaca',         4,    120000, 5),
  (12, 'Kartu Ucapan',      NULL, 5000,   100);

INSERT INTO pelanggan (id, nama, kota, email, tanggal_daftar) VALUES
  (1, 'Ani Lestari',   'Bandung',    'ani@example.com',   '2026-01-05'),
  (2, 'Budi Santoso',  'Jakarta',    'budi@example.com',  '2026-01-12'),
  (3, 'Citra Dewi',    'Bandung',    NULL,                '2026-02-03'),
  (4, 'Dimas Pratama', 'Surabaya',   'dimas@example.com', '2026-02-20'),
  (5, 'Eka Putri',     'Jakarta',    NULL,                '2026-03-08'),
  (6, 'Fajar Nugroho', 'Yogyakarta', 'fajar@example.com', '2026-03-15'),
  (7, 'Gita Sari',     'Bandung',    'gita@example.com',  '2026-04-01'),
  (8, 'Hadi Wijaya',   'Malang',     'hadi@example.com',  '2026-04-18');

INSERT INTO pesanan (id, pelanggan_id, tanggal, status) VALUES
  (101, 1,    '2026-04-02', 'selesai'),
  (102, 2,    '2026-04-05', 'selesai'),
  (103, 1,    '2026-04-11', 'selesai'),
  (104, 3,    '2026-04-19', 'selesai'),
  (105, 4,    '2026-05-03', 'selesai'),
  (106, 2,    '2026-05-08', 'batal'),
  (107, 7,    '2026-05-14', 'selesai'),
  (108, 1,    '2026-05-21', 'selesai'),
  (109, 6,    '2026-06-02', 'selesai'),
  (110, 3,    '2026-06-07', 'dikirim'),
  (111, 7,    '2026-06-15', 'dikirim'),
  (112, NULL, '2026-06-20', 'selesai');

INSERT INTO item_pesanan (pesanan_id, produk_id, jumlah, harga) VALUES
  (101, 1, 1, 80000), (101, 4, 2, 15000),
  (102, 3, 3, 18000), (102, 6, 2, 12000),
  (103, 9, 2, 35000),
  (104, 1, 2, 80000), (104, 7, 1, 45000),
  (105, 11, 1, 120000), (105, 5, 1, 22000),
  (106, 8, 4, 25000),
  (107, 2, 1, 95000), (107, 3, 2, 18000),
  (108, 1, 1, 85000), (108, 6, 3, 12000),
  (109, 4, 4, 15000), (109, 10, 1, 20000),
  (110, 7, 2, 45000), (110, 5, 2, 22000),
  (111, 1, 1, 85000), (111, 9, 1, 35000),
  (112, 3, 4, 18000);

INSERT INTO pegawai (id, nama, jabatan, gaji, atasan_id) VALUES
  (1, 'Rina',  'Pemilik',       9000000, NULL),
  (2, 'Sandi', 'Kepala Gudang', 6500000, 1),
  (3, 'Tari',  'Kasir',         4800000, 1),
  (4, 'Umar',  'Staf Gudang',   4500000, 2),
  (5, 'Vina',  'Staf Gudang',   4500000, 2);

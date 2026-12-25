// Sebelas loop bisu untuk "Belajar SQL dari nol". Angka dan namanya mengikuti database Toko Senja.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { mix } from '../../kit/motion';
import { cm, GARIS, Garis, Gulung, JUDUL, KOTAK, Ket, Kotak, Latar, MONO, NEON, Neon, REDUP, SALAH, TERANG, TINTA, Tanda, Teks, g, geser, io, masuk } from './Dasar';

const Sel: React.FC<{ isi: [string, string]; w1: number; w2: number; warna2?: string }> = ({ isi, w1, w2, warna2 }) => (
  <><span style={{ display: 'inline-block', width: w1 }}>{isi[0]}</span><span style={{ display: 'inline-block', width: w2, color: warna2 }}>{isi[1]}</span></>
);

/* 1. WHERE: baris disaring satu per satu */
export const Saring: React.FC = () => {
  const f = useCurrentFrame(), n = 360, d: [string, string][] = [['Ani', 'Bandung'], ['Budi', 'Jakarta'], ['Citra', 'Bandung'], ['Dimas', 'Surabaya']];
  const y = (i: number) => 292 + i * 104, t0 = (i: number) => 34 + i * 58, lolos = [0, -1, 1, -1];
  const pos = f < 300 ? g(f, [[t0(0) - 14, 0], [t0(0), 0], [t0(1) - 18, 0], [t0(1), 1], [t0(2) - 18, 1], [t0(2), 2], [t0(3) - 18, 2], [t0(3), 3]]) : mix(geser(f, 318, 30), 3, 0);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Setiap baris diperiksa'], [40, 'Ani dari Bandung: lolos'], [92, 'Budi dari Jakarta: tidak'], [150, 'Citra dari Bandung: lolos'], [208, 'Dimas dari Surabaya: tidak'], [270, 'Yang lolos jadi hasil']]} />
      <Kotak x={270} y={172} w={452} h={74} fs={32} garis={NEON} z={2}>kota = 'Bandung' ?</Kotak>
      <Teks x={724} y={172}>hasil</Teks>
      {d.map((_, i) => <Kotak key={i} x={256} y={y(i)} w={400} h={82} putus z={1} />)}
      <div style={{ position: 'absolute', left: 42, top: y(pos) - 51, width: 428, height: 102, borderRadius: 18, border: `4px solid ${NEON}`, boxSizing: 'border-box', zIndex: 6 }} />
      {d.map((b, i) => {
        const pindah = lolos[i] < 0 ? 0 : geser(f, t0(i) + 16) - geser(f, 316 + i * 3, 30), redup = lolos[i] < 0 ? geser(f, t0(i) + 14, 14) - geser(f, 322, 20) : 0;
        return <Kotak key={b[0]} x={mix(pindah, 256, 724)} y={mix(pindah, y(i), 292 + lolos[i] * 104)} w={400} h={82} kiri z={5} o={1 - 0.62 * redup} garis={cm(GARIS, NEON, pindah)}><Sel isi={b} w1={150} w2={190} /></Kotak>;
      })}
      {d.map((_, i) => <Tanda key={i} x={470} y={y(i)} benar={lolos[i] >= 0} besar={58} p={io(f, t0(i) + 4, i === 3 ? 268 : t0(i + 1) + 2)} />)}
    </Latar>
  );
};

/* 2. NULL: = NULL tidak pernah benar, IS NULL bisa dijawab */
export const NilaiNull: React.FC = () => {
  const f = useCurrentFrame(), n = 390, d: [string, string][] = [['Ani', 'ani@...'], ['Budi', 'budi@...'], ['Citra', 'NULL']], y = (i: number) => 330 + i * 118;
  const ganti = geser(f, 182, 24) - geser(f, 356, 24), a = (i: number) => 46 + i * 34, b = (i: number) => 220 + i * 30;
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Siapa yang emailnya kosong?'], [44, 'Sama dengan "tidak tahu"?'], [112, 'Tidak ada yang bisa dijawab'], [184, 'Tanyakan: apakah kosong?'], [282, 'Citra ketemu']]} />
      <Kotak x={480} y={196} w={620} h={92} garis={NEON} z={2}>
        <div style={{ display: 'flex', alignItems: 'center', height: 60 }}><span style={{ fontSize: 38, lineHeight: '60px' }}>WHERE email </span><Gulung isi={['= NULL', 'IS NULL']} p={ganti} h={60} fs={38} w={176} rata="left" /></div>
      </Kotak>
      {d.map((r, i) => {
        const pilih = i === 2 ? masuk(f, b(2) + 4) - geser(f, 350, 20) : 0, redup = i < 2 ? geser(f, b(i) + 6, 14) - geser(f, 350, 20) : 0;
        return <Kotak key={r[0]} x={420} y={y(i)} w={500} h={92} kiri z={3} fs={38} s={1 + 0.03 * pilih} o={1 - 0.6 * redup} garis={cm(GARIS, NEON, pilih)}><Sel isi={r} w1={190} w2={230} warna2={i === 2 ? NEON : undefined} /></Kotak>;
      })}
      {d.map((_, i) => <React.Fragment key={i}>
        <Tanda x={748} y={y(i)} besar={72} tanya p={io(f, a(i), 184 + i * 3)} />
        <Tanda x={748} y={y(i)} besar={72} benar={i === 2} p={io(f, b(i), 350 + i * 3)} />
      </React.Fragment>)}
    </Latar>
  );
};

/* 3. GROUP BY: baris berkumpul lalu diringkas */
export const Kelompok: React.FC = () => {
  const f = useCurrentFrame(), n = 390, d: [string, number, number, number][] = [['Gayo', 1, 0, 0], ['Melati', 2, 1, 0], ['Gayo', 2, 0, 1], ['Nastar', 1, 2, 0], ['Melati', 4, 1, 1], ['Nastar', 2, 2, 1]];
  const kx = [180, 480, 780], jumlah = ['3', '6', '3'], lebur = (k: number) => geser(f, 214 + k * 10, 26) - geser(f, 336 + k * 4, 26);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Enam baris penjualan'], [48, 'GROUP BY produk: berkumpul'], [204, 'SUM: tiap kelompok dijumlahkan'], [284, 'Enam baris jadi tiga']]} />
      {kx.map((x, k) => <Kotak key={k} x={x} y={494} w={272} h={300} putus z={1} o={io(f, 54, 344, 18, 20)} />)}
      {d.map(([nama, j, k, u], i) => {
        const p = geser(f, 58 + i * 20, 32) - geser(f, 348 + i * 2, 32), l = lebur(k), x0 = kx[i % 3], y0 = 210 + Math.floor(i / 3) * 104;
        const x = mix(p, x0, kx[k]), yk = mix(l, 428 + u * 116, 494), y = mix(p, y0, yk);
        return <Kotak key={i} x={x} y={y} w={228} h={88} z={i + 3} s={1 - 0.12 * l}><Sel isi={[nama, String(j)]} w1={150} w2={24} warna2={NEON} /></Kotak>;
      })}
      {['Gayo', 'Melati', 'Nastar'].map((t, k) => {
        const l = lebur(k);
        return <Neon key={t} x={kx[k]} y={494} w={228} h={150} z={12} s={l}><div style={{ textAlign: 'center' }}><div style={{ fontSize: 34 }}>{t}</div><div style={{ fontSize: 62, lineHeight: '66px', fontFamily: JUDUL }}>{jumlah[k]}</div></div></Neon>;
      })}
    </Latar>
  );
};

/* 4 dan 5. JOIN dan LEFT JOIN memakai susunan yang sama */
const Pasangan: React.FC<{ n: number; ket: [number, string][]; kiri: string[]; kanan: [string, number][]; hasil: { t: [string, string]; dari: number; ke: number; muncul: number; kosong?: boolean }[]; hilang: number; tambahan?: React.ReactNode }> = ({ n, ket, kiri, kanan, hasil, hilang, tambahan }) => {
  const f = useCurrentFrame(), yk = (i: number) => 330 + i * 190, yp = (i: number) => 290 + i * 135;
  const aktif = (i: number) => Math.max(0, ...hasil.filter((h) => h.dari === i).map((h) => masuk(f, h.muncul - 26) - geser(f, hilang, 18)));
  return (
    <Latar>
      <Ket n={n} baris={ket} />
      <Teks x={140} y={188} w={240}>pelanggan</Teks><Teks x={440} y={188} w={240}>pesanan</Teks><Teks x={780} y={188} w={260}>hasil</Teks>
      {hasil.filter((h) => h.ke >= 0).map((h, i) => <Garis key={i} x1={228} y1={yk(h.dari)} x2={332} y2={yp(h.ke)} p={geser(f, h.muncul - 24, 20) - geser(f, hilang, 18)} />)}
      {kiri.map((t, i) => <Kotak key={t} x={140} y={yk(i)} w={176} h={92} z={3} fs={38} garis={cm(GARIS, NEON, aktif(i))}>{t}</Kotak>)}
      {kanan.map(([t, p], i) => { const on = Math.max(0, ...hasil.filter((h) => h.ke === i).map((h) => masuk(f, h.muncul - 10) - geser(f, hilang, 18))); return <Kotak key={t} x={440} y={yp(i)} w={216} h={92} z={3} fs={32} garis={cm(GARIS, NEON, on)}><div style={{ textAlign: 'center' }}>{t}<div style={{ fontSize: 26, color: REDUP, fontFamily: JUDUL }}>milik {kiri[p]}</div></div></Kotak>; })}
      {hasil.map((h, i) => { const p = masuk(f, h.muncul, 20) - geser(f, hilang + i * 3, 20); return <Neon key={i} x={780} y={yp(i)} w={280} h={92} z={4} s={mix(p, 0.8, 1)} o={Math.min(1, p * 2.5)} fs={36} bg={h.kosong ? KOTAK : NEON} ink={h.kosong ? TERANG : TINTA}><Sel isi={h.t} w1={110} w2={100} warna2={h.kosong ? NEON : undefined} /></Neon>; })}
      {tambahan}
    </Latar>
  );
};
export const Bertemu: React.FC = () => (
  <Pasangan n={330} hilang={288} kiri={['Ani', 'Budi']} kanan={[['101', 0], ['102', 1], ['103', 0]]}
    ket={[[0, 'Cari pesanan milik Ani'], [104, 'Ani punya dua, muncul dua kali'], [162, 'Lalu pesanan milik Budi'], [232, 'Tiga pasangan, tiga baris']]}
    hasil={[{ t: ['Ani', '101'], dari: 0, ke: 0, muncul: 62 }, { t: ['Ani', '103'], dari: 0, ke: 2, muncul: 112 }, { t: ['Budi', '102'], dari: 1, ke: 1, muncul: 204 }]} />
);
const Coret: React.FC = () => { const f = useCurrentFrame(); return <><Tanda x={228} y={520} besar={62} p={io(f, 134, 214)} /><Kotak x={440} y={560} w={216} h={92} putus z={2} fs={30} o={io(f, 120, 318)} ink={REDUP}>tidak ada</Kotak></>; };
export const TetapAda: React.FC = () => (
  <Pasangan n={360} hilang={318} kiri={['Ani', 'Eka']} kanan={[['101', 0], ['103', 0]]} tambahan={<Coret />}
    ket={[[0, 'Ani punya dua pesanan'], [118, 'Eka belum pernah memesan'], [160, 'INNER JOIN: Eka hilang'], [216, 'LEFT JOIN: Eka tetap ada']]}
    hasil={[{ t: ['Ani', '101'], dari: 0, ke: 0, muncul: 50 }, { t: ['Ani', '103'], dari: 0, ke: 1, muncul: 86 }, { t: ['Eka', 'NULL'], dari: 1, ke: -1, muncul: 246, kosong: true }]} />
);

/* 6. Urutan pengerjaan */
export const Urutan: React.FC = () => {
  const f = useCurrentFrame(), n = 420, kode = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY'], ket = ['pelanggan_id', 'pesanan', 'tidak batal', 'pelanggan', 'jumlah'];
  const jalan = [1, 2, 3, 0, 4], t0 = (i: number) => 22 + i * 70, y = (i: number) => 226 + i * 104;
  const pos = f < 370 ? g(f, jalan.slice(1).reduce<[number, number][]>((a, b, i) => [...a, [t0(i + 1) - 20, jalan[i]], [t0(i + 1), b]], [[0, 1]])) : mix(geser(f, 384, 30), 4, 1);
  const p = geser(f, t0(1), 20) + geser(f, t0(2), 20) + geser(f, 384, 28), sisa = p < 1 ? mix(p, 12, 11) : p < 2 ? mix(p - 1, 11, 7) : mix(p - 2, 7, 12);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Mulai dari FROM, bukan SELECT'], [t0(1) - 8, 'WHERE menyaring baris'], [t0(2) - 8, 'GROUP BY mengelompokkan'], [t0(3) - 8, 'SELECT menyusun kolom'], [t0(4) - 8, 'ORDER BY mengurutkan']]} />
      <div style={{ position: 'absolute', left: 40, top: y(pos) - 46, width: 560, height: 92, borderRadius: 16, border: `4px solid ${NEON}`, boxSizing: 'border-box', zIndex: 6 }} />
      {kode.map((k, i) => { const on = Math.max(0, 1 - Math.abs(pos - i) * 1.6), no = jalan.indexOf(i), ada = masuk(f, t0(no) + (no ? 0 : 4)) - geser(f, 384, 18); return (
        <React.Fragment key={k}>
          <Teks x={64} y={y(i)} w={220} kiri font={MONO} fs={36} ink={cm(REDUP, TERANG, on)}>{k}</Teks>
          <Teks x={274} y={y(i)} w={280} kiri font={MONO} fs={32} ink={cm(REDUP, TERANG, on)}>{ket[i]}</Teks>
          <Kotak x={556} y={y(i)} w={60} h={60} r={30} z={4} s={ada} bg={cm(KOTAK, NEON, on)} garis={NEON} ink={cm(NEON, TINTA, on)} font={JUDUL} fs={34}>{no + 1}</Kotak>
        </React.Fragment>); })}
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 660, top: 196 + i * 33, width: 250, height: 23, borderRadius: 6, background: TERANG, transformOrigin: 'left', transform: `scaleX(${Math.max(0, Math.min(1, sisa - i))})` }} />)}
      <div style={{ position: 'absolute', left: 660, top: 604, width: 250, display: 'flex', justifyContent: 'center', gap: 14, color: TERANG }}><Gulung isi={['12', '11', '7', '12']} p={p} h={80} fs={64} font={JUDUL} w={90} rata="right" /><span style={{ fontFamily: JUDUL, fontWeight: 650, fontSize: 36, lineHeight: '88px', color: REDUP }}>baris</span></div>
    </Latar>
  );
};

/* 7. Normalisasi: tabel dipecah dua */
export const Pecah: React.FC = () => {
  const f = useCurrentFrame(), n = 390, d = [['101', 'Ani', 'Bandung', 0], ['102', 'Budi', 'Jakarta', 1], ['103', 'Ani', 'Bandung', 0]] as const;
  const y = (i: number) => 316 + i * 118, p = (i: number) => geser(f, 116 + i * 22, 34) - geser(f, 342 + i * 3, 34), nomor = (i: number) => masuk(f, 206 + i * 8) - geser(f, 334, 14), sorot = io(f, 44, 112);
  const judul = geser(f, 116, 24) - geser(f, 352, 24);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Satu tabel untuk semuanya'], [44, 'Data Ani tertulis dua kali'], [112, 'Pindahkan ke tabel sendiri'], [200, 'Pesanan cukup mencatat nomor'], [286, 'Setiap fakta disimpan sekali']]} />
      <Teks x={166} y={222} w={260} fs={34}>pesanan</Teks><Teks x={690} y={222} w={300} fs={34} o={judul}>pelanggan</Teks>
      {d.map((r, i) => <Kotak key={r[0]} x={120} y={y(i)} w={150} h={90} fs={38} z={3}>{r[0]}</Kotak>)}
      {d.map((r, i) => <Neon key={'n' + r[0]} x={250} y={y(i)} w={92} h={90} fs={38} z={2} s={nomor(i)}>{r[3] + 1}</Neon>)}
      {d.map((r, i) => { const q = p(i), kembar = i === 2; return <Kotak key={'o' + r[0]} x={mix(q, 402, 724)} y={mix(q, y(i), y(r[3]))} w={390} h={90} fs={36} kiri z={kembar ? 3 : 5} garis={r[3] === 0 ? cm(GARIS, SALAH, sorot) : GARIS}><Sel isi={[r[1], r[2]]} w1={140} w2={190} /></Kotak>; })}
      {[0, 1].map((i) => <Neon key={i} x={472} y={y(i)} w={92} h={90} fs={38} z={4} s={masuk(f, 192 + i * 8) - geser(f, 334, 14)}>{i + 1}</Neon>)}
    </Latar>
  );
};

/* 8. Transaksi: gagal di tengah, semua dibatalkan */
export const Batal: React.FC = () => {
  const f = useCurrentFrame(), n = 360, bingkai = masuk(f, 34, 20) - geser(f, 282, 22), pesan = geser(f, 74, 28) - geser(f, 244, 30), kurang = geser(f, 140, 26) - geser(f, 186, 20);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Menjual barang yang habis'], [34, 'BEGIN: mulai transaksi'], [74, 'Langkah 1: catat pesanan'], [136, 'Langkah 2: kurangi stok, gagal'], [226, 'ROLLBACK: semua dibatalkan'], [296, 'Data kembali seperti semula']]} />
      <div style={{ position: 'absolute', left: 40, top: 150, width: 880, height: 510, borderRadius: 24, border: `4px dashed ${NEON}`, boxSizing: 'border-box', opacity: bingkai, transform: `scale(${mix(bingkai, 1.05, 1)})` }} />
      <Teks x={270} y={204} w={300} fs={34}>pesanan</Teks><Teks x={700} y={204} w={300} fs={34}>stok cokelat</Teks>
      {['111', '112'].map((t, i) => <Kotak key={t} x={270} y={290 + i * 108} w={300} h={86} fs={38}>{t}</Kotak>)}
      <Kotak x={270} y={506} w={300} h={86} putus z={1} />
      <Neon x={270} y={mix(pesan, 780, 506)} w={300} h={86} fs={38} z={4}>113</Neon>
      <Kotak x={700} y={344} w={300} h={194} z={2} garis={cm(GARIS, SALAH, kurang)}><span style={{ fontFamily: JUDUL, fontSize: 116 }}>0</span></Kotak>
      <Kotak x={700} y={mix(kurang, 560, 470)} w={150} h={82} fs={42} z={5} o={io(f, 128, 236)} garis={SALAH}>- 1</Kotak>
      <Tanda x={850} y={264} besar={80} p={io(f, 164, 244)} />
      <Kotak x={480} y={612} w={330} h={76} fs={36} z={6} s={io(f, 226, 290, 16, 18)} bg={TERANG} ink={TINTA} garis={TERANG}>ROLLBACK</Kotak>
    </Latar>
  );
};

/* 9. Index: baca semua, atau lompat di daftar terurut */
export const Cari: React.FC = () => {
  const f = useCurrentFrame(), n = 390, acak = [58, 12, 90, 31, 76, 5, 23, 47], urut = [5, 12, 23, 31, 47, 58, 76, 90], x = (i: number) => 116 + i * 104;
  const a = (i: number) => 34 + i * 18, b = [214, 252, 290], tuju = [3, 5, 4], selesai = 352;
  const hitungA = Array.from({ length: 8 }, (_, i) => geser(f, a(i), 10)).reduce((p, q) => p + q, 0) - 8 * geser(f, selesai, 26), hitungB = b.reduce((p, t) => p + geser(f, t, 12), 0) - 3 * geser(f, selesai, 26);
  const buang = (i: number) => (i <= 3 ? geser(f, b[0] + 16, 14) : i >= 5 ? geser(f, b[1] + 16, 14) : 0) - geser(f, selesai, 22) * (i === 4 ? 0 : 1);
  const kotak = (v: number, i: number, y: number, on: number, redup: number, ketemu: number) => <Kotak key={v} x={x(i)} y={y} w={92} h={92} fs={40} z={2} o={1 - 0.7 * redup} bg={ketemu > 0 ? cm(KOTAK, NEON, ketemu) : cm(KOTAK, TERANG, on)} ink={cm(TERANG, TINTA, Math.max(on, ketemu))} garis={ketemu > 0 ? cm(GARIS, NEON, ketemu) : cm(GARIS, TERANG, on)} s={1 + 0.08 * Math.max(on, ketemu)}>{v}</Kotak>;
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Cari angka 47'], [34, 'Tanpa index: baca satu per satu'], [204, 'Dengan index: mulai dari tengah'], [250, 'Buang separuh yang tidak perlu'], [300, 'Ketemu dalam tiga langkah']]} />
      <Teks x={70} y={196} w={400} kiri fs={34}>tanpa index</Teks><Teks x={70} y={456} w={400} kiri fs={34}>dengan index</Teks>
      {acak.map((v, i) => kotak(v, i, 292, i < 7 ? io(f, a(i), a(i + 1), 8, 8) : 0, i < 7 ? geser(f, a(i + 1), 12) - geser(f, selesai, 22) : 0, i === 7 ? masuk(f, a(7), 10) - geser(f, selesai, 22) : 0))}
      {urut.map((v, i) => { const k = tuju.indexOf(i); return kotak(v, i, 552, k === 0 || k === 1 ? io(f, b[k], b[k] + 18, 10, 12) : 0, Math.max(0, buang(i)), i === 4 ? masuk(f, b[2], 12) - geser(f, selesai, 22) : 0); })}
      {[[196, hitungA, 8], [456, hitungB, 3]].map(([y, p, m]) => <div key={y} style={{ position: 'absolute', right: 70, top: y - 32, display: 'flex', gap: 14, color: NEON }}><Gulung isi={Array.from({ length: m + 1 }, (_, i) => String(i))} p={p} h={64} fs={54} font={JUDUL} w={50} rata="right" /><span style={{ fontFamily: JUDUL, fontWeight: 650, fontSize: 34, lineHeight: '68px', color: REDUP }}>dibaca</span></div>)}
    </Latar>
  );
};

/* 10. Window: total berjalan */
export const Jendela: React.FC = () => {
  const f = useCurrentFrame(), n = 360, d = [['2 Apr', '110', '110'], ['5 Apr', '78', '188'], ['11 Apr', '70', '258'], ['19 Apr', '205', '463']], y = (i: number) => 296 + i * 106, t0 = (i: number) => 32 + i * 62;
  const lebar = [1, 2, 3].reduce((a, i) => a + geser(f, t0(i) - 6, 26), 0) - 3 * geser(f, 318, 32);
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Jendela mulai dari baris pertama'], [t0(1) - 8, '110 + 78 = 188'], [t0(2) - 8, '188 + 70 = 258'], [t0(3) - 8, '258 + 205 = 463'], [280, 'Semua baris tetap ada']]} />
      <Teks x={162} y={204} w={220}>tanggal</Teks><Teks x={420} y={204} w={240}>total (ribu)</Teks><Teks x={760} y={204} w={260}>berjalan</Teks>
      {d.map((r, i) => <React.Fragment key={r[0]}>
        <Kotak x={162} y={y(i)} w={210} h={84} fs={36}>{r[0]}</Kotak>
        <Kotak x={420} y={y(i)} w={210} h={84} fs={40} z={3}>{r[1]}</Kotak>
        <Kotak x={760} y={y(i)} w={250} h={84} putus z={1} />
        <Neon x={760} y={y(i)} w={250} h={84} fs={44} z={3} s={masuk(f, t0(i) + 14, 18) - geser(f, 314 + i * 3, 18)}>{r[2]}</Neon>
      </React.Fragment>)}
      <div style={{ position: 'absolute', left: 298, top: y(0) - 56, width: 244, height: 112 + 106 * lebar, borderRadius: 20, border: `5px solid ${NEON}`, boxSizing: 'border-box', zIndex: 5 }} />
      {[0, 1, 2, 3].map((i) => <Garis key={i} x1={542} y1={y(i)} x2={624} y2={y(i)} p={io(f, t0(i) + 6, i < 3 ? t0(i + 1) - 6 : 300, 14, 14)} />)}
    </Latar>
  );
};

/* 11. Injeksi: ditempel atau dikirim sebagai parameter */
export const Injeksi: React.FC = () => {
  const f = useCurrentFrame(), n = 420, ganti = geser(f, 204, 24) - geser(f, 384, 24), k1 = geser(f, 40, 30) - geser(f, 200, 22), k2 = geser(f, 244, 30) - geser(f, 380, 28), bocor = (i: number) => masuk(f, 100 + i * 6, 14) - geser(f, 196 + i * 2, 16);
  const nyala = io(f, 86, 198), p = f < 222 ? k1 : k2;
  return (
    <Latar>
      <Ket n={n} baris={[[0, 'Pengguna mengetik ini'], [40, 'Ditempel ke dalam query'], [90, 'Ikut dibaca sebagai perintah'], [204, 'Sekarang pakai parameter'], [288, 'Tetap satu nilai, tidak cocok']]} />
      <Kotak x={480} y={400} w={840} h={104} z={2} garis={nyala > 0 ? cm(GARIS, SALAH, nyala) : cm(GARIS, NEON, f < 222 ? 0 : k2)}>{' '}</Kotak>
      <Teks x={90} y={400} w={330} kiri font={MONO} fs={36} ink={TERANG}>WHERE email =</Teks>
      <Kotak x={640} y={400} w={440} h={72} putus z={3} garis={cm(GARIS, NEON, ganti)} />
      <Kotak x={mix(p, 480, 640)} y={mix(p, 230, 400)} w={mix(p, 400, 416)} h={mix(p, 88, 60)} z={6} fs={36} r={10} bg={cm(TERANG, SALAH, nyala)} garis={cm(TERANG, SALAH, nyala)} ink={TINTA}>' OR 1=1 --</Kotak>
      <Teks x={480} y={506} w={600} fs={32}>data pelanggan yang keluar</Teks>
      {Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}><Kotak x={116 + i * 104} y={592} w={88} h={88} putus z={1} /><Kotak x={116 + i * 104} y={592} w={88} h={88} z={2} s={bocor(i)} bg={SALAH} garis={SALAH} ink={TINTA} font={JUDUL} fs={38}>{'ABCDEFGH'[i]}</Kotak></React.Fragment>)}
      <Tanda x={876} y={348} besar={72} p={io(f, 100, 198)} /><Tanda x={876} y={348} besar={72} benar p={io(f, 284, 378)} />
    </Latar>
  );
};

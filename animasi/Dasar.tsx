// Komponen dasar untuk loop bisu "Belajar SQL dari nol". Kanvas 960x720, 30 fps.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import { at, ease, keys, mix } from '../../kit/motion';

export const DASAR = '#0a100a', NEON = '#39ff14', TINTA = '#061a02', TERANG = '#eef7ec', REDUP = '#9db098', KOTAK = '#1b2719', GARIS = '#4b6146', SALAH = '#ff8a7d';
export const JUDUL = '"Archivo Variable", Archivo, sans-serif', MONO = '"JetBrains Mono Variable", monospace';
export const g = (f: number, k: ReadonlyArray<readonly [number, number]>) => keys(f, k, ease.glide);
export const masuk = (f: number, a: number, d = 16) => at(f, a, d, ease.out);
export const geser = (f: number, a: number, d = 26) => at(f, a, d, ease.glide);
// Muncul di a, pergi di b
export const io = (f: number, a: number, b: number, da = 14, db = 16) => at(f, a, da, ease.out) - at(f, b, db, ease.glide);

// Campuran dua warna heksa, supaya pergantian warna tidak meloncat dalam satu bingkai
export const cm = (a: string, b: string, p: number) => { const q = Math.max(0, Math.min(1, p)), v = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(v(a, i) + (v(b, i) - v(a, i)) * q)).join(',')})`; };

export const Latar: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: DASAR }}>{children}</AbsoluteFill>;

export const Kotak: React.FC<{
  x: number; y: number; w: number; h: number; s?: number; o?: number; bg?: string; ink?: string; putus?: boolean; garis?: string;
  z?: number; font?: string; fs?: number; kiri?: boolean; r?: number; children?: React.ReactNode;
}> = ({ x, y, w, h, s = 1, o = 1, bg = KOTAK, ink = TERANG, putus, garis = GARIS, z = 1, font = MONO, fs = 34, kiri, r = 12, children }) => (
  <div style={{
    position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `translate(${x - w / 2}px, ${y - h / 2}px) scale(${s})`, opacity: o, zIndex: z,
    background: putus ? 'transparent' : bg, color: ink, border: `3px ${putus ? 'dashed' : 'solid'} ${garis}`, borderRadius: r, boxSizing: 'border-box',
    display: 'flex', alignItems: 'center', justifyContent: kiri ? 'flex-start' : 'center', padding: kiri ? '0 22px' : 0,
    fontFamily: font, fontSize: fs, fontWeight: 650, lineHeight: 1.25, whiteSpace: 'pre', fontVariantLigatures: 'none', fontVariantNumeric: 'tabular-nums',
  }}>{children}</div>
);
export const Neon: React.FC<React.ComponentProps<typeof Kotak>> = (p) => <Kotak bg={NEON} ink={TINTA} garis={NEON} {...p} />;

export const Teks: React.FC<{ x: number; y: number; w?: number; fs?: number; font?: string; ink?: string; o?: number; z?: number; kiri?: boolean; children: React.ReactNode }> = ({ x, y, w = 400, fs = 32, font = JUDUL, ink = REDUP, o = 1, z = 3, kiri, children }) => (
  <div style={{ position: 'absolute', left: kiri ? x : x - w / 2, top: y - 30, width: w, height: 60, lineHeight: '60px', textAlign: kiri ? 'left' : 'center', fontFamily: font, fontWeight: 650, fontSize: fs, color: ink, opacity: o, zIndex: z, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>{children}</div>
);

// Satu baris keterangan pada satu waktu. Baris terakhir memberi tempat ke baris pertama di ujung loop.
export const Ket: React.FC<{ n: number; baris: ReadonlyArray<readonly [number, string]> }> = ({ n, baris }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 40, height: 70, overflow: 'hidden' }}>
      {baris.map(([mulai, teks], i) => {
        const akhir = i + 1 < baris.length ? baris[i + 1][0] : n;
        const m = i === 0 ? (f < akhir + 14 ? 1 : at(f, n - 14, 14, ease.out)) : at(f, mulai, 14, ease.out);
        const k = i === 0 && f > akhir + 14 ? 0 : at(f, i === baris.length - 1 ? n - 14 : akhir, 14, ease.out);
        return <div key={teks} style={{ position: 'absolute', inset: 0, textAlign: 'center', fontFamily: JUDUL, fontStretch: '108%', fontWeight: 650, fontSize: 41, lineHeight: '70px', color: TERANG, transform: `translateY(${mix(m, 72, 0) - 72 * k}px)` }}>{teks}</div>;
      })}
    </div>
  );
};

export const Tanda: React.FC<{ x: number; y: number; p: number; benar?: boolean; tanya?: boolean; besar?: number }> = ({ x, y, p, benar, tanya, besar = 64 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: besar, height: besar, borderRadius: besar, zIndex: 9, background: benar ? NEON : tanya ? REDUP : SALAH, transform: `translate(${x - besar / 2}px, ${y - besar / 2}px) scale(${Math.max(0, p)})` }}>
    {tanya ? <div style={{ textAlign: 'center', fontFamily: JUDUL, fontWeight: 750, fontSize: besar * 0.62, lineHeight: `${besar}px`, color: TINTA }}>?</div> : (
      <svg viewBox="0 0 40 40" style={{ width: '100%', height: '100%', display: 'block' }}><path d={benar ? 'M11 21 L17.5 27.5 L30 13.5' : 'M13 13 L27 27 M27 13 L13 27'} fill="none" stroke={TINTA} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" /></svg>)}
  </div>
);

export const Garis: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; warna?: string }> = ({ x1, y1, x2, y2, p, warna = NEON }) => (
  <svg width={960} height={720} style={{ position: 'absolute', inset: 0, zIndex: 2, opacity: p > 0.02 ? 1 : 0 }}>
    <line x1={x1} y1={y1} x2={mix(p, x1, x2)} y2={mix(p, y1, y2)} stroke={warna} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

// Isi yang bergulir ke atas; p = 0 menampilkan isi pertama
export const Gulung: React.FC<{ isi: string[]; p: number; h: number; fs: number; font?: string; w?: number; rata?: 'left' | 'center' | 'right' }> = ({ isi, p, h, fs, font = MONO, w, rata = 'center' }) => (
  <div style={{ height: h, width: w, overflow: 'hidden', fontFamily: font, fontSize: fs, lineHeight: `${h}px`, fontWeight: 650 }}>
    <div style={{ transform: `translateY(${-h * p}px)` }}>{isi.map((d, i) => <div key={i} style={{ height: h, textAlign: rata }}>{d}</div>)}</div>
  </div>
);

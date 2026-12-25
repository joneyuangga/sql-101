import type React from 'react';
import { Saring, NilaiNull, Kelompok, Bertemu, TetapAda, Urutan, Pecah, Batal, Cari, Jendela, Injeksi } from './films/sql/Sql';
const u = { fps: 30, width: 960, height: 720 };
export const FILMS: Record<string, { component: React.FC; duration: number; fps: number; width?: number; height?: number }> = {
  saring: { component: Saring, duration: 360, ...u },
  null: { component: NilaiNull, duration: 390, ...u },
  group: { component: Kelompok, duration: 390, ...u },
  join: { component: Bertemu, duration: 330, ...u },
  leftjoin: { component: TetapAda, duration: 360, ...u },
  urutan: { component: Urutan, duration: 420, ...u },
  normal: { component: Pecah, duration: 390, ...u },
  transaksi: { component: Batal, duration: 360, ...u },
  index: { component: Cari, duration: 390, ...u },
  window: { component: Jendela, duration: 360, ...u },
  injeksi: { component: Injeksi, duration: 420, ...u },
};

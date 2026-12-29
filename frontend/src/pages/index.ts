import React from 'react';
import KelolaPemesanan from './kelolaPemesanan';
import RiwayatPesanan from './riwayat';
import kelolaItem from './kelolaItem';
import TambahItem from './tambahItem';
import KelolaStok from './kelolaStok';
import Laporan from './laporan';

export type HalamanRute =
  | 'pos'
  | 'riwayat'
  | 'kelolaItem'
  | 'menu'
  | 'tambah-item'
  | 'tambahItem'
  | 'stock'
  | 'kelolaStok'
  | 'report'
  | 'laporan';

export const DAFTAR_HALAMAN: Record<HalamanRute, React.ComponentType<any>> = {
  pos: KelolaPemesanan,
  riwayat: RiwayatPesanan,
  kelolaItem: kelolaItem,
  menu: kelolaItem,
  'tambah-item': TambahItem,
  tambahItem: TambahItem,
  stock: KelolaStok,
  kelolaStok: KelolaStok,
  report: Laporan,
  laporan: Laporan,
};

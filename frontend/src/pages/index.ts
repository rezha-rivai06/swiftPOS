import React from 'react';
import KelolaPemesanan from './kelolaPemesanan';
import RiwayatPesanan from './riwayat';
import KelolaMenu from './kelolaMenu';
import TambahItem from './tambahItem';
import KelolaStok from './kelolaStok';
import Laporan from './laporan';

export type HalamanRute =
  | 'pos'
  | 'riwayat'
  | 'kelolaMenu'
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
  kelolaMenu: KelolaMenu,
  menu: KelolaMenu,
  'tambah-item': TambahItem,
  tambahItem: TambahItem,
  stock: KelolaStok,
  kelolaStok: KelolaStok,
  report: Laporan,
  laporan: Laporan,
};

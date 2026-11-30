import React, { useState, useMemo, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeftIcon,
  PrinterIcon,
  CalendarIcon,
  ExportIcon,
  DocumentIcon,
} from '../icons';

export type PeriodeLaporan = 'hariIni' | 'kemarin' | 'tujuhHari' | 'bulanIni' | 'kustom';
export type PerformaItem = 'terlaris' | 'profit' | 'tidakLaku';
export type FormatEkspor = 'thermal' | 'excel' | 'pdf';

export interface DataNetSales {
  omzetKotor: number;
  diskon: number;
  refund: number;
  penjualanBersih: number;
  deltaPersen: string;
}

export interface DataLabaKotor {
  penjualanBersih: number;
  totalHpp: number;
  labaKotor: number;
  marginPersen: number;
}

export interface DataRekonsiliasiKas {
  modalAwal: number;
  penjualanTunai: number;
  kasKeluar: number;
  totalSeharusnya: number;
  aktualLaci: number;
  statusSesuai: boolean;
  selisih: number;
}

export interface TitikDistribusiWaktu {
  label: string;
  omzet: number;
  jumlahTransaksi: number;
}

export interface ItemPerforma {
  id: string;
  nama: string;
  kategori: string;
  terjual: number;
  omzet: number;
  hppTotal: number;
  labaBersih: number;
}

export interface KanalSettlement {
  id: string;
  kanal: string;
  jumlahTransaksi: number;
  nominal: number;
  statusMutasi: 'Tersinkron' | 'Menunggu Batch';
  warna: string;
}

export interface LogAuditSensitif {
  id: string;
  waktu: string;
  tipe: 'Void' | 'Refund' | 'Diskon Manual';
  kasir: string;
  nominal: number;
  alasan: string;
}

export interface DatasetLaporan {
  rentangTanggal: string;
  shiftInfo: string;
  netSales: DataNetSales;
  labaKotor: DataLabaKotor;
  rekonsiliasiKas: DataRekonsiliasiKas;
  distribusiWaktu: TitikDistribusiWaktu[];
  itemPerforma: ItemPerforma[];
  settlementKanal: KanalSettlement[];
  logSensitif: LogAuditSensitif[];
}

interface LaporanProps {
  onBack?: () => void;
}

const DATASET_LAPORAN_MOCK: Record<PeriodeLaporan, DatasetLaporan> = {
  hariIni: {
    rentangTanggal: '29 Nov 2026',
    shiftInfo: 'Shift Pagi & Sore (08:00 - 22:00)',
    netSales: {
      omzetKotor: 3420000,
      diskon: 135000,
      refund: 45000,
      penjualanBersih: 3240000,
      deltaPersen: '+14.2%',
    },
    labaKotor: {
      penjualanBersih: 3240000,
      totalHpp: 1717200,
      labaKotor: 1522800,
      marginPersen: 47.0,
    },
    rekonsiliasiKas: {
      modalAwal: 500000,
      penjualanTunai: 1120000,
      kasKeluar: 145000,
      totalSeharusnya: 1475000,
      aktualLaci: 1475000,
      statusSesuai: true,
      selisih: 0,
    },
    distribusiWaktu: [
      { label: '08:00', omzet: 185000, jumlahTransaksi: 6 },
      { label: '10:00', omzet: 340000, jumlahTransaksi: 11 },
      { label: '12:00', omzet: 590000, jumlahTransaksi: 18 },
      { label: '14:00', omzet: 480000, jumlahTransaksi: 14 },
      { label: '16:00', omzet: 425000, jumlahTransaksi: 13 },
      { label: '18:00', omzet: 615000, jumlahTransaksi: 19 },
      { label: '20:00', omzet: 470000, jumlahTransaksi: 14 },
      { label: '22:00', omzet: 135000, jumlahTransaksi: 4 },
    ],
    itemPerforma: [
      {
        id: 'i1',
        nama: 'Aren Oat Latte',
        kategori: 'Signature Coffee',
        terjual: 42,
        omzet: 1176000,
        hppTotal: 546000,
        labaBersih: 630000,
      },
      {
        id: 'i2',
        nama: 'Iced Americano Single',
        kategori: 'Espresso Bar',
        terjual: 36,
        omzet: 720000,
        hppTotal: 288000,
        labaBersih: 432000,
      },
      {
        id: 'i3',
        nama: 'Butter Croissant',
        kategori: 'Pastry & Bakery',
        terjual: 21,
        omzet: 525000,
        hppTotal: 315000,
        labaBersih: 210000,
      },
      {
        id: 'i4',
        nama: 'Matcha Cream Cloud',
        kategori: 'Non-Coffee',
        terjual: 19,
        omzet: 532000,
        hppTotal: 304000,
        labaBersih: 228000,
      },
      {
        id: 'i5',
        nama: 'V60 Ethiopia Gayo',
        kategori: 'Manual Brew',
        terjual: 9,
        omzet: 287000,
        hppTotal: 264200,
        labaBersih: 22800,
      },
      {
        id: 'i6',
        nama: 'Truffle Cheese Bagel',
        kategori: 'Pastry & Bakery',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
      {
        id: 'i7',
        nama: 'Affogato Classic',
        kategori: 'Signature Coffee',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
    ],
    settlementKanal: [
      {
        id: 'k1',
        kanal: 'QRIS Dinamis',
        jumlahTransaksi: 51,
        nominal: 1580000,
        statusMutasi: 'Tersinkron',
        warna: '#0284C7',
      },
      {
        id: 'k2',
        kanal: 'Tunai (Laci Kasir)',
        jumlahTransaksi: 34,
        nominal: 1120000,
        statusMutasi: 'Tersinkron',
        warna: '#047857',
      },
      {
        id: 'k3',
        kanal: 'EDC / Kartu Debit',
        jumlahTransaksi: 9,
        nominal: 395000,
        statusMutasi: 'Menunggu Batch',
        warna: '#7C3AED',
      },
      {
        id: 'k4',
        kanal: 'Transfer Bank',
        jumlahTransaksi: 5,
        nominal: 145000,
        statusMutasi: 'Tersinkron',
        warna: '#D97706',
      },
    ],
    logSensitif: [
      {
        id: 'l1',
        waktu: '19:42',
        tipe: 'Void',
        kasir: 'Raka (Kasir 1)',
        nominal: 45000,
        alasan: 'Salah input ukuran cup & topping oleh kasir',
      },
      {
        id: 'l2',
        waktu: '16:15',
        tipe: 'Diskon Manual',
        kasir: 'Dina (Supervisor)',
        nominal: 85000,
        alasan: 'Diskon kompensasi keterlambatan pesanan',
      },
      {
        id: 'l3',
        waktu: '13:08',
        tipe: 'Diskon Manual',
        kasir: 'Raka (Kasir 1)',
        nominal: 50000,
        alasan: 'Promo voucher loyalitas member kedai',
      },
    ],
  },
  kemarin: {
    rentangTanggal: '28 Nov 2026',
    shiftInfo: 'Rekap Penuh 2 Shift (08:00 - 22:00)',
    netSales: {
      omzetKotor: 2980000,
      diskon: 95000,
      refund: 48000,
      penjualanBersih: 2837000,
      deltaPersen: '+4.8%',
    },
    labaKotor: {
      penjualanBersih: 2837000,
      totalHpp: 1588720,
      labaKotor: 1248280,
      marginPersen: 44.0,
    },
    rekonsiliasiKas: {
      modalAwal: 500000,
      penjualanTunai: 980000,
      kasKeluar: 120000,
      totalSeharusnya: 1360000,
      aktualLaci: 1345000,
      statusSesuai: false,
      selisih: -15000,
    },
    distribusiWaktu: [
      { label: '08:00', omzet: 150000, jumlahTransaksi: 5 },
      { label: '10:00', omzet: 290000, jumlahTransaksi: 9 },
      { label: '12:00', omzet: 520000, jumlahTransaksi: 16 },
      { label: '14:00', omzet: 410000, jumlahTransaksi: 12 },
      { label: '16:00', omzet: 390000, jumlahTransaksi: 12 },
      { label: '18:00', omzet: 540000, jumlahTransaksi: 17 },
      { label: '20:00', omzet: 427000, jumlahTransaksi: 13 },
      { label: '22:00', omzet: 110000, jumlahTransaksi: 3 },
    ],
    itemPerforma: [
      {
        id: 'i1',
        nama: 'Aren Oat Latte',
        kategori: 'Signature Coffee',
        terjual: 38,
        omzet: 1064000,
        hppTotal: 494000,
        labaBersih: 570000,
      },
      {
        id: 'i2',
        nama: 'Iced Americano Single',
        kategori: 'Espresso Bar',
        terjual: 31,
        omzet: 620000,
        hppTotal: 248000,
        labaBersih: 372000,
      },
      {
        id: 'i3',
        nama: 'Matcha Cream Cloud',
        kategori: 'Non-Coffee',
        terjual: 22,
        omzet: 616000,
        hppTotal: 352000,
        labaBersih: 264000,
      },
      {
        id: 'i4',
        nama: 'Butter Croissant',
        kategori: 'Pastry & Bakery',
        terjual: 18,
        omzet: 450000,
        hppTotal: 270000,
        labaBersih: 180000,
      },
      {
        id: 'i6',
        nama: 'Truffle Cheese Bagel',
        kategori: 'Pastry & Bakery',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
    ],
    settlementKanal: [
      {
        id: 'k1',
        kanal: 'QRIS Dinamis',
        jumlahTransaksi: 46,
        nominal: 1412000,
        statusMutasi: 'Tersinkron',
        warna: '#0284C7',
      },
      {
        id: 'k2',
        kanal: 'Tunai (Laci Kasir)',
        jumlahTransaksi: 31,
        nominal: 980000,
        statusMutasi: 'Tersinkron',
        warna: '#047857',
      },
      {
        id: 'k3',
        kanal: 'EDC / Kartu Debit',
        jumlahTransaksi: 8,
        nominal: 325000,
        statusMutasi: 'Tersinkron',
        warna: '#7C3AED',
      },
      {
        id: 'k4',
        kanal: 'Transfer Bank',
        jumlahTransaksi: 2,
        nominal: 120000,
        statusMutasi: 'Tersinkron',
        warna: '#D97706',
      },
    ],
    logSensitif: [
      {
        id: 'l4',
        waktu: '20:11',
        tipe: 'Refund',
        kasir: 'Dina (Supervisor)',
        nominal: 48000,
        alasan: 'Pelanggan membatalkan pesanan takeaway sebelum diracik',
      },
      {
        id: 'l5',
        waktu: '14:30',
        tipe: 'Diskon Manual',
        kasir: 'Raka (Kasir 1)',
        nominal: 95000,
        alasan: 'Potongan paket bundling 4 minuman kantor',
      },
    ],
  },
  tujuhHari: {
    rentangTanggal: '23 - 29 Nov 2026',
    shiftInfo: 'Agregasi 7 Hari Operasional',
    netSales: {
      omzetKotor: 21850000,
      diskon: 820000,
      refund: 240000,
      penjualanBersih: 20790000,
      deltaPersen: '+11.6%',
    },
    labaKotor: {
      penjualanBersih: 20790000,
      totalHpp: 11226600,
      labaKotor: 9563400,
      marginPersen: 46.0,
    },
    rekonsiliasiKas: {
      modalAwal: 3500000,
      penjualanTunai: 7420000,
      kasKeluar: 980000,
      totalSeharusnya: 9940000,
      aktualLaci: 9925000,
      statusSesuai: false,
      selisih: -15000,
    },
    distribusiWaktu: [
      { label: '23 Nov', omzet: 2450000, jumlahTransaksi: 74 },
      { label: '24 Nov', omzet: 2680000, jumlahTransaksi: 81 },
      { label: '25 Nov', omzet: 2890000, jumlahTransaksi: 88 },
      { label: '26 Nov', omzet: 2740000, jumlahTransaksi: 83 },
      { label: '27 Nov', omzet: 3410000, jumlahTransaksi: 105 },
      { label: '28 Nov', omzet: 2837000, jumlahTransaksi: 87 },
      { label: '29 Nov', omzet: 3240000, jumlahTransaksi: 99 },
    ],
    itemPerforma: [
      {
        id: 'i1',
        nama: 'Aren Oat Latte',
        kategori: 'Signature Coffee',
        terjual: 274,
        omzet: 7672000,
        hppTotal: 3562000,
        labaBersih: 4110000,
      },
      {
        id: 'i2',
        nama: 'Iced Americano Single',
        kategori: 'Espresso Bar',
        terjual: 241,
        omzet: 4820000,
        hppTotal: 1928000,
        labaBersih: 2892000,
      },
      {
        id: 'i3',
        nama: 'Matcha Cream Cloud',
        kategori: 'Non-Coffee',
        terjual: 156,
        omzet: 4368000,
        hppTotal: 2496000,
        labaBersih: 1872000,
      },
      {
        id: 'i4',
        nama: 'Butter Croissant',
        kategori: 'Pastry & Bakery',
        terjual: 132,
        omzet: 3300000,
        hppTotal: 1980000,
        labaBersih: 1320000,
      },
      {
        id: 'i6',
        nama: 'Truffle Cheese Bagel',
        kategori: 'Pastry & Bakery',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
    ],
    settlementKanal: [
      {
        id: 'k1',
        kanal: 'QRIS Dinamis',
        jumlahTransaksi: 318,
        nominal: 9640000,
        statusMutasi: 'Tersinkron',
        warna: '#0284C7',
      },
      {
        id: 'k2',
        kanal: 'Tunai (Laci Kasir)',
        jumlahTransaksi: 215,
        nominal: 7420000,
        statusMutasi: 'Tersinkron',
        warna: '#047857',
      },
      {
        id: 'k3',
        kanal: 'EDC / Kartu Debit',
        jumlahTransaksi: 56,
        nominal: 2510000,
        statusMutasi: 'Tersinkron',
        warna: '#7C3AED',
      },
      {
        id: 'k4',
        kanal: 'Transfer Bank',
        jumlahTransaksi: 28,
        nominal: 1220000,
        statusMutasi: 'Tersinkron',
        warna: '#D97706',
      },
    ],
    logSensitif: [
      {
        id: 'l1',
        waktu: '29 Nov 19:42',
        tipe: 'Void',
        kasir: 'Raka (Kasir 1)',
        nominal: 45000,
        alasan: 'Salah input ukuran cup & topping oleh kasir',
      },
      {
        id: 'l4',
        waktu: '28 Nov 20:11',
        tipe: 'Refund',
        kasir: 'Dina (Supervisor)',
        nominal: 48000,
        alasan: 'Pelanggan membatalkan pesanan takeaway sebelum diracik',
      },
      {
        id: 'l6',
        waktu: '26 Nov 15:20',
        tipe: 'Void',
        kasir: 'Siti (Kasir 2)',
        nominal: 147000,
        alasan: 'Pembayaran QRIS ganda, dibatalkan 1 struk',
      },
    ],
  },
  bulanIni: {
    rentangTanggal: '01 - 29 Nov 2026',
    shiftInfo: 'Akumulasi Bulan Berjalan (29 Hari)',
    netSales: {
      omzetKotor: 89450000,
      diskon: 3250000,
      refund: 780000,
      penjualanBersih: 85420000,
      deltaPersen: '+18.4%',
    },
    labaKotor: {
      penjualanBersih: 85420000,
      totalHpp: 46553900,
      labaKotor: 38866100,
      marginPersen: 45.5,
    },
    rekonsiliasiKas: {
      modalAwal: 14500000,
      penjualanTunai: 29840000,
      kasKeluar: 4120000,
      totalSeharusnya: 40220000,
      aktualLaci: 40220000,
      statusSesuai: true,
      selisih: 0,
    },
    distribusiWaktu: [
      { label: '01-05', omzet: 13200000, jumlahTransaksi: 410 },
      { label: '06-10', omzet: 14850000, jumlahTransaksi: 452 },
      { label: '11-15', omzet: 14120000, jumlahTransaksi: 430 },
      { label: '16-20', omzet: 15640000, jumlahTransaksi: 478 },
      { label: '21-25', omzet: 16210000, jumlahTransaksi: 495 },
      { label: '26-29', omzet: 11400000, jumlahTransaksi: 350 },
    ],
    itemPerforma: [
      {
        id: 'i1',
        nama: 'Aren Oat Latte',
        kategori: 'Signature Coffee',
        terjual: 1140,
        omzet: 31920000,
        hppTotal: 14820000,
        labaBersih: 17100000,
      },
      {
        id: 'i2',
        nama: 'Iced Americano Single',
        kategori: 'Espresso Bar',
        terjual: 985,
        omzet: 19700000,
        hppTotal: 7880000,
        labaBersih: 11820000,
      },
      {
        id: 'i3',
        nama: 'Matcha Cream Cloud',
        kategori: 'Non-Coffee',
        terjual: 642,
        omzet: 17976000,
        hppTotal: 10272000,
        labaBersih: 7704000,
      },
      {
        id: 'i4',
        nama: 'Butter Croissant',
        kategori: 'Pastry & Bakery',
        terjual: 540,
        omzet: 13500000,
        hppTotal: 8100000,
        labaBersih: 5400000,
      },
      {
        id: 'i6',
        nama: 'Truffle Cheese Bagel',
        kategori: 'Pastry & Bakery',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
      {
        id: 'i7',
        nama: 'Affogato Classic',
        kategori: 'Signature Coffee',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
    ],
    settlementKanal: [
      {
        id: 'k1',
        kanal: 'QRIS Dinamis',
        jumlahTransaksi: 1340,
        nominal: 41250000,
        statusMutasi: 'Tersinkron',
        warna: '#0284C7',
      },
      {
        id: 'k2',
        kanal: 'Tunai (Laci Kasir)',
        jumlahTransaksi: 890,
        nominal: 29840000,
        statusMutasi: 'Tersinkron',
        warna: '#047857',
      },
      {
        id: 'k3',
        kanal: 'EDC / Kartu Debit',
        jumlahTransaksi: 215,
        nominal: 9810000,
        statusMutasi: 'Tersinkron',
        warna: '#7C3AED',
      },
      {
        id: 'k4',
        kanal: 'Transfer Bank',
        jumlahTransaksi: 170,
        nominal: 4520000,
        statusMutasi: 'Tersinkron',
        warna: '#D97706',
      },
    ],
    logSensitif: [
      {
        id: 'l1',
        waktu: '29 Nov 19:42',
        tipe: 'Void',
        kasir: 'Raka (Kasir 1)',
        nominal: 45000,
        alasan: 'Salah input ukuran cup & topping oleh kasir',
      },
      {
        id: 'l6',
        waktu: '26 Nov 15:20',
        tipe: 'Void',
        kasir: 'Siti (Kasir 2)',
        nominal: 147000,
        alasan: 'Pembayaran QRIS ganda, dibatalkan 1 struk',
      },
      {
        id: 'l7',
        waktu: '19 Nov 11:05',
        tipe: 'Refund',
        kasir: 'Dina (Supervisor)',
        nominal: 112000,
        alasan: 'Pesanan ojek online dibatalkan driver',
      },
    ],
  },
  kustom: {
    rentangTanggal: 'Rentang Kustom',
    shiftInfo: 'Filter Tanggal Khusus',
    netSales: {
      omzetKotor: 9840000,
      diskon: 310000,
      refund: 95000,
      penjualanBersih: 9435000,
      deltaPersen: '+9.2%',
    },
    labaKotor: {
      penjualanBersih: 9435000,
      totalHpp: 5094900,
      labaKotor: 4340100,
      marginPersen: 46.0,
    },
    rekonsiliasiKas: {
      modalAwal: 1500000,
      penjualanTunai: 3180000,
      kasKeluar: 390000,
      totalSeharusnya: 4290000,
      aktualLaci: 4290000,
      statusSesuai: true,
      selisih: 0,
    },
    distribusiWaktu: [
      { label: 'Hari 1', omzet: 2950000, jumlahTransaksi: 89 },
      { label: 'Hari 2', omzet: 3245000, jumlahTransaksi: 98 },
      { label: 'Hari 3', omzet: 3240000, jumlahTransaksi: 99 },
    ],
    itemPerforma: [
      {
        id: 'i1',
        nama: 'Aren Oat Latte',
        kategori: 'Signature Coffee',
        terjual: 118,
        omzet: 3304000,
        hppTotal: 1534000,
        labaBersih: 1770000,
      },
      {
        id: 'i2',
        nama: 'Iced Americano Single',
        kategori: 'Espresso Bar',
        terjual: 102,
        omzet: 2040000,
        hppTotal: 816000,
        labaBersih: 1224000,
      },
      {
        id: 'i3',
        nama: 'Matcha Cream Cloud',
        kategori: 'Non-Coffee',
        terjual: 64,
        omzet: 1792000,
        hppTotal: 1024000,
        labaBersih: 768000,
      },
      {
        id: 'i6',
        nama: 'Truffle Cheese Bagel',
        kategori: 'Pastry & Bakery',
        terjual: 0,
        omzet: 0,
        hppTotal: 0,
        labaBersih: 0,
      },
    ],
    settlementKanal: [
      {
        id: 'k1',
        kanal: 'QRIS Dinamis',
        jumlahTransaksi: 142,
        nominal: 4510000,
        statusMutasi: 'Tersinkron',
        warna: '#0284C7',
      },
      {
        id: 'k2',
        kanal: 'Tunai (Laci Kasir)',
        jumlahTransaksi: 96,
        nominal: 3180000,
        statusMutasi: 'Tersinkron',
        warna: '#047857',
      },
      {
        id: 'k3',
        kanal: 'EDC / Kartu Debit',
        jumlahTransaksi: 31,
        nominal: 1185000,
        statusMutasi: 'Tersinkron',
        warna: '#7C3AED',
      },
      {
        id: 'k4',
        kanal: 'Transfer Bank',
        jumlahTransaksi: 17,
        nominal: 560000,
        statusMutasi: 'Tersinkron',
        warna: '#D97706',
      },
    ],
    logSensitif: [
      {
        id: 'l1',
        waktu: '19:42',
        tipe: 'Void',
        kasir: 'Raka (Kasir 1)',
        nominal: 45000,
        alasan: 'Salah input ukuran cup & topping oleh kasir',
      },
    ],
  },
};

function formatRupiah(angka: number): string {
  const negatif = angka < 0;
  const absolut = Math.abs(Math.round(angka));
  const terformat = absolut.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return negatif ? `-Rp ${terformat}` : `Rp ${terformat}`;
}

function KartuNetSales({ data, lebarKartu }: { data: DataNetSales; lebarKartu?: number }) {
  return (
    <View style={[styles.auditCard, lebarKartu ? { width: lebarKartu } : styles.auditCardFlex]}>
      <View style={styles.auditCardHeader}>
        <Text style={styles.auditCardLabel}>PENJUALAN BERSIH</Text>
        <View style={styles.badgeHijauSoft}>
          <Text style={styles.badgeHijauTeks}>{data.deltaPersen}</Text>
        </View>
      </View>

      <Text style={styles.auditCardNominal} numberOfLines={1} adjustsFontSizeToFit>
        {formatRupiah(data.penjualanBersih)}
      </Text>

      <View style={styles.auditDivider} />

      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Omzet Kotor</Text>
        <Text style={styles.auditSubValue}>{formatRupiah(data.omzetKotor)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Potongan Diskon</Text>
        <Text style={styles.auditSubValueMinus}>-{formatRupiah(data.diskon)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Refund Pelanggan</Text>
        <Text style={styles.auditSubValueMinus}>-{formatRupiah(data.refund)}</Text>
      </View>
    </View>
  );
}

function KartuLabaKotor({ data, lebarKartu }: { data: DataLabaKotor; lebarKartu?: number }) {
  return (
    <View style={[styles.auditCard, lebarKartu ? { width: lebarKartu } : styles.auditCardFlex]}>
      <View style={styles.auditCardHeader}>
        <Text style={styles.auditCardLabel}>ESTIMASI LABA KOTOR</Text>
        <View style={styles.badgeEmeraldSolid}>
          <Text style={styles.badgeEmeraldSolidTeks}>Margin {data.marginPersen.toFixed(1)}%</Text>
        </View>
      </View>

      <Text style={[styles.auditCardNominal, { color: '#047857' }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatRupiah(data.labaKotor)}
      </Text>

      <View style={styles.auditDivider} />

      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Penjualan Bersih</Text>
        <Text style={styles.auditSubValue}>{formatRupiah(data.penjualanBersih)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Total HPP (Modal)</Text>
        <Text style={styles.auditSubValueMinus}>-{formatRupiah(data.totalHpp)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Rasio Modal / HPP</Text>
        <Text style={styles.auditSubValue}>{(100 - data.marginPersen).toFixed(1)}%</Text>
      </View>
    </View>
  );
}

function KartuRekonsiliasiKas({ data, lebarKartu }: { data: DataRekonsiliasiKas; lebarKartu?: number }) {
  return (
    <View style={[styles.auditCard, lebarKartu ? { width: lebarKartu } : styles.auditCardFlex]}>
      <View style={styles.auditCardHeader}>
        <Text style={styles.auditCardLabel}>REKONSILIASI LACI KAS</Text>
        <View style={data.statusSesuai ? styles.badgeHijauSoft : styles.badgePeringatanSoft}>
          <Text style={data.statusSesuai ? styles.badgeHijauTeks : styles.badgePeringatanTeks}>
            {data.statusSesuai ? 'Sesuai' : `Selisih ${formatRupiah(data.selisih)}`}
          </Text>
        </View>
      </View>

      <Text style={styles.auditCardNominal} numberOfLines={1} adjustsFontSizeToFit>
        {formatRupiah(data.totalSeharusnya)}
      </Text>

      <View style={styles.auditDivider} />

      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Modal Awal Laci</Text>
        <Text style={styles.auditSubValue}>{formatRupiah(data.modalAwal)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Penjualan Tunai</Text>
        <Text style={styles.auditSubValuePlus}>+{formatRupiah(data.penjualanTunai)}</Text>
      </View>
      <View style={styles.auditRowDetail}>
        <Text style={styles.auditSubLabel}>Kas Keluar (Petty Cash)</Text>
        <Text style={styles.auditSubValueMinus}>-{formatRupiah(data.kasKeluar)}</Text>
      </View>
    </View>
  );
}

function GrafikDistribusiWaktu({
  titikData,
  modePerJam,
}: {
  titikData: TitikDistribusiWaktu[];
  modePerJam: boolean;
}) {
  const [indeksTerpilih, setIndeksTerpilih] = useState<number | null>(null);

  const omzetMaksimum = useMemo(() => {
    const maks = Math.max(...titikData.map((t) => t.omzet), 1);
    return maks;
  }, [titikData]);

  const indeksPuncak = useMemo(() => {
    let idx = 0;
    titikData.forEach((titik, i) => {
      if (titik.omzet > titikData[idx].omzet) {
        idx = i;
      }
    });
    return idx;
  }, [titikData]);

  const indeksAktif = indeksTerpilih !== null && indeksTerpilih < titikData.length
    ? indeksTerpilih
    : indeksPuncak;
  const titikAktif = titikData[indeksAktif];

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleBlock}>
          <Text style={styles.sectionTitle}>
            {modePerJam ? 'Distribusi Jam Sibuk (08:00 - 22:00)' : 'Tren Omzet Harian per Tanggal'}
          </Text>
          <Text style={styles.sectionSubtitle}>
            {modePerJam
              ? 'Deteksi jam tersibuk operasional untuk penjadwalan shift'
              : 'Pergerakan omzet bersih sepanjang rentang waktu terpilih'}
          </Text>
        </View>
        <View style={styles.peakTag}>
          <Text style={styles.peakTagTeks}>
            Puncak: {titikData[indeksPuncak]?.label}
          </Text>
        </View>
      </View>

      {titikAktif ? (
        <View style={styles.chartDetailStrip}>
          <Text style={styles.chartDetailWaktu}>
            {modePerJam ? `Pukul ${titikAktif.label}` : `Tanggal ${titikAktif.label}`}
          </Text>
          <View style={styles.chartDetailMetrics}>
            <Text style={styles.chartDetailOmzet}>{formatRupiah(titikAktif.omzet)}</Text>
            <Text style={styles.chartDetailTrx}>{titikAktif.jumlahTransaksi} transaksi</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.chartBarsArea}>
        {titikData.map((titik, index) => {
          const tinggiPersen = Math.max(12, Math.round((titik.omzet / omzetMaksimum) * 100));
          const adalahPuncak = index === indeksPuncak;
          const adalahTerpilih = index === indeksAktif;

          return (
            <TouchableOpacity
              key={titik.label}
              role="button"
              aria-label={`Detail waktu ${titik.label}`}
              activeOpacity={0.75}
              style={styles.chartBarCol}
              onPress={() => setIndeksTerpilih(index)}
            >
              <View style={styles.chartBarTrack}>
                <View
                  style={[
                    styles.chartBarFill,
                    {
                      height: `${tinggiPersen}%`,
                      backgroundColor: adalahTerpilih
                        ? '#047857'
                        : adalahPuncak
                        ? '#10B981'
                        : '#CBD5E1',
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.chartAxisLabel,
                  adalahTerpilih && styles.chartAxisLabelActive,
                ]}
                numberOfLines={1}
              >
                {titik.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function PanelEvaluasiItem({ daftarItem }: { daftarItem: ItemPerforma[] }) {
  const [tabAktif, setTabAktif] = useState<PerformaItem>('terlaris');

  const itemTersortir = useMemo(() => {
    if (tabAktif === 'tidakLaku') {
      return daftarItem.filter((item) => item.terjual === 0);
    }
    const itemLaku = daftarItem.filter((item) => item.terjual > 0);
    if (tabAktif === 'profit') {
      return [...itemLaku].sort((a, b) => b.labaBersih - a.labaBersih);
    }
    return [...itemLaku].sort((a, b) => b.terjual - a.terjual);
  }, [daftarItem, tabAktif]);

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeaderBlock}>
        <Text style={styles.sectionTitle}>Evaluasi Performa Item</Text>
        <Text style={styles.sectionSubtitle}>
          Identifikasi item penyumbang profit tertinggi dan produk tanpa pergerakan stok
        </Text>
      </View>

      <View style={styles.internalTabRow}>
        <TouchableOpacity
          role="tab"
          aria-selected={tabAktif === 'terlaris'}
          style={[styles.internalTabBtn, tabAktif === 'terlaris' && styles.internalTabBtnActive]}
          onPress={() => setTabAktif('terlaris')}
          activeOpacity={0.75}
        >
          <Text style={[styles.internalTabTeks, tabAktif === 'terlaris' && styles.internalTabTeksActive]}>
            Terlaris (Qty)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          role="tab"
          aria-selected={tabAktif === 'profit'}
          style={[styles.internalTabBtn, tabAktif === 'profit' && styles.internalTabBtnActive]}
          onPress={() => setTabAktif('profit')}
          activeOpacity={0.75}
        >
          <Text style={[styles.internalTabTeks, tabAktif === 'profit' && styles.internalTabTeksActive]}>
            Profit Tertinggi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          role="tab"
          aria-selected={tabAktif === 'tidakLaku'}
          style={[styles.internalTabBtn, tabAktif === 'tidakLaku' && styles.internalTabBtnActive]}
          onPress={() => setTabAktif('tidakLaku')}
          activeOpacity={0.75}
        >
          <Text style={[styles.internalTabTeks, tabAktif === 'tidakLaku' && styles.internalTabTeksActive]}>
            Tidak Laku (0)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.itemListContainer}>
        {itemTersortir.length === 0 ? (
          <View style={styles.emptyStateBox}>
            <Text style={styles.emptyStateTeks}>Semua produk memiliki transaksi pada periode ini.</Text>
          </View>
        ) : (
          itemTersortir.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.itemRowCard,
                index === itemTersortir.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
              ]}
            >
              <View style={styles.itemInfoLeft}>
                <View style={styles.itemNameLine}>
                  <Text style={styles.itemNameText} numberOfLines={1}>
                    {item.nama}
                  </Text>
                  <View style={styles.kategoriChip}>
                    <Text style={styles.kategoriChipTeks}>{item.kategori}</Text>
                  </View>
                </View>
                <Text style={styles.itemSubText}>
                  Terjual: <Text style={styles.itemSubBold}>{item.terjual} pcs</Text> • Omzet: {formatRupiah(item.omzet)}
                </Text>
              </View>

              <View style={styles.itemProfitRight}>
                <Text style={styles.itemProfitLabel}>Laba Bersih</Text>
                <Text
                  style={[
                    styles.itemProfitNominal,
                    item.labaBersih === 0 && { color: '#EF4444' },
                  ]}
                >
                  {formatRupiah(item.labaBersih)}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function PanelSettlementDanAudit({
  settlementKanal,
  logSensitif,
}: {
  settlementKanal: KanalSettlement[];
  logSensitif: LogAuditSensitif[];
}) {
  return (
    <View style={styles.rightStackGap}>
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderBlock}>
          <Text style={styles.sectionTitle}>Settlement Kanal Dana</Text>
          <Text style={styles.sectionSubtitle}>
            Rincian pencocokan mutasi rekening & batch kasir per metode bayar
          </Text>
        </View>

        <View style={styles.settlementList}>
          {settlementKanal.map((kanal, idx) => (
            <View
              key={kanal.id}
              style={[
                styles.settlementRow,
                idx === settlementKanal.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
              ]}
            >
              <View style={styles.settlementLeft}>
                <View style={[styles.settlementDot, { backgroundColor: kanal.warna }]} />
                <View>
                  <Text style={styles.settlementNama}>{kanal.kanal}</Text>
                  <Text style={styles.settlementTrx}>{kanal.jumlahTransaksi} transaksi</Text>
                </View>
              </View>

              <View style={styles.settlementRight}>
                <Text style={styles.settlementNominal}>{formatRupiah(kanal.nominal)}</Text>
                <View
                  style={[
                    styles.settlementStatusPill,
                    kanal.statusMutasi === 'Tersinkron'
                      ? styles.badgeHijauSoft
                      : styles.badgePeringatanSoft,
                  ]}
                >
                  <Text
                    style={
                      kanal.statusMutasi === 'Tersinkron'
                        ? styles.badgeHijauTeks
                        : styles.badgePeringatanTeks
                    }
                  >
                    {kanal.statusMutasi}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleBlock}>
            <Text style={styles.sectionTitle}>Log Aktivitas Sensitif</Text>
            <Text style={styles.sectionSubtitle}>
              Audit transaksi Void, Refund, dan Diskon Manual kasir
            </Text>
          </View>
          <View style={styles.auditCountBadge}>
            <Text style={styles.auditCountTeks}>{logSensitif.length} Log</Text>
          </View>
        </View>

        <View style={styles.auditLogList}>
          {logSensitif.length === 0 ? (
            <View style={styles.emptyStateBox}>
              <Text style={styles.emptyStateTeks}>Tidak ada aktivitas void atau diskon manual.</Text>
            </View>
          ) : (
            logSensitif.map((log, idx) => (
              <View
                key={log.id}
                style={[
                  styles.auditLogRow,
                  idx === logSensitif.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
                ]}
              >
                <View style={styles.auditLogTop}>
                  <View style={styles.auditLogBadges}>
                    <View
                      style={[
                        styles.logTypePill,
                        log.tipe === 'Void'
                          ? styles.logPillVoid
                          : log.tipe === 'Refund'
                          ? styles.logPillRefund
                          : styles.logPillDiskon,
                      ]}
                    >
                      <Text
                        style={[
                          styles.logTypeTeks,
                          log.tipe === 'Void'
                            ? { color: '#DC2626' }
                            : log.tipe === 'Refund'
                            ? { color: '#D97706' }
                            : { color: '#7C3AED' },
                        ]}
                      >
                        {log.tipe}
                      </Text>
                    </View>
                    <Text style={styles.logTimeText}>{log.waktu} • {log.kasir}</Text>
                  </View>

                  <Text style={styles.logNominalText}>-{formatRupiah(log.nominal)}</Text>
                </View>

                <Text style={styles.logAlasanText}>{log.alasan}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </View>
  );
}

export default function Laporan({ onBack }: LaporanProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWideScreen = width > 768;

  const [periodeAktif, setPeriodeAktif] = useState<PeriodeLaporan>('hariIni');
  const [modalEksporTampil, setModalEksporTampil] = useState<boolean>(false);
  const [modalKustomTampil, setModalKustomTampil] = useState<boolean>(false);
  const [tanggalMulai, setTanggalMulai] = useState<string>('27/11/2026');
  const [tanggalAkhir, setTanggalAkhir] = useState<string>('29/11/2026');
  const [notifikasiEkspor, setNotifikasiEkspor] = useState<string | null>(null);
  const [tanggalSekarang, setTanggalSekarang] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      const waktu = new Date();
      setTanggalSekarang((tanggalSebelumnya) =>
        waktu.getDate() !== tanggalSebelumnya.getDate() ? waktu : tanggalSebelumnya
      );
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  function formatTanggalRealtime(tanggal: Date): string {
    return tanggal.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  const kembali = () => {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/main');
    }
  };

  const dataLaporan = useMemo(() => {
    const dasar = DATASET_LAPORAN_MOCK[periodeAktif];
    if (periodeAktif === 'kustom') {
      return {
        ...dasar,
        rentangTanggal: `${tanggalMulai} - ${tanggalAkhir}`,
      };
    }
    return dasar;
  }, [periodeAktif, tanggalMulai, tanggalAkhir]);

  const modeGrafikPerJam = periodeAktif === 'hariIni' || periodeAktif === 'kemarin';
  const lebarKartuMobile = Math.min(Math.max(width - 56, 260), 310);

  const jalankanEkspor = (format: FormatEkspor) => {
    setModalEksporTampil(false);
    if (format === 'thermal') {
      setNotifikasiEkspor(`Mengirim Rekap Shift (${dataLaporan.rentangTanggal}) ke Printer Thermal Bluetooth...`);
    } else if (format === 'excel') {
      setNotifikasiEkspor(`Berkas SwiftPOS_Audit_${periodeAktif}.xlsx berhasil dibuat dan siap diunduh.`);
    } else {
      setNotifikasiEkspor(`Dokumen SwiftPOS_Laporan_${periodeAktif}.pdf berhasil dirender.`);
    }
  };

  const terapkanRentangKustom = () => {
    setPeriodeAktif('kustom');
    setModalKustomTampil(false);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <Modal
        visible={modalEksporTampil}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setModalEksporTampil(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalOverlay}
          onPress={() => setModalEksporTampil(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalJudul}>Ekspor & Rekap Laporan</Text>
            <Text style={styles.modalSubjudul}>
              Periode aktif: {dataLaporan.rentangTanggal}
            </Text>

            <TouchableOpacity
              role="button"
              aria-label="Cetak Rekap Shift Thermal"
              style={styles.exportOptionBtn}
              activeOpacity={0.75}
              onPress={() => jalankanEkspor('thermal')}
            >
              <View style={[styles.exportIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <PrinterIcon size={18} color="#047857" />
              </View>
              <View style={styles.exportOptionInfo}>
                <Text style={styles.exportOptionTitle}>Cetak Rekap Shift (Thermal)</Text>
                <Text style={styles.exportOptionDesc}>Struk tutup laci kasir 58mm / 80mm</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              role="button"
              aria-label="Unduh Excel xlsx"
              style={styles.exportOptionBtn}
              activeOpacity={0.75}
              onPress={() => jalankanEkspor('excel')}
            >
              <View style={[styles.exportIconCircle, { backgroundColor: '#F0FDF4' }]}>
                <DocumentIcon size={18} color="#15803D" />
              </View>
              <View style={styles.exportOptionInfo}>
                <Text style={styles.exportOptionTitle}>Unduh Excel (.xlsx)</Text>
                <Text style={styles.exportOptionDesc}>Data mentah laba rugi & mutasi untuk pembukuan</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              role="button"
              aria-label="Unduh PDF"
              style={styles.exportOptionBtn}
              activeOpacity={0.75}
              onPress={() => jalankanEkspor('pdf')}
            >
              <View style={[styles.exportIconCircle, { backgroundColor: '#FEF2F2' }]}>
                <DocumentIcon size={18} color="#DC2626" />
              </View>
              <View style={styles.exportOptionInfo}>
                <Text style={styles.exportOptionTitle}>Unduh PDF (.pdf)</Text>
                <Text style={styles.exportOptionDesc}>Dokumen ringkasan audit siap cetak & arsip</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              role="button"
              aria-label="Tutup dialog ekspor"
              style={styles.modalBtnTutup}
              onPress={() => setModalEksporTampil(false)}
              activeOpacity={0.75}
            >
              <Text style={styles.modalBtnTutupTeks}>Batal</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={modalKustomTampil}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setModalKustomTampil(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalJudul}>Rentang Tanggal Kustom</Text>
            <Text style={styles.modalSubjudul}>
              Tentukan tanggal awal dan akhir untuk audit periode spesifik
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Dari Tanggal</Text>
              <TextInput
                style={styles.textInputDate}
                value={tanggalMulai}
                onChangeText={setTanggalMulai}
                placeholder="DD/MM/YYYY"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Sampai Tanggal</Text>
              <TextInput
                style={styles.textInputDate}
                value={tanggalAkhir}
                onChangeText={setTanggalAkhir}
                placeholder="DD/MM/YYYY"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.modalRowButtons}>
              <TouchableOpacity
                role="button"
                style={styles.modalBtnSecondary}
                onPress={() => setModalKustomTampil(false)}
                activeOpacity={0.75}
              >
                <Text style={styles.modalBtnSecondaryTeks}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                role="button"
                style={styles.modalBtnPrimary}
                onPress={terapkanRentangKustom}
                activeOpacity={0.8}
              >
                <Text style={styles.modalBtnPrimaryTeks}>Terapkan Filter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={notifikasiEkspor !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNotifikasiEkspor(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalJudul}>Proses Ekspor Berhasil</Text>
            <Text style={styles.modalFeedbackMsg}>{notifikasiEkspor}</Text>
            <TouchableOpacity
              role="button"
              style={styles.modalBtnPrimaryFull}
              onPress={() => setNotifikasiEkspor(null)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalBtnPrimaryTeks}>Mengerti</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View role="navigation" aria-label="Navigasi Laporan" style={styles.navbar}>
        <View style={styles.navbarLeft}>
          <TouchableOpacity
            role="button"
            aria-label="Kembali ke beranda"
            style={styles.backButton}
            onPress={kembali}
            activeOpacity={0.7}
          >
            <ArrowLeftIcon size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text role="heading" aria-level={1} style={styles.navTitle}>
              Laporan
            </Text>
            <Text style={styles.navSubtitle}>
              Tanggal hari ini | {formatTanggalRealtime(tanggalSekarang)}
            </Text>
          </View>
        </View>
 
        <TouchableOpacity
          role="button"
          aria-label="Ekspor laporan"
          style={styles.exportHeaderBtn}
          onPress={() => setModalEksporTampil(true)}
          activeOpacity={0.8}
        >
          <ExportIcon size={14} color="#FFFFFF" />
          <Text style={styles.exportHeaderBtnTeks}>Ekspor Laporan</Text>
        </TouchableOpacity>
      </View>

      <View role="main" style={styles.mainContainer}>
        <View style={styles.stickyFilterBar}>
          <View style={[styles.responsiveWrapper, styles.filterBarInner]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterPillsScroll}
            >
              {(
                [
                  { id: 'hariIni', label: 'Hari Ini' },
                  { id: 'kemarin', label: 'Kemarin' },
                  { id: 'tujuhHari', label: '7 Hari' },
                  { id: 'bulanIni', label: 'Bulan Ini' },
                ] as { id: PeriodeLaporan; label: string }[]
              ).map((pil) => {
                const aktif = periodeAktif === pil.id;
                return (
                  <TouchableOpacity
                    key={pil.id}
                    role="button"
                    aria-pressed={aktif}
                    style={[styles.filterPill, aktif && styles.filterPillActive]}
                    onPress={() => setPeriodeAktif(pil.id)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.filterPillTeks, aktif && styles.filterPillTeksActive]}>
                      {pil.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                role="button"
                aria-pressed={periodeAktif === 'kustom'}
                style={[
                  styles.filterPill,
                  styles.filterPillKustom,
                  periodeAktif === 'kustom' && styles.filterPillActive,
                ]}
                onPress={() => setModalKustomTampil(true)}
                activeOpacity={0.75}
              >
                <CalendarIcon
                  size={13}
                  color={periodeAktif === 'kustom' ? '#FFFFFF' : '#475569'}
                />
                <Text
                  style={[
                    styles.filterPillTeks,
                    periodeAktif === 'kustom' && styles.filterPillTeksActive,
                  ]}
                >
                  Kustom
                </Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.rentangTipisBar}>
              <CalendarIcon size={12} color="#64748B" />
              <Text style={styles.rentangTipisTeks}>
                Rentang waktu: <Text style={styles.rentangTipisTeksBold}>{dataLaporan.rentangTanggal}</Text>
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollBody}
          contentContainerStyle={styles.scrollBodyContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.responsiveWrapper}>
            {isWideScreen ? (
              <View style={styles.gridThreeCols}>
                <KartuNetSales data={dataLaporan.netSales} />
                <KartuLabaKotor data={dataLaporan.labaKotor} />
                <KartuRekonsiliasiKas data={dataLaporan.rekonsiliasiKas} />
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalCardsScroll}
                decelerationRate="fast"
                snapToInterval={lebarKartuMobile + 12}
              >
                <KartuNetSales data={dataLaporan.netSales} lebarKartu={lebarKartuMobile} />
                <KartuLabaKotor data={dataLaporan.labaKotor} lebarKartu={lebarKartuMobile} />
                <KartuRekonsiliasiKas data={dataLaporan.rekonsiliasiKas} lebarKartu={lebarKartuMobile} />
              </ScrollView>
            )}

            <View style={styles.blockSpacing}>
              <GrafikDistribusiWaktu
                titikData={dataLaporan.distribusiWaktu}
                modePerJam={modeGrafikPerJam}
              />
            </View>

            <View style={[styles.blockSpacing, isWideScreen ? styles.gridTwoCols : styles.stackVertical]}>
              <View style={isWideScreen ? styles.colLeftWide : styles.colFullWidth}>
                <PanelEvaluasiItem daftarItem={dataLaporan.itemPerforma} />
              </View>
              <View style={isWideScreen ? styles.colRightWide : styles.colFullWidth}>
                <PanelSettlementDanAudit
                  settlementKanal={dataLaporan.settlementKanal}
                  logSensitif={dataLaporan.logSensitif}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F766E',
    width: '100%',
  },
  navbar: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  navbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  navSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#D1FAE5',
    marginTop: 1,
  },
  exportHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  exportHeaderBtnTeks: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    marginTop: -10,
    width: '100%',
  },
  stickyFilterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 12,
    width: '100%',
  },
  responsiveWrapper: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
  },
  filterBarInner: {
    paddingHorizontal: 16,
  },
  filterPillsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillKustom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: '#047857',
    borderColor: '#047857',
  },
  filterPillTeks: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  filterPillTeksActive: {
    color: '#FFFFFF',
  },
  rentangTipisBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 6,
  },
  rentangTipisTeks: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  rentangTipisTeksBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  scrollBody: {
    flex: 1,
    width: '100%',
  },
  scrollBodyContent: {
    paddingTop: 16,
    paddingBottom: 48,
  },
  gridThreeCols: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 16,
  },
  horizontalCardsScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  auditCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  auditCardFlex: {
    flex: 1,
  },
  auditCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  auditCardLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  auditCardNominal: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  auditDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 10,
  },
  auditRowDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  auditSubLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  auditSubValue: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '700',
  },
  auditSubValuePlus: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '700',
  },
  auditSubValueMinus: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '700',
  },
  badgeHijauSoft: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeHijauTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  badgeEmeraldSolid: {
    backgroundColor: '#047857',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeEmeraldSolidTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  badgePeringatanSoft: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgePeringatanTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  blockSpacing: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  sectionHeaderBlock: {
    marginBottom: 14,
  },
  sectionTitleBlock: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  peakTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  peakTagTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  chartDetailStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chartDetailWaktu: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  chartDetailMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chartDetailOmzet: {
    fontSize: 13,
    fontWeight: '800',
    color: '#047857',
  },
  chartDetailTrx: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  chartBarsArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 155,
    gap: 6,
    paddingTop: 8,
  },
  chartBarCol: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  chartBarTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 28,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  chartBarFill: {
    width: '100%',
    borderRadius: 8,
  },
  chartAxisLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  chartAxisLabelActive: {
    color: '#047857',
    fontWeight: '800',
  },
  gridTwoCols: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  stackVertical: {
    flexDirection: 'column',
    gap: 16,
  },
  colLeftWide: {
    flex: 1.1,
  },
  colRightWide: {
    flex: 1,
  },
  colFullWidth: {
    width: '100%',
  },
  rightStackGap: {
    gap: 16,
  },
  internalTabRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  internalTabBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  internalTabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  internalTabTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  internalTabTeksActive: {
    color: '#047857',
  },
  itemListContainer: {
    gap: 12,
  },
  itemRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  itemInfoLeft: {
    flex: 1,
    gap: 4,
  },
  itemNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  itemNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  kategoriChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  kategoriChipTeks: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  itemSubText: {
    fontSize: 11,
    color: '#64748B',
  },
  itemSubBold: {
    fontWeight: '700',
    color: '#334155',
  },
  itemProfitRight: {
    alignItems: 'flex-end',
  },
  itemProfitLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  itemProfitNominal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#047857',
    marginTop: 1,
  },
  settlementList: {
    gap: 12,
  },
  settlementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  settlementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  settlementDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  settlementNama: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  settlementTrx: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  settlementRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  settlementNominal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  settlementStatusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  auditCountBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  auditCountTeks: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  auditLogList: {
    gap: 12,
  },
  auditLogRow: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 6,
  },
  auditLogTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  auditLogBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    flexWrap: 'wrap',
  },
  logTypePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  logPillVoid: {
    backgroundColor: '#FEF2F2',
  },
  logPillRefund: {
    backgroundColor: '#FEF3C7',
  },
  logPillDiskon: {
    backgroundColor: '#F3E8FF',
  },
  logTypeTeks: {
    fontSize: 10,
    fontWeight: '800',
  },
  logTimeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  logNominalText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#DC2626',
  },
  logAlasanText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
  emptyStateBox: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateTeks: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalJudul: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  modalSubjudul: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
  },
  modalFeedbackMsg: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 18,
  },
  exportOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  exportIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportOptionInfo: {
    flex: 1,
  },
  exportOptionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  exportOptionDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  modalBtnTutup: {
    marginTop: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnTutupTeks: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  textInputDate: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  modalRowButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalBtnSecondary: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnSecondaryTeks: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  modalBtnPrimary: {
    flex: 1.3,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#047857',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnPrimaryFull: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#047857',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnPrimaryTeks: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});

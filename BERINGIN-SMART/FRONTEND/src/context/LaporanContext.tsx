
import React, {
  createContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

import { Laporan } from '../types/laporan';
import api from '../services/api';

interface LaporanContextType {
  laporanList: Laporan[];
  tambahLaporan: (
    laporan: Omit<Laporan, 'id' | 'tanggal' | 'status'>
  ) => Promise<void>;
  getLaporanById: (id: string) => Laporan | undefined;
  ubahStatusLaporan: (
    id: string,
    statusBaru: 'Sedang Diproses' | 'Selesai'
  ) => Promise<void>;
  muatLaporan: () => Promise<void>;
}

export const LaporanContext = createContext<LaporanContextType>(
  {} as LaporanContextType
);

export const LaporanProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [laporanList, setLaporanList] = useState<Laporan[]>([]);

  // Mengubah format data dari Laravel ke format aplikasi
  const formatLaporan = (item: any): Laporan => ({
    id: String(item.id),
    nama: item.nama,
    lokasi: item.lokasi,
    kategori: item.kategori,
    deskripsi: item.deskripsi,
    tanggal: item.created_at
      ? new Date(item.created_at).toLocaleDateString('id-ID')
      : '-',
    status: item.status,
  });

  // Mengambil laporan dari database
  const muatLaporan = async () => {
    try {
      const response = await api.get('/laporan');

      const data = response.data.data || [];

      setLaporanList(data.map(formatLaporan));
    } catch (error) {
      console.error('Gagal mengambil laporan:', error);
      throw error;
    }
  };

  // Memuat laporan ketika aplikasi dibuka
  useEffect(() => {
    if (localStorage.getItem('token')) {
      muatLaporan().catch(() => {});
    }
  }, []);

  // Menambahkan laporan ke database
  const tambahLaporan = async (
    data: Omit<Laporan, 'id' | 'tanggal' | 'status'>
  ) => {
    try {
      const response = await api.post('/laporan', data);

      const laporanBaru = formatLaporan(response.data.data);

      setLaporanList((prevList) => [
        laporanBaru,
        ...prevList,
      ]);
    } catch (error) {
      console.error('Gagal mengirim laporan:', error);
      throw error;
    }
  };

  // Mencari laporan berdasarkan ID
  const getLaporanById = (id: string) => {
    return laporanList.find((item) => item.id === id);
  };

  // Mengubah status melalui API Laravel
  const ubahStatusLaporan = async (
    id: string,
    statusBaru: 'Sedang Diproses' | 'Selesai'
  ) => {
    try {
      const response = await api.patch(`/laporan/${id}/status`, {
        status: statusBaru,
      });

      const laporanDiperbarui = formatLaporan(response.data.data);

      setLaporanList((prevList) =>
        prevList.map((item) =>
          item.id === id ? laporanDiperbarui : item
        )
      );
    } catch (error) {
      console.error('Gagal mengubah status:', error);
      throw error;
    }
  };

  return (
    <LaporanContext.Provider
      value={{
        laporanList,
        tambahLaporan,
        getLaporanById,
        ubahStatusLaporan,
        muatLaporan,
      }}
    >
      {children}
    </LaporanContext.Provider>
  );
};

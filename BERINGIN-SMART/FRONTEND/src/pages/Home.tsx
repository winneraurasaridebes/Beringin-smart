
import React, { useState, useContext, useEffect } from 'react';

import {
  IonContent,
  IonPage,
  IonCard,
  IonCardContent,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonToast,
  IonBadge,
  IonIcon,
  IonList,
  IonChip,
  IonSpinner,
} from '@ionic/react';

import {
  documentTextOutline,
  sendOutline,
  businessOutline,
  personOutline,
  locationOutline,
  listOutline,
  statsChartOutline,
  checkmarkCircleOutline,
  timeOutline,
  chevronForwardOutline,
  shieldCheckmarkOutline,
  logOutOutline,
} from 'ionicons/icons';

import { useIonRouter } from '@ionic/react';
import { useNavigate } from 'react-router-dom';

import { LaporanContext } from '../context/LaporanContext';
import { Laporan } from '../types/laporan';
import api from '../services/api';

import './Home.css';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'siswa' | 'petugas';
}

const Home: React.FC = () => {
  const router = useIonRouter();
  const navigate = useNavigate();

  const {
    laporanList,
    tambahLaporan,
    ubahStatusLaporan,
    muatLaporan,
  } = useContext(LaporanContext);

  const [user, setUser] = useState<User | null>(null);

  const [nama, setNama] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [kategori, setKategori] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<
    'success' | 'danger'
  >('success');

  const [loading, setLoading] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Mengambil data akun yang login
  useEffect(() => {
    const userData = localStorage.getItem('user');

    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error('Data akun tidak valid:', error);
      }
    }
  }, []);

  // Mengambil laporan terbaru dari database
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await muatLaporan();
      } catch (error) {
        console.error('Gagal memuat laporan:', error);
        tampilkanToast('Gagal mengambil data laporan.', 'danger');
      } finally {
        setLoading(false);
      }
    };

    if (localStorage.getItem('token')) {
      loadData();
    }
  }, []);

  const isPetugas = user?.role === 'petugas';
  const isSiswa = user?.role === 'siswa';

  const totalLaporan = laporanList.length;

  const laporanPending = laporanList.filter(
    (item) => item.status === 'Menunggu'
  ).length;

  const laporanProses = laporanList.filter(
    (item) => item.status === 'Sedang Diproses'
  ).length;

  const laporanSelesai = laporanList.filter(
    (item) => item.status === 'Selesai'
  ).length;

  function tampilkanToast(
    message: string,
    color: 'success' | 'danger'
  ) {
    setToastMessage(message);
    setToastColor(color);
    setShowToast(true);
  }

  // LOGOUT
  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);

    const token = localStorage.getItem('token');

    try {
      if (token) {
        await api.post(
          '/logout',
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }
    } catch (error) {
      console.error('Gagal menghubungi server saat logout:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      setUser(null);

      navigate('/login', { replace: true });
    }
  };

  // Mengirim laporan siswa
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nama || !lokasi || !kategori || !deskripsi) {
      tampilkanToast('Mohon isi seluruh formulir!', 'danger');
      return;
    }

    try {
      await tambahLaporan({
        nama,
        lokasi,
        kategori,
        deskripsi,
      });

      setNama('');
      setLokasi('');
      setKategori('');
      setDeskripsi('');

      tampilkanToast(
        'Laporan berhasil dikirim!',
        'success'
      );

      await muatLaporan();

    } catch (error: any) {
      tampilkanToast(
        error.response?.data?.message ||
        'Gagal mengirim laporan.',
        'danger'
      );
    }
  };

  // Petugas memverifikasi atau menyelesaikan laporan
  const handleUpdateStatus = async (
    item: Laporan,
    statusBaru: 'Sedang Diproses' | 'Selesai'
  ) => {
    try {
      setLoadingId(item.id);

      await ubahStatusLaporan(item.id, statusBaru);

      tampilkanToast(
        statusBaru === 'Sedang Diproses'
          ? 'Laporan berhasil diverifikasi!'
          : 'Laporan berhasil diselesaikan!',
        'success'
      );

    } catch (error: any) {
      tampilkanToast(
        error.response?.data?.message ||
        'Gagal memperbarui status laporan.',
        'danger'
      );
    } finally {
      setLoadingId(null);
    }
  };

  const warnaStatus = (status: string) => {
    if (status === 'Selesai') return 'success';
    if (status === 'Sedang Diproses') return 'primary';
    return 'warning';
  };

  if (!user) {
    return (
      <IonPage>
        <IonContent className="home-content">
          <div className="empty-report">
            <IonSpinner />
            <p>Memuat akun...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent className="home-content">

        <div className="home-wrapper">

          {/* HEADER */}
          <div className="home-header">

            <div className="brand-area">
              <div className="brand-logo">BS</div>

              <div>
                <h2>BERINGIN SMART</h2>
                <p>Smart Reporting System</p>
              </div>
            </div>

            {/* TOMBOL LOGOUT */}
            <IonButton
              className="logout-button"
              fill="outline"
              color="danger"
              size="small"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              <IonIcon icon={logOutOutline} slot="start" />
              {logoutLoading ? 'Keluar...' : 'Logout'}
            </IonButton>

          </div>

          {/* GREETING */}
          <div className="welcome-section">
            <span className="welcome-label">
              DASHBOARD {isPetugas ? 'PETUGAS' : 'SISWA'}
            </span>

            <h1>Halo, {user.name} 👋</h1>

            <p>
              {isPetugas
                ? 'Kelola dan verifikasi laporan yang dikirim oleh siswa.'
                : 'Sampaikan laporan fasilitas dan lingkungan sekolah dengan mudah.'}
            </p>

            <IonChip color="success">
              <IonIcon
                icon={isPetugas ? shieldCheckmarkOutline : personOutline}
              />
              {isPetugas ? 'Akun Petugas' : 'Akun Siswa'}
            </IonChip>
          </div>

          {/* STATISTIK */}
          <div className="section-heading">
            <h3>Ringkasan Laporan</h3>
          </div>

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon blue">
                <IonIcon icon={statsChartOutline} />
              </div>

              <div>
                <p>Total Laporan</p>
                <h2>{totalLaporan}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <IonIcon icon={timeOutline} />
              </div>

              <div>
                <p>Menunggu</p>
                <h2>{laporanPending}</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <IonIcon icon={checkmarkCircleOutline} />
              </div>

              <div>
                <p>Selesai</p>
                <h2>{laporanSelesai}</h2>
              </div>
            </div>

          </div>

          {/* FORM KHUSUS SISWA */}
          {isSiswa && (
            <>
              <div className="section-heading">
                <h3>Buat Pengaduan</h3>
                <p>Isi formulir untuk mengirim laporan baru.</p>
              </div>

              <IonCard className="home-form-card">
                <IonCardContent>

                  <form onSubmit={handleSubmit}>

                    <div className="form-label">
                      <IonIcon icon={personOutline} />
                      Nama Pelapor
                    </div>

                    <IonInput
                      fill="outline"
                      placeholder="Masukkan nama lengkap"
                      value={nama}
                      onIonInput={(e) =>
                        setNama(e.detail.value || '')
                      }
                    />

                    <div className="form-label">
                      <IonIcon icon={locationOutline} />
                      Lokasi / Ruangan
                    </div>

                    <IonInput
                      fill="outline"
                      placeholder="Contoh: Lab PPLG 1"
                      value={lokasi}
                      onIonInput={(e) =>
                        setLokasi(e.detail.value || '')
                      }
                    />

                    <div className="form-label">
                      <IonIcon icon={listOutline} />
                      Kategori Laporan
                    </div>

                    <IonSelect
                      fill="outline"
                      placeholder="Pilih kategori laporan"
                      value={kategori}
                      onIonChange={(e) =>
                        setKategori(e.detail.value)
                      }
                    >
                      <IonSelectOption value="Fasilitas Kelas">
                        Fasilitas Kelas
                      </IonSelectOption>

                      <IonSelectOption value="Laboratorium">
                        Laboratorium
                      </IonSelectOption>

                      <IonSelectOption value="Lingkungan/Taman">
                        Lingkungan/Taman
                      </IonSelectOption>
                    </IonSelect>

                    <div className="form-label">
                      <IonIcon icon={documentTextOutline} />
                      Deskripsi Masalah
                    </div>

                    <IonTextarea
                      fill="outline"
                      rows={4}
                      placeholder="Jelaskan masalah yang ingin dilaporkan..."
                      value={deskripsi}
                      onIonInput={(e) =>
                        setDeskripsi(e.detail.value || '')
                      }
                    />

                    <IonButton
                      expand="block"
                      type="submit"
                      className="submit-button"
                    >
                      <IonIcon icon={sendOutline} slot="start" />
                      Kirim Laporan
                    </IonButton>

                  </form>

                </IonCardContent>
              </IonCard>
            </>
          )}

          {/* DAFTAR LAPORAN */}
          <div className="section-heading report-heading">
            <div>
              <h3>
                {isPetugas
                  ? 'Laporan Masuk'
                  : 'Laporan Saya'}
              </h3>

              <p>
                {isPetugas
                  ? 'Periksa dan verifikasi laporan dari siswa.'
                  : 'Pantau status laporan yang telah kamu kirim.'}
              </p>
            </div>

            <IonChip color="success">
              {isPetugas ? 'Petugas' : 'Siswa'}
            </IonChip>
          </div>

          <IonList className="report-list">

            {loading ? (
              <div className="empty-report">
                <IonSpinner />
                <p>Memuat laporan...</p>
              </div>
            ) : laporanList.length === 0 ? (
              <div className="empty-report">
                <IonIcon icon={documentTextOutline} />
                <h4>Belum Ada Laporan</h4>

                <p>
                  {isPetugas
                    ? 'Belum ada laporan yang masuk.'
                    : 'Laporan yang kamu kirim akan muncul di sini.'}
                </p>
              </div>
            ) : (

              laporanList.map((item) => (

                <IonCard
                  key={item.id}
                  className="report-card"
                >

                  <IonCardContent>

                    <div className="report-top">
                      <div>
                        <IonBadge color="light">
                          <IonIcon icon={businessOutline} />
                          {' '}{item.kategori}
                        </IonBadge>

                        <h2>{item.lokasi}</h2>
                      </div>

                      <IonBadge color={warnaStatus(item.status)}>
                        {item.status}
                      </IonBadge>
                    </div>

                    <p className="report-description">
                      {item.deskripsi}
                    </p>

                    <div className="report-bottom">
                      <span>
                        Pelapor: <strong>{item.nama}</strong>
                      </span>

                      <span>{item.tanggal}</span>
                    </div>

                    <IonButton
                      expand="block"
                      fill="outline"
                      size="small"
                      onClick={() =>
                        router.push(`/detail/${item.id}`)
                      }
                    >
                      Lihat Detail

                      <IonIcon
                        icon={chevronForwardOutline}
                        slot="end"
                      />
                    </IonButton>

                    {/* TOMBOL KHUSUS PETUGAS */}
                    {isPetugas && (
                      <div className="petugas-actions">

                        {item.status === 'Menunggu' && (
                          <IonButton
                            expand="block"
                            className="home-verify-button"
                            disabled={loadingId === item.id}
                            onClick={() =>
                              handleUpdateStatus(
                                item,
                                'Sedang Diproses'
                              )
                            }
                          >
                            <IonIcon
                              icon={shieldCheckmarkOutline}
                              slot="start"
                            />

                            {loadingId === item.id
                              ? 'Memproses...'
                              : 'Verifikasi Laporan'}
                          </IonButton>
                        )}

                        {item.status === 'Sedang Diproses' && (
                          <IonButton
                            expand="block"
                            className="home-finish-button"
                            disabled={loadingId === item.id}
                            onClick={() =>
                              handleUpdateStatus(
                                item,
                                'Selesai'
                              )
                            }
                          >
                            <IonIcon
                              icon={checkmarkCircleOutline}
                              slot="start"
                            />

                            {loadingId === item.id
                              ? 'Memproses...'
                              : 'Tandai Selesai'}
                          </IonButton>
                        )}

                        {item.status === 'Selesai' && (
                          <IonBadge color="success">
                            Laporan Selesai
                          </IonBadge>
                        )}

                      </div>
                    )}

                  </IonCardContent>
                </IonCard>

              ))

            )}

          </IonList>

          {/* FOOTER */}
          <div className="home-footer">
            <p>BERINGIN SMART © 2026</p>
            <span>Smart School Reporting System</span>
          </div>

        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          color={toastColor}
        />

      </IonContent>
    </IonPage>
  );
};

export default Home;


import React, { useContext, useState } from 'react';

import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonButton,
  IonIcon,
  IonToast,
} from '@ionic/react';

import {
  checkmarkCircleOutline,
  personOutline,
  calendarOutline,
  documentTextOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

import { useParams } from 'react-router-dom';
import { LaporanContext } from '../context/LaporanContext';
import './Detail.css';

const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { getLaporanById, ubahStatusLaporan } =
    useContext(LaporanContext);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const laporan = getLaporanById(id || '');

  const user = JSON.parse(
    localStorage.getItem('user') || '{}'
  );

  const isPetugas = user.role === 'petugas';

  // VERIFIKASI LAPORAN
  const handleVerifikasi = () => {
    if (!laporan || !isPetugas) return;

    ubahStatusLaporan(laporan.id, 'Sedang Diproses');

    setToastMessage(
      'Laporan berhasil diverifikasi dan sedang diproses!'
    );

    setShowToast(true);
  };

  // MENYELESAIKAN LAPORAN
  const handleTandaiSelesai = () => {
    if (!laporan || !isPetugas) return;

    ubahStatusLaporan(laporan.id, 'Selesai');

    setToastMessage('Laporan berhasil diselesaikan!');
    setShowToast(true);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="detail-toolbar">
          <IonButtons slot="start">
            <IonBackButton
              defaultHref="/home"
              text="Kembali"
            />
          </IonButtons>

          <IonTitle>Rincian Tiket Laporan</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="detail-content">
        {laporan ? (
          <div className="detail-wrapper">

            <IonCard className="detail-card">

              <IonCardHeader className="detail-card-header">

                <div className="detail-top">
                  <IonCardSubtitle className="detail-category">
                    {laporan.kategori}
                  </IonCardSubtitle>

                  <IonBadge
                    className="detail-status"
                    color={
                      laporan.status === 'Selesai'
                        ? 'success'
                        : laporan.status === 'Sedang Diproses'
                        ? 'primary'
                        : 'warning'
                    }
                  >
                    {laporan.status}
                  </IonBadge>
                </div>

                <IonCardTitle className="detail-title">
                  {laporan.lokasi}
                </IonCardTitle>

              </IonCardHeader>

              <IonCardContent className="detail-card-body">

                <div className="detail-info">
                  <IonIcon icon={personOutline} />
                  <span>
                    Pelapor: <strong>{laporan.nama}</strong>
                  </span>
                </div>

                <div className="detail-info">
                  <IonIcon icon={calendarOutline} />
                  <span>
                    Tanggal Masuk: <strong>{laporan.tanggal}</strong>
                  </span>
                </div>

                <hr className="detail-divider" />

                <div>
                  <h4 className="detail-description-title">
                    <IonIcon icon={documentTextOutline} />
                    Deskripsi Masalah
                  </h4>

                  <p className="detail-description">
                    {laporan.deskripsi}
                  </p>
                </div>

                {/* TOMBOL AKSI PETUGAS */}
                <div className="detail-action">

                  {isPetugas &&
                    laporan.status === 'Menunggu' && (
                      <IonButton
                        expand="block"
                        className="verify-button"
                        onClick={handleVerifikasi}
                      >
                        <IonIcon
                          slot="start"
                          icon={shieldCheckmarkOutline}
                        />
                        Verifikasi Laporan
                      </IonButton>
                    )}

                  {isPetugas &&
                    laporan.status === 'Sedang Diproses' && (
                      <IonButton
                        expand="block"
                        className="finish-button"
                        onClick={handleTandaiSelesai}
                      >
                        <IonIcon
                          slot="start"
                          icon={checkmarkCircleOutline}
                        />
                        Tandai Laporan Selesai
                      </IonButton>
                    )}

                  {laporan.status === 'Selesai' && (
                    <div className="detail-completed">
                      <IonIcon icon={checkmarkCircleOutline} />
                      Laporan Sudah Selesai
                    </div>
                  )}

                  {!isPetugas &&
                    laporan.status !== 'Selesai' && (
                      <div className="detail-user-status">
                        Status laporan: {laporan.status}
                      </div>
                    )}

                </div>

              </IonCardContent>
            </IonCard>

          </div>
        ) : (
          <div className="detail-empty">
            <p>Data laporan tidak ditemukan.</p>
          </div>
        )}

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
          color="success"
          icon={checkmarkCircleOutline}
        />

      </IonContent>
    </IonPage>
  );
};

export default Detail;

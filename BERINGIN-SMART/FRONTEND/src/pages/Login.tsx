import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
  IonIcon,
} from '@ionic/react';

import {
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  shieldCheckmarkOutline,
  documentTextOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.post('/login', {
        email,
        password,
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      );

      navigate('/home', { replace: true });

    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Login gagal. Silakan coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-content">

        <div className="login-wrapper">

          {/* PANEL DEKORATIF */}
          <div className="login-visual">

            <div className="visual-brand">
              <div className="visual-logo">BS</div>
              <span>BERINGIN SMART</span>
            </div>

            <div className="visual-main">
              <span className="visual-tag">SMART SCHOOL SYSTEM</span>

              <h1>
                Bangun Sekolah
                <br />
                Lebih Baik <span>Bersama.</span>
              </h1>

              <p>
                Sampaikan laporan, pantau perkembangan,
                dan wujudkan lingkungan sekolah yang lebih nyaman.
              </p>

              <div className="visual-illustration">
                <div className="illustration-circle circle-a"></div>
                <div className="illustration-circle circle-b"></div>

                <div className="illustration-document">
                  <IonIcon icon={documentTextOutline} />
                  <div className="document-lines">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div className="document-check">
                    <IonIcon icon={checkmarkCircleOutline} />
                  </div>
                </div>

                <div className="floating-icon floating-one">
                  <IonIcon icon={shieldCheckmarkOutline} />
                </div>

                <div className="floating-icon floating-two">
                  <IonIcon icon={checkmarkCircleOutline} />
                </div>
              </div>
            </div>

            <div className="visual-footer">
              <span>© 2026 Beringin Smart</span>
              <span>Smart School Reporting System</span>
            </div>

          </div>

          {/* PANEL LOGIN */}
          <div className="login-panel">

            <div className="login-card">

              <div className="login-mobile-brand">
                <div className="brand-logo">BS</div>
                <span>BERINGIN SMART</span>
              </div>

              <div className="login-heading">
                <span className="login-eyebrow">SELAMAT DATANG KEMBALI</span>
                <h2>Masuk ke Akun</h2>
                <p>Masukkan email dan password untuk melanjutkan.</p>
              </div>

              <div className="login-form">

                <div className="input-group">
                  <label>Email</label>

                  <div className="input-icon-wrapper">
                    <IonIcon icon={mailOutline} />

                    <IonInput
                      className="custom-input"
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onIonInput={(e) =>
                        setEmail(e.detail.value || '')
                      }
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Password</label>

                  <div className="input-icon-wrapper">
                    <IonIcon icon={lockClosedOutline} />

                    <IonInput
                      className="custom-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan password"
                      value={password}
                      onIonInput={(e) =>
                        setPassword(e.detail.value || '')
                      }
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? 'Sembunyikan password'
                          : 'Lihat password'
                      }
                    >
                      <IonIcon
                        icon={showPassword ? eyeOffOutline : eyeOutline}
                      />
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="login-error">
                    <IonText color="danger">
                      {error}
                    </IonText>
                  </div>
                )}

                <IonButton
                  expand="block"
                  className="login-button"
                  onClick={handleLogin}
                  disabled={loading}
                >
                  {loading ? (
                    <IonSpinner name="crescent" />
                  ) : (
                    'Masuk ke Dashboard'
                  )}
                </IonButton>

              </div>

              <div className="login-security">
                <IonIcon icon={shieldCheckmarkOutline} />
                <span>Akses akun terlindungi dan aman.</span>
              </div>

            </div>

          </div>

        </div>

      </IonContent>
    </IonPage>
  );
};

export default Login;

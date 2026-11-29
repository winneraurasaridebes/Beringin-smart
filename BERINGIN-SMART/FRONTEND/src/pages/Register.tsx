
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
} from '@ionic/react';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Login.css';

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!email || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.post('/register', {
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
      const errors = err.response?.data?.errors;
      const firstError = errors
        ? Object.values(errors).flat()[0]
        : null;

      setError(
        firstError?.toString() ||
        err.response?.data?.message ||
        'Registrasi gagal. Silakan coba lagi.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-content">
        <div className="login-wrapper">

          <div className="login-brand">
            <div className="brand-logo">BS</div>
            <h1>Beringin Smart</h1>
            <p>Sistem Informasi Pelaporan</p>
          </div>

          <div className="login-card">

            <div className="login-heading">
              <h2>Buat Akun</h2>
              <p>Silakan daftarkan akun Anda</p>
            </div>

            <div className="login-form">

              <div className="input-group">
                <label>Email</label>
                <IonInput
                  className="custom-input"
                  type="email"
                  placeholder="Masukkan email"
                  value={email}
                  onIonInput={(e) =>
                    setEmail(e.detail.value || '')
                  }
                />
              </div>

              <div className="input-group">
                <label>Password</label>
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
                >
                  {showPassword ? 'Sembunyikan' : 'Lihat password'}
                </button>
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
                onClick={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <IonSpinner name="crescent" />
                ) : (
                  'Daftar Sekarang'
                )}
              </IonButton>

              <div className="register-link">
                <p>
                  Sudah punya akun?
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                  >
                    Masuk
                  </button>
                </p>
              </div>

            </div>
          </div>

          <div className="login-footer">
            <p>Beringin Smart</p>
            <span>© 2026 · Semua hak dilindungi</span>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;

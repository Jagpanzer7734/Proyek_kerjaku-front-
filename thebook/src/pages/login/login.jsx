import { useState } from 'preact/hooks';
import './login.css';

export function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLoginSuccess(email);
  };

  return (
    <section class="auth-wrapper">
      <div class="auth-box">
        <div class="auth-header">
          <h1>Masuk</h1>
          <p class="subtitle">Gunakan akun Kerjaku Anda untuk melanjutkan.</p>
        </div>

        <form class="auth-form" onSubmit={handleSubmit}>
          <div class="form-group">
            <label class="form-label" for="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              class="input-field"
              value={email}
              onInput={(e) => setEmail(e.currentTarget.value)}
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="login-password">Kata Sandi</label>
            <input
              id="login-password"
              type="password"
              class="input-field"
              value={password}
              onInput={(e) => setPassword(e.currentTarget.value)}
              required
            />
          </div>

          <button type="submit" class="btn btn-primary btn-full">
            Masuk
          </button>
        </form>

        <p class="form-footer">
          Belum punya akun?{' '}
          <button
            type="button"
            class="link-action"
            onClick={() => onNavigate('register')}
          >
            Daftar di sini
          </button>
        </p>
      </div>
    </section>
  );
}
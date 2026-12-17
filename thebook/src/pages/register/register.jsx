import { useState } from 'preact/hooks';
import './register.css';

export function Register({ onNavigate, onLoginSuccess }) {
  const [name, setName] = useState('');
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
          <h1>Daftar Akun</h1>
          <p class="subtitle">Buat akun baru untuk mulai mengatur pekerjaan Anda.</p>
        </div>

        <form class="auth-form" onSubmit={handleSubmit}>
          <div class="form-group">
            <label class="form-label" for="reg-name">Nama Lengkap</label>
            <input
              id="reg-name"
              type="text"
              class="input-field"
              value={name}
              onInput={(e) => setName(e.currentTarget.value)}
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              class="input-field"
              value={email}
              onInput={(e) => setEmail(e.currentTarget.value)}
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-password">Kata Sandi</label>
            <input
              id="reg-password"
              type="password"
              class="input-field"
              value={password}
              onInput={(e) => setPassword(e.currentTarget.value)}
              required
            />
          </div>

          <button type="submit" class="btn btn-primary btn-full">
            Daftar
          </button>
        </form>

        <p class="form-footer">
          Sudah memiliki akun?{' '}
          <button
            type="button"
            class="link-action"
            onClick={() => onNavigate('login')}
          >
            Masuk
          </button>
        </p>
      </div>
    </section>
  );
}
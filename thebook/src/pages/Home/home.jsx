import'./home.css';

export function Home({ onNavigate }) {
  return (
    <section class="home-page">
      <div class="hero-section">
        <h1 class="hero-title">Kelola Pekerjaan dan Proyek dalam Satu Tempat</h1>
        <p class="subtitle">
          Catat progres tugas, atur jadwal tim, dan pantau tenggat waktu tanpa kerumitan.
        </p>
        <div class="hero-actions">
          <button
            type="button"
            class="btn btn-primary"
            onClick={() => onNavigate('register')}
          >
            Mulai Sekarang
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            onClick={() => onNavigate('login')}
          >
            Masuk ke Akun
          </button>
        </div>
      </div>

      <div class="feature-grid">
        <article class="card">
          <h2>Daftar Tugas Terstruktur</h2>
          <p class="subtitle">
            Kelompokkan pekerjaan berdasarkan prioritas dan status penyelesaian harian.
          </p>
        </article>

        <article class="card">
          <h2>Pantau Tenggat Waktu</h2>
          <p class="subtitle">
            Lihat jadwal kerja yang mendekati batas waktu secara ringkas dan jelas.
          </p>
        </article>

        <article class="card">
          <h2>Kolaborasi Tim</h2>
          <p class="subtitle">
            Bagikan pembaruan status pekerjaan dengan anggota tim secara langsung.
          </p>
        </article>
      </div>
    </section>
  );
}
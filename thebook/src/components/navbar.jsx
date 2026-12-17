import './nav.css';

export function Navbar({ activePage, onNavigate, isAuthenticated, onLogout }) {
  return (
    <header class="navbar">
      <div class="nav-inner">
        <button
          type="button"
          class="nav-brand"
          onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'home')}
        >
          Kerjaku
        </button>

        <nav class="nav-menu">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                class={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
                onClick={() => onNavigate('dashboard')}
              >
                Ruang Kerja
              </button>
              <button
                type="button"
                class="nav-link"
                onClick={onLogout}
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                class={`nav-link ${activePage === 'home' ? 'active' : ''}`}
                onClick={() => onNavigate('home')}
              >
                Beranda
              </button>
              <button
                type="button"
                class={`nav-link ${activePage === 'login' ? 'active' : ''}`}
                onClick={() => onNavigate('login')}
              >
                Masuk
              </button>
              <button
                type="button"
                class={`nav-link ${activePage === 'register' ? 'active' : ''}`}
                onClick={() => onNavigate('register')}
              >
                Daftar
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dasboard/dasboard';

import './style.css';

export function App() {
  const [page, setPage] = useState('home');
  const [userEmail, setUserEmail] = useState(null);

  const handleLoginSuccess = (email) => {
    setUserEmail(email);
    setPage('dashboard');
  };

  const handleLogout = () => {
    setUserEmail(null);
    setPage('home');
  };

  return (
    <div class="app-container">
      <Navbar
        activePage={page}
        onNavigate={setPage}
        isAuthenticated={Boolean(userEmail)}
        onLogout={handleLogout}
      />

      <main class="main-content">
        {page === 'home' && <Home onNavigate={setPage} />}
        {page === 'login' && (
          <Login onNavigate={setPage} onLoginSuccess={handleLoginSuccess} />
        )}
        {page === 'register' && (
          <Register onNavigate={setPage} onLoginSuccess={handleLoginSuccess} />
        )}
        {page === 'dashboard' && <Dashboard userEmail={userEmail} />}
      </main>
    </div>
  );
}

render(<App />, document.getElementById('app'));
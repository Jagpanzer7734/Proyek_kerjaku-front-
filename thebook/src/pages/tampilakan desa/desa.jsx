import { useState } from 'preact/hooks';
import './desa.css';

const INITIAL_VILLAGES = [
  {id: 'desa-1',name: 'Desa Mojosari',
splitters: [{id: 'sp-1',number: 1,label: 'Splitter Nomer 1',location: 'Tiang Badut',customerCount: 0,},],},]



export function Desa({ onNavigate, onSelectSplitter }) {
  const [villages] = useState(INITIAL_VILLAGES);
  const [selectedVillageId, setSelectedVillageId] = useState(
    INITIAL_VILLAGES[0]?.id || ''
  );

  const activeVillage =
    villages.find((village) => village.id === selectedVillageId) ||
    villages[0] ||
    null;

  const handleSplitterClick = (splitter) => {
    if (onSelectSplitter && activeVillage) {
      onSelectSplitter(splitter, activeVillage);
      return;
    }
    onNavigate?.('pelanggan');
  };

  return (
    <section class="desa-page">
      <header class="desa-header">
        <div>
          <h1 class="desa-title">Daftar Desa & Splitter</h1>
          <p class="desa-subtitle">
            Pilih desa, lalu klik splitter untuk membuka profil pelanggan.
          </p>
        </div>

        <button
          type="button"
          class="desa-back-btn"
          onClick={() => onNavigate?.('dashboard')}
        >
          Kembali ke Beranda
        </button>
      </header>

      <div class="village-panel">
        <div class="panel-heading">
          <h2 class="panel-title">Pilih Desa</h2>
          <span class="panel-meta">{villages.length} desa terdaftar</span>
        </div>

        {villages.length === 0 ? (
          <div class="empty-state">
            Belum ada data desa. Tambahkan data pada INITIAL_VILLAGES atau hubungkan ke API.
          </div>
        ) : (
          <div class="village-tabs" role="group" aria-label="Daftar desa">
            {villages.map((village) => (
              <button
                key={village.id}
                type="button"
                class={`village-tab ${activeVillage?.id === village.id ? 'active' : ''}`}
                aria-pressed={activeVillage?.id === village.id}
                onClick={() => setSelectedVillageId(village.id)}
              >
                {village.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeVillage && (
        <div class="village-panel">
          <div class="panel-heading">
            <h2 class="panel-title">Splitter di {activeVillage.name}</h2>
            <span class="panel-meta">
              {activeVillage.splitters.length} splitter tersedia
            </span>
          </div>

          {activeVillage.splitters.length === 0 ? (
            <div class="empty-state">
              Belum ada splitter terdaftar di {activeVillage.name}.
            </div>
          ) : (
            <div class="splitter-grid">
              {activeVillage.splitters.map((splitter) => (
                <button
                  key={splitter.id}
                  type="button"
                  class="splitter-card"
                  onClick={() => handleSplitterClick(splitter)}
                >
                  <span class="splitter-number" aria-hidden="true">
                    {splitter.number}
                  </span>
                  <span class="splitter-info">
                    <span class="splitter-name">{splitter.label}</span>
                    {splitter.location && (
                      <span class="splitter-location">{splitter.location}</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
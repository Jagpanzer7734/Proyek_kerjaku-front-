import { useState, useEffect } from 'preact/hooks';
import './das.css';

const CABLE_COLOR_CLASSES = {
  Biru: 'wire-blue',
  Oranye: 'wire-orange',
  Hijau: 'wire-green',
  Cokelat: 'wire-brown',
  Abu: 'wire-slate',
  Putih: 'wire-white',
  Merah: 'wire-red',
  Hitam: 'wire-black',
};

// Fictional local sample data until connected to the Django API.
const INITIAL_VILLAGES = [
  {
    id: 'desa-1',
    name: 'Desa Sukamaju',
    splitters: [
      {
        id: 'sp-101',
        number: 1,
        label: 'Splitter 1',
        location: 'Tiang Simpang Balai Desa',
        customers: [
          {
            id: 'cust-1',
            name: 'Budi Santoso',
            phone: '0812-0000-0101',
            address: 'Dusun Krajan RT 02 / RW 01, dekat Warung Mbah Sari',
            cableColor: 'Biru',
            note: 'Sambungan awal normal, penanda sedotan biru terpasang di tiang.',
            photoUrl: '',
            updatedAt: 'Belum diperbarui sesi ini',
          },
          {
            id: 'cust-2',
            name: 'Siti Aminah',
            phone: '0812-0000-0102',
            address: 'Dusun Krajan RT 03 / RW 01, depan Mushola Al-Ikhlas',
            cableColor: 'Oranye',
            note: 'Kabel drop melewati pohon mangga, perlu cek berkala.',
            photoUrl: '',
            updatedAt: 'Belum diperbarui sesi ini',
          },
        ],
      },
      {
        id: 'sp-102',
        number: 2,
        label: 'Splitter 2',
        location: 'Tiang Pertigaan SD Sukamaju',
        customers: [
          {
            id: 'cust-3',
            name: 'Hendra Wijaya',
            phone: '0813-0000-0201',
            address: 'Dusun Tengah RT 01 / RW 02, sebelah Toko Bangunan',
            cableColor: 'Hijau',
            note: '',
            photoUrl: '',
            updatedAt: 'Belum ada dokumentasi',
          },
        ],
      },
    ],
  },
  {
    id: 'desa-2',
    name: 'Desa Mekar Jaya',
    splitters: [
      {
        id: 'sp-201',
        number: 1,
        label: 'Splitter 1',
        location: 'Tiang Gerbang Pasar Desa',
        customers: [
          {
            id: 'cust-4',
            name: 'Ratna Dewi',
            phone: '0856-0000-0301',
            address: 'Dusun Timur RT 04 / RW 02, samping Pos Ronda',
            cableColor: 'Merah',
            note: 'Port splitter 1 sudah dirapikan dengan isolasi tahan air.',
            photoUrl: '',
            updatedAt: 'Belum diperbarui sesi ini',
          },
          {
            id: 'cust-5',
            name: 'Agus Pratama',
            phone: '0857-0000-0302',
            address: 'Dusun Timur RT 05 / RW 02, rumah cat hijau',
            cableColor: 'Cokelat',
            note: '',
            photoUrl: '',
            updatedAt: 'Belum ada dokumentasi',
          },
        ],
      },
      {
        id: 'sp-202',
        number: 2,
        label: 'Splitter 2',
        location: 'Tiang Jalan Sawah Barat',
        customers: [],
      },
    ],
  },
  {
    id: 'desa-3',
    name: 'Desa Harapan',
    splitters: [],
  },
];

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function Dashboard({ userEmail }) {
  const [villages, setVillages] = useState(INITIAL_VILLAGES);
  const [selectedVillageId, setSelectedVillageId] = useState(INITIAL_VILLAGES[0].id);
  const [selectedSplitterId, setSelectedSplitterId] = useState(INITIAL_VILLAGES[0].splitters[0].id);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    INITIAL_VILLAGES[0].splitters[0].customers[0].id
  );

  const [noteInput, setNoteInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeVillage = villages.find((v) => v.id === selectedVillageId) || null;
  const activeSplitter =
    activeVillage?.splitters.find((s) => s.id === selectedSplitterId) || null;
  const activeCustomer =
    activeSplitter?.customers.find((c) => c.id === selectedCustomerId) || null;

  useEffect(() => {
    setNoteInput(activeCustomer?.note || '');
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorMsg('');
    setSuccessMsg('');
  }, [selectedCustomerId]);

  // Revoke previous object URL to avoid memory leaks when replacing a local photo preview.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectVillage = (village) => {
    setSelectedVillageId(village.id);
    const firstSplitter = village.splitters[0] || null;
    setSelectedSplitterId(firstSplitter ? firstSplitter.id : '');
    const firstCustomer = firstSplitter?.customers[0] || null;
    setSelectedCustomerId(firstCustomer ? firstCustomer.id : '');
  };

  const handleSelectSplitter = (splitter) => {
    setSelectedSplitterId(splitter.id);
    const firstCustomer = splitter.customers[0] || null;
    setSelectedCustomerId(firstCustomer ? firstCustomer.id : '');
  };

  const handleFileChange = (e) => {
    const file = e.currentTarget.files?.[0] || null;
    setErrorMsg('');
    setSuccessMsg('');

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrorMsg('File harus berupa gambar (JPG, PNG, atau WebP).');
      e.currentTarget.value = '';
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setErrorMsg('Ukuran foto maksimal 5 MB.');
      e.currentTarget.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSaveDocumentation = (e) => {
    e.preventDefault();
    if (!activeCustomer || isSaving) return;

    const trimmedNote = noteInput.trim();
    if (!trimmedNote && !selectedFile) {
      setErrorMsg('Isi catatan atau pilih foto dokumentasi terlebih dahulu.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    const timestamp = new Date().toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const nextPhotoUrl = selectedFile
      ? URL.createObjectURL(selectedFile)
      : activeCustomer.photoUrl;

    setVillages((prev) =>
      prev.map((village) => {
        if (village.id !== selectedVillageId) return village;
        return {
          ...village,
          splitters: village.splitters.map((splitter) => {
            if (splitter.id !== selectedSplitterId) return splitter;
            return {
              ...splitter,
              customers: splitter.customers.map((customer) => {
                if (customer.id !== activeCustomer.id) return customer;
                return {
                  ...customer,
                  note: trimmedNote,
                  photoUrl: nextPhotoUrl,
                  updatedAt: `${timestamp} oleh ${userEmail || 'Teknisi'}`,
                };
              }),
            };
          }),
        };
      })
    );

    setSelectedFile(null);
    setPreviewUrl('');
    setIsSaving(false);
    setSuccessMsg('Dokumentasi pelanggan berhasil diperbarui.');
  };

  return (
    <section class="dashboard-page">
      <div class="dashboard-header">
        <div>
          <h1 class="dashboard-title">Ruang Kerja Jaringan Desa</h1>
          <p class="subtitle">Masuk sebagai {userEmail || 'Teknisi Lapangan'}</p>
        </div>
        <span class="data-badge">Data Contoh Lokal</span>
      </div>

      <div class="network-workspace">
        <div class="panel-card">
          <div class="panel-header">
            <h2 class="panel-title">Desa & Splitter</h2>
            <span class="panel-subtitle">Pilih desa lalu klik nomor splitter</span>
          </div>

          <div class="village-tabs" role="group" aria-label="Daftar desa">
            {villages.map((village) => (
              <button
                key={village.id}
                type="button"
                class={`village-tab ${village.id === selectedVillageId ? 'active' : ''}`}
                aria-pressed={village.id === selectedVillageId}
                onClick={() => handleSelectVillage(village)}
              >
                {village.name}
              </button>
            ))}
          </div>

          <div class="splitter-section">
            <span class="section-label">
              Splitter di {activeVillage ? activeVillage.name : 'Desa'}
            </span>

            {!activeVillage || activeVillage.splitters.length === 0 ? (
              <div class="detail-placeholder">
                Belum ada splitter terdaftar di {activeVillage?.name || 'desa ini'}. Pilih desa lain di atas.
              </div>
            ) : (
              <div class="splitter-grid">
                {activeVillage.splitters.map((splitter) => (
                  <button
                    key={splitter.id}
                    type="button"
                    class={`splitter-card ${splitter.id === selectedSplitterId ? 'active' : ''}`}
                    aria-pressed={splitter.id === selectedSplitterId}
                    onClick={() => handleSelectSplitter(splitter)}
                  >
                    <span class="splitter-number" aria-hidden="true">
                      {splitter.number}
                    </span>
                    <span class="splitter-info">
                      <span class="splitter-name">{splitter.label}</span>
                      <span class="splitter-meta">
                        {splitter.customers.length} pelanggan
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeSplitter && (
            <div class="splitter-section">
              <span class="section-label">
                Pelanggan pada {activeSplitter.label} ({activeSplitter.location})
              </span>

              {activeSplitter.customers.length === 0 ? (
                <div class="detail-placeholder">
                  Belum ada pelanggan terhubung ke {activeSplitter.label}. Pilih splitter lain untuk melihat profil.
                </div>
              ) : (
                <div class="customer-list">
                  {activeSplitter.customers.map((customer) => (
                    <button
                      key={customer.id}
                      type="button"
                      class={`customer-card ${customer.id === selectedCustomerId ? 'active' : ''}`}
                      aria-pressed={customer.id === selectedCustomerId}
                      onClick={() => setSelectedCustomerId(customer.id)}
                    >
                      <span class="customer-card-main">
                        <span
                          class={`wire-dot ${CABLE_COLOR_CLASSES[customer.cableColor] || 'wire-slate'}`}
                          aria-hidden="true"
                        />
                        <span class="customer-summary">
                          <span class="customer-name">{customer.name}</span>
                          <span class="customer-sub">{customer.phone}</span>
                        </span>
                      </span>
                      <span class="color-tag">
                        Warna: {customer.cableColor}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div class="panel-card">
          <div class="panel-header">
            <h2 class="panel-title">Profil Pelanggan & Dokumentasi</h2>
            {activeCustomer && (
              <span class="color-tag">
                <span
                  class={`wire-dot ${CABLE_COLOR_CLASSES[activeCustomer.cableColor] || 'wire-slate'}`}
                  aria-hidden="true"
                />
                Kabel {activeCustomer.cableColor}
              </span>
            )}
          </div>

          {!activeCustomer ? (
            <div class="detail-placeholder">
              Pilih splitter dan pelanggan di sebelah kiri untuk melihat profil lengkap serta memperbarui dokumentasi lapangan.
            </div>
          ) : (
            <>
              <div class="info-list">
                <div class="info-row">
                  <span class="info-label">Nama Pelanggan</span>
                  <span class="info-value">{activeCustomer.name}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Nomor Telepon</span>
                  <span class="info-value">{activeCustomer.phone}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Alamat Lengkap</span>
                  <span class="info-value">{activeCustomer.address}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Penanda Warna Kabel</span>
                  <span class="info-value">{activeCustomer.cableColor}</span>
                </div>
              </div>

              <div class="doc-history">
                <span class="info-label">Dokumentasi Terakhir</span>
                {activeCustomer.note ? (
                  <p class="info-value">{activeCustomer.note}</p>
                ) : (
                  <p class="panel-subtitle">Belum ada catatan teknisi untuk pelanggan ini.</p>
                )}
                {activeCustomer.photoUrl && (
                  <img
                    src={activeCustomer.photoUrl}
                    alt={`Dokumentasi lapangan ${activeCustomer.name}`}
                    class="doc-preview"
                    width="480"
                    height="270"
                  />
                )}
                <span class="doc-meta">Pembaruan: {activeCustomer.updatedAt}</span>
              </div>

              <form class="repair-form" onSubmit={handleSaveDocumentation}>
                <div class="form-group">
                  <label class="form-label" for="doc-note">
                    Catatan Teknisi
                  </label>
                  <textarea
                    id="doc-note"
                    class="textarea-field"
                    value={noteInput}
                    onInput={(e) => setNoteInput(e.currentTarget.value)}
                    placeholder="Tulis kondisi kabel, posisi penanda, atau hasil perbaikan..."
                  />
                </div>

                <div class="form-group">
                  <label class="form-label" for="doc-photo">
                    Unggah Foto Dokumentasi (maksimal 5 MB)
                  </label>
                  <input
                    id="doc-photo"
                    type="file"
                    accept="image/*"
                    class="file-input"
                    onChange={handleFileChange}
                  />
                </div>

                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto dokumentasi baru"
                    class="doc-preview"
                    width="480"
                    height="270"
                  />
                )}

                {errorMsg && (
                  <div class="feedback-banner feedback-error" role="alert">
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div class="feedback-banner feedback-success" role="status">
                    {successMsg}
                  </div>
                )}

                <button
                  type="submit"
                  class="btn btn-primary"
                  disabled={isSaving}
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Dokumentasi'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

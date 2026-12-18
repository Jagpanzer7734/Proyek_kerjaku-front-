import { useState, useEffect } from 'preact/hooks';
import './pelanggan.css';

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

/*
  Contoh struktur data pelanggan saat Anda mengisinya nanti:
  {
    id: 'cust-1',
    name: 'Nama Pelanggan',
    phone: '0812-0000-0000',
    address: 'Alamat lengkap pelanggan',
    cableColor: 'Biru',
    note: '',
    photoUrl: '',
    updatedAt: 'Belum ada dokumentasi',
  }
*/
const INITIAL_CUSTOMERS = [{
    id: 'cust-1',
    name: 'Budi Santoso',
    phone: '0812-3456-7801',
    address: 'Dusun Krajan RT 02 / RW 01, dekat Warung Mbah Sari',
    cableColor: 'Biru',
    note: 'Sambungan normal, penanda warna biru terpasang rapi di tiang.',
    photoUrl: '',
    updatedAt: '18 Des 2026, 09:15',},
];

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function Pelanggan({
  selectedVillage,
  selectedSplitter,
  userEmail,
  onNavigate,
}) {
  const [customers, setCustomers] = useState(
    selectedSplitter?.customers || INITIAL_CUSTOMERS
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    (selectedSplitter?.customers || INITIAL_CUSTOMERS)[0]?.id || ''
  );

  const [noteInput, setNoteInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeCustomer =
    customers.find((item) => item.id === selectedCustomerId) || null;

  useEffect(() => {
    setNoteInput(activeCustomer?.note || '');
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorMsg('');
    setSuccessMsg('');
  }, [selectedCustomerId]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

    setCustomers((prev) =>
      prev.map((customer) => {
        if (customer.id !== activeCustomer.id) return customer;
        return {
          ...customer,
          note: trimmedNote,
          photoUrl: nextPhotoUrl,
          updatedAt: `${timestamp} oleh ${userEmail || 'Teknisi'}`,
        };
      })
    );

    setSelectedFile(null);
    setPreviewUrl('');
    setIsSaving(false);
    setSuccessMsg('Dokumentasi pelanggan berhasil diperbarui.');
  };

  const splitterTitle = selectedSplitter?.label || 'Splitter';
  const villageTitle = selectedVillage?.name || 'Desa belum dipilih';

  return (
    <section class="pelanggan-page">
      <header class="pelanggan-header">
        <div>
          <h1 class="pelanggan-title">Profil Pelanggan — {splitterTitle}</h1>
          <p class="pelanggan-subtitle">{villageTitle}</p>
        </div>

        <button
          type="button"
          class="back-btn"
          onClick={() => onNavigate?.('desa')}
        >
          Kembali ke Desa
        </button>
      </header>

      <div class="pelanggan-grid">
        <div class="panel-card">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Daftar Pelanggan</h2>
              <p class="panel-subtitle">{customers.length} pelanggan terdaftar</p>
            </div>
          </div>

          {customers.length === 0 ? (
            <div class="empty-state">
              Belum ada data pelanggan pada splitter ini. Tambahkan data pada INITIAL_CUSTOMERS atau hubungkan ke API.
            </div>
          ) : (
            <div class="customer-list">
              {customers.map((customer) => (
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

        <div class="panel-card">
          <div class="panel-header">
            <h2 class="panel-title">Detail & Dokumentasi</h2>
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
            <div class="empty-state">
              Pilih pelanggan di sebelah kiri untuk melihat detail profil dan memperbarui dokumentasi lapangan.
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
                <span class="doc-meta">
                  Pembaruan: {activeCustomer.updatedAt || 'Belum ada dokumentasi'}
                </span>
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
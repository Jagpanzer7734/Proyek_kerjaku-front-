# Aplikasi Manajemen Jaringan Desa

Aplikasi pembukuan dan dokumentasi jaringan internet desa: pelanggan, splitter di setiap desa, kabel berwarna yang tersambung ke beberapa rumah, serta dokumentasi lapangan yang bisa diedit teknisi.

## Latar Belakang

Jaringan dibangun di lebih dari 2 desa. Data pelanggan dan penanda kabel (warna kabel dan sedotan penanda) perlu dicatat rapi agar teknisi bisa menemukan dan membenahi sambungan dengan cepat, tanpa bergantung pada ingatan.

## Fitur Utama

- Data desa, splitter (rasio, lokasi), dan kabel (warna, penanda sedotan)
- Profil pelanggan: nama, alamat, nomor telepon, status, tanggal pasang
- Dokumentasi per pelanggan dan per kabel (catatan dan foto)
- Pencarian dan filter berdasarkan nama, desa, dan warna kabel
- Riwayat perubahan: siapa mengubah apa dan kapan
- Dua jenis pengguna dengan hak akses berbeda

## Peran Pengguna

| Peran | Hak akses | Antarmuka |
|---|---|---|
| Super Admin | CRUD penuh semua data, kelola akun teknisi | Django Admin (`/admin/`) |
| Admin (Teknisi) | Lihat data, edit data lapangan dan dokumentasi, tanpa hak hapus | Aplikasi web Preact (mobile-first) |

## Hubungan Data

```
Desa → Splitter → Kabel → Pelanggan
                     └──→ Dokumentasi (juga bisa terkait Pelanggan)
```

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Python, Django, Django REST Framework, JWT |
| Frontend | Preact, Vite, preact-iso, @preact/signals |
| Database | PostgreSQL (SQLite hanya untuk pengembangan) |
| Opsional | PWA dan penyimpanan lokal untuk mode offline (tahap 2) |

## Struktur Proyek

```
proyek/
├── README.md           # dokumen ini
├── AGENTS.md           # aturan kerja untuk AI agent
├── API-CONTRACT.md     # kontrak endpoint dan bentuk JSON
├── backend/
│   └── README.md       # panduan backend Django
└── frontend/
    └── README.md       # panduan frontend Preact
```

## Menjalankan di Lokal

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend berjalan di `http://localhost:8000`, panel super admin di `/admin/`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Atur alamat API lewat `frontend/.env`:

```
VITE_API_URL=http://localhost:8000/api
```

## Dokumentasi Lanjutan

- [Panduan backend](backend/README.md)
- [Panduan frontend](frontend/README.md)
- [Kontrak API](API-CONTRACT.md)
- [Aturan kerja agent](AGENTS.md)

## Status

Tahap perencanaan. Lihat daftar tahap pengerjaan di `AGENTS.md`.

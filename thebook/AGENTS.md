# AGENTS.md

Panduan untuk AI agent yang mengerjakan proyek ini. Baca seluruh file ini sebelum mulai, lalu baca `backend/README.md` atau `frontend/README.md` sesuai bagian yang dikerjakan.

## 1. Gambaran Proyek

Aplikasi manajemen jaringan internet desa milik seorang pemilik jaringan yang melayani lebih dari 2 desa. Aplikasi mencatat desa, splitter, kabel berwarna (dengan penanda sedotan), pelanggan, dan dokumentasi lapangan.

Hubungan data: **Desa → Splitter → Kabel → Pelanggan**. Dokumentasi bisa terkait pelanggan atau kabel.

Gambaran lengkap ada di `README.md`.

## 2. Peran Pengguna

- **Super Admin**: CRUD penuh lewat **Django Admin**. Jangan membuat frontend CRUD terpisah untuk peran ini.
- **Admin (Teknisi)**: memakai frontend Preact lewat API. Boleh melihat semua data, mengedit data lapangan (alamat, telp, penanda kabel, catatan) dan dokumentasi, mengunggah foto. **Tidak boleh menghapus data apa pun.**

## 3. Stack

- Backend: Python, Django, Django REST Framework, `djangorestframework-simplejwt`, PostgreSQL
- Frontend: Preact, Vite, `preact-iso`, `@preact/signals`
- Pengguna utama memakai HP dengan sinyal lemah di desa. Utamakan ringan dan mobile-first.

## 4. Struktur Folder

```
backend/    # proyek Django (app utama: jaringan)
frontend/   # proyek Preact + Vite
API-CONTRACT.md
```

Jangan menaruh kode backend di `frontend/` atau sebaliknya.

## 5. Sumber Kebenaran

- **Model dan izin**: kode di `backend/jaringan/`
- **Bentuk API (endpoint, nama field, contoh JSON)**: `API-CONTRACT.md`

Aturan:

1. Frontend hanya memakai endpoint dan nama field yang tertulis di `API-CONTRACT.md`. Jangan menebak.
2. Jika backend mengubah endpoint atau field, perbarui `API-CONTRACT.md` dalam perubahan yang sama.
3. Jika kontrak belum memuat sesuatu yang dibutuhkan, tambahkan ke kontrak lebih dulu, baru implementasikan.

## 6. Perintah Penting

Backend (dari folder `backend/`):

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py test
python manage.py runserver
```

Frontend (dari folder `frontend/`):

```bash
npm install
npm run dev
npm run build
```

Jika ada perintah lint atau tes lain di `package.json` atau konfigurasi proyek, jalankan juga sebelum menyatakan pekerjaan selesai.

## 7. Aturan Kode

### Umum

- Teks yang tampil ke pengguna memakai **bahasa Indonesia**.
- Nama model, field, dan endpoint mengikuti penamaan yang sudah ada (bahasa Indonesia, misalnya `pelanggan`, `kabel`, `splitter`).
- Ubah sebanyak yang diperlukan saja. Jangan merombak kode di luar tugas.
- Jangan menambah dependensi baru tanpa alasan jelas. Sebutkan alasannya saat menambah.

### Backend

- Setiap perubahan model harus disertai migrasi. Jangan mengedit migrasi lama yang sudah dipakai.
- Hak akses diatur lewat Django Groups/Permissions. Grup **Teknisi** tidak punya izin `delete`.
- Semua endpoint wajib autentikasi. Tidak ada endpoint publik selain login.
- Gunakan serializer DRF untuk validasi. Jangan memercayai input dari klien.
- Perubahan data penting dicatat ke `RiwayatPerubahan`.
- Batasi ukuran dan tipe file foto yang diunggah.
- Tulis tes untuk izin: pastikan teknisi tidak bisa menghapus dan pengguna tanpa login ditolak.

### Frontend

- Mobile-first. Uji tampilan pada lebar sekitar 360 px.
- Tombol besar, kontras tinggi, formulir pendek.
- Warna kabel selalu ditampilkan **bersama teks nama warna**, jangan hanya warna.
- Kompres foto di klien sebelum diunggah.
- Tampilkan status memuat dan pesan galat yang jelas untuk koneksi lambat atau gagal.
- Jangan menyimpan data sensitif pelanggan di `localStorage`. Token boleh, data pelanggan tidak (kecuali di tahap offline, lewat IndexedDB).

## 8. Keamanan dan Privasi

Aplikasi menyimpan nama, alamat, dan nomor telepon pelanggan.

- Jangan memasukkan data pelanggan asli ke repositori, tes, atau contoh. Pakai data karangan.
- Jangan menulis rahasia (secret key, kata sandi database) di kode. Pakai variabel lingkungan dan `.env` yang masuk `.gitignore`.
- Jangan menonaktifkan pemeriksaan izin demi mempercepat pengembangan.
- `DEBUG = False` dan `ALLOWED_HOSTS` diatur untuk produksi.

## 9. Tahap Pengerjaan

Kerjakan berurutan. Satu tahap selesai dan lolos kriteria sebelum lanjut.

**Tahap 0: Kontrak API**
- Tulis `API-CONTRACT.md` (endpoint, parameter filter, contoh request dan response JSON, kode galat).
- Selesai jika backend dan frontend bisa dikerjakan hanya dengan membaca file ini.

**Tahap 1: Model dan Django Admin**
- Buat model, migrasi, dan registrasi admin.
- Selesai jika super admin bisa menambah desa, splitter, kabel, dan pelanggan lewat `/admin/`, dengan filter dan pencarian berfungsi.

**Tahap 2: Peran dan API**
- Grup Teknisi, autentikasi JWT, serializer, ViewSet, filter dan pencarian.
- Selesai jika tes izin lolos: teknisi bisa membaca dan mengedit yang diizinkan, tidak bisa menghapus, dan tanpa login ditolak.

**Tahap 3: Frontend Teknisi**
- Login, daftar desa dan splitter, pencarian pelanggan, detail pelanggan dan kabel.
- Selesai jika teknisi bisa login dan menemukan pelanggan lewat nama, desa, atau warna kabel di tampilan HP.

**Tahap 4: Dokumentasi dan Foto**
- Form edit dokumentasi, unggah foto terkompres, riwayat perubahan.
- Selesai jika teknisi bisa mengedit catatan dan mengunggah foto, dan perubahan muncul di riwayat dengan nama teknisi.

**Tahap 5: Offline dan Penyempurnaan (opsional)**
- PWA, cache IndexedDB, antrean sinkronisasi.
- Selesai jika teknisi bisa membuka data yang sudah dimuat dan menyimpan perubahan tanpa sinyal, lalu tersinkron saat online.

**Tahap berikutnya (belum dijadwalkan)**
- Model Tagihan dan Pembayaran per pelanggan untuk pembukuan bulanan.

## 10. Cara Bekerja

1. Sebelum mengubah kode, jelaskan singkat rencana dan file yang akan disentuh.
2. Kerjakan satu tahap atau sub-tugas sekali waktu.
3. Setelah selesai, jalankan tes dan build, lalu laporkan hasilnya apa adanya, termasuk yang gagal atau belum diuji.
4. Jika instruksi ambigu atau bertentangan dengan dokumen ini, tanyakan dulu, jangan menebak.
5. Jangan menyatakan sesuatu "sudah berfungsi" jika belum dijalankan.

## 11. Yang Tidak Boleh Dilakukan

- Memberi teknisi izin hapus.
- Menghapus atau mengubah data produksi tanpa persetujuan eksplisit.
- Mengubah kontrak API tanpa memperbarui `API-CONTRACT.md`.
- Menambah fitur di luar tahap yang sedang dikerjakan.
- Meng-commit file `.env`, database lokal, atau folder `media/`.

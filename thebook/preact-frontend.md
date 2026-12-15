# Frontend Preact: Aplikasi Teknisi Jaringan Desa

Frontend mobile-first untuk teknisi: mencari pelanggan, melihat splitter dan kabel, serta mengedit dokumentasi di lapangan. Super admin memakai Django Admin, jadi tidak perlu dibuatkan frontend CRUD.

## 1. Stack

- Preact + Vite (`@preact/preset-vite`)
- `preact-iso` (routing)
- `@preact/signals` (state sederhana)
- `idb-keyval` (penyimpanan lokal, untuk mode offline tahap 2)
- `browser-image-compression` (kompres foto sebelum unggah)
- `vite-plugin-pwa` (opsional, agar bisa dipasang di HP)
- CSS biasa atau Tailwind

## 2. Struktur Proyek

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js        # fetch wrapper + token
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── KartuPelanggan.jsx
│   │   ├── BadgeKabel.jsx    # tampilan warna kabel + penanda
│   │   └── UnggahFoto.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Beranda.jsx       # pilih desa
│   │   ├── DaftarPelanggan.jsx
│   │   ├── DetailPelanggan.jsx
│   │   ├── DetailSplitter.jsx
│   │   └── EditDokumentasi.jsx
│   ├── store.js              # signals: user, token
│   ├── app.jsx
│   └── main.jsx
├── index.html
└── vite.config.js
```

## 3. Daftar Layar

| Layar | Fungsi |
|---|---|
| Login | Masuk dengan akun teknisi |
| Beranda | Daftar desa dan pintasan pencarian |
| Daftar Pelanggan | Cari dan filter (nama, desa, warna kabel) |
| Detail Pelanggan | Profil, alamat, no. telp, kabel, dokumentasi |
| Detail Splitter | Kabel yang keluar dari splitter dan pelanggan yang tersambung |
| Edit Dokumentasi | Catatan dan unggah foto |

## 4. Klien API

```js
// src/api/client.js
import { token } from "../store";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function api(path, opsi = {}) {
  const headers = { ...(opsi.headers || {}) };
  if (token.value) headers.Authorization = `Bearer ${token.value}`;
  if (opsi.body && !(opsi.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    opsi.body = JSON.stringify(opsi.body);
  }
  const res = await fetch(`${BASE}${path}`, { ...opsi, headers });
  if (res.status === 401) {
    token.value = null; // paksa login ulang
    throw new Error("Sesi berakhir");
  }
  if (!res.ok) throw new Error(`Gagal (${res.status})`);
  return res.status === 204 ? null : res.json();
}
```

```js
// src/store.js
import { signal } from "@preact/signals";

export const token = signal(localStorage.getItem("token"));
token.subscribe((v) =>
  v ? localStorage.setItem("token", v) : localStorage.removeItem("token")
);
```

## 5. Contoh Halaman: Daftar Pelanggan

```jsx
// src/pages/DaftarPelanggan.jsx
import { useEffect, useState } from "preact/hooks";
import { api } from "../api/client";

export default function DaftarPelanggan() {
  const [q, setQ] = useState("");
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      setMemuat(true);
      try {
        const hasil = await api(`/pelanggan/?search=${encodeURIComponent(q)}`);
        setData(hasil.results);
      } finally {
        setMemuat(false);
      }
    }, 300); // debounce
    return () => clearTimeout(t);
  }, [q]);

  return (
    <main>
      <input
        type="search"
        placeholder="Cari nama, alamat, atau no. telp"
        value={q}
        onInput={(e) => setQ(e.currentTarget.value)}
      />
      {memuat && <p>Memuat...</p>}
      <ul>
        {data.map((p) => (
          <li key={p.id}>
            <a href={`/pelanggan/${p.id}`}>
              <strong>{p.nama}</strong>
              <span>{p.alamat}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

## 6. Unggah Foto (Kompres di Klien)

```jsx
// src/components/UnggahFoto.jsx
import imageCompression from "browser-image-compression";

export default function UnggahFoto({ onSiap }) {
  async function pilih(e) {
    const file = e.currentTarget.files[0];
    if (!file) return;
    const kecil = await imageCompression(file, {
      maxSizeMB: 0.5,
      maxWidthOrHeight: 1280,
    });
    onSiap(kecil);
  }
  return <input type="file" accept="image/*" capture="environment" onChange={pilih} />;
}
```

Kirim ke API dengan `FormData`:

```js
const form = new FormData();
form.append("pelanggan", idPelanggan);
form.append("catatan", catatan);
form.append("foto", fileTerkompres);
await api("/dokumentasi/", { method: "POST", body: form });
```

## 7. Routing

```jsx
// src/app.jsx
import { LocationProvider, Router, Route } from "preact-iso";
import { token } from "./store";
import Login from "./pages/Login";
import Beranda from "./pages/Beranda";
import DaftarPelanggan from "./pages/DaftarPelanggan";
import DetailPelanggan from "./pages/DetailPelanggan";

export function App() {
  if (!token.value) return <Login />;
  return (
    <LocationProvider>
      <Router>
        <Route path="/" component={Beranda} />
        <Route path="/pelanggan" component={DaftarPelanggan} />
        <Route path="/pelanggan/:id" component={DetailPelanggan} />
      </Router>
    </LocationProvider>
  );
}
```

## 8. Panduan Tampilan (UX Lapangan)

- Tombol besar dan jarak sentuh lega, karena dipakai di luar ruangan.
- Kontras tinggi agar terbaca di bawah matahari.
- `BadgeKabel` menampilkan warna kabel sebagai bulatan berwarna beserta teks nama warna (jangan hanya warna, demi aksesibilitas) dan penanda sedotan.
- Tampilkan tombol **Telepon** (`tel:`) dan **Buka Peta** pada detail pelanggan.
- Formulir pendek, simpan otomatis sebagai draf bila memungkinkan.

## 9. Mode Offline (Tahap 2)

1. Aktifkan PWA dengan `vite-plugin-pwa`.
2. Cache daftar pelanggan, splitter, dan kabel di IndexedDB.
3. Simpan perubahan dan foto yang belum terkirim dalam antrean.
4. Sinkronkan antrean saat koneksi kembali, tampilkan status "Menunggu sinkronisasi".
5. Tangani konflik: jika data di server lebih baru, minta teknisi memilih versi.

## 10. Langkah Menjalankan

```bash
npm create vite@latest frontend -- --template preact
cd frontend
npm install preact-iso @preact/signals idb-keyval browser-image-compression
npm run dev
```

File `.env`:

```
VITE_API_URL=http://localhost:8000/api
```

Build produksi: `npm run build`, lalu sajikan folder `dist/` lewat nginx.

## 11. Checklist Pengembangan

- [ ] Login dan penyimpanan token
- [ ] Daftar desa dan splitter
- [ ] Pencarian dan filter pelanggan
- [ ] Detail pelanggan dan kabel
- [ ] Form edit dokumentasi
- [ ] Unggah foto terkompres
- [ ] Tampilan responsif di HP
- [ ] PWA dan mode offline (tahap 2)

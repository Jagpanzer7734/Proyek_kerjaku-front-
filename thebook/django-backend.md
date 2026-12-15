# Backend Django: Aplikasi Manajemen Jaringan Desa

Backend untuk mengelola desa, splitter, kabel berwarna, pelanggan, dan dokumentasi teknisi.

## 1. Peran Pengguna

| Peran | Akses | Antarmuka |
|---|---|---|
| Super Admin | CRUD penuh semua data, kelola akun teknisi | Django Admin (`/admin/`) |
| Admin (Teknisi) | Lihat pelanggan, kabel, splitter; edit dokumentasi dan data lapangan | API (DRF) + frontend Preact |

## 2. Stack

- Python 3.11+
- Django 5.x
- Django REST Framework (DRF)
- `djangorestframework-simplejwt` (autentikasi token)
- `django-cors-headers`
- `django-filter`
- Pillow (pengolahan foto)
- PostgreSQL (disarankan; SQLite hanya untuk pengembangan)

## 3. Struktur Proyek

```
backend/
├── config/            # settings, urls, wsgi
├── jaringan/
│   ├── models.py
│   ├── admin.py       # tampilan CRUD super admin
│   ├── serializers.py
│   ├── views.py
│   ├── permissions.py
│   ├── urls.py
│   └── signals.py     # pencatatan riwayat perubahan
├── media/             # foto dokumentasi
└── manage.py
```

## 4. Model Data

Relasi utama: **Desa → Splitter → Kabel → Pelanggan**.

```python
# jaringan/models.py
from django.conf import settings
from django.db import models


class Desa(models.Model):
    nama = models.CharField(max_length=100)
    kode = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.nama


class Splitter(models.Model):
    desa = models.ForeignKey(Desa, on_delete=models.CASCADE, related_name="splitter")
    kode = models.CharField(max_length=30)
    rasio = models.CharField(max_length=10, help_text="Contoh: 1:4, 1:8")
    alamat_lokasi = models.CharField(max_length=255, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    catatan = models.TextField(blank=True)

    class Meta:
        unique_together = ("desa", "kode")

    def __str__(self):
        return f"{self.desa.nama} - {self.kode}"


class Kabel(models.Model):
    splitter = models.ForeignKey(Splitter, on_delete=models.CASCADE, related_name="kabel")
    warna = models.CharField(max_length=30)
    penanda = models.CharField(
        max_length=100, blank=True,
        help_text="Penanda sedotan: warna / jumlah / posisi",
    )
    catatan = models.TextField(blank=True)

    def __str__(self):
        return f"{self.splitter} - {self.warna}"


class Pelanggan(models.Model):
    class Status(models.TextChoices):
        AKTIF = "aktif", "Aktif"
        NONAKTIF = "nonaktif", "Nonaktif"

    nama = models.CharField(max_length=150)
    alamat = models.TextField()
    no_telp = models.CharField(max_length=20)
    kabel = models.ForeignKey(Kabel, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name="pelanggan")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.AKTIF)
    tanggal_pasang = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.nama


class Dokumentasi(models.Model):
    pelanggan = models.ForeignKey(Pelanggan, on_delete=models.CASCADE, null=True, blank=True,
                                  related_name="dokumentasi")
    kabel = models.ForeignKey(Kabel, on_delete=models.CASCADE, null=True, blank=True,
                              related_name="dokumentasi")
    foto = models.ImageField(upload_to="dokumentasi/%Y/%m/", blank=True)
    catatan = models.TextField(blank=True)
    diedit_oleh = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    diedit_pada = models.DateTimeField(auto_now=True)


class RiwayatPerubahan(models.Model):
    pengguna = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    model = models.CharField(max_length=50)
    objek_id = models.PositiveIntegerField()
    aksi = models.CharField(max_length=10)  # buat / ubah / hapus
    perubahan = models.JSONField(default=dict)
    waktu = models.DateTimeField(auto_now_add=True)
```

## 5. Django Admin (Super Admin, CRUD)

```python
# jaringan/admin.py
from django.contrib import admin
from .models import Desa, Splitter, Kabel, Pelanggan, Dokumentasi, RiwayatPerubahan


@admin.register(Desa)
class DesaAdmin(admin.ModelAdmin):
    list_display = ("nama", "kode")
    search_fields = ("nama", "kode")


@admin.register(Splitter)
class SplitterAdmin(admin.ModelAdmin):
    list_display = ("kode", "desa", "rasio")
    list_filter = ("desa",)
    search_fields = ("kode",)


@admin.register(Kabel)
class KabelAdmin(admin.ModelAdmin):
    list_display = ("splitter", "warna", "penanda")
    list_filter = ("splitter__desa", "warna")


@admin.register(Pelanggan)
class PelangganAdmin(admin.ModelAdmin):
    list_display = ("nama", "no_telp", "status", "kabel")
    list_filter = ("status", "kabel__splitter__desa")
    search_fields = ("nama", "no_telp", "alamat")


@admin.register(Dokumentasi)
class DokumentasiAdmin(admin.ModelAdmin):
    list_display = ("pelanggan", "kabel", "diedit_oleh", "diedit_pada")


@admin.register(RiwayatPerubahan)
class RiwayatAdmin(admin.ModelAdmin):
    list_display = ("waktu", "pengguna", "model", "aksi")
    readonly_fields = [f.name for f in RiwayatPerubahan._meta.fields]
```

## 6. Hak Akses Teknisi

Buat grup **Teknisi** di Django Admin dengan izin:

- `view` untuk Desa, Splitter, Kabel, Pelanggan
- `change` untuk Pelanggan (alamat dan telp) dan Kabel (penanda, catatan)
- `add` dan `change` untuk Dokumentasi
- Tanpa izin `delete`

```python
# jaringan/permissions.py
from rest_framework.permissions import DjangoModelPermissions


class IzinModel(DjangoModelPermissions):
    # Paksa izin view juga diperiksa untuk GET
    perms_map = {
        **DjangoModelPermissions.perms_map,
        "GET": ["%(app_label)s.view_%(model_name)s"],
    }
```

## 7. Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/token/` | Login, dapat access + refresh token |
| POST | `/api/token/refresh/` | Perbarui token |
| GET | `/api/desa/` | Daftar desa |
| GET | `/api/splitter/?desa=<id>` | Splitter per desa |
| GET | `/api/kabel/?splitter=<id>&warna=<warna>` | Kabel per splitter |
| GET | `/api/pelanggan/?search=<q>&desa=<id>&warna=<w>` | Cari pelanggan |
| GET/PATCH | `/api/pelanggan/<id>/` | Detail dan edit pelanggan |
| GET/POST | `/api/dokumentasi/` | Daftar dan unggah dokumentasi |
| PATCH | `/api/dokumentasi/<id>/` | Edit dokumentasi |

## 8. Pengaturan Penting

```python
# config/settings.py (cuplikan)
INSTALLED_APPS += ["rest_framework", "corsheaders", "django_filters", "jaringan"]
MIDDLEWARE.insert(0, "corsheaders.middleware.CorsMiddleware")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["jaringan.permissions.IzinModel"],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}

CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]  # sesuaikan domain frontend
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
LANGUAGE_CODE = "id"
TIME_ZONE = "Asia/Jakarta"
```

## 9. Pencatatan Riwayat

Gunakan `post_save` dan `post_delete` di `signals.py` untuk menulis ke `RiwayatPerubahan`, sehingga bisa dilihat siapa yang mengubah apa dan kapan.

## 10. Langkah Menjalankan

```bash
python -m venv venv && source venv/bin/activate
pip install django djangorestframework djangorestframework-simplejwt \
    django-cors-headers django-filter pillow psycopg2-binary
django-admin startproject config .
python manage.py startapp jaringan
python manage.py makemigrations && python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## 11. Checklist Pengembangan

- [ ] Model dan migrasi
- [ ] Registrasi Django Admin
- [ ] Grup Teknisi dan izin
- [ ] Serializer dan ViewSet DRF
- [ ] Filter dan pencarian
- [ ] Unggah foto (batasi ukuran file)
- [ ] Riwayat perubahan
- [ ] Backup database terjadwal
- [ ] Deploy (gunicorn + nginx, HTTPS)

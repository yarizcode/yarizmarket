# YAR1Z MARKET — Frontend Vue + Backend Flask

Website katalog jual-beli akun Mobile Legends. Frontend Vue 3 (Vite +
Tailwind CSS v4 + Vue Router), backend Flask (tetap seperti sebelumnya,
disesuaikan sedikit untuk fitur baru).

---

## 1. Yang Baru di Versi Ini

- **6 halaman terpisah** (Vue Router): Home, Beli, Jual, Rekber (baru), Testimoni, About — ditambah Admin (login + dashboard).
- **Halaman detail akun** (`/beli/:kode`) — galeri screenshot, lightbox, spek lengkap, data bind, tombol Chat Admin & Pakai Rekber.
- **Halaman Rekber baru** — step-by-step transaksi, aturan rekber, nomor WA rekber (bisa beda dari WA admin utama) diatur dari Admin → Pengaturan.
- **Filter harga** di halaman Beli (5 rentang).
- **Lightbox testimoni** — klik kartu untuk lihat versi besar + navigasi.
- **Navbar**: Home/Beli/Jual selalu tampil; Rekber/Testimoni/About/Tema/Chat Admin masuk dropdown minimalis — sama di mobile & desktop.
- **Admin**: top-bar horizontal menggantikan sidebar kiri, menu compact di dropdown untuk mobile.
- **Fix sesi login**: cookie `SameSite` diubah dari `Strict` ke `Lax` — mengatasi masalah "logout sendiri" saat admin membuka link `/admin` dari luar tab.
- **Upload gambar**: kompres otomatis di browser sebelum kirim (mengatasi error 413 "request too large"), dan perbaikan baca URL hasil upload.
- Testimoni berupa **poster gambar transaksi + keterangan**, bukan rating bintang.
- **Site Settings** — nomor WhatsApp (admin & rekber terpisah), link sosial media, banner hero, gambar filter kategori — semua diatur dari Admin Panel.
- Dark/light mode, deteksi mobile/tablet/desktop, animasi scroll.

## 2. Komponen Animasi (vue-bits) dan Logo

Komponen animasi ada di `src/components/vuebits/` (sudah terpasang). Beberapa sudah dipatch
untuk memperbaiki bug (CountUp, TrueFocus, FoldText), jadi **jangan ditimpa** hasil `jsrepo add`
tanpa memeriksa ulang perubahan itu.

Logo ada di `src/components/ui/BrandMark.vue` (SVG, mengikuti warna teks sehingga otomatis benar di
tema gelap/terang). Favicon, `apple-touch-icon.png`, dan `og-image.png` (pratinjau link) ada di `static-src/`.

## 3. Yang Perlu Kamu Siapkan di Supabase (SEKALI SAJA)

1. Buka **Supabase Dashboard** project kamu → **SQL Editor**.
2. Kalau project ini **baru** (belum pernah jalan `schema.sql`), jalankan
   dulu isi `schema.sql`.
3. Jalankan isi `migration_testimoni.sql` — ini menambahkan kolom testimoni
   baru (`poster`, `keterangan`) DAN tabel `site_settings` untuk pengaturan
   admin. Aman dijalankan walau tabel sudah ada isinya.
4. Pastikan **Storage bucket** bernama `uploads` sudah ada dan di-set
   **Public** (Storage → New bucket → nama `uploads` → toggle Public ON).
   Kalau sudah ada dari sebelumnya, lewati langkah ini.

## 4. Environment Variables di Vercel

Buka **Vercel Dashboard → Project → Settings → Environment Variables**,
isi (lihat `.env.example` untuk detail):

| Key | Isi dengan |
|---|---|
| `SUPABASE_URL` | Project URL dari Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (BUKAN anon key) |
| `SUPABASE_BUCKET` | `uploads` |
| `JWT_SECRET` | String acak panjang, generate: `python3 -c "import secrets; print(secrets.token_hex(32))"` |

## 5. Cara Push ke GitHub & Deploy

Project ini **sudah dalam bentuk siap deploy** — folder `public/` sudah
berisi hasil build Vue yang jadi. Kamu **tidak wajib** menjalankan
`npm run build` sendiri kalau cuma mau deploy apa adanya.

### 4a. Push dari HP tanpa laptop — pakai GitHub Codespaces

Codespaces itu terminal Linux + VS Code lengkap yang jalan di server
GitHub (bukan di HP kamu), diakses lewat browser. Ini cara paling nyaman
kalau kamu tidak pegang laptop.

1. Buka repo GitHub kamu di browser HP.
2. Ketik `.` (titik) di keyboard **saat halaman repo terbuka** — trik ini
   otomatis membuka editor web `github.dev` langsung di browser (tidak
   perlu app tambahan). ATAU: tap tombol hijau **Code** → tab
   **Codespaces** → **Create codespace on main**.
3. Codespace akan boot (30 detik–2 menit). Setelah siap, tap ikon
   **Terminal** (☰ menu → Terminal → New Terminal, atau `` Ctrl+` ``).
4. Cara paling gampang masukkan file zip ke Codespace dari HP:
   - Di halaman repo GitHub (sebelum buka Codespaces), tap **Add file →
     Upload files**, upload file zip ini langsung ke repo (GitHub
     menerima file zip apa adanya, tidak otomatis extract).
   - Baru buka Codespaces (langkah 2 di atas). File zip yang barusan
     kamu upload akan otomatis ada di file explorer Codespace.
   - Di terminal Codespace:
     ```bash
     unzip yarizweb-vue.zip
     rm -rf api public src static-src *.md *.json *.sql *.js *.txt *.example *.gitignore 2>/dev/null
     mv yarizweb-final/* yarizweb-final/.[!.]* . 2>/dev/null
     rmdir yarizweb-final
     rm yarizweb-vue.zip
     ```
     (baris `rm -rf api public src ...` itu untuk membersihkan file lama
     kalau repo kamu sebelumnya sudah berisi project versi static HTML —
     lewati baris itu kalau repo masih benar-benar kosong)
5. Install dependency & build:
   ```bash
   npm install
   npm run build
   ```
6. Commit & push (di Codespaces, git sudah otomatis login dengan akun
   GitHub kamu):
   ```bash
   git add .
   git commit -m "Redesign Vue + fitur Site Settings"
   git push
   ```
7. Vercel otomatis mendeteksi push ini dan redeploy sendiri. Tunggu 1-2
   menit, cek domain kamu.

Codespaces gratis punya kuota jam pemakaian bulanan (cukup besar untuk
pemakaian ringan seperti ini), jadi tidak perlu bayar untuk kebutuhan
seperti ini.

### 4b. Push biasa (kalau nanti sudah pegang laptop)

1. Extract zip ini.
2. Push semua isinya ke repo GitHub kamu (termasuk folder `public/`,
   `api/`, `src/`, dan semua file config).
3. Import repo itu ke Vercel (kalau belum pernah), atau biarkan Vercel
   auto-redeploy (kalau sudah terhubung).
4. Isi Environment Variables seperti langkah 3 di atas.
5. Selesai — buka domain Vercel kamu, semua halaman baru sudah aktif.

## 5. Kalau Kamu Mau Edit/Custom Sendiri (opsional)

Kalau nanti kamu mau ubah desain/komponen sendiri (bukan cuma lewat Admin
Panel), kamu perlu Node.js terinstall:

```bash
npm install        # sekali di awal
npm run dev         # jalankan development server (preview di browser)
npm run build        # build ulang -> otomatis menimpa folder public/
```

Saat development lokal, backend Flask perlu dijalankan terpisah di port
5328 supaya proxy `/api` di `vite.config.js` bisa menyambung:

```bash
cd api
pip install -r ../requirements.txt --break-system-packages
python -m flask --app index run -p 5328
```

**PENTING:** Setiap kali kamu ubah kode di `src/`, kamu WAJIB jalankan
`npm run build` lagi sebelum push ke GitHub — karena yang benar-benar
di-deploy Vercel adalah isi folder `public/` (hasil build), bukan `src/`
secara langsung.

## 6. Mengatur Nomor WA, Sosmed, Banner, dan Filter Kategori

Semua ini **tidak perlu edit kode**. Login ke `/admin` → menu
**Pengaturan**:

- **Nomor WhatsApp Admin** — dipakai semua tombol "Chat Admin" di seluruh
  halaman (Navbar, About, Jual).
- **Link Sosial Media** — tampil di section sosmed Home. Tambah/hapus
  bebas, nama bebas (TikTok, Instagram, WA Channel, Grup WA, dll — ikon
  otomatis menyesuaikan berdasarkan nama yang mengandung kata kunci
  tersebut).
- **Banner Hero** — upload gambar untuk slider banner di Home, isi judul
  & subjudul per banner.
- **Gambar Filter Kategori** — opsional, upload gambar untuk tombol filter
  status (Semua/Tersedia/Ter-DP/Terjual) di halaman Beli. Kalau tidak
  diisi, otomatis fallback ke tombol teks biasa.

Setiap perubahan langsung tersimpan ke Supabase dan tampil di web tanpa
perlu redeploy.

## 7. Struktur Folder

```
├── api/
│   └── index.py          # Backend Flask (JANGAN dihapus/pindah)
├── public/                # Hasil build Vue — INI YANG DI-DEPLOY VERCEL
├── src/                   # Source code Vue (edit di sini, lalu build)
│   ├── views/             # Home, Beli, Jual, Testimoni, About, Admin
│   ├── components/        # Navbar, komponen animasi, panel admin, dll
│   ├── composables/       # Logic reusable (auth, settings, katalog, dll)
│   └── lib/api.js         # Semua pemanggilan endpoint backend
├── static-src/            # Source static asset Vite (favicon, dll)
├── schema.sql             # Struktur tabel awal (stok, testimoni, admin)
├── migration_testimoni.sql # WAJIB dijalankan sekali di Supabase
├── requirements.txt        # Dependency Python
└── vercel.json             # Konfigurasi routing Vercel
```

## 8. Troubleshooting Cepat

- **Web tidak update setelah push** → cek Vercel Dashboard → Deployments,
  lihat apakah ada tanda ❌ (build gagal). Klik untuk lihat log error.
- **Upload gambar gagal** → pastikan bucket `uploads` sudah dibuat dan
  Public di Supabase Storage.
- **Login admin gagal terus** → cek `JWT_SECRET` sudah diisi di Vercel Env
  Variables, dan tabel `admin` di Supabase sudah ada isinya (lihat
  `schema.sql`).

# YARIZ.ID — Cara pasang update (v4)

Zip ini sudah berisi hasil build di folder `public/`, jadi tidak perlu `npm install`
atau `npm run build` lagi. Tidak ada SQL baru yang perlu dijalankan.

## Ganti isi repo lama dengan yang baru

Jalankan dari terminal. Ganti dua path di baris pertama sesuai lokasi kamu.
Folder `.git`, `node_modules`, dan file `.env` sengaja TIDAK dihapus.

```bash
REPO=~/yarizmarket                    # folder repo hasil git clone
ZIP=~/Downloads/yarizmarket-v4.zip    # lokasi file zip ini

cd "$REPO" \
&& find . -mindepth 1 -maxdepth 1 ! -name '.git' ! -name 'node_modules' ! -name '.env' -exec rm -rf {} + \
&& rm -rf /tmp/yz-update && unzip -q "$ZIP" -d /tmp/yz-update \
&& cp -a /tmp/yz-update/yarizmarket/. . \
&& rm -rf /tmp/yz-update \
&& git add -A && git commit -m "v4: admin baru, banner slider, depth carousel, detail stok, filter harga" \
&& git push
```

Vercel akan deploy otomatis setelah push. Env vars (SUPABASE_*, JWT_SECRET) tidak berubah.

## Yang berubah

- Panel admin didesain ulang (rail kiri di desktop, tab bawah di HP, form stok berbentuk drawer, dialog konfirmasi sendiri)
- Pengaturan "gambar filter kategori" dihapus dari admin dan backend
- Navbar pakai blur (akar masalah: build CSS membuang `backdrop-filter` tanpa prefix, jadi Chrome/Brave tidak ngeblur)
- Banner Home: animasi geser, bisa di-swipe, tidak lagi memotong gambar
- Stok Terbaru: DepthCarousel Vue Bits (layer blur kiri-kanan), 5 stok terbaru dengan prioritas Tersedia
- Ter-DP ditandai garis minus tebal, Terjual tanda silang tebal
- Filter harga Min/Maks ada di dalam selector harga; label selector menampilkan rentangnya
- Tombol Chat Admin di Home bergaya sama dengan tombol Jual Akun
- Tombol kembali pakai icon Bootstrap Icons (`box-arrow-in-left`)
- Detail stok: poster tampil utuh sesuai rasio, foto spek pendukung terpisah di bagian bawah
- Admin: input poster dan foto spek pendukung terpisah (kolom DB `screenshots` dipakai ulang, tanpa migrasi)
- Lightbox tidak lagi tertimpa navbar / terpotong footer

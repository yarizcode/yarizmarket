# YARIZ.ID — Cara apply fix

## 1. Supabase (password + demo data)

1. Buka **Supabase Dashboard** → project kamu → **SQL Editor**
2. Kalau belum pernah: jalankan `schema.sql` lalu `migration_testimoni.sql`
3. Jalankan seluruh isi file **`demo_data_and_reset.sql`**
4. Login admin: username `admin` / password `yariz123`

## 2. Ganti source di repo (CLI)

Dari folder tempat kamu extract zip ini (atau dari Codespaces/laptop):

```bash
# Contoh: kamu sudah clone repo lama di folder yarizmarket
cd /path/ke/parent

# Backup opsional
mv yarizmarket yarizmarket-backup-$(date +%Y%m%d)

# Extract zip fix (nama file sesuaikan)
unzip yarizmarket-fix.zip -d yarizmarket

cd yarizmarket
npm install
npm run build

git add .
git commit -m "fix: YARIZ.ID rebrand, full MoltenMetal bg, navbar, filter, demo data"
git push
```

Vercel akan auto-redeploy setelah push. Pastikan env vars (SUPABASE_*, JWT_SECRET) masih terisi.

## 3. Ringkasan perubahan

- Background **MoltenMetal full page** (kecuali footer & admin), warna dark purple di light mode
- Branding **YARIZ.ID** (TrueFocus: fokus YARIZ lalu .ID)
- Navbar: link Home/Beli/Jual di **tengah**, theme toggle **hanya di dropdown**
- Footer: medsos demo TikTok, Instagram, Linktree
- Beli: filter harga & status tampilan diperbaiki
- Stok detail: lightbox zoom + fullscreen + keyboard
- Tombol miring / badge dirapikan
- SQL demo 3 stok + testimoni + reset password

## Catatan vue-bits

Komponen di `src/components/vuebits/` tetap dipakai (integrasi sudah ada).
Untuk menyamakan 100% dengan upstream vue-bits.dev, install ulang via `jsrepo` lalu
bandingkan props — warna tema ungu sudah di-pass dari halaman/App.

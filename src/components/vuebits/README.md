# Integrasi Komponen vue-bits

Folder ini adalah TEMPAT untuk file `.vue` hasil `jsrepo add` yang sudah kamu
install sendiri lewat Termux/Codespace. Salin folder `src/components/vuebits/`
dari hasil install-mu ke sini (menimpa folder ini), supaya import di
halaman-halaman (`HomeView.vue`, `BeliView.vue`, dst) bisa langsung jalan.

## Setup dependency yang dibutuhkan

Komponen vue-bits pakai TypeScript + beberapa library. Jalankan ini SEKALI
sebelum build:

```bash
npm install motion-v gsap ogl @hugeicons/vue @hugeicons/core-free-icons
npm install -D vue-tsc
```

## Cara pemakaian tiap komponen (props penting)

Berdasarkan kode yang kamu install, ini ringkasan props yang saya pakai di
halaman-halaman baru. Kalau versi vue-bits di masa depan berbeda, sesuaikan
prop di halaman terkait.

### GhostFibers (background Home)
```
<GhostFibers lineColor="#6d28d9" glowColor="#a78bfa" lightMode="{theme === 'light'}" />
```

### MoltenMetal (background Beli/Jual/Testimoni/About/Rekber)
```
<MoltenMetal color1="#6d28d9" color2="#a78bfa" color3="#e9d5ff" opacity="{0.5}" />
```

### TrueFocus (judul Home)
```
<TrueFocus sentence="YAR1Z MARKET" borderColor="#a78bfa" glowColor="rgba(167,139,250,0.6)" />
```

### TextType (subtitle Home — ganti-ganti teks dengan efek ketik+hapus)
```
<TextType :text="['Pusat Jual Beli Akun Mobile Legends', 'Aman, Cepat, Terpercaya', 'Proses Rekber Tersedia']" :loop="true" />
```

### CountUp (statistik Home & About)
```
<CountUp :to="stats.total" :duration="1.5" />
```

### RotatingText (About)
```
<RotatingText :texts="['Terpercaya', 'Murah', 'Berkualitas']" />
```

### FoldText (judul halaman Jual)
```
<FoldText text="Titip Jual Akun ML Kamu" hinge="top" color="currentColor" />
```

### MorphSlider (banner Home)
```
<MorphSlider :items="[{ image: url1 }, { image: url2 }]" :showCaptions="false" autoplay />
```
Catatan: judul & subtitle banner sudah DIHAPUS sesuai permintaan — cukup
gambar saja, showCaptions di-set false.

### InfiniteSpiral (stok terbaru Home)
```
<InfiniteSpiral :items="latestStokAsItems" radius="{170}" cardWidth="{100}" cardHeight="{130}" />
```
`items` formatnya `{ src, alt, href }[]` — link ke halaman detail akun.

### SwipeToast (notifikasi admin)
```
<SwipeToast :open="toast.open" :title="toast.title" :description="toast.desc" background="#18181b" color="#f5f5f5" fuseColor="#a78bfa" @close="..." />
```

## Placeholder sementara

Sampai kamu pasang komponen asli, halaman-halaman akan pakai fallback
sederhana (dari `src/components/ui/`) supaya web tetap jalan tanpa error.
Begitu folder ini kamu isi file asli, ganti import di masing-masing view
dari `@/components/ui/XxxFallback.vue` ke `@/components/vuebits/Xxx.vue`.

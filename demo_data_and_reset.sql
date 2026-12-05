-- =====================================================
-- YARIZ.ID — Reset password admin + demo stok & testimoni
-- Jalankan di Supabase Dashboard → SQL Editor
-- =====================================================

-- 1) Reset password admin ke: yariz123
-- Hash bcrypt digenerate: python3 -c "import bcrypt; print(bcrypt.hashpw(b'yariz123', bcrypt.gensalt()).decode())"
UPDATE admin
SET password_hash = '$2b$12$fPzQf2OJ63Wcj4v5YDR2h.UC7A6QY3ydt5iCDfkt.aVeKpi4Wmm/C'
WHERE username = 'admin';

-- Kalau belum ada baris admin sama sekali:
INSERT INTO admin (username, password_hash)
VALUES ('admin', '$2b$12$fPzQf2OJ63Wcj4v5YDR2h.UC7A6QY3ydt5iCDfkt.aVeKpi4Wmm/C')
ON CONFLICT (username) DO UPDATE
SET password_hash = EXCLUDED.password_hash;

-- 2) Demo stok (3 akun) — gambar random dari picsum
-- Hapus dulu demo lama dengan id demo-* kalau mau ulang
DELETE FROM stok WHERE id LIKE 'demo-%';

INSERT INTO stok (id, kode, harga, status, poster, screenshots, spek_ringkas, spek_lengkap, data_awal, tanggal) VALUES
(
  'demo-001',
  'YZ-ML-001',
  450000,
  'Tersedia',
  'https://picsum.photos/seed/yariz1/800/1000',
  '["https://picsum.photos/seed/yariz1a/1200/800","https://picsum.photos/seed/yariz1b/1200/800","https://picsum.photos/seed/yariz1c/1200/800"]'::jsonb,
  'Mythic Glory · 80+ skin · 45 legend',
  E'Rank: Mythic Glory\nHero: 120+ (45 Legend)\nSkin: 80+\nWin rate season: 62%\nBind: Email + FB\nCatatan: akun rawat, jarang rank push',
  'Email Google + Facebook (bisa ganti)',
  CURRENT_DATE
),
(
  'demo-002',
  'YZ-ML-002',
  1250000,
  'Tersedia',
  'https://picsum.photos/seed/yariz2/800/1000',
  '["https://picsum.photos/seed/yariz2a/1200/800","https://picsum.photos/seed/yariz2b/1200/800","https://picsum.photos/seed/yariz2c/1200/800","https://picsum.photos/seed/yariz2d/1200/800"]'::jsonb,
  'Immortal · full starlight · 100+ skin',
  E'Rank: Immortal\nHero: all (60+ Legend)\nSkin: 100+ (banyak limited)\nStarlight: aktif\nBind: Email saja\nCatatan: main account, history bersih',
  'Email Google (siap unbind)',
  CURRENT_DATE
),
(
  'demo-003',
  'YZ-ML-003',
  275000,
  'Ter-DP',
  'https://picsum.photos/seed/yariz3/800/1000',
  '["https://picsum.photos/seed/yariz3a/1200/800","https://picsum.photos/seed/yariz3b/1200/800"]'::jsonb,
  'Legend V · 40 skin · cocok buat naik rank',
  E'Rank: Legend V\nHero: 90+\nSkin: 40\nWin rate: 58%\nBind: FB + Email\nCatatan: DP 50rb, sisa bisa dicicil via admin',
  'Facebook + Email',
  CURRENT_DATE
);

-- 3) Demo testimoni (poster style — kolom tergantung migration_testimoni.sql)
-- Coba insert versi baru (poster + keterangan). Kalau kolom belum ada, jalankan migration dulu.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimoni' AND column_name = 'poster'
  ) THEN
    DELETE FROM testimoni WHERE id IN (
      SELECT id FROM testimoni ORDER BY id DESC LIMIT 20
    ) AND (keterangan ILIKE '%demo%' OR poster ILIKE '%picsum%');

    INSERT INTO testimoni (nama, avatar, bintang, pesan, tanggal, poster, keterangan)
    VALUES
    (
      'Rizki',
      'https://picsum.photos/seed/avatar1/100/100',
      5,
      'Proses cepat, akun sesuai deskripsi. Recommended!',
      to_char(CURRENT_DATE, 'DD Mon YYYY'),
      'https://picsum.photos/seed/testi1/600/800',
      'Demo — pembelian YZ-ML-001'
    ),
    (
      'Alya',
      'https://picsum.photos/seed/avatar2/100/100',
      5,
      'Rekber aman, admin responsif. Terima kasih YARIZ.ID',
      to_char(CURRENT_DATE - 2, 'DD Mon YYYY'),
      'https://picsum.photos/seed/testi2/600/800',
      'Demo — jual akun via titip'
    ),
    (
      'Dimas',
      'https://picsum.photos/seed/avatar3/100/100',
      5,
      'Skin lengkap, harga worth. Next order lagi.',
      to_char(CURRENT_DATE - 5, 'DD Mon YYYY'),
      'https://picsum.photos/seed/testi3/600/800',
      'Demo — pembelian Immortal'
    );
  ELSE
    -- Fallback skema lama (tanpa poster)
    INSERT INTO testimoni (nama, avatar, bintang, pesan, tanggal)
    VALUES
    ('Rizki', 'https://picsum.photos/seed/avatar1/100/100', 5, 'Proses cepat, akun sesuai deskripsi. Recommended!', to_char(CURRENT_DATE, 'DD Mon YYYY')),
    ('Alya', 'https://picsum.photos/seed/avatar2/100/100', 5, 'Rekber aman, admin responsif. Terima kasih YARIZ.ID', to_char(CURRENT_DATE - 2, 'DD Mon YYYY')),
    ('Dimas', 'https://picsum.photos/seed/avatar3/100/100', 5, 'Skin lengkap, harga worth. Next order lagi.', to_char(CURRENT_DATE - 5, 'DD Mon YYYY'));
  END IF;
END $$;

-- Selesai. Login admin: username admin / password yariz123

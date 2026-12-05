-- Migration: tambah kolom poster + keterangan ke tabel testimoni
-- Jalankan ini SEKALI di Supabase SQL Editor (project Supabase kamu sendiri).
-- Aman dijalankan walau tabel testimoni sudah ada isinya (kolom baru akan NULL).

ALTER TABLE testimoni ADD COLUMN IF NOT EXISTS poster text;
ALTER TABLE testimoni ADD COLUMN IF NOT EXISTS keterangan text;

-- Kolom lama (nama, pesan, bintang, avatar) TIDAK dihapus, hanya sudah
-- tidak dipakai frontend baru. Ini supaya tidak perlu ubah constraint
-- NOT NULL yang mungkin masih ada dari schema.sql lama.

-- ============================================================
-- Migration: tabel site_settings untuk konfigurasi dinamis
-- (nomor WA, link sosmed, banner hero, gambar filter kategori)
-- dikelola lewat Admin Panel, bukan hardcode di kode.
-- ============================================================
CREATE TABLE IF NOT EXISTS site_settings (
  key   text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb
);

-- Seed nilai default (aman dijalankan ulang, ON CONFLICT DO NOTHING)
INSERT INTO site_settings (key, value) VALUES
  ('wa_number', '"6281234567890"'),
  ('socials', '[
    {"name":"TikTok","url":"https://tiktok.com/@yarizmarket"},
    {"name":"Instagram","url":"https://instagram.com/yarizmarket"},
    {"name":"WA Channel","url":"https://whatsapp.com/channel/yourchannel"},
    {"name":"Grup WA","url":"https://chat.whatsapp.com/yourgroup"}
  ]'),
  ('hero_banners', '[]'),
  ('kategori_filters', '[]')
ON CONFLICT (key) DO NOTHING;

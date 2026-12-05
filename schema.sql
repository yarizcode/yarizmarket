-- =====================================================
-- YAR1Z MARKET - Skema Database (Supabase / Postgres)
-- Jalankan ini lewat Supabase Dashboard > SQL Editor
-- =====================================================

create extension if not exists pgcrypto;

create table if not exists stok (
    id text primary key,
    kode text not null,
    harga bigint not null,
    status text not null default 'Tersedia' check (status in ('Tersedia', 'Ter-DP', 'Terjual')),
    poster text not null,
    screenshots jsonb not null default '[]',
    spek_ringkas text not null,
    spek_lengkap text not null,
    data_awal text not null,
    tanggal date not null,
    created_at timestamptz not null default now()
);

create table if not exists testimoni (
    id bigint generated always as identity primary key,
    nama text not null,
    avatar text not null,
    bintang smallint not null default 5 check (bintang between 1 and 5),
    pesan text not null,
    tanggal text not null,
    created_at timestamptz not null default now()
);

create table if not exists admin (
    id bigint generated always as identity primary key,
    username text not null unique,
    password_hash text not null
);

-- Percobaan login gagal, dipakai untuk rate limiting sederhana
create table if not exists login_attempts (
    ip text primary key,
    fail_count int not null default 0,
    locked_until timestamptz,
    updated_at timestamptz not null default now()
);

-- Akun admin: BUAT SENDIRI, jangan memakai password bawaan dari contoh siapa pun.
-- 1) Buat hash bcrypt di komputermu (password tidak pernah masuk repo):
--      python3 -c "import bcrypt,getpass; print(bcrypt.hashpw(getpass.getpass().encode(), bcrypt.gensalt()).decode())"
-- 2) Tempel hash-nya di bawah ini (hilangkan tanda komentar --) lalu jalankan:
--
-- insert into admin (username, password_hash) values ('admin', '<HASH_BCRYPT_KAMU>')
-- on conflict (username) do nothing;

-- Row Level Security: dimatikan aksesnya untuk anon/public key.
-- Backend selalu mengakses lewat SERVICE ROLE KEY (bypass RLS), jadi RLS di sini
-- hanya untuk jaga-jaga kalau ada yang tidak sengaja pakai anon key.
alter table stok enable row level security;
alter table testimoni enable row level security;
alter table admin enable row level security;
alter table login_attempts enable row level security;

drop policy if exists "public read stok" on stok;
create policy "public read stok" on stok for select using (true);

drop policy if exists "public read testimoni" on testimoni;
create policy "public read testimoni" on testimoni for select using (true);

-- Tidak ada policy insert/update/delete untuk anon -> hanya service role (backend) yang bisa tulis.

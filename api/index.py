"""
RAPSPOINT - Backend API (Flask, dijalankan sebagai satu Vercel Function)
Menggantikan backend PHP lama. Semua endpoint ada di file ini supaya cuma
menghabiskan 1 slot serverless function di Vercel.

Auth: JWT di httpOnly + Secure + SameSite=Lax cookie (bukan PHP session,
karena serverless function itu stateless). SameSite=Lax dipilih agar cookie
tetap terkirim saat admin membuka link /admin dari luar tab (chat, dsb),
sambil tetap menolak pengiriman cookie dari situs pihak ketiga (CSRF).
"""
import os
import io
import json
import uuid
import datetime

import bcrypt
import jwt
from flask import Flask, request, jsonify, make_response
from supabase import create_client
from PIL import Image
from werkzeug.exceptions import HTTPException

app = Flask(__name__)


# ---------------------------------------------------------------------------
# Vercel rewrite /api/* -> /api/index mengubah PATH_INFO jadi "/api/index".
# Middleware ini mengembalikan path asli dari query ?__path=... (di-set di
# vercel.json) supaya route Flask @app.get("/api/stats") dsb. bisa match.
# ---------------------------------------------------------------------------
class _RestorePathMiddleware:
    def __init__(self, wsgi_app):
        self.wsgi_app = wsgi_app

    def __call__(self, environ, start_response):
        from urllib.parse import parse_qs, urlencode
        qs = parse_qs(environ.get("QUERY_STRING", ""), keep_blank_values=True)
        if "__path" in qs and qs["__path"]:
            path = qs["__path"][0]
            if not path.startswith("/"):
                path = "/" + path
            environ["PATH_INFO"] = path
            environ["SCRIPT_NAME"] = ""
            # hapus __path dari query supaya body()/args bersih
            qs.pop("__path", None)
            environ["QUERY_STRING"] = urlencode(
                {k: v[0] if len(v) == 1 else v for k, v in qs.items()},
                doseq=True,
            )
        return self.wsgi_app(environ, start_response)


app.wsgi_app = _RestorePathMiddleware(app.wsgi_app)


# Static files & SPA fallback ditangani Vercel (public/ + vercel.json rewrites).
# Jangan serve index.html dari Flask di production — folder public tidak ikut
# ke bundle serverless function, dan catch-all GET menyebabkan 405 pada POST /api/*.

# ---------------------------------------------------------------------------
# Konfigurasi & klien Supabase
# ---------------------------------------------------------------------------
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
SUPABASE_BUCKET = os.environ.get("SUPABASE_BUCKET", "uploads")
JWT_SECRET = os.environ.get("JWT_SECRET")
COOKIE_NAME = "session"
SESSION_HOURS = 12
MAX_UPLOAD_MB = 4
ALLOWED_IMAGE_FORMATS = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp", "GIF": "gif"}
STATUSES = ["Tersedia", "Ter-DP", "Terjual"]

_sb = None


def sb():
    global _sb
    if _sb is None:
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            raise RuntimeError("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum di-set.")
        _sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    return _sb


# ---------------------------------------------------------------------------
# Helper umum
# ---------------------------------------------------------------------------
def ok(data=None, code=200, **extra):
    body = {"success": True}
    if data is not None:
        body["data"] = data
    body.update(extra)
    return jsonify(body), code


def fail(message, code=400):
    return jsonify({"success": False, "message": message}), code


def client_ip():
    fwd = request.headers.get("x-forwarded-for", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.remote_addr or "unknown"


def body():
    return request.get_json(silent=True) or {}


def issue_session_cookie(resp):
    if not JWT_SECRET:
        raise RuntimeError("JWT_SECRET belum di-set.")
    now = datetime.datetime.utcnow()
    payload = {
        "admin": True,
        "iat": now,
        "exp": now + datetime.timedelta(hours=SESSION_HOURS),
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    resp.set_cookie(
        COOKIE_NAME,
        token,
        httponly=True,
        secure=True,
        # Lax (bukan Strict): cookie tetap terkirim untuk navigasi biasa
        # dalam satu tab, termasuk saat admin buka link /admin dari luar
        # (chat, notifikasi, dsb). Strict sering menyebabkan cookie tidak
        # terkirim pada request pertama setelah navigasi semacam itu,
        # sehingga terlihat seperti "logout sendiri" padahal sesi masih ada.
        samesite="Lax",
        max_age=SESSION_HOURS * 3600,
        path="/",
    )
    return resp


def clear_session_cookie(resp):
    resp.set_cookie(COOKIE_NAME, "", expires=0, httponly=True, secure=True, samesite="Lax", path="/")
    return resp


def is_logged_in():
    token = request.cookies.get(COOKIE_NAME)
    if not token or not JWT_SECRET:
        return False
    try:
        jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return True
    except jwt.PyJWTError:
        return False


def require_login(fn):
    def wrapper(*args, **kwargs):
        if not is_logged_in():
            return fail("Sesi habis, silakan login kembali.", 401)
        return fn(*args, **kwargs)
    wrapper.__name__ = fn.__name__
    return wrapper


# ---------------------------------------------------------------------------
# Rate limiting sederhana untuk login (disimpan di tabel login_attempts)
# ---------------------------------------------------------------------------
LOCK_AFTER = 5
LOCK_MINUTES = 15


def rate_limit_check(ip):
    res = sb().table("login_attempts").select("*").eq("ip", ip).execute()
    row = res.data[0] if res.data else None
    if not row:
        return True, 0
    locked_until = row.get("locked_until")
    if locked_until:
        locked_dt = datetime.datetime.fromisoformat(locked_until.replace("Z", "+00:00"))
        now = datetime.datetime.now(datetime.timezone.utc)
        if locked_dt > now:
            return False, int((locked_dt - now).total_seconds())
    return True, 0


def rate_limit_record_failure(ip):
    res = sb().table("login_attempts").select("*").eq("ip", ip).execute()
    row = res.data[0] if res.data else None
    fail_count = (row.get("fail_count", 0) if row else 0) + 1
    locked_until = None
    if fail_count >= LOCK_AFTER:
        locked_until = (
            datetime.datetime.now(datetime.timezone.utc)
            + datetime.timedelta(minutes=LOCK_MINUTES)
        ).isoformat()
        fail_count = 0
    sb().table("login_attempts").upsert(
        {"ip": ip, "fail_count": fail_count, "locked_until": locked_until,
         "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    ).execute()


def rate_limit_reset(ip):
    sb().table("login_attempts").delete().eq("ip", ip).execute()


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
@app.post("/login")
@app.post("/api/login")
def login():
    ip = client_ip()
    allowed, retry_after = rate_limit_check(ip)
    if not allowed:
        return fail(f"Terlalu banyak percobaan. Coba lagi dalam {retry_after // 60 + 1} menit.", 429)

    password = (body().get("password") or "").strip()
    if not password:
        return fail("Password wajib diisi.", 400)

    res = sb().table("admin").select("*").eq("username", "admin").limit(1).execute()
    admin_row = res.data[0] if res.data else None

    if not admin_row or not bcrypt.checkpw(password.encode(), admin_row["password_hash"].encode()):
        rate_limit_record_failure(ip)
        return fail("Password salah!", 401)

    rate_limit_reset(ip)
    resp = make_response(jsonify({"success": True, "message": "Login berhasil!"}))
    return issue_session_cookie(resp)


@app.post("/logout")
@app.post("/api/logout")
def logout():
    resp = make_response(jsonify({"success": True, "message": "Logout berhasil!"}))
    return clear_session_cookie(resp)


@app.get("/check-session")
@app.get("/api/check-session")
def check_session():
    return ok(logged_in=is_logged_in())


@app.post("/change-password")
@app.post("/api/change-password")
@require_login
def change_password():
    new_password = (body().get("password") or "").strip()
    if len(new_password) < 8:
        return fail("Password minimal 8 karakter!", 400)

    new_hash = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
    sb().table("admin").update({"password_hash": new_hash}).eq("username", "admin").execute()
    return ok(message="Password berhasil diubah!")


# ---------------------------------------------------------------------------
# Stok
# ---------------------------------------------------------------------------
@app.get("/stok")
@app.get("/api/stok")
def get_stok():
    res = (
        sb().table("stok").select("*")
        .order("tanggal", desc=True)
        .order("created_at", desc=True)
        .execute()
    )
    data = [
        {
            "id": r["id"],
            "kode": r["kode"],
            "harga": r["harga"],
            "status": r["status"],
            "poster": r["poster"],
            "screenshots": r.get("screenshots") or [],
            "spekRingkas": r["spek_ringkas"],
            "spekLengkap": r["spek_lengkap"],
            "dataAwal": r["data_awal"],
            "tanggal": r["tanggal"],
            "createdAt": r.get("created_at"),
        }
        for r in res.data
    ]
    return ok(data)


@app.post("/stok")
@app.post("/api/stok")
@require_login
def save_stok():
    b = body()
    is_edit = bool(b.get("isEdit"))
    item_id = (b.get("id") or "").strip()
    kode = (b.get("kode") or "").strip()
    try:
        harga = int(b.get("harga") or 0)
    except (TypeError, ValueError):
        harga = 0
    status = b.get("status") or "Tersedia"
    tanggal = b.get("tanggal") or datetime.date.today().isoformat()
    spek_ringkas = (b.get("spekRingkas") or "").strip()
    spek_lengkap = (b.get("spekLengkap") or "").strip()
    data_awal = (b.get("dataAwal") or "").strip()
    poster = (b.get("poster") or "").strip()
    # Foto spek pendukung: terpisah dari poster, opsional, maksimal 10, hanya tampil di detail stok.
    raw_shots = b.get("screenshots") or []
    screenshots = []
    for u in raw_shots if isinstance(raw_shots, list) else []:
        u = (u or "").strip() if isinstance(u, str) else ""
        if u and u != poster and u not in screenshots:
            screenshots.append(u)
    screenshots = screenshots[:10]

    if status not in STATUSES:
        status = "Tersedia"
    if not kode or harga <= 0 or not spek_ringkas or not spek_lengkap or not data_awal:
        return fail("Semua field wajib diisi!", 400)
    if not poster:
        return fail("Poster wajib diupload!", 400)

    row = {
        "kode": kode, "harga": harga, "status": status, "poster": poster,
        "screenshots": screenshots, "spek_ringkas": spek_ringkas,
        "spek_lengkap": spek_lengkap, "data_awal": data_awal, "tanggal": tanggal,
    }

    if is_edit and item_id:
        existing = sb().table("stok").select("id").eq("id", item_id).execute()
        if not existing.data:
            return fail("Stok tidak ditemukan.", 404)
        sb().table("stok").update(row).eq("id", item_id).execute()
        return ok(message=f"Stok {kode} berhasil diperbarui!")

    existing = sb().table("stok").select("id").eq("id", kode).execute()
    if existing.data:
        return fail("Kode stok sudah ada! Gunakan kode lain.", 409)
    row["id"] = kode
    sb().table("stok").insert(row).execute()
    return ok(message=f"Stok {kode} berhasil ditambahkan!")


@app.delete("/stok/<item_id>")
@app.delete("/api/stok/<item_id>")
@require_login
def delete_stok(item_id):
    sb().table("stok").delete().eq("id", item_id).execute()
    return ok(message="Stok berhasil dihapus!")


@app.post("/stok/<item_id>/status")
@app.post("/api/stok/<item_id>/status")
@require_login
def quick_status(item_id):
    res = sb().table("stok").select("status").eq("id", item_id).execute()
    if not res.data:
        return fail("Stok tidak ditemukan.", 404)
    current = res.data[0]["status"]
    wanted = body().get("status")
    if wanted in STATUSES:
        new_status = wanted
    else:
        # tanpa body: berputar Tersedia -> Ter-DP -> Terjual (perilaku lama)
        idx = STATUSES.index(current) if current in STATUSES else 0
        new_status = STATUSES[(idx + 1) % len(STATUSES)]
    sb().table("stok").update({"status": new_status}).eq("id", item_id).execute()
    return ok(status=new_status)


@app.post("/stok/reset")
@app.post("/api/stok/reset")
@require_login
def reset_stok():
    sb().table("stok").delete().neq("id", "").execute()
    # Data contoh dibuat lewat panel admin setelah reset; tabel dikosongkan saja di sini
    # supaya tidak menyimpan data dummy/placeholder yang bisa disalahartikan sebagai stok asli.
    return ok(message="Data stok berhasil dikosongkan!")


@app.get("/stats")
@app.get("/api/stats")
def get_stats():
    # Statistik ringkas untuk section Home & About (jumlah stok per status).
    # Endpoint ini publik (tidak perlu login) karena cuma angka agregat,
    # bukan data sensitif.
    res = sb().table("stok").select("status").execute()
    rows = res.data or []
    total = len(rows)
    terjual = sum(1 for r in rows if r["status"] == "Terjual")
    tersedia = sum(1 for r in rows if r["status"] == "Tersedia")
    ter_dp = sum(1 for r in rows if r["status"] == "Ter-DP")
    return ok({
        "total": total,
        "terjual": terjual,
        "tersedia": tersedia,
        "terDp": ter_dp,
    })


@app.get("/dashboard")
@app.get("/api/dashboard")
@require_login
def get_dashboard():
    # Statistik penjualan & pendapatan untuk Dashboard admin. Dihitung
    # langsung dari tabel stok (kolom tanggal + harga), tidak perlu tabel
    # transaksi terpisah karena setiap stok berstatus "Terjual" DIANGGAP
    # satu transaksi selesai pada tanggal yang tercatat di kolom "tanggal".
    res = sb().table("stok").select("harga,status,tanggal").execute()
    rows = res.data or []

    total_pendapatan = sum(r["harga"] for r in rows if r["status"] == "Terjual")
    total_terjual = sum(1 for r in rows if r["status"] == "Terjual")

    # Kelompokkan per bulan (YYYY-MM) untuk 6 bulan terakhir, hanya yang
    # sudah Terjual, supaya grafik pendapatan mencerminkan uang yang
    # benar-benar masuk, bukan potensi dari stok yang belum laku.
    per_bulan = {}
    for r in rows:
        if r["status"] != "Terjual":
            continue
        tgl = str(r.get("tanggal") or "")[:7]  # ambil "YYYY-MM"
        if not tgl:
            continue
        entry = per_bulan.setdefault(tgl, {"bulan": tgl, "pendapatan": 0, "jumlah": 0})
        entry["pendapatan"] += r["harga"]
        entry["jumlah"] += 1

    bulanan = sorted(per_bulan.values(), key=lambda x: x["bulan"])[-6:]

    return ok({
        "totalPendapatan": total_pendapatan,
        "totalTerjual": total_terjual,
        "bulanan": bulanan,
    })


# ---------------------------------------------------------------------------
# Site Settings (nomor WA, link sosmed, banner hero)
# Dikelola lewat Admin Panel -> Pengaturan. Publik & bisa dibaca tanpa login
# (dipakai halaman Home/Jual/Beli), tapi hanya admin yang bisa mengubah.
# ---------------------------------------------------------------------------
SETTINGS_KEYS = {"wa_number", "wa_number_rekber", "socials", "hero_banners"}


@app.get("/settings")
@app.get("/api/settings")
def get_settings():
    res = sb().table("site_settings").select("*").execute()
    data = {row["key"]: row["value"] for row in (res.data or [])}
    # Pastikan semua key selalu ada di response walau belum di-seed di DB,
    # supaya frontend tidak perlu cek undefined satu-satu.
    defaults = {
        "wa_number": "", "wa_number_rekber": "", "socials": [], "hero_banners": [],
    }
    return ok({**defaults, **data})


@app.post("/settings/<key>")
@app.post("/api/settings/<key>")
@require_login
def save_setting(key):
    if key not in SETTINGS_KEYS:
        return fail("Setting key tidak dikenal.", 400)
    value = body().get("value")
    if value is None:
        return fail("Value wajib diisi.", 400)
    sb().table("site_settings").upsert({"key": key, "value": value}).execute()
    return ok(message="Pengaturan berhasil disimpan!")


# ---------------------------------------------------------------------------
# Testimoni
# ---------------------------------------------------------------------------
@app.get("/testi")
@app.get("/api/testi")
def get_testi():
    # Model testimoni: poster transaksi (gambar) + keterangan singkat.
    # Kolom "bintang"/"avatar" versi rating lama sudah tidak dipakai frontend,
    # tapi kolomnya sengaja dibiarkan ada di DB (nullable) agar tidak perlu
    # migrasi schema yang merusak data lama.
    res = sb().table("testimoni").select("*").order("id", desc=True).execute()
    data = [
        {
            "id": r["id"],
            "poster": r.get("poster") or r.get("avatar") or "",
            "keterangan": r.get("keterangan") or r.get("pesan") or "",
            "tanggal": r["tanggal"],
        }
        for r in res.data
    ]
    return ok(data)


@app.post("/testi")
@app.post("/api/testi")
@require_login
def save_testi():
    b = body()
    item_id = b.get("id")
    poster = (b.get("poster") or "").strip()
    keterangan = (b.get("keterangan") or "").strip()
    tanggal = (b.get("tanggal") or "").strip() or datetime.date.today().strftime("%-d %b %Y")

    if not poster:
        return fail("Poster testimoni wajib diupload!", 400)
    if not keterangan:
        return fail("Keterangan wajib diisi!", 400)

    # nama/pesan/bintang diisi placeholder kosong-aman supaya kompatibel
    # dengan kolom NOT NULL lama di schema.sql tanpa perlu ALTER TABLE dulu.
    row = {
        "poster": poster, "keterangan": keterangan, "tanggal": tanggal,
        "nama": "-", "pesan": keterangan, "bintang": 5, "avatar": poster,
    }

    if item_id:
        sb().table("testimoni").update(row).eq("id", item_id).execute()
        return ok(message="Testimoni berhasil diperbarui!")
    sb().table("testimoni").insert(row).execute()
    return ok(message="Testimoni berhasil ditambahkan!")


@app.delete("/testi/<int:item_id>")
@app.delete("/api/testi/<int:item_id>")
@require_login
def delete_testi(item_id):
    sb().table("testimoni").delete().eq("id", item_id).execute()
    return ok(message="Testimoni berhasil dihapus!")


@app.post("/testi/reset")
@app.post("/api/testi/reset")
@require_login
def reset_testi():
    sb().table("testimoni").delete().neq("id", 0).execute()
    return ok(message="Data testimoni berhasil dikosongkan!")


# ---------------------------------------------------------------------------
# Upload gambar (ke Supabase Storage, bukan disk lokal - Vercel tidak
# menyimpan file permanen di filesystem serverless)
# ---------------------------------------------------------------------------
@app.post("/upload")
@app.post("/api/upload")
@require_login
def upload_image():
    file = request.files.get("image")
    if not file:
        return fail("Tidak ada file yang dikirim.", 400)

    raw = file.read()
    if len(raw) > MAX_UPLOAD_MB * 1024 * 1024:
        return fail(f"Ukuran file maksimal {MAX_UPLOAD_MB}MB.", 400)

    # Validasi isi file benar-benar gambar (bukan hanya cek ekstensi nama file)
    try:
        img = Image.open(io.BytesIO(raw))
        img.verify()
        img_format = img.format
    except Exception:
        return fail("File yang diupload bukan gambar yang valid.", 400)

    ext = ALLOWED_IMAGE_FORMATS.get(img_format)
    if not ext:
        return fail("Format file harus JPG, PNG, WEBP, atau GIF.", 400)

    filename = f"img_{datetime.datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}.{ext}"
    content_type = f"image/{'jpeg' if ext == 'jpg' else ext}"

    sb().storage.from_(SUPABASE_BUCKET).upload(
        filename, raw, {"content-type": content_type}
    )
    public_url = sb().storage.from_(SUPABASE_BUCKET).get_public_url(filename)

    return ok(url=public_url)


# ---------------------------------------------------------------------------
# Reset total
# ---------------------------------------------------------------------------
@app.post("/clear-all")
@app.post("/api/clear-all")
@require_login
def clear_all():
    sb().table("stok").delete().neq("id", "").execute()
    sb().table("testimoni").delete().neq("id", 0).execute()
    return ok(message="Semua data telah dihapus!")


# ---------------------------------------------------------------------------
# Header keamanan dasar untuk semua respons
# ---------------------------------------------------------------------------
@app.after_request
def set_security_headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Referrer-Policy"] = "same-origin"
    return resp


@app.errorhandler(Exception)
def handle_error(e):
    # Biarkan error HTTP seperti 404/405 mempertahankan status aslinya.
    # Sebelumnya semua error, termasuk 404, berubah menjadi 500 sehingga
    # masalah routing terlihat seperti "Terjadi kesalahan pada server".
    if isinstance(e, HTTPException):
        return e
    # Jangan bocorkan detail error internal (nama variabel, stack trace) ke client
    app.logger.exception(e)
    return fail("Terjadi kesalahan pada server.", 500)
          

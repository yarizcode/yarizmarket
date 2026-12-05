/**
 * Lapisan komunikasi ke backend Flask (api/index.py).
 * Semua endpoint tetap sama seperti versi lama — cuma dipanggil dari Vue.
 *
 * Auth pakai httpOnly cookie (bukan token di localStorage), jadi setiap
 * request WAJIB menyertakan credentials: 'include' supaya cookie session
 * ikut terkirim/tersimpan.
 */

const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  let json = null
  try {
    json = await res.json()
  } catch {
    // Response tanpa body JSON (jarang terjadi, tapi dijaga agar tidak crash)
  }

  if (!res.ok || (json && json.success === false)) {
    const message = json?.message || `Terjadi kesalahan (${res.status})`
    const error = new Error(message)
    error.status = res.status
    throw error
  }

  return json
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export function login(password) {
  return request('/login', { method: 'POST', body: JSON.stringify({ password }) })
}

export function logout() {
  return request('/logout', { method: 'POST' })
}

export function checkSession() {
  return request('/check-session')
}

export function changePassword(password) {
  return request('/change-password', { method: 'POST', body: JSON.stringify({ password }) })
}

// ---------------------------------------------------------------------------
// Stok
// ---------------------------------------------------------------------------
export function getStok() {
  return request('/stok')
}

export function saveStok(payload) {
  return request('/stok', { method: 'POST', body: JSON.stringify(payload) })
}

export function deleteStok(id) {
  return request(`/stok/${id}`, { method: 'DELETE' })
}

export function quickStatus(id, status) {
  return request(`/stok/${id}/status`, { method: 'POST', body: JSON.stringify(status ? { status } : {}) })
}

export function resetStok() {
  return request('/stok/reset', { method: 'POST' })
}

// ---------------------------------------------------------------------------
// Statistik (untuk Home & About — jumlah akun tersedia/terjual realtime)
// ---------------------------------------------------------------------------
export function getStats() {
  return request('/stats')
}

export function getDashboard() {
  return request('/dashboard')
}

// ---------------------------------------------------------------------------
// Site Settings (nomor WA, sosmed, banner hero)
// ---------------------------------------------------------------------------
export function getSettings() {
  return request('/settings')
}

export function saveSetting(key, value) {
  return request(`/settings/${key}`, { method: 'POST', body: JSON.stringify({ value }) })
}

// ---------------------------------------------------------------------------
// Testimoni (model baru: poster transaksi + keterangan, bukan rating bintang)
// ---------------------------------------------------------------------------
export function getTesti() {
  return request('/testi')
}

export function saveTesti(payload) {
  return request('/testi', { method: 'POST', body: JSON.stringify(payload) })
}

export function deleteTesti(id) {
  return request(`/testi/${id}`, { method: 'DELETE' })
}

export function resetTesti() {
  return request('/testi/reset', { method: 'POST' })
}

// ---------------------------------------------------------------------------
// Upload gambar (dipakai untuk poster stok & poster testimoni)
// ---------------------------------------------------------------------------
/**
 * Kecilkan gambar di browser sebelum upload. Foto kamera HP sering 4-10 MB,
 * sedangkan Vercel menolak request di atas ~4,5 MB (error 413). Dengan resize
 * ke lebar maksimal 1600px + JPEG kualitas 85%, hasilnya biasanya < 1 MB.
 * GIF dibiarkan apa adanya supaya animasinya tidak hilang.
 */
async function compressImage(file, maxWidth = 1600, quality = 0.85) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  if (!blob) return file
  // Pakai versi terkompres hanya kalau memang lebih kecil dari aslinya
  if (blob.size >= file.size) return file

  const newName = file.name.replace(/\.[^.]+$/, '') + '.jpg'
  return new File([blob], newName, { type: 'image/jpeg' })
}

export async function uploadImage(file) {
  let toUpload = file
  try {
    toUpload = await compressImage(file)
  } catch {
    // Kalau kompres gagal (browser lama), coba kirim file asli apa adanya.
  }

  const formData = new FormData()
  formData.append('image', toUpload)

  const res = await fetch(BASE + '/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
    // Jangan set Content-Type manual — browser otomatis set multipart/form-data
    // dengan boundary yang benar.
  })

  if (res.status === 413) {
    throw new Error('Ukuran foto terlalu besar. Coba pakai foto yang lebih kecil.')
  }

  let json = null
  try {
    json = await res.json()
  } catch {
    throw new Error(`Upload gagal (kode ${res.status}). Coba lagi atau pakai foto lain.`)
  }

  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || 'Upload gagal.')
  }

  // Backend mengirim { success, url } (url di level atas, bukan di dalam
  // "data"). Dinormalisasi jadi { data: { url } } supaya semua komponen admin
  // cukup membaca res.data.url, dan tetap jalan kalau format backend berubah.
  const url = json?.url || json?.data?.url
  if (!url) {
    throw new Error('Upload berhasil tapi alamat gambar tidak diterima dari server.')
  }
  return { ...json, data: { url } }
}

export function clearAll() {
  return request('/clear-all', { method: 'POST' })
}

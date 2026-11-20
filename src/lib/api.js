import axios from 'axios'

const KUNCI_TOKEN = 'siperpu_token'

export const token = {
  ambil: () => localStorage.getItem(KUNCI_TOKEN),
  simpan: (t) => localStorage.setItem(KUNCI_TOKEN, t),
  hapus: () => localStorage.removeItem(KUNCI_TOKEN),
}

// Semua permintaan ke backend lewat instance ini.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { Accept: 'application/json' },
})

// Sisipkan token login di setiap permintaan.
api.interceptors.request.use((config) => {
  const t = token.ambil()
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})

// Token tidak berlaku lagi -> hapus dan kembali ke halaman login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const sedangLogin = err.config?.url?.includes('/login')
    if (err.response?.status === 401 && !sedangLogin) {
      token.hapus()
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    return Promise.reject(err)
  },
)

/**
 * Mengubah error dari axios menjadi { pesan, perKolom } yang mudah ditampilkan.
 * perKolom berisi pesan validasi Laravel (status 422) per nama kolom.
 */
// Pesan validasi Laravel diawali nama kolom huruf kecil ("judul wajib diisi.").
const kapital = (teks) => (teks ? teks.charAt(0).toUpperCase() + teks.slice(1) : teks)

export function bacaError(err) {
  if (!err.response) {
    return { pesan: 'Tidak dapat terhubung ke server. Pastikan backend sudah dijalankan.', perKolom: {} }
  }
  const { data, status } = err.response
  const perKolom = {}
  if (status === 422 && data?.errors) {
    for (const [kolom, daftar] of Object.entries(data.errors)) perKolom[kolom] = kapital(daftar[0])
  }
  return { pesan: kapital(data?.message) || 'Terjadi kesalahan pada server.', perKolom }
}

export default api

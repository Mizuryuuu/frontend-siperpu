import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { token } from '../lib/api.js'

const AuthContext = createContext(null)

/**
 * Menyimpan pengguna yang sedang login untuk seluruh aplikasi.
 * Role diambil dari akun (hasil /me), tidak bisa diganti dari tampilan.
 */
export function AuthProvider({ children }) {
  const [pengguna, setPengguna] = useState(null)
  const [memuat, setMemuat] = useState(true)

  // Saat aplikasi dibuka: kalau ada token tersimpan, ambil data pengguna.
  useEffect(() => {
    if (!token.ambil()) {
      setMemuat(false)
      return
    }
    api
      .get('/me')
      .then((res) => setPengguna(res.data.pengguna))
      .catch(() => token.hapus())
      .finally(() => setMemuat(false))
  }, [])

  const masuk = useCallback(async (login, password) => {
    const { data } = await api.post('/login', { login, password })
    token.simpan(data.token)
    setPengguna(data.pengguna)
    return data.pengguna
  }, [])

  const daftar = useCallback(async (isian) => {
    const { data } = await api.post('/register', isian)
    token.simpan(data.token)
    setPengguna(data.pengguna)
    return data.pengguna
  }, [])

  const keluar = useCallback(async () => {
    try {
      await api.post('/logout')
    } catch {
      // token mungkin sudah tidak berlaku; tetap lanjut keluar
    }
    token.hapus()
    setPengguna(null)
  }, [])

  const nilai = useMemo(() => ({ pengguna, memuat, masuk, daftar, keluar }), [pengguna, memuat, masuk, daftar, keluar])

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}

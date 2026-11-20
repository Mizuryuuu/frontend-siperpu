import { BookOpen, LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import PesanError from '../components/PesanError.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { bacaError } from '../lib/api.js'

export default function Login() {
  const { pengguna, memuat, masuk } = useAuth()
  const navigate = useNavigate()
  const [isian, setIsian] = useState({ login: '', password: '' })
  const [error, setError] = useState('')
  const [mengirim, setMengirim] = useState(false)

  // Sudah login -> langsung ke halaman utama role-nya.
  if (!memuat && pengguna) return <Navigate to={`/${pengguna.role}`} replace />

  const ubah = (e) => setIsian((s) => ({ ...s, [e.target.name]: e.target.value }))

  async function kirim(e) {
    e.preventDefault()
    setError('')
    setMengirim(true)
    try {
      const p = await masuk(isian.login, isian.password)
      navigate(`/${p.role}`, { replace: true })
    } catch (err) {
      const { pesan, perKolom } = bacaError(err)
      setError(perKolom.login || pesan)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel kiri: identitas aplikasi */}
      <div className="hidden flex-col justify-between bg-gelap p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="h-9 w-1.5 rounded bg-primer" aria-hidden="true" />
          <div>
            <p className="font-judul text-xl font-bold leading-none">SIPERPU</p>
            <p className="mt-1 text-[11px] uppercase tracking-widest text-slate-300">Sistem Informasi Perpustakaan</p>
          </div>
        </div>
        <div>
          <BookOpen className="h-10 w-10 text-primer" aria-hidden="true" />
          <p className="mt-6 font-judul text-4xl font-bold leading-tight">
            Cari buku, pinjam, dan pantau pinjaman Anda dari satu tempat.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Katalog koleksi, peminjaman, reservasi, sumbangan buku, dan denda perpustakaan umum dalam satu sistem.
          </p>
        </div>
        <p className="text-xs text-slate-400">Tugas Besar Pemrograman Web &bull; Kelompok 8</p>
      </div>

      {/* Panel kanan: form login */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold">Masuk</h1>
          <p className="mt-1 text-sm text-slate-600">Gunakan email atau username akun Anda.</p>

          <form onSubmit={kirim} className="mt-8 space-y-4" noValidate>
            <PesanError>{error}</PesanError>

            <div>
              <label htmlFor="login" className="label">
                Email atau username
              </label>
              <input
                id="login"
                name="login"
                className="input"
                value={isian.login}
                onChange={ubah}
                autoComplete="username"
                required
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Kata sandi
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                value={isian.password}
                onChange={ubah}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="tombol-gelap w-full" disabled={mengirim || !isian.login || !isian.password}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {mengirim ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Belum punya akun?{' '}
            <Link to="/daftar" className="font-semibold text-primer hover:underline">
              Daftar sebagai anggota
            </Link>
          </p>

          {/* Bantuan saat pengembangan. Hapus blok ini sebelum aplikasi dipakai sungguhan. */}
          {import.meta.env.DEV && (
            <div className="mt-8 rounded-lg bg-panel p-4 text-xs text-slate-600">
              <p className="font-semibold text-gelap">Akun contoh (dari seeder)</p>
              <p className="mt-1">
                Username: <code>anggota</code>, <code>petugas</code>, atau <code>kepala</code>
              </p>
              <p>
                Kata sandi: <code>password</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

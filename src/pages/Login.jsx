import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import logoNavy from '../assets/logo-navy.png'
import logoPutih from '../assets/logo-putih.png'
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
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Panel kiri: logo + satu kalimat. Cahaya biru/kuning tipis mengambil warna logo. */}
      <div
        className="hidden flex-col bg-gelap p-16 lg:flex"
        style={{
          backgroundImage:
            'radial-gradient(70% 55% at 90% 0%, rgba(33,112,228,0.32), transparent 65%), radial-gradient(50% 40% at 0% 100%, rgba(232,166,60,0.10), transparent 70%)',
        }}
      >
        {/* Logo dan kalimat satu kelompok, di tengah tinggi panel, sejajar dengan form di kanan */}
        <div className="my-auto">
          <img src={logoPutih} alt="SIPERPU" className="h-28 w-auto" />
          <p className="mt-8 max-w-xs font-judul text-xl font-light leading-relaxed text-white/80">
            Cari buku, pinjam, dan pantau pinjaman Anda dari satu tempat.
          </p>
        </div>
      </div>

      {/* Panel kanan: form login */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Layar kecil tidak punya panel kiri, jadi logo tampil di sini */}
          <img src={logoNavy} alt="SIPERPU" className="mb-8 h-20 w-auto lg:hidden" />
          <h1 className="text-2xl font-semibold">Masuk</h1>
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
        </div>
      </div>
    </div>
  )
}
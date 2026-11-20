import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import PesanError from '../components/PesanError.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { bacaError } from '../lib/api.js'

const KOSONG = {
  nama: '',
  jenis_kelamin: 'L',
  alamat: '',
  no_telp: '',
  email: '',
  username: '',
  password: '',
  password_confirmation: '',
}

/**
 * Pendaftaran mandiri anggota (SRS Proses 2).
 */
export default function Daftar() {
  const { pengguna, memuat, daftar } = useAuth()
  const navigate = useNavigate()
  const [isian, setIsian] = useState(KOSONG)
  const [error, setError] = useState('')
  const [perKolom, setPerKolom] = useState({})
  const [mengirim, setMengirim] = useState(false)

  if (!memuat && pengguna) return <Navigate to={`/${pengguna.role}`} replace />

  const ubah = (e) => setIsian((s) => ({ ...s, [e.target.name]: e.target.value }))

  async function kirim(e) {
    e.preventDefault()
    setError('')
    setPerKolom({})
    setMengirim(true)
    try {
      await daftar(isian)
      navigate('/anggota', { replace: true })
    } catch (err) {
      const hasil = bacaError(err)
      setPerKolom(hasil.perKolom)
      setError(Object.keys(hasil.perKolom).length ? 'Periksa kembali isian yang ditandai.' : hasil.pesan)
    } finally {
      setMengirim(false)
    }
  }

  // Satu kolom isian beserta pesan validasinya.
  const kolom = (nama, label, props = {}) => (
    <div className={props.lebar ? 'sm:col-span-2' : ''}>
      <label htmlFor={nama} className="label">
        {label}
      </label>
      <input
        id={nama}
        name={nama}
        className={`input ${perKolom[nama] ? 'border-bahaya' : ''}`}
        value={isian[nama]}
        onChange={ubah}
        required
        aria-invalid={Boolean(perKolom[nama])}
        aria-describedby={perKolom[nama] ? `${nama}-error` : undefined}
        type={props.type || 'text'}
        autoComplete={props.autoComplete}
        maxLength={props.maxLength}
      />
      {perKolom[nama] && (
        <p id={`${nama}-error`} className="mt-1 text-xs text-bahaya">
          {perKolom[nama]}
        </p>
      )}
    </div>
  )

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="kartu w-full max-w-2xl p-8">
        <h1 className="text-3xl font-bold">Daftar Anggota</h1>
        <p className="mt-1 text-sm text-slate-600">Isi data diri untuk membuat akun anggota perpustakaan.</p>

        <form onSubmit={kirim} className="mt-6 space-y-5" noValidate>
          <PesanError>{error}</PesanError>

          <div className="grid gap-4 sm:grid-cols-2">
            {kolom('nama', 'Nama lengkap', { lebar: true, autoComplete: 'name', maxLength: 100 })}

            <div>
              <label htmlFor="jenis_kelamin" className="label">
                Jenis kelamin
              </label>
              <select id="jenis_kelamin" name="jenis_kelamin" className="input" value={isian.jenis_kelamin} onChange={ubah}>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            {kolom('no_telp', 'Nomor telepon', { type: 'tel', autoComplete: 'tel', maxLength: 15 })}

            {kolom('alamat', 'Alamat', { lebar: true, autoComplete: 'street-address', maxLength: 255 })}
            {kolom('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 100 })}
            {kolom('username', 'Username', { autoComplete: 'username', maxLength: 50 })}
            {kolom('password', 'Kata sandi (minimal 8 karakter)', { type: 'password', autoComplete: 'new-password' })}
            {kolom('password_confirmation', 'Ulangi kata sandi', { type: 'password', autoComplete: 'new-password' })}
          </div>

          <button type="submit" className="tombol-gelap w-full" disabled={mengirim}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {mengirim ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-primer hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LencanaStatusSumbangan from '../../components/LencanaStatusSumbangan.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal } from '../../lib/format.js'

const KOSONG = { judul: '', pengarang: '', jumlah: 1 }

/**
 * Sumbangan buku dari anggota (SRS Proses 11). Pengajuan online tetap harus
 * diverifikasi petugas saat bukunya diserahkan; baru setelah itu masuk katalog.
 */
export default function Sumbangan() {
  const [daftar, setDaftar] = useState(null)
  const [isian, setIsian] = useState(KOSONG)
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState({ pesan: '', perKolom: {} })
  const [sukses, setSukses] = useState('')
  const [errorDaftar, setErrorDaftar] = useState('')

  const muat = () =>
    api
      .get('/anggota/sumbangan')
      .then((res) => setDaftar(res.data.data))
      .catch((err) => setErrorDaftar(bacaError(err).pesan))

  useEffect(() => {
    muat()
  }, [])

  const ubah = (nama) => (e) => setIsian({ ...isian, [nama]: e.target.value })

  const kirim = async (e) => {
    e.preventDefault()
    setMenyimpan(true)
    setError({ pesan: '', perKolom: {} })
    setSukses('')
    try {
      const res = await api.post('/anggota/sumbangan', { ...isian, jumlah: Number(isian.jumlah) })
      setSukses(res.data.message)
      setIsian(KOSONG)
      await muat()
    } catch (err) {
      setError(bacaError(err))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sumbangan Buku</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ajukan di sini, lalu serahkan bukunya ke petugas. Buku masuk katalog setelah diverifikasi.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        <form onSubmit={kirim} className="kartu space-y-4 p-5">
          <h2 className="text-lg font-bold">Ajukan sumbangan</h2>
          <div>
            <label className="label" htmlFor="sb-judul">
              Judul buku
            </label>
            <input id="sb-judul" className="input" maxLength={200} value={isian.judul} onChange={ubah('judul')} required />
            {error.perKolom.judul && <p className="mt-1 text-xs text-bahaya">{error.perKolom.judul}</p>}
          </div>
          <div>
            <label className="label" htmlFor="sb-pengarang">
              Pengarang
            </label>
            <input id="sb-pengarang" className="input" maxLength={100} value={isian.pengarang} onChange={ubah('pengarang')} required />
            {error.perKolom.pengarang && <p className="mt-1 text-xs text-bahaya">{error.perKolom.pengarang}</p>}
          </div>
          <div className="max-w-32">
            <label className="label" htmlFor="sb-jumlah">
              Jumlah
            </label>
            <input id="sb-jumlah" type="number" className="input" min={1} max={50} value={isian.jumlah} onChange={ubah('jumlah')} required />
            {error.perKolom.jumlah && <p className="mt-1 text-xs text-bahaya">{error.perKolom.jumlah}</p>}
          </div>
          <PesanError>{error.pesan}</PesanError>
          <PesanSukses>{sukses}</PesanSukses>
          <button type="submit" className="tombol-gelap w-full" disabled={menyimpan}>
            {menyimpan ? 'Mengirim...' : 'Ajukan sumbangan'}
          </button>
        </form>

        <section className="space-y-4">
          <h2 className="text-lg font-bold">Riwayat sumbangan saya</h2>
          <PesanError>{errorDaftar}</PesanError>
          {!daftar && !errorDaftar && <Memuat />}
          {daftar && daftar.length === 0 && <div className="kartu p-6 text-center text-sm text-slate-600">Anda belum pernah menyumbang buku.</div>}
          {daftar && daftar.length > 0 && (
            <ul className="space-y-3">
              {daftar.map((s) => (
                <li key={s.id_sumbangan} className="kartu p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-judul text-lg font-bold text-gelap">{s.judul}</p>
                      <p className="text-sm text-slate-600">
                        {s.pengarang} • {s.jumlah} eksemplar • {tanggal(s.tgl_sumbangan)}
                      </p>
                    </div>
                    <LencanaStatusSumbangan status={s.status} />
                  </div>
                  {s.status === 'disetujui' && s.id_buku && (
                    <p className="mt-2 text-sm">
                      <Link to={`/anggota/buku/${s.id_buku}`} className="font-semibold text-primer hover:underline">
                        Lihat di katalog
                      </Link>
                    </p>
                  )}
                  {s.status === 'ditolak' && <p className="mt-2 text-sm text-slate-600">Alasan: {s.alasan_penolakan || '-'}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

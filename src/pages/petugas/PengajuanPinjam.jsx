import { Check, ClipboardCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal } from '../../lib/format.js'

/**
 * Verifikasi pengajuan pinjam dari anggota (SRS Proses 5).
 * Setujui: buku tercatat dipinjam mulai hari ini. Tolak: wajib mengisi alasan.
 */
export default function PengajuanPinjam() {
  const [daftar, setDaftar] = useState(null)
  const [acuan, setAcuan] = useState(null)
  const [lama, setLama] = useState({}) // lama pinjam yang dipilih per id_peminjaman
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [diproses, setDiproses] = useState(null) // id_peminjaman yang sedang dikirim
  const [ditolak, setDitolak] = useState(null) // pengajuan yang dialog tolaknya terbuka
  const [alasan, setAlasan] = useState('')
  const [errorTolak, setErrorTolak] = useState('')

  const muat = () =>
    api
      .get('/petugas/peminjaman', { params: { status: 'diajukan', per_page: 50 } })
      .then((res) => setDaftar(res.data.data))
      .catch((err) => setError(bacaError(err).pesan))

  useEffect(() => {
    muat()
    api.get('/petugas/sirkulasi/acuan').then((res) => setAcuan(res.data)).catch(() => {})
  }, [])

  const setujui = async (p) => {
    setDiproses(p.id_peminjaman)
    setError('')
    setSukses('')
    try {
      const res = await api.post(`/petugas/peminjaman/${p.id_peminjaman}/setujui`, {
        lama_pinjam: lama[p.id_peminjaman] ?? acuan?.lama_pinjam_hari,
      })
      setSukses(`${res.data.message} Jatuh tempo ${tanggal(res.data.peminjaman.tgl_jatuh_tempo)}.`)
      await muat()
    } catch (err) {
      setError(bacaError(err).pesan)
    } finally {
      setDiproses(null)
    }
  }

  const bukaTolak = (p) => {
    setDitolak(p)
    setAlasan('')
    setErrorTolak('')
  }

  const tolak = async (e) => {
    e.preventDefault()
    setDiproses(ditolak.id_peminjaman)
    setErrorTolak('')
    setSukses('')
    try {
      const res = await api.post(`/petugas/peminjaman/${ditolak.id_peminjaman}/tolak`, { alasan_penolakan: alasan })
      setSukses(res.data.message)
      setDitolak(null)
      await muat()
    } catch (err) {
      setErrorTolak(bacaError(err).pesan)
    } finally {
      setDiproses(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pengajuan Pinjam</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pengajuan dari anggota yang menunggu verifikasi, diurutkan dari yang paling lama menunggu.
        </p>
      </div>

      <PesanError>{error}</PesanError>
      <PesanSukses>{sukses}</PesanSukses>

      {!daftar && !error && <Memuat />}

      {daftar && daftar.length === 0 && (
        <div className="kartu p-8 text-center">
          <ClipboardCheck className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm text-slate-600">Tidak ada pengajuan yang menunggu verifikasi.</p>
        </div>
      )}

      {daftar && daftar.length > 0 && (
        <ul className="space-y-4">
          {daftar.map((p) => (
            <li key={p.id_peminjaman} className="kartu p-5">
              <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {p.anggota?.no_anggota} • diajukan {tanggal(p.created_at)}
                  </p>
                  <p className="mt-1 font-semibold text-gelap">{p.anggota?.pengguna?.nama}</p>
                  {p.eksemplar.map((e) => (
                    <p key={e.id_eksemplar} className="mt-1 text-sm text-slate-600">
                      <span className="font-judul text-base font-bold text-gelap">{e.buku?.judul}</span> •{' '}
                      <span className="font-mono text-xs">{e.kode_barcode}</span>
                    </p>
                  ))}
                </div>

                <div className="flex flex-wrap items-end gap-2">
                  <div>
                    <label className="label" htmlFor={`lama-${p.id_peminjaman}`}>
                      Lama pinjam
                    </label>
                    <select
                      id={`lama-${p.id_peminjaman}`}
                      className="input w-28"
                      value={lama[p.id_peminjaman] ?? acuan?.lama_pinjam_hari ?? 14}
                      onChange={(e) => setLama({ ...lama, [p.id_peminjaman]: Number(e.target.value) })}
                    >
                      {(acuan?.pilihan_lama_pinjam ?? [14]).map((h) => (
                        <option key={h} value={h}>
                          {h} hari
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="button" className="tombol-gelap" onClick={() => setujui(p)} disabled={diproses !== null}>
                    <Check className="h-4 w-4" aria-hidden="true" /> Setujui
                  </button>
                  <button type="button" className="tombol-garis" onClick={() => bukaTolak(p)} disabled={diproses !== null}>
                    <X className="h-4 w-4" aria-hidden="true" /> Tolak
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {ditolak && (
        <Dialog judul="Tolak pengajuan" onTutup={() => setDitolak(null)}>
          <form onSubmit={tolak} className="space-y-4">
            <p className="text-sm text-slate-600">
              Pengajuan <span className="font-semibold text-gelap">{ditolak.anggota?.pengguna?.nama}</span> untuk{' '}
              <span className="font-semibold text-gelap">{ditolak.eksemplar[0]?.buku?.judul}</span> akan ditolak dan
              eksemplarnya dilepas kembali.
            </p>
            <div>
              <label className="label" htmlFor="alasan">
                Alasan penolakan
              </label>
              <textarea
                id="alasan"
                className="input"
                rows={3}
                maxLength={255}
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                required
                autoFocus
              />
            </div>
            <PesanError>{errorTolak}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setDitolak(null)}>
                Batal
              </button>
              <button type="submit" className="tombol-gelap" disabled={diproses !== null}>
                {diproses !== null ? 'Menyimpan...' : 'Tolak pengajuan'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  )
}

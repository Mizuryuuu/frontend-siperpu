import { ChevronLeft, ChevronRight, HandHelping, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import LencanaStatusReservasi from '../../components/LencanaStatusReservasi.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal, tanggalJam } from '../../lib/format.js'

const FILTER = [
  { kunci: 'aktif', label: 'Berjalan' },
  { kunci: 'selesai', label: 'Selesai' },
  { kunci: 'kedaluwarsa', label: 'Kedaluwarsa' },
  { kunci: 'semua', label: 'Semua' },
]

/**
 * Antrean reservasi semua anggota. Buku yang kembali otomatis ditahan untuk
 * antrean pertama; di sini petugas menyerahkannya (reservasi selesai dan
 * menjadi peminjaman). Yang lewat batas ambil kedaluwarsa otomatis.
 */
export default function Reservasi() {
  const [status, setStatus] = useState('aktif')
  const [kataKunci, setKataKunci] = useState('')
  const [q, setQ] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [hasil, setHasil] = useState(null)
  const [acuan, setAcuan] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')

  const [diserahkan, setDiserahkan] = useState(null) // reservasi yang dialognya terbuka
  const [lama, setLama] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [errorDialog, setErrorDialog] = useState('')

  useEffect(() => {
    api.get('/petugas/sirkulasi/acuan').then((res) => setAcuan(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    const jeda = setTimeout(() => {
      setQ(kataKunci.trim())
      setHalaman(1)
    }, 350)
    return () => clearTimeout(jeda)
  }, [kataKunci])

  const muat = () =>
    api
      .get('/petugas/reservasi', { params: { status, q, page: halaman } })
      .then((res) => setHasil(res.data))
      .catch((err) => setError(bacaError(err).pesan))

  useEffect(() => {
    setError('')
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, halaman])

  const buka = (r) => {
    setDiserahkan(r)
    setLama(null)
    setErrorDialog('')
  }

  const lamaDipakai = lama ?? acuan?.lama_pinjam_hari ?? 14

  const serahkan = async (e) => {
    e.preventDefault()
    setMenyimpan(true)
    setErrorDialog('')
    setSukses('')
    try {
      const res = await api.post(`/petugas/reservasi/${diserahkan.id_reservasi}/selesai`, { lama_pinjam: lamaDipakai })
      setSukses(`${res.data.message} Jatuh tempo ${tanggal(res.data.peminjaman.tgl_jatuh_tempo)}.`)
      setDiserahkan(null)
      await muat()
    } catch (err) {
      setErrorDialog(bacaError(err).pesan)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reservasi</h1>
        <p className="mt-1 text-sm text-slate-600">
          Buku yang dikembalikan otomatis ditahan untuk antrean pertama. Serahkan saat anggota datang mengambil.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            className="input pl-9"
            placeholder="Cari anggota atau judul buku..."
            aria-label="Cari reservasi"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2" role="tablist">
          {FILTER.map((f) => (
            <button
              key={f.kunci}
              type="button"
              role="tab"
              aria-selected={status === f.kunci}
              onClick={() => {
                setStatus(f.kunci)
                setHalaman(1)
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                status === f.kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <PesanError>{error}</PesanError>
      <PesanSukses>{sukses}</PesanSukses>

      {!hasil && !error && <Memuat />}

      {hasil && (
        <div className="kartu overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Anggota</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Buku</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Direservasi</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((r) => (
                  <tr key={r.id_reservasi} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gelap">{r.anggota?.pengguna?.nama}</p>
                      <p className="text-xs text-slate-500">
                        {r.anggota?.no_anggota}
                        {r.anggota?.pengguna?.no_telp && ` • ${r.anggota.pengguna.no_telp}`}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p>{r.buku?.judul}</p>
                      {r.eksemplar && <p className="font-mono text-xs text-slate-500">{r.eksemplar.kode_barcode}</p>}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">{tanggal(r.tgl_reservasi)}</td>
                    <td className="px-5 py-3">
                      <LencanaStatusReservasi status={r.status} />
                      {r.status === 'mengantre' && <p className="mt-1 text-xs text-slate-500">Antrean nomor {r.posisi_antrean}</p>}
                      {r.status === 'siap_diambil' && (
                        <p className="mt-1 whitespace-nowrap text-xs text-slate-500">Batas ambil {tanggalJam(r.batas_ambil)}</p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {r.status === 'siap_diambil' && (
                        <button type="button" className="tombol-gelap whitespace-nowrap" onClick={() => buka(r)}>
                          <HandHelping className="h-4 w-4" aria-hidden="true" /> Serahkan
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {hasil.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      {q ? 'Tidak ada reservasi yang cocok.' : 'Tidak ada reservasi.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {hasil.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
              <button type="button" className="tombol-garis" disabled={halaman <= 1} onClick={() => setHalaman(halaman - 1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Sebelumnya
              </button>
              <span className="text-slate-600">
                Halaman {hasil.current_page} dari {hasil.last_page}
              </span>
              <button type="button" className="tombol-garis" disabled={halaman >= hasil.last_page} onClick={() => setHalaman(halaman + 1)}>
                Selanjutnya <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {diserahkan && (
        <Dialog judul="Serahkan buku reservasi" onTutup={() => setDiserahkan(null)}>
          <form onSubmit={serahkan} className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-gelap">{diserahkan.buku?.judul}</span>{' '}
              <span className="font-mono text-xs">({diserahkan.eksemplar?.kode_barcode})</span> diserahkan kepada{' '}
              <span className="font-semibold text-gelap">{diserahkan.anggota?.pengguna?.nama}</span> dan dicatat sebagai
              peminjaman mulai hari ini.
            </p>

            <div>
              <span className="label">Lama pinjam</span>
              <div className="flex gap-2">
                {(acuan?.pilihan_lama_pinjam ?? [14]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={lamaDipakai === h}
                    onClick={() => setLama(h)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                      lamaDipakai === h ? 'border-gelap bg-gelap text-white' : 'border-slate-300 bg-white text-gelap hover:bg-slate-50'
                    }`}
                  >
                    {h} hari
                  </button>
                ))}
              </div>
            </div>

            <PesanError>{errorDialog}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setDiserahkan(null)}>
                Batal
              </button>
              <button type="submit" className="tombol-gelap" disabled={menyimpan}>
                {menyimpan ? 'Menyimpan...' : 'Serahkan buku'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  )
}

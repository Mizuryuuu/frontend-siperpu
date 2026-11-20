import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../../components/Dialog.jsx'
import LencanaStatusPinjam from '../../../components/LencanaStatusPinjam.jsx'
import Memuat from '../../../components/Memuat.jsx'
import PesanError from '../../../components/PesanError.jsx'
import PesanSukses from '../../../components/PesanSukses.jsx'
import api, { bacaError } from '../../../lib/api.js'
import { rupiah, tanggal } from '../../../lib/format.js'

const KONDISI = [
  { nilai: 'baik', label: 'Baik' },
  { nilai: 'rusak', label: 'Rusak' },
  { nilai: 'hilang', label: 'Hilang' },
]

/**
 * Pengembalian buku (SRS Proses 8 dan 9): daftar pinjaman yang sedang
 * berjalan, lalu petugas mencatat kondisi tiap buku. Denda dihitung server;
 * angka di dialog hanya perkiraan dari tarif yang sama.
 */
export default function Pengembalian({ acuan }) {
  const [kataKunci, setKataKunci] = useState('')
  const [q, setQ] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')

  const [dipilih, setDipilih] = useState(null) // pinjaman yang dialognya terbuka
  const [kondisi, setKondisi] = useState({}) // kondisi per id_eksemplar
  const [menyimpan, setMenyimpan] = useState(false)
  const [errorDialog, setErrorDialog] = useState('')

  useEffect(() => {
    const jeda = setTimeout(() => {
      setQ(kataKunci.trim())
      setHalaman(1)
    }, 350)
    return () => clearTimeout(jeda)
  }, [kataKunci])

  const muat = () =>
    api
      .get('/petugas/peminjaman', { params: { status: 'berjalan', q, page: halaman } })
      .then((res) => setHasil(res.data))
      .catch((err) => setError(bacaError(err).pesan))

  useEffect(() => {
    setError('')
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, halaman])

  const buka = (p) => {
    setDipilih(p)
    setKondisi(Object.fromEntries(p.eksemplar.map((e) => [e.id_eksemplar, 'baik'])))
    setErrorDialog('')
  }

  // Perkiraan denda dengan rumus yang sama dengan server.
  const perkiraan = (p) => {
    const tarif = acuan?.tarif ?? {}
    return p.eksemplar.reduce((total, e) => {
      const telat = p.hari_terlambat * (tarif.terlambat ?? 0)
      const k = kondisi[e.id_eksemplar]
      return total + telat + (k === 'baik' ? 0 : tarif[k] ?? 0)
    }, 0)
  }

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true)
    setErrorDialog('')
    setSukses('')
    try {
      const res = await api.post(`/petugas/peminjaman/${dipilih.id_peminjaman}/kembalikan`, {
        eksemplar: Object.entries(kondisi).map(([id, k]) => ({ id_eksemplar: Number(id), kondisi: k })),
      })
      const denda = res.data.denda
      setSukses(denda ? `${res.data.message} Total denda ${rupiah(denda.total_denda)} (belum lunas).` : res.data.message)
      setDipilih(null)
      await muat()
    } catch (err) {
      setErrorDialog(bacaError(err).pesan)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          type="search"
          className="input pl-9"
          placeholder="Cari nama anggota, nomor anggota, barcode, atau judul..."
          aria-label="Cari pinjaman"
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
        />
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
                  <th scope="col" className="px-5 py-3 font-semibold">Jatuh tempo</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((p) => (
                  <tr key={p.id_peminjaman} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gelap">{p.anggota?.pengguna?.nama}</p>
                      <p className="text-xs text-slate-500">{p.anggota?.no_anggota}</p>
                    </td>
                    <td className="px-5 py-3">
                      {p.eksemplar.map((e) => (
                        <p key={e.id_eksemplar}>
                          {e.buku?.judul} <span className="font-mono text-xs text-slate-500">{e.kode_barcode}</span>
                        </p>
                      ))}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {tanggal(p.tgl_jatuh_tempo)}
                      {p.hari_terlambat > 0 && <p className="text-xs font-semibold text-bahaya">Terlambat {p.hari_terlambat} hari</p>}
                    </td>
                    <td className="px-5 py-3">
                      <LencanaStatusPinjam status={p.status_pinjam} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button type="button" className="tombol-garis whitespace-nowrap" onClick={() => buka(p)}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Kembalikan
                      </button>
                    </td>
                  </tr>
                ))}
                {hasil.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      {q ? 'Tidak ada pinjaman berjalan yang cocok.' : 'Tidak ada buku yang sedang dipinjam.'}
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

      {dipilih && (
        <Dialog judul="Proses pengembalian" onTutup={() => setDipilih(null)}>
          <form onSubmit={simpan} className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-gelap">{dipilih.anggota?.pengguna?.nama}</span> ({dipilih.anggota?.no_anggota}),
              jatuh tempo {tanggal(dipilih.tgl_jatuh_tempo)}.
              {dipilih.hari_terlambat > 0 && (
                <span className="font-semibold text-bahaya"> Terlambat {dipilih.hari_terlambat} hari.</span>
              )}
            </p>

            <ul className="space-y-3">
              {dipilih.eksemplar.map((e) => (
                <li key={e.id_eksemplar} className="flex items-center justify-between gap-3 rounded-lg bg-panel p-3">
                  <div>
                    <p className="text-sm font-semibold text-gelap">{e.buku?.judul}</p>
                    <p className="font-mono text-xs text-slate-500">{e.kode_barcode}</p>
                  </div>
                  <select
                    className="input w-28"
                    aria-label={`Kondisi ${e.buku?.judul}`}
                    value={kondisi[e.id_eksemplar]}
                    onChange={(ev) => setKondisi({ ...kondisi, [e.id_eksemplar]: ev.target.value })}
                  >
                    {KONDISI.map((k) => (
                      <option key={k.nilai} value={k.nilai}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
              <span className="text-sm text-slate-600">Perkiraan denda</span>
              <span className={`font-judul text-xl font-bold ${perkiraan(dipilih) > 0 ? 'text-bahaya' : 'text-sukses'}`}>
                {rupiah(perkiraan(dipilih))}
              </span>
            </div>

            <PesanError>{errorDialog}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setDipilih(null)}>
                Batal
              </button>
              <button type="submit" className="tombol-gelap" disabled={menyimpan}>
                {menyimpan ? 'Menyimpan...' : 'Catat pengembalian'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  )
}

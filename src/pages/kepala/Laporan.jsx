import { useEffect, useState } from 'react'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'

const JENIS = { buku: 'Buku', anggota: 'Anggota', peminjaman: 'Peminjaman', denda: 'Denda' }

const rapi = (k) => k.replaceAll('_', ' ').replace(/^./, (h) => h.toUpperCase())

// Menampilkan rekap dari backend: angka, daftar {nama: jumlah}, atau daftar baris.
function Nilai({ v }) {
  if (v === null || typeof v !== 'object') return String(v ?? '-')
  const baris = Array.isArray(v) ? v : Object.entries(v).map(([nama, jumlah]) => ({ nama, jumlah }))
  if (!baris.length) return 'Tidak ada data'
  const kolom = Object.keys(baris[0]).filter((k) => !k.startsWith('id_'))
  return (
    <table className="w-full text-left">
      <thead><tr>{kolom.map((k) => <th key={k} className="border-b p-1">{rapi(k)}</th>)}</tr></thead>
      <tbody>{baris.map((b, i) => <tr key={i}>{kolom.map((k) => <td key={k} className="border-b p-1">{b[k]}</td>)}</tr>)}</tbody>
    </table>
  )
}

export default function LaporanKepala() {
  const [filter, setFilter] = useState({ jenis: '', dari: '', sampai: '' })
  const [daftar, setDaftar] = useState([])
  const [isi, setIsi] = useState(null)
  const [error, setError] = useState('')

  const jalankan = (janji) => {
    setError('')
    return janji.catch((err) => setError(bacaError(err).pesan))
  }

  useEffect(() => {
    jalankan(api.get('/kepala/laporan', { params: { ...filter, per_page: 50 } }).then((r) => setDaftar(r.data.data)))
  }, [filter])

  const buka = (id) => jalankan(api.get(`/kepala/laporan/${id}`).then((r) => setIsi(r.data)))
  const unduh = () =>
    jalankan(api.get(`/kepala/laporan/${isi.id_laporan}/pdf`, { responseType: 'blob' }).then((r) => {
      const url = URL.createObjectURL(r.data)
      const a = Object.assign(document.createElement('a'), { href: url, download: `laporan-${isi.jenis_laporan}-${isi.id_laporan}.pdf` })
      a.click()
      URL.revokeObjectURL(url)
    }))
  const ubah = (kunci, nilai) => setFilter({ ...filter, [kunci]: nilai })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Laporan</h1>
        <p className="mt-1 text-sm text-slate-600">Baca dan unduh laporan perpustakaan per jenis dan periode.</p>
      </div>
      <PesanError>{error}</PesanError>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-wrap gap-2">
          {[['', 'Semua'], ...Object.entries(JENIS)].map(([kunci, label]) => (
            <button key={kunci} type="button" onClick={() => ubah('jenis', kunci)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${filter.jenis === kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'}`}>
              {label}
            </button>
          ))}
        </div>
        <label className="label">Dari<input type="date" className="input" value={filter.dari} onChange={(e) => ubah('dari', e.target.value)} /></label>
        <label className="label">Sampai<input type="date" className="input" value={filter.sampai} onChange={(e) => ubah('sampai', e.target.value)} /></label>
      </div>

      {isi && (
        <div className="kartu overflow-x-auto p-5">
          <h2 className="text-lg font-bold">Laporan {JENIS[isi.jenis_laporan]}</h2>
          <p className="mb-3 text-sm text-slate-600">Periode {String(isi.periode_awal).slice(0, 10)} s.d. {String(isi.periode_akhir).slice(0, 10)}</p>
          <table className="w-full text-left text-sm">
            <tbody>{Object.entries(isi.isi).map(([k, v]) => <tr key={k}><th className="border-b p-2 align-top">{rapi(k)}</th><td className="border-b p-2"><Nilai v={v} /></td></tr>)}</tbody>
          </table>
          <div className="mt-4 flex gap-2">
            <button type="button" className="tombol-gelap" onClick={unduh}>Unduh PDF</button>
            <button type="button" className="tombol-garis" onClick={() => setIsi(null)}>Tutup</button>
          </div>
        </div>
      )}

      <div className="kartu overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
            <tr>{['Jenis', 'Periode', 'Dibuat oleh', ''].map((k) => <th key={k} className="px-5 py-3 font-semibold">{k}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {daftar.map((l) => (
              <tr key={l.id_laporan}>
                <td className="px-5 py-3 font-semibold text-gelap">{JENIS[l.jenis_laporan]}</td>
                <td className="px-5 py-3">{String(l.periode_awal).slice(0, 10)} s.d. {String(l.periode_akhir).slice(0, 10)}</td>
                <td className="px-5 py-3">{l.petugas?.pengguna?.nama || 'Kepala'} ({String(l.tgl_dibuat).slice(0, 10)})</td>
                <td className="px-5 py-3 text-right"><button type="button" className="tombol-gelap" onClick={() => buka(l.id_laporan)}>Buka</button></td>
              </tr>
            ))}
            {!daftar.length && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">Belum ada laporan.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

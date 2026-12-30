import { useEffect, useState } from 'react'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'

const JENIS = { buku: 'Buku', anggota: 'Anggota', peminjaman: 'Peminjaman', denda: 'Denda' }
const hariIni = new Date().toLocaleDateString('en-CA')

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

export default function Laporan() {
  const [form, setForm] = useState({ jenis_laporan: 'peminjaman', periode_awal: hariIni.slice(0, 8) + '01', periode_akhir: hariIni })
  const [daftar, setDaftar] = useState([])
  const [isi, setIsi] = useState(null)
  const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [filter, setFilter] = useState('')
  const tampil = daftar.filter((l) => !filter || l.jenis_laporan === filter)

  async function jalankan(aksi) {
    setError('')
    setSibuk(true)
    try {
      await aksi()
    } catch (err) {
      const { pesan, perKolom } = bacaError(err)
      setError(Object.values(perKolom)[0] || pesan)
    }
    setSibuk(false)
  }

  const muat = async () => setDaftar((await api.get('/petugas/laporan', { params: { per_page: 50 } })).data.data)
  const buka = async (id) => setIsi((await api.get(`/petugas/laporan/${id}`)).data)
  useEffect(() => { jalankan(muat) }, [])

  function buat(e) {
    e.preventDefault()
    jalankan(async () => {
      const { data } = await api.post('/petugas/laporan', form)
      await muat()
      setIsi(data.laporan)
    })
  }

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div className="space-y-6">
      <style>{'@media print { body * { visibility: hidden } #cetak, #cetak * { visibility: visible } #cetak { position: absolute; inset: 0 0 auto 0 } }'}</style>
      <div>
        <h1 className="text-2xl font-bold">Laporan</h1>
        <p className="mt-1 text-sm text-slate-600">Buat laporan per periode, lalu cetak atau simpan sebagai PDF.</p>
      </div>
      <PesanError>{error}</PesanError>

      <form onSubmit={buat} className="kartu grid gap-4 p-5 sm:grid-cols-4 sm:items-end">
        <label className="label">Jenis laporan
          <select name="jenis_laporan" className="input" value={form.jenis_laporan} onChange={ubah}>
            {Object.entries(JENIS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="label">Dari tanggal
          <input type="date" name="periode_awal" required className="input" value={form.periode_awal} onChange={ubah} />
        </label>
        <label className="label">Sampai tanggal
          <input type="date" name="periode_akhir" required min={form.periode_awal} className="input" value={form.periode_akhir} onChange={ubah} />
        </label>
        <button className="tombol-primer" disabled={sibuk}>Buat laporan</button>
      </form>

      {isi && (
        <div className="kartu overflow-x-auto p-5" id="cetak">
          <h2 className="text-lg font-bold">Laporan {JENIS[isi.jenis_laporan]}</h2>
          <p className="mb-3 text-sm text-slate-600">Periode {isi.periode_awal} s.d. {isi.periode_akhir}</p>
          <table className="w-full text-left text-sm">
            <tbody>{Object.entries(isi.isi).map(([k, v]) => <tr key={k}><th className="border-b p-2 align-top">{rapi(k)}</th><td className="border-b p-2"><Nilai v={v} /></td></tr>)}</tbody>
          </table>
          <button type="button" className="tombol-garis mt-4 print:hidden" onClick={() => window.print()}>Cetak / simpan PDF</button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[['', 'Semua'], ...Object.entries(JENIS)].map(([kunci, label]) => (
          <button key={kunci} type="button" onClick={() => setFilter(kunci)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${filter === kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="kartu overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
              <tr>{['Jenis', 'Periode', 'Dibuat', ''].map((k) => <th key={k} className="px-5 py-3 font-semibold">{k}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.map((l) => (
                <tr key={l.id_laporan}>
                  <td className="px-5 py-3 font-semibold text-gelap">{JENIS[l.jenis_laporan]}</td>
                  <td className="px-5 py-3">{l.periode_awal} s.d. {l.periode_akhir}</td>
                  <td className="px-5 py-3">{l.tgl_dibuat}</td>
                  <td className="px-5 py-3 text-right"><button type="button" className="tombol-gelap" onClick={() => jalankan(() => buka(l.id_laporan))}>Buka</button></td>
                </tr>
              ))}
              {!tampil.length && <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">Belum ada laporan.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

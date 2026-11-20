import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import KartuBuku from '../../components/KartuBuku.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import api, { bacaError } from '../../lib/api.js'
import { rupiah } from '../../lib/format.js'
import DialogBuku from '../petugas/buku/DialogBuku.jsx'

/**
 * Katalog buku (SRS Proses 4). Dipakai oleh anggota (halaman utama)
 * dan petugas (menu Katalog & Inventaris, sekaligus tempat menambah buku).
 */
export default function Katalog() {
  const { pengguna } = useAuth()
  const anggota = pengguna.role === 'anggota'
  const navigate = useNavigate()
  const [tambah, setTambah] = useState(false) // dialog tambah buku (petugas)

  const [kataKunci, setKataKunci] = useState('')
  const [q, setQ] = useState('') // kata kunci yang benar-benar dikirim (setelah jeda mengetik)
  const [kategori, setKategori] = useState('')
  const [hanyaTersedia, setHanyaTersedia] = useState(false)
  const [halaman, setHalaman] = useState(1)

  const [daftarKategori, setDaftarKategori] = useState([])
  const [hasil, setHasil] = useState(null)
  const [ringkasan, setRingkasan] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

  // Data yang cukup diambil sekali.
  useEffect(() => {
    api.get('/buku/kategori').then((res) => setDaftarKategori(res.data)).catch(() => {})
    if (anggota) api.get('/anggota/ringkasan').then((res) => setRingkasan(res.data)).catch(() => {})
  }, [anggota])

  // Tunggu 350 ms setelah pengguna berhenti mengetik sebelum mencari.
  useEffect(() => {
    const jeda = setTimeout(() => {
      setQ(kataKunci.trim())
      setHalaman(1)
    }, 350)
    return () => clearTimeout(jeda)
  }, [kataKunci])

  // Ambil daftar buku setiap kali filter atau halaman berubah.
  useEffect(() => {
    let batal = false
    setMemuat(true)
    setError('')
    api
      .get('/buku', { params: { q, kategori, tersedia: hanyaTersedia ? 1 : undefined, page: halaman } })
      .then((res) => !batal && setHasil(res.data))
      .catch((err) => !batal && setError(bacaError(err).pesan))
      .finally(() => !batal && setMemuat(false))
    return () => {
      batal = true
    }
  }, [q, kategori, hanyaTersedia, halaman])

  const pilihKategori = (k) => {
    setKategori(k)
    setHalaman(1)
  }

  return (
    <div className="space-y-6">
      {anggota ? (
        <section className="rounded-2xl bg-gelap p-6 text-white lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="lencana bg-green-400/20 text-green-300">
                {ringkasan?.status_anggota === 'tidak_aktif' ? 'Tidak aktif' : 'Anggota aktif'}
              </span>
              <h1 className="mt-3 text-3xl font-bold text-white">Selamat datang, {pengguna.nama}</h1>
              <p className="mt-1 text-sm text-slate-300">
                Nomor anggota {pengguna.anggota?.no_anggota ?? '-'}
                {ringkasan && ` • Lama pinjam ${ringkasan.lama_pinjam_hari} hari`}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                ['Sedang dipinjam', ringkasan?.sedang_dipinjam ?? '-'],
                ['Kuota terpakai', ringkasan ? `${ringkasan.kuota_terpakai}/${ringkasan.kuota_pinjam}` : '-'],
                ['Denda tertunggak', ringkasan ? rupiah(ringkasan.denda_tertunggak) : '-'],
              ].map(([label, nilai]) => (
                <div key={label} className="rounded-xl bg-white/10 px-4 py-3">
                  <dd className="font-judul text-2xl font-bold">{nilai}</dd>
                  <dt className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Katalog &amp; Inventaris Buku</h1>
            <p className="mt-1 text-sm text-slate-600">Buka detail buku untuk mengubah data, menghapus, atau mengelola eksemplarnya.</p>
          </div>
          <button type="button" className="tombol-gelap" onClick={() => setTambah(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Tambah buku
          </button>
        </div>
      )}

      <section className="kartu p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              className="input pl-9"
              placeholder="Cari judul, pengarang, kategori, atau ISBN..."
              aria-label="Cari buku"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-gelap">
            <input
              type="checkbox"
              className="h-4 w-4 accent-primer"
              checked={hanyaTersedia}
              onChange={(e) => {
                setHanyaTersedia(e.target.checked)
                setHalaman(1)
              }}
            />
            Hanya stok tersedia
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Kategori:</span>
          {['', ...daftarKategori].map((k) => (
            <button
              key={k || 'semua'}
              type="button"
              onClick={() => pilihKategori(k)}
              aria-pressed={kategori === k}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                kategori === k ? 'bg-gelap text-white' : 'bg-panel text-slate-600 hover:bg-primer-muda'
              }`}
            >
              {k || 'Semua'}
            </button>
          ))}
          {hasil && <span className="ml-auto text-xs text-slate-500">{hasil.total} judul ditemukan</span>}
        </div>
      </section>

      <PesanError>{error}</PesanError>

      {memuat && !hasil ? (
        <Memuat teks="Memuat katalog..." />
      ) : hasil?.data.length === 0 ? (
        <div className="kartu p-10 text-center text-sm text-slate-500">
          Tidak ada buku yang cocok. Coba kata kunci lain atau hapus filter.
        </div>
      ) : (
        <div className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${memuat ? 'opacity-60' : ''}`}>
          {hasil?.data.map((buku) => (
            <KartuBuku key={buku.id_buku} buku={buku} tautan={`/${pengguna.role}/buku/${buku.id_buku}`} />
          ))}
        </div>
      )}

      {tambah && (
        <DialogBuku onTutup={() => setTambah(false)} onSelesai={(buku) => navigate(`/petugas/buku/${buku.id_buku}`)} />
      )}

      {hasil && hasil.last_page > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label="Halaman katalog">
          <button type="button" className="tombol-garis px-3 py-1.5" disabled={halaman <= 1} onClick={() => setHalaman((h) => h - 1)}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </button>
          <span className="text-sm text-slate-600">
            Halaman {hasil.current_page} dari {hasil.last_page}
          </span>
          <button
            type="button"
            className="tombol-garis px-3 py-1.5"
            disabled={halaman >= hasil.last_page}
            onClick={() => setHalaman((h) => h + 1)}
          >
            Selanjutnya
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  )
}

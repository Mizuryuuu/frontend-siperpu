import { BookOpen } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LencanaStatusPinjam from '../../components/LencanaStatusPinjam.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal } from '../../lib/format.js'

const TAB = [
  { kunci: 0, label: 'Sedang berjalan' },
  { kunci: 1, label: 'Selesai / ditolak' },
]

/**
 * Pinjaman milik anggota (SRS Proses 5): pengajuan yang menunggu verifikasi,
 * buku yang sedang dipinjam, dan yang sudah selesai.
 */
export default function PinjamanSaya() {
  const [riwayat, setRiwayat] = useState(0)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let batal = false
    setHasil(null)
    setError('')
    api
      .get('/anggota/peminjaman', { params: { riwayat } })
      .then((res) => !batal && setHasil(res.data))
      .catch((err) => !batal && setError(bacaError(err).pesan))
    return () => {
      batal = true
    }
  }, [riwayat])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Pinjaman Saya</h1>
          <p className="mt-1 text-sm text-slate-600">Pengajuan pinjam dan buku yang sedang Anda pinjam.</p>
        </div>
        {hasil && (
          <p className="rounded-lg bg-panel px-3 py-2 text-sm text-gelap">
            Kuota terpakai <span className="font-bold">{hasil.kuota_terpakai}</span> dari {hasil.kuota_pinjam} buku
          </p>
        )}
      </div>

      <div className="flex gap-2" role="tablist">
        {TAB.map((t) => (
          <button
            key={t.kunci}
            type="button"
            role="tab"
            aria-selected={riwayat === t.kunci}
            onClick={() => setRiwayat(t.kunci)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              riwayat === t.kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <PesanError>{error}</PesanError>

      {!hasil && !error && <Memuat />}

      {hasil && hasil.data.length === 0 && (
        <div className="kartu p-8 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm text-slate-600">
            {riwayat ? 'Belum ada pinjaman yang selesai.' : 'Anda tidak punya pengajuan atau pinjaman yang sedang berjalan.'}
          </p>
          {!riwayat && (
            <Link to="/anggota/katalog" className="tombol-primer mt-4">
              Cari buku di katalog
            </Link>
          )}
        </div>
      )}

      {hasil && hasil.data.length > 0 && (
        <ul className="space-y-4">
          {hasil.data.map((p) => (
            <li key={p.id_peminjaman} className="kartu p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  {p.eksemplar.map((e) => (
                    <div key={e.id_eksemplar}>
                      <Link to={`/anggota/buku/${e.id_buku}`} className="font-judul text-lg font-bold text-gelap hover:underline">
                        {e.buku?.judul}
                      </Link>
                      <p className="text-sm text-slate-600">
                        {e.buku?.pengarang} • <span className="font-mono text-xs">{e.kode_barcode}</span>
                      </p>
                    </div>
                  ))}
                </div>
                <LencanaStatusPinjam status={p.status_pinjam} />
              </div>

              <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
                {!p.tgl_pinjam && <Butir label="Diajukan" nilai={tanggal(p.created_at)} />}
                {p.status_pinjam === 'diajukan' && <Butir label="Keterangan" nilai="Buku ditahan untuk Anda sampai petugas memverifikasi." lebar />}
                {p.tgl_pinjam && <Butir label="Tanggal pinjam" nilai={tanggal(p.tgl_pinjam)} />}
                {p.tgl_jatuh_tempo && (
                  <Butir
                    label="Jatuh tempo"
                    nilai={tanggal(p.tgl_jatuh_tempo)}
                    catatan={p.hari_terlambat > 0 ? `Terlambat ${p.hari_terlambat} hari` : ''}
                  />
                )}
                {p.pengembalian && <Butir label="Dikembalikan" nilai={`${tanggal(p.pengembalian.tgl_kembali)} (${p.pengembalian.kondisi_buku})`} />}
                {p.status_pinjam === 'ditolak' && <Butir label="Alasan penolakan" nilai={p.alasan_penolakan || '-'} lebar />}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Butir({ label, nilai, catatan, lebar = false }) {
  return (
    <div className={lebar ? 'sm:col-span-2' : ''}>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-gelap">{nilai}</dd>
      {catatan && <dd className="text-xs font-semibold text-bahaya">{catatan}</dd>}
    </div>
  )
}

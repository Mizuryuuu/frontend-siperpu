import { Bell, BellOff, CheckCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggalJam } from '../../lib/format.js'

// Tabel notifications bawaan Laravel: waktu dibaca ada di kolom read_at,
// sedangkan isi pesan ada di kolom data (JSON, bisa berupa teks atau objek).
const sudahDibaca = (n) => Boolean(n.read_at)
const isi = (n) => {
  if (typeof n.data !== 'string') return n.data ?? {}
  try {
    return JSON.parse(n.data)
  } catch {
    return { pesan: n.data }
  }
}

const FILTER = [
  { nilai: 'semua', label: 'Semua' },
  { nilai: 'belum', label: 'Belum dibaca' },
]

/**
 * Notifikasi di dalam aplikasi untuk anggota: pengajuan disetujui/ditolak,
 * buku reservasi siap diambil, dan pengingat jatuh tempo.
 */
export default function Notifikasi() {
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('semua')
  const [sedangTandai, setSedangTandai] = useState(null) // id yang sedang diproses

  useEffect(() => {
    api
      .get('/notifikasi')
      .then((res) => setDaftar(res.data.data))
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  const jumlahBelum = useMemo(() => (daftar ?? []).filter((n) => !sudahDibaca(n)).length, [daftar])

  const tampil = useMemo(() => {
    if (!daftar) return []
    return filter === 'belum' ? daftar.filter((n) => !sudahDibaca(n)) : daftar
  }, [daftar, filter])

  async function tandaiDibaca(notif) {
    if (sudahDibaca(notif) || sedangTandai) return
    setError('')
    setSedangTandai(notif.id)
    try {
      const { data } = await api.patch(`/notifikasi/${notif.id}/baca`)
      // Pakai data dari server jika ada, kalau tidak isi waktu sekarang.
      const dibacaPada = data?.data?.read_at ?? new Date().toISOString()
      setDaftar((lama) => lama.map((n) => (n.id === notif.id ? { ...n, read_at: dibacaPada } : n)))
    } catch (err) {
      setError(bacaError(err).pesan)
    } finally {
      setSedangTandai(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifikasi</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kabar terbaru soal pengajuan pinjam, reservasi, dan jatuh tempo buku Anda.
          {daftar && jumlahBelum > 0 && <span className="font-semibold text-primer"> {jumlahBelum} belum dibaca.</span>}
        </p>
      </div>

      <PesanError>{error}</PesanError>
      {!daftar && !error && <Memuat />}

      {daftar && daftar.length > 0 && (
        <div className="flex gap-2" role="tablist" aria-label="Filter notifikasi">
          {FILTER.map((f) => (
            <button
              key={f.nilai}
              type="button"
              role="tab"
              aria-selected={filter === f.nilai}
              onClick={() => setFilter(f.nilai)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                filter === f.nilai ? 'bg-primer text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {daftar && tampil.length === 0 && (
        <div className="kartu p-8 text-center">
          <BellOff className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm text-slate-600">
            {filter === 'belum' && daftar.length > 0 ? 'Semua notifikasi sudah dibaca.' : 'Belum ada notifikasi.'}
          </p>
        </div>
      )}

      {tampil.length > 0 && (
        <ul className="space-y-3">
          {tampil.map((n) => {
            const dibaca = sudahDibaca(n)
            const { judul, pesan } = isi(n)
            return (
              <li
                key={n.id}
                className={`kartu flex items-start gap-4 p-4 ${dibaca ? '' : 'border-l-4 border-l-primer bg-primer-muda/40'}`}
              >
                <span
                  className={`mt-0.5 rounded-lg p-2 ${dibaca ? 'bg-slate-100 text-slate-400' : 'bg-primer-muda text-primer'}`}
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  {judul && <p className={`text-sm ${dibaca ? 'font-medium' : 'font-bold'} text-gelap`}>{judul}</p>}
                  <p className="text-sm text-slate-600">{pesan}</p>
                  <p className="mt-1 text-xs text-slate-500">{tanggalJam(n.created_at)}</p>
                </div>

                {!dibaca && (
                  <button
                    type="button"
                    onClick={() => tandaiDibaca(n)}
                    disabled={sedangTandai === n.id}
                    className="tombol-garis shrink-0 px-3 py-1.5 text-xs"
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    Tandai dibaca
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

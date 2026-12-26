import { ClipboardCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LencanaStatusReservasi from '../../components/LencanaStatusReservasi.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal, tanggalJam } from '../../lib/format.js'

// Penjelasan singkat per status, supaya anggota tahu langkah berikutnya.
function keterangan(r) {
  switch (r.status) {
    case 'mengantre':
      return `Anda di antrean nomor ${r.posisi_antrean}. Buku akan ditahan untuk Anda saat tersedia.`
    case 'siap_diambil':
      return `Buku sudah ditahan untuk Anda. Ambil di meja petugas sebelum ${tanggalJam(r.batas_ambil)}.`
    case 'selesai':
      return 'Buku sudah diambil dan tercatat di Pinjaman Saya.'
    case 'kedaluwarsa':
      return 'Buku tidak diambil sampai batas waktu, jadi diberikan ke antrean berikutnya.'
    default:
      return ''
  }
}

/**
 * Antrean reservasi milik anggota untuk buku yang stoknya habis.
 */
export default function ReservasiSaya() {
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/anggota/reservasi')
      .then((res) => setDaftar(res.data.data))
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reservasi Saya</h1>
        <p className="mt-1 text-sm text-slate-600">
          Antrean untuk buku yang stoknya habis. Reservasi dibuat dari halaman detail buku.
        </p>
      </div>

      <PesanError>{error}</PesanError>
      {!daftar && !error && <Memuat />}

      {daftar && daftar.length === 0 && (
        <div className="kartu p-8 text-center">
          <ClipboardCheck className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm text-slate-600">Anda belum punya reservasi.</p>
          <Link to="/anggota/katalog" className="tombol-primer mt-4">
            Cari buku di katalog
          </Link>
        </div>
      )}

      {daftar && daftar.length > 0 && (
        <ul className="space-y-4">
          {daftar.map((r) => (
            <li key={r.id_reservasi} className={`kartu p-5 ${r.status === 'siap_diambil' ? 'ring-2 ring-sukses/40' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={`/anggota/buku/${r.id_buku}`} className="font-judul text-lg font-bold text-gelap hover:underline">
                    {r.buku?.judul}
                  </Link>
                  <p className="text-sm text-slate-600">
                    {r.buku?.pengarang}
                    {r.eksemplar && (
                      <>
                        {' '}
                        • <span className="font-mono text-xs">{r.eksemplar.kode_barcode}</span>
                      </>
                    )}
                  </p>
                </div>
                <LencanaStatusReservasi status={r.status} />
              </div>
              <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Direservasi {tanggal(r.tgl_reservasi)}
                </span>
                <span className="mt-1 block text-gelap">{keterangan(r)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

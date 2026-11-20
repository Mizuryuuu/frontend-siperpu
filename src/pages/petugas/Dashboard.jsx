import { AlertTriangle, BookMarked, BookOpen, CalendarClock, ClipboardCheck, HeartHandshake, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import KartuStatistik from '../../components/KartuStatistik.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'
import { rupiah } from '../../lib/format.js'

export default function DashboardPetugas() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/petugas/ringkasan')
      .then((res) => setData(res.data))
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Sirkulasi</h1>
        <p className="mt-1 text-sm text-slate-600">Ringkasan pekerjaan petugas hari ini.</p>
      </div>

      <PesanError>{error}</PesanError>

      {!data && !error ? (
        <Memuat />
      ) : (
        data && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KartuStatistik label="Pengajuan menunggu" nilai={data.pengajuan_menunggu} keterangan="Perlu diverifikasi" ikon={ClipboardCheck} warna="kuning" />
            <KartuStatistik label="Sedang dipinjam" nilai={data.sedang_dipinjam} keterangan="Eksemplar" ikon={BookOpen} />
            <KartuStatistik label="Jatuh tempo hari ini" nilai={data.jatuh_tempo_hari_ini} keterangan="Transaksi" ikon={CalendarClock} />
            <KartuStatistik label="Terlambat" nilai={data.terlambat} keterangan="Transaksi melewati jatuh tempo" ikon={AlertTriangle} warna="merah" />
            <KartuStatistik label="Reservasi aktif" nilai={data.reservasi_aktif} keterangan="Mengantre atau siap diambil" ikon={BookMarked} />
            <KartuStatistik label="Sumbangan menunggu" nilai={data.sumbangan_menunggu} keterangan="Perlu diverifikasi" ikon={HeartHandshake} warna="kuning" />
            <KartuStatistik label="Denda belum lunas" nilai={rupiah(data.denda_belum_lunas)} ikon={Wallet} warna="merah" />
          </div>
        )
      )}
    </div>
  )
}

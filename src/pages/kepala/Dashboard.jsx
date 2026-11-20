import { BookCopy, BookOpen, Library, UserCog, Users, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import KartuStatistik from '../../components/KartuStatistik.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import api, { bacaError } from '../../lib/api.js'
import { rupiah } from '../../lib/format.js'

export default function DashboardKepala() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/kepala/ringkasan')
      .then((res) => setData(res.data))
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  const terbanyak = data ? Math.max(1, ...data.buku_per_kategori.map((k) => k.jumlah)) : 1

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Kepala Perpustakaan</h1>
        <p className="mt-1 text-sm text-slate-600">Gambaran umum koleksi, anggota, dan aktivitas perpustakaan.</p>
      </div>

      <PesanError>{error}</PesanError>

      {!data && !error ? (
        <Memuat />
      ) : (
        data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <KartuStatistik label="Judul buku" nilai={data.total_judul} ikon={Library} />
              <KartuStatistik
                label="Eksemplar"
                nilai={data.total_eksemplar}
                keterangan={`${data.eksemplar_tersedia} tersedia di rak`}
                ikon={BookCopy}
              />
              <KartuStatistik label="Peminjaman aktif" nilai={data.peminjaman_aktif} keterangan="Transaksi" ikon={BookOpen} />
              <KartuStatistik label="Anggota aktif" nilai={data.total_anggota} ikon={Users} warna="hijau" />
              <KartuStatistik label="Petugas" nilai={data.total_petugas} ikon={UserCog} warna="hijau" />
              <KartuStatistik
                label="Denda belum lunas"
                nilai={rupiah(data.denda_belum_lunas)}
                keterangan={`${rupiah(data.denda_terkumpul)} sudah terkumpul`}
                ikon={Wallet}
                warna="merah"
              />
            </div>

            <section className="kartu p-6">
              <h2 className="text-lg font-bold">Jumlah judul per kategori</h2>
              <ul className="mt-4 space-y-3">
                {data.buku_per_kategori.map((k) => (
                  <li key={k.kategori} className="grid grid-cols-[160px_1fr_40px] items-center gap-3 text-sm">
                    <span className="truncate text-slate-600">{k.kategori}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-panel">
                      <span className="block h-full rounded-full bg-primer" style={{ width: `${(k.jumlah / terbanyak) * 100}%` }} />
                    </span>
                    <span className="text-right font-semibold text-gelap">{k.jumlah}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )
      )}
    </div>
  )
}

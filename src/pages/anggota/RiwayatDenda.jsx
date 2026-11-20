import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LencanaStatusBayar from '../../components/LencanaStatusBayar.jsx'
import LencanaStatusPinjam from '../../components/LencanaStatusPinjam.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import RincianDenda from '../../components/RincianDenda.jsx'
import api, { bacaError } from '../../lib/api.js'
import { LABEL_METODE_BAYAR, rupiah, tanggal } from '../../lib/format.js'

/**
 * Riwayat peminjaman yang sudah selesai dan daftar denda anggota
 * (SRS Proses 5 dan 6). Pembayaran denda dilakukan di meja petugas.
 */
export default function RiwayatDenda() {
  const [denda, setDenda] = useState(null)
  const [riwayat, setRiwayat] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/anggota/denda'), api.get('/anggota/peminjaman', { params: { riwayat: 1 } })])
      .then(([d, r]) => {
        setDenda(d.data)
        setRiwayat(r.data.data)
      })
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  if (error) return <PesanError>{error}</PesanError>
  if (!denda || !riwayat) return <Memuat />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Riwayat & Denda</h1>
        <p className="mt-1 text-sm text-slate-600">Denda Anda dan peminjaman yang sudah selesai.</p>
      </div>

      {/* ---------- Denda ---------- */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Denda</h2>
          <p className={`rounded-lg px-3 py-2 text-sm ${denda.total_tertunggak > 0 ? 'bg-red-50 text-bahaya' : 'bg-green-50 text-green-800'}`}>
            Tertunggak <span className="font-bold">{rupiah(denda.total_tertunggak)}</span>
          </p>
        </div>

        {denda.total_tertunggak > 0 && (
          <p className="text-sm text-slate-600">Bayar denda di meja petugas perpustakaan (tunai, QRIS, atau Virtual Account).</p>
        )}

        {denda.data.length === 0 ? (
          <div className="kartu p-6 text-center text-sm text-slate-600">Anda tidak punya denda.</div>
        ) : (
          <ul className="space-y-4">
            {denda.data.map((d) => (
              <li key={d.id_denda} className="kartu p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tanggal(d.tgl_denda)}</p>
                    <p className="font-judul text-2xl font-bold text-gelap">{rupiah(d.total_denda)}</p>
                  </div>
                  <div className="text-right">
                    <LencanaStatusBayar status={d.status_bayar} />
                    {d.status_bayar === 'lunas' && (
                      <p className="mt-1 text-xs text-slate-500">
                        {LABEL_METODE_BAYAR[d.metode_bayar] ?? d.metode_bayar} • {tanggal(d.tgl_bayar)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <RincianDenda detail={d.detail} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Riwayat peminjaman ---------- */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">Riwayat peminjaman</h2>

        <div className="kartu overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Buku</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Dipinjam</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Dikembalikan</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {riwayat.map((p) => (
                  <tr key={p.id_peminjaman} className="align-top">
                    <td className="px-5 py-3">
                      {p.eksemplar.map((e) => (
                        <p key={e.id_eksemplar}>
                          <Link to={`/anggota/buku/${e.id_buku}`} className="font-semibold text-gelap hover:underline">
                            {e.buku?.judul}
                          </Link>
                        </p>
                      ))}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">{tanggal(p.tgl_pinjam)}</td>
                    <td className="px-5 py-3">
                      {p.pengembalian ? (
                        <>
                          <span className="whitespace-nowrap">{tanggal(p.pengembalian.tgl_kembali)}</span>
                          <span className="block text-xs text-slate-500">Kondisi: {p.pengembalian.kondisi_buku}</span>
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <LencanaStatusPinjam status={p.status_pinjam} />
                      {p.status_pinjam === 'ditolak' && <p className="mt-1 text-xs text-slate-500">{p.alasan_penolakan}</p>}
                    </td>
                  </tr>
                ))}
                {riwayat.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                      Belum ada peminjaman yang selesai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}

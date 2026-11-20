import { Banknote, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import LencanaStatusBayar from '../../components/LencanaStatusBayar.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import RincianDenda from '../../components/RincianDenda.jsx'
import api, { bacaError } from '../../lib/api.js'
import { LABEL_METODE_BAYAR, rupiah, tanggal } from '../../lib/format.js'

const FILTER = [
  { kunci: 'belum', label: 'Belum lunas' },
  { kunci: 'lunas', label: 'Lunas' },
  { kunci: '', label: 'Semua' },
]

/**
 * Denda dan pembayaran (SRS Proses 6 dan 7). Pelunasan tunai menghitung
 * kembalian; QRIS dan VA hanya dicatat sebagai label metode.
 */
export default function Denda() {
  const [status, setStatus] = useState('belum')
  const [kataKunci, setKataKunci] = useState('')
  const [q, setQ] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')

  const [dibayar, setDibayar] = useState(null) // denda yang dialognya terbuka
  const [metode, setMetode] = useState('tunai')
  const [uang, setUang] = useState('')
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
      .get('/petugas/denda', { params: { status, q, page: halaman } })
      .then((res) => setHasil(res.data))
      .catch((err) => setError(bacaError(err).pesan))

  useEffect(() => {
    setError('')
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, halaman])

  const buka = (d) => {
    setDibayar(d)
    setMetode('tunai')
    setUang('')
    setErrorDialog('')
  }

  const total = Number(dibayar?.total_denda ?? 0)
  const kembalian = Number(uang || 0) - total
  const bisaSimpan = metode !== 'tunai' || (uang !== '' && kembalian >= 0)

  const bayar = async (e) => {
    e.preventDefault()
    setMenyimpan(true)
    setErrorDialog('')
    setSukses('')
    try {
      const res = await api.post(`/petugas/denda/${dibayar.id_denda}/bayar`, {
        metode_bayar: metode,
        uang_diterima: metode === 'tunai' ? Number(uang) : undefined,
      })
      setSukses(
        metode === 'tunai' ? `${res.data.message} Kembalian ${rupiah(res.data.kembalian)}.` : res.data.message,
      )
      setDibayar(null)
      await muat()
    } catch (err) {
      setErrorDialog(bacaError(err).pesan)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Denda & Pembayaran</h1>
          <p className="mt-1 text-sm text-slate-600">Denda dibuat otomatis saat pengembalian. Lunasi di sini.</p>
        </div>
        {hasil && (
          <dl className="flex gap-3 text-sm">
            <div className="rounded-lg bg-red-50 px-3 py-2">
              <dt className="text-xs text-slate-600">Belum lunas</dt>
              <dd className="font-judul text-lg font-bold text-bahaya">{rupiah(hasil.ringkasan.belum_lunas)}</dd>
            </div>
            <div className="rounded-lg bg-green-50 px-3 py-2">
              <dt className="text-xs text-slate-600">Terkumpul</dt>
              <dd className="font-judul text-lg font-bold text-sukses">{rupiah(hasil.ringkasan.terkumpul)}</dd>
            </div>
          </dl>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            className="input pl-9"
            placeholder="Cari nama atau nomor anggota..."
            aria-label="Cari denda"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />
        </div>
        <div className="flex gap-2" role="tablist">
          {FILTER.map((f) => (
            <button
              key={f.kunci}
              type="button"
              role="tab"
              aria-selected={status === f.kunci}
              onClick={() => {
                setStatus(f.kunci)
                setHalaman(1)
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                status === f.kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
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
                  <th scope="col" className="px-5 py-3 font-semibold">Rincian</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Total</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((d) => (
                  <tr key={d.id_denda} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gelap">{d.anggota?.pengguna?.nama}</p>
                      <p className="text-xs text-slate-500">
                        {d.anggota?.no_anggota} • {tanggal(d.tgl_denda)}
                      </p>
                    </td>
                    <td className="min-w-64 px-5 py-3">
                      <RincianDenda detail={d.detail} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-judul text-base font-bold text-gelap">
                      {rupiah(d.total_denda)}
                    </td>
                    <td className="px-5 py-3">
                      <LencanaStatusBayar status={d.status_bayar} />
                      {d.status_bayar === 'lunas' && (
                        <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                          {LABEL_METODE_BAYAR[d.metode_bayar] ?? d.metode_bayar} • {tanggal(d.tgl_bayar)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {d.status_bayar === 'belum' && (
                        <button type="button" className="tombol-gelap whitespace-nowrap" onClick={() => buka(d)}>
                          <Banknote className="h-4 w-4" aria-hidden="true" /> Bayar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {hasil.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      {q ? 'Tidak ada denda yang cocok.' : status === 'belum' ? 'Tidak ada denda yang belum lunas.' : 'Belum ada denda.'}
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

      {dibayar && (
        <Dialog judul="Pembayaran denda" onTutup={() => setDibayar(null)}>
          <form onSubmit={bayar} className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-gelap">{dibayar.anggota?.pengguna?.nama}</span> ({dibayar.anggota?.no_anggota})
            </p>
            <div className="rounded-lg bg-panel p-3">
              <RincianDenda detail={dibayar.detail} />
              <div className="mt-2 flex items-baseline justify-between border-t border-slate-200 pt-2">
                <span className="text-sm font-semibold text-gelap">Total denda</span>
                <span className="font-judul text-xl font-bold text-gelap">{rupiah(total)}</span>
              </div>
            </div>

            <div>
              <span className="label">Metode bayar</span>
              <div className="flex gap-2">
                {Object.entries(LABEL_METODE_BAYAR).map(([kunci, label]) => (
                  <button
                    key={kunci}
                    type="button"
                    aria-pressed={metode === kunci}
                    onClick={() => setMetode(kunci)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                      metode === kunci ? 'border-gelap bg-gelap text-white' : 'border-slate-300 bg-white text-gelap hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {metode === 'tunai' ? (
              <>
                <div>
                  <label className="label" htmlFor="uang-diterima">
                    Uang diterima (Rp)
                  </label>
                  <input
                    id="uang-diterima"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={500}
                    className="input"
                    value={uang}
                    onChange={(e) => setUang(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{uang !== '' && kembalian < 0 ? 'Kurang' : 'Kembalian'}</span>
                  <span className={`font-judul text-xl font-bold ${uang !== '' && kembalian < 0 ? 'text-bahaya' : 'text-sukses'}`}>
                    {uang === '' ? '-' : rupiah(Math.abs(kembalian))}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">
                Pastikan pembayaran {LABEL_METODE_BAYAR[metode]} sebesar {rupiah(total)} sudah diterima. Sistem hanya
                mencatat metodenya.
              </p>
            )}

            <PesanError>{errorDialog}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setDibayar(null)}>
                Batal
              </button>
              <button type="submit" className="tombol-gelap" disabled={menyimpan || !bisaSimpan}>
                {menyimpan ? 'Menyimpan...' : 'Tandai lunas'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  )
}

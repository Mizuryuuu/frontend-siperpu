import { Check, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import FormBuku, { BUKU_KOSONG, siapkanBuku } from '../../components/FormBuku.jsx'
import LencanaStatusSumbangan from '../../components/LencanaStatusSumbangan.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal } from '../../lib/format.js'

const FILTER = [
  { kunci: 'menunggu', label: 'Menunggu' },
  { kunci: 'disetujui', label: 'Disetujui' },
  { kunci: 'ditolak', label: 'Ditolak' },
  { kunci: '', label: 'Semua' },
]

const TANPA_ERROR = { pesan: '', perKolom: {} }

/**
 * Sumbangan dan verifikasi (SRS Proses 11): verifikasi sumbangan anggota,
 * catat sumbangan di meja, lalu setujui (masuk katalog) atau tolak.
 */
export default function Sumbangan() {
  const [status, setStatus] = useState('menunggu')
  const [kataKunci, setKataKunci] = useState('')
  const [q, setQ] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  // { jenis: 'catat' } | { jenis: 'setujui' | 'tolak', sumbangan }
  const [dialog, setDialog] = useState(null)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setQ(kataKunci.trim())
      setHalaman(1)
    }, 350)
    return () => clearTimeout(jeda)
  }, [kataKunci])

  const muat = () =>
    api
      .get('/petugas/sumbangan', { params: { status, q, page: halaman } })
      .then((res) => setHasil(res.data))
      .catch((err) => setError(bacaError(err).pesan))

  useEffect(() => {
    setError('')
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, halaman])

  const selesai = async (pesan) => {
    setDialog(null)
    setSukses(pesan)
    await muat()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Sumbangan & Verifikasi</h1>
          <p className="mt-1 text-sm text-slate-600">Sumbangan baru masuk katalog setelah disetujui di sini.</p>
        </div>
        <button type="button" className="tombol-gelap" onClick={() => setDialog({ jenis: 'catat' })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Catat sumbangan
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            className="input pl-9"
            placeholder="Cari donatur atau judul..."
            aria-label="Cari sumbangan"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2" role="tablist">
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
                  <th scope="col" className="px-5 py-3 font-semibold">Donatur</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Buku</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Jumlah</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((s) => (
                  <tr key={s.id_sumbangan} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gelap">{s.nama_donatur}</p>
                      <p className="text-xs text-slate-500">
                        {s.anggota ? s.anggota.no_anggota : 'Bukan anggota'} • {tanggal(s.tgl_sumbangan)}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p>{s.judul}</p>
                      <p className="text-xs text-slate-500">{s.pengarang}</p>
                    </td>
                    <td className="px-5 py-3">{s.jumlah}</td>
                    <td className="px-5 py-3">
                      <LencanaStatusSumbangan status={s.status} />
                      {s.status === 'ditolak' && <p className="mt-1 text-xs text-slate-500">{s.alasan_penolakan}</p>}
                      {s.status === 'disetujui' && s.buku && <p className="mt-1 text-xs text-slate-500">Masuk ke: {s.buku.judul}</p>}
                    </td>
                    <td className="px-5 py-3">
                      {s.status === 'menunggu' && (
                        <div className="flex justify-end gap-2">
                          <button type="button" className="tombol-gelap whitespace-nowrap" onClick={() => setDialog({ jenis: 'setujui', sumbangan: s })}>
                            <Check className="h-4 w-4" aria-hidden="true" /> Setujui
                          </button>
                          <button type="button" className="tombol-garis whitespace-nowrap" onClick={() => setDialog({ jenis: 'tolak', sumbangan: s })}>
                            <X className="h-4 w-4" aria-hidden="true" /> Tolak
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {hasil.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      {q ? 'Tidak ada sumbangan yang cocok.' : 'Tidak ada sumbangan.'}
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

      {dialog?.jenis === 'catat' && <DialogCatat onTutup={() => setDialog(null)} onSelesai={selesai} />}
      {dialog?.jenis === 'setujui' && <DialogSetujui sumbangan={dialog.sumbangan} onTutup={() => setDialog(null)} onSelesai={selesai} />}
      {dialog?.jenis === 'tolak' && <DialogTolak sumbangan={dialog.sumbangan} onTutup={() => setDialog(null)} onSelesai={selesai} />}
    </div>
  )
}

// Mengirim permintaan dan mengurus status menyimpan + error untuk dialog di bawah.
function useKirim(onSelesai) {
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState(TANPA_ERROR)
  const kirim = async (permintaan) => {
    setMenyimpan(true)
    setError(TANPA_ERROR)
    try {
      const res = await permintaan()
      onSelesai(res.data.message)
    } catch (err) {
      setError(bacaError(err))
    } finally {
      setMenyimpan(false)
    }
  }
  return { menyimpan, error, kirim }
}

function TombolDialog({ onTutup, menyimpan, label, nonaktif = false }) {
  return (
    <div className="flex justify-end gap-2">
      <button type="button" className="tombol-garis" onClick={onTutup}>
        Batal
      </button>
      <button type="submit" className="tombol-gelap" disabled={menyimpan || nonaktif}>
        {menyimpan ? 'Menyimpan...' : label}
      </button>
    </div>
  )
}

/** Sumbangan yang diserahkan langsung di meja; donatur boleh bukan anggota. */
function DialogCatat({ onTutup, onSelesai }) {
  const [isian, setIsian] = useState({ nama_donatur: '', judul: '', pengarang: '', jumlah: 1 })
  const { menyimpan, error, kirim } = useKirim(onSelesai)
  const kolom = (nama, label, opsi = {}) => (
    <div>
      <label className="label" htmlFor={`catat-${nama}`}>
        {label}
      </label>
      <input
        id={`catat-${nama}`}
        className="input"
        value={isian[nama]}
        onChange={(e) => setIsian({ ...isian, [nama]: e.target.value })}
        required
        {...opsi}
      />
      {error.perKolom[nama] && <p className="mt-1 text-xs text-bahaya">{error.perKolom[nama]}</p>}
    </div>
  )

  return (
    <Dialog judul="Catat sumbangan" onTutup={onTutup}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          kirim(() => api.post('/petugas/sumbangan', { ...isian, jumlah: Number(isian.jumlah) }))
        }}
      >
        {kolom('nama_donatur', 'Nama donatur', { maxLength: 100, autoFocus: true })}
        {kolom('judul', 'Judul buku', { maxLength: 200 })}
        {kolom('pengarang', 'Pengarang', { maxLength: 100 })}
        <div className="max-w-32">{kolom('jumlah', 'Jumlah', { type: 'number', min: 1, max: 50 })}</div>
        <PesanError>{error.pesan}</PesanError>
        <TombolDialog onTutup={onTutup} menyimpan={menyimpan} label="Catat" />
      </form>
    </Dialog>
  )
}

/**
 * Setujui: tambahkan eksemplar ke judul yang sudah ada di katalog, atau buat judul baru.
 */
function DialogSetujui({ sumbangan, onTutup, onSelesai }) {
  const [mode, setMode] = useState('lama') // 'lama' = judul sudah ada, 'baru' = judul baru
  const [cari, setCari] = useState(sumbangan.judul)
  const [kandidat, setKandidat] = useState(null)
  const [dipilih, setDipilih] = useState(null)
  const [bukuBaru, setBukuBaru] = useState({ ...BUKU_KOSONG, judul: sumbangan.judul, pengarang: sumbangan.pengarang })
  const [daftarKategori, setDaftarKategori] = useState([])
  const { menyimpan, error, kirim } = useKirim(onSelesai)

  useEffect(() => {
    api.get('/buku/kategori').then((res) => setDaftarKategori(res.data)).catch(() => {})
  }, [])

  // Cari judul yang mirip di katalog; jika tidak ada, langsung tawarkan judul baru.
  useEffect(() => {
    let batal = false
    const jeda = setTimeout(() => {
      api
        .get('/buku', { params: { q: cari.trim(), per_page: 6 } })
        .then((res) => {
          if (batal) return
          setKandidat((sebelumnya) => {
            if (sebelumnya === null && res.data.data.length === 0) setMode('baru')
            return res.data.data
          })
        })
        .catch(() => !batal && setKandidat([]))
    }, 300)
    return () => {
      batal = true
      clearTimeout(jeda)
    }
  }, [cari])

  const simpan = (e) => {
    e.preventDefault()
    kirim(() =>
      api.post(
        `/petugas/sumbangan/${sumbangan.id_sumbangan}/setujui`,
        mode === 'lama' ? { id_buku: dipilih.id_buku } : siapkanBuku(bukuBaru),
      ),
    )
  }

  return (
    <Dialog judul="Setujui sumbangan" onTutup={onTutup} lebar="max-w-2xl">
      <form onSubmit={simpan} className="space-y-4">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-gelap">{sumbangan.jumlah} eksemplar</span> "{sumbangan.judul}" ({sumbangan.pengarang}) dari{' '}
          <span className="font-semibold text-gelap">{sumbangan.nama_donatur}</span> akan masuk katalog.
        </p>

        <div className="flex gap-2">
          {[
            ['lama', 'Judul sudah ada di katalog'],
            ['baru', 'Judul baru'],
          ].map(([kunci, label]) => (
            <button
              key={kunci}
              type="button"
              aria-pressed={mode === kunci}
              onClick={() => setMode(kunci)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                mode === kunci ? 'border-gelap bg-gelap text-white' : 'border-slate-300 bg-white text-gelap hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'lama' ? (
          <div>
            <label className="label" htmlFor="cari-judul">
              Cari judul di katalog
            </label>
            <input id="cari-judul" type="search" className="input" value={cari} onChange={(e) => { setCari(e.target.value); setDipilih(null) }} />
            {kandidat?.length === 0 && <p className="mt-2 text-sm text-slate-500">Tidak ada judul yang cocok. Pilih "Judul baru".</p>}
            {kandidat?.length > 0 && (
              <ul className="mt-2 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
                {kandidat.map((b) => (
                  <li key={b.id_buku}>
                    <button
                      type="button"
                      aria-pressed={dipilih?.id_buku === b.id_buku}
                      onClick={() => setDipilih(b)}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${
                        dipilih?.id_buku === b.id_buku ? 'bg-primer-muda' : 'hover:bg-panel'
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-semibold text-gelap">{b.judul}</span>
                        <span className="block text-xs text-slate-500">
                          {b.pengarang} • {b.total_eksemplar} eksemplar
                        </span>
                      </span>
                      {dipilih?.id_buku === b.id_buku && <Check className="h-4 w-4 shrink-0 text-primer" aria-hidden="true" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <FormBuku
            nilai={bukuBaru}
            onUbah={(nama, v) => setBukuBaru((n) => ({ ...n, [nama]: v }))}
            perKolom={error.perKolom}
            daftarKategori={daftarKategori}
          />
        )}

        <PesanError>{error.pesan}</PesanError>
        <TombolDialog onTutup={onTutup} menyimpan={menyimpan} label="Setujui dan masukkan ke katalog" nonaktif={mode === 'lama' && !dipilih} />
      </form>
    </Dialog>
  )
}

function DialogTolak({ sumbangan, onTutup, onSelesai }) {
  const [alasan, setAlasan] = useState('')
  const { menyimpan, error, kirim } = useKirim(onSelesai)

  return (
    <Dialog judul="Tolak sumbangan" onTutup={onTutup}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          kirim(() => api.post(`/petugas/sumbangan/${sumbangan.id_sumbangan}/tolak`, { alasan_penolakan: alasan }))
        }}
      >
        <p className="text-sm text-slate-600">
          Sumbangan "{sumbangan.judul}" dari <span className="font-semibold text-gelap">{sumbangan.nama_donatur}</span> akan ditolak.
        </p>
        <div>
          <label className="label" htmlFor="alasan-sumbangan">
            Alasan penolakan
          </label>
          <textarea id="alasan-sumbangan" className="input" rows={3} maxLength={255} value={alasan} onChange={(e) => setAlasan(e.target.value)} required autoFocus />
        </div>
        <PesanError>{error.pesan}</PesanError>
        <TombolDialog onTutup={onTutup} menyimpan={menyimpan} label="Tolak sumbangan" />
      </form>
    </Dialog>
  )
}

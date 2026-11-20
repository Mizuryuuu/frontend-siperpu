import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import PesanError from '../../../components/PesanError.jsx'
import PesanSukses from '../../../components/PesanSukses.jsx'
import api, { bacaError } from '../../../lib/api.js'
import { tanggal } from '../../../lib/format.js'

// Mengambil saran dari server 300 ms setelah petugas berhenti mengetik.
function useSaran(jalur, kataKunci) {
  const [saran, setSaran] = useState([])
  useEffect(() => {
    const q = kataKunci.trim()
    if (q.length < 2) {
      setSaran([])
      return undefined
    }
    let batal = false
    const jeda = setTimeout(() => {
      api
        .get(jalur, { params: { q } })
        .then((res) => !batal && setSaran(res.data))
        .catch(() => !batal && setSaran([]))
    }, 300)
    return () => {
      batal = true
      clearTimeout(jeda)
    }
  }, [jalur, kataKunci])
  return saran
}

/**
 * Peminjaman langsung di meja petugas: pilih anggota, tambahkan eksemplar
 * (barcode atau judul), pilih lama pinjam. Tanpa tahap pengajuan.
 */
export default function PinjamLangsung({ acuan }) {
  const [cariAnggota, setCariAnggota] = useState('')
  const [anggota, setAnggota] = useState(null)
  const [cariEksemplar, setCariEksemplar] = useState('')
  const [keranjang, setKeranjang] = useState([])
  const [lama, setLama] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')

  const saranAnggota = useSaran('/petugas/sirkulasi/anggota', anggota ? '' : cariAnggota)
  const saranEksemplar = useSaran('/petugas/sirkulasi/eksemplar', cariEksemplar).filter(
    (e) => !keranjang.some((k) => k.id_eksemplar === e.id_eksemplar),
  )

  const kuota = acuan?.kuota_pinjam ?? 5
  const sisaKuota = anggota ? kuota - anggota.kuota_terpakai - keranjang.length : 0
  const lamaDipakai = lama ?? acuan?.lama_pinjam_hari ?? 14

  const tambah = (e) => {
    setKeranjang([...keranjang, e])
    setCariEksemplar('')
  }

  const simpan = async (ev) => {
    ev.preventDefault()
    setMenyimpan(true)
    setError('')
    setSukses('')
    try {
      const res = await api.post('/petugas/peminjaman', {
        id_anggota: anggota.id_anggota,
        kode_barcode: keranjang.map((k) => k.kode_barcode),
        lama_pinjam: lamaDipakai,
      })
      setSukses(
        `${res.data.message} ${keranjang.length} buku untuk ${anggota.nama}, jatuh tempo ${tanggal(res.data.peminjaman.tgl_jatuh_tempo)}.`,
      )
      setAnggota(null)
      setCariAnggota('')
      setKeranjang([])
    } catch (err) {
      setError(bacaError(err).pesan)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <form onSubmit={simpan} className="kartu max-w-2xl space-y-6 p-6">
      <PesanError>{error}</PesanError>
      <PesanSukses>{sukses}</PesanSukses>

      {/* 1. Anggota */}
      <section>
        <label className="label" htmlFor="cari-anggota">
          1. Anggota
        </label>
        {anggota ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-panel p-3">
            <div>
              <p className="text-sm font-semibold text-gelap">{anggota.nama}</p>
              <p className="text-xs text-slate-600">
                {anggota.no_anggota} • kuota terpakai {anggota.kuota_terpakai} dari {kuota}
                {anggota.status_anggota !== 'aktif' && <span className="font-semibold text-bahaya"> • tidak aktif</span>}
              </p>
            </div>
            <button type="button" className="tombol-garis" onClick={() => setAnggota(null)}>
              Ganti
            </button>
          </div>
        ) : (
          <>
            <input
              id="cari-anggota"
              type="search"
              className="input"
              placeholder="Ketik nama atau nomor anggota..."
              autoComplete="off"
              value={cariAnggota}
              onChange={(e) => setCariAnggota(e.target.value)}
            />
            <DaftarSaran
              kosong={cariAnggota.trim().length >= 2 && saranAnggota.length === 0 ? 'Anggota tidak ditemukan.' : ''}
              butir={saranAnggota.map((a) => ({
                kunci: a.id_anggota,
                utama: a.nama,
                keterangan: `${a.no_anggota} • kuota ${a.kuota_terpakai}/${kuota}`,
                pilih: () => setAnggota(a),
              }))}
            />
          </>
        )}
      </section>

      {/* 2. Eksemplar */}
      <section>
        <label className="label" htmlFor="cari-eksemplar">
          2. Buku yang dipinjam
        </label>
        <input
          id="cari-eksemplar"
          type="search"
          className="input"
          placeholder="Ketik barcode eksemplar atau judul buku..."
          autoComplete="off"
          value={cariEksemplar}
          onChange={(e) => setCariEksemplar(e.target.value)}
        />
        <DaftarSaran
          kosong={cariEksemplar.trim().length >= 2 && saranEksemplar.length === 0 ? 'Tidak ada eksemplar tersedia yang cocok.' : ''}
          butir={saranEksemplar.map((e) => ({
            kunci: e.id_eksemplar,
            utama: e.buku?.judul,
            keterangan: e.kode_barcode,
            ikon: Plus,
            pilih: () => tambah(e),
          }))}
        />

        {keranjang.length > 0 && (
          <ul className="mt-3 space-y-2">
            {keranjang.map((k) => (
              <li key={k.id_eksemplar} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
                <div>
                  <p className="text-sm font-semibold text-gelap">{k.buku?.judul}</p>
                  <p className="font-mono text-xs text-slate-500">{k.kode_barcode}</p>
                </div>
                <button
                  type="button"
                  className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-bahaya"
                  aria-label={`Hapus ${k.buku?.judul}`}
                  onClick={() => setKeranjang(keranjang.filter((x) => x.id_eksemplar !== k.id_eksemplar))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {anggota && sisaKuota < 0 && (
          <p className="mt-2 text-sm font-semibold text-bahaya">Jumlah buku melebihi sisa kuota anggota.</p>
        )}
      </section>

      {/* 3. Lama pinjam */}
      <section>
        <span className="label">3. Lama pinjam</span>
        <div className="flex gap-2">
          {(acuan?.pilihan_lama_pinjam ?? [14]).map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={lamaDipakai === h}
              onClick={() => setLama(h)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                lamaDipakai === h ? 'border-gelap bg-gelap text-white' : 'border-slate-300 bg-white text-gelap hover:bg-slate-50'
              }`}
            >
              {h} hari
            </button>
          ))}
        </div>
      </section>

      <button type="submit" className="tombol-gelap" disabled={menyimpan || !anggota || keranjang.length === 0 || sisaKuota < 0}>
        {menyimpan ? 'Menyimpan...' : 'Catat peminjaman'}
      </button>
    </form>
  )
}

function DaftarSaran({ butir, kosong }) {
  if (butir.length === 0) return kosong ? <p className="mt-2 text-sm text-slate-500">{kosong}</p> : null
  return (
    <ul className="mt-2 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
      {butir.map(({ kunci, utama, keterangan, ikon: Ikon, pilih }) => (
        <li key={kunci}>
          <button type="button" onClick={pilih} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-panel">
            <span>
              <span className="block text-sm font-semibold text-gelap">{utama}</span>
              <span className="block text-xs text-slate-500">{keterangan}</span>
            </span>
            {Ikon && <Ikon className="h-4 w-4 shrink-0 text-primer" aria-hidden="true" />}
          </button>
        </li>
      ))}
    </ul>
  )
}

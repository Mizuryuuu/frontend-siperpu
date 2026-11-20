import { useEffect, useState } from 'react'
import Dialog from '../../../components/Dialog.jsx'
import FormBuku, { BUKU_KOSONG, siapkanBuku } from '../../../components/FormBuku.jsx'
import PesanError from '../../../components/PesanError.jsx'
import api, { bacaError } from '../../../lib/api.js'

/**
 * Dialog tambah buku (buku = null) atau ubah buku (SRS Proses 10).
 * onSelesai(buku, pesan) dipanggil setelah tersimpan.
 */
export default function DialogBuku({ buku = null, onTutup, onSelesai }) {
  const [nilai, setNilai] = useState(() =>
    buku ? Object.fromEntries(Object.keys(BUKU_KOSONG).map((k) => [k, buku[k] ?? ''])) : BUKU_KOSONG,
  )
  const [jumlah, setJumlah] = useState(1)
  const [daftarKategori, setDaftarKategori] = useState([])
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState({ pesan: '', perKolom: {} })

  useEffect(() => {
    api.get('/buku/kategori').then((res) => setDaftarKategori(res.data)).catch(() => {})
  }, [])

  const simpan = async (e) => {
    e.preventDefault()
    setMenyimpan(true)
    setError({ pesan: '', perKolom: {} })
    try {
      const data = siapkanBuku(nilai)
      const res = buku
        ? await api.put(`/petugas/buku/${buku.id_buku}`, data)
        : await api.post('/petugas/buku', { ...data, jumlah_eksemplar: Number(jumlah) })
      onSelesai(res.data.buku, res.data.message)
    } catch (err) {
      setError(bacaError(err))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <Dialog judul={buku ? 'Ubah data buku' : 'Tambah buku'} onTutup={onTutup} lebar="max-w-2xl">
      <form onSubmit={simpan} className="space-y-4">
        <FormBuku
          nilai={nilai}
          onUbah={(nama, v) => setNilai((n) => ({ ...n, [nama]: v }))}
          perKolom={error.perKolom}
          daftarKategori={daftarKategori}
        />

        {!buku && (
          <div className="max-w-40">
            <label className="label" htmlFor="jumlah-eksemplar">
              Jumlah eksemplar
            </label>
            <input
              id="jumlah-eksemplar"
              type="number"
              className="input"
              min={0}
              max={50}
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              required
            />
            {error.perKolom.jumlah_eksemplar && <p className="mt-1 text-xs text-bahaya">{error.perKolom.jumlah_eksemplar}</p>}
          </div>
        )}

        <PesanError>{error.pesan}</PesanError>
        <div className="flex justify-end gap-2">
          <button type="button" className="tombol-garis" onClick={onTutup}>
            Batal
          </button>
          <button type="submit" className="tombol-gelap" disabled={menyimpan}>
            {menyimpan ? 'Menyimpan...' : buku ? 'Simpan perubahan' : 'Tambah buku'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

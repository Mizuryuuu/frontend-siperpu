import { useState } from 'react'
import Dialog from '../../../components/Dialog.jsx'
import PesanError from '../../../components/PesanError.jsx'
import api, { bacaError } from '../../../lib/api.js'
import { LABEL_KONDISI, LABEL_STATUS_EKSEMPLAR } from '../../../lib/format.js'

const STATUS_MANUAL = ['tersedia', 'rusak', 'hilang']

/**
 * Dialog eksemplar (SRS Proses 10):
 *  - eksemplar = null : tambah beberapa eksemplar untuk buku
 *  - eksemplar diisi  : ubah kondisi, status, dan lokasi rak, atau hapus
 * Status eksemplar yang sedang dipinjam/ditahan hanya berubah lewat sirkulasi.
 */
export default function DialogEksemplar({ buku, eksemplar = null, onTutup, onSelesai }) {
  const sedangDipakai = eksemplar && !STATUS_MANUAL.includes(eksemplar.status)
  const [jumlah, setJumlah] = useState(1)
  const [kondisi, setKondisi] = useState(eksemplar?.kondisi ?? 'baik')
  const [status, setStatus] = useState(eksemplar?.status ?? 'tersedia')
  const [rak, setRak] = useState(eksemplar?.lokasi_rak ?? buku.lokasi_rak ?? '')
  const [menyimpan, setMenyimpan] = useState(false)
  const [yakinHapus, setYakinHapus] = useState(false) // klik pertama meminta konfirmasi
  const [error, setError] = useState('')

  const kirim = async (permintaan) => {
    setMenyimpan(true)
    setError('')
    try {
      const res = await permintaan()
      onSelesai(res.data.message)
    } catch (err) {
      setError(bacaError(err).pesan)
    } finally {
      setMenyimpan(false)
    }
  }

  const simpan = (e) => {
    e.preventDefault()
    kirim(() =>
      eksemplar
        ? api.put(`/petugas/eksemplar/${eksemplar.id_eksemplar}`, {
            kondisi,
            status: sedangDipakai ? undefined : status,
            lokasi_rak: rak || null,
          })
        : api.post(`/petugas/buku/${buku.id_buku}/eksemplar`, { jumlah: Number(jumlah), lokasi_rak: rak || null }),
    )
  }

  const hapus = () => {
    if (!yakinHapus) {
      setYakinHapus(true)
      return
    }
    kirim(() => api.delete(`/petugas/eksemplar/${eksemplar.id_eksemplar}`))
  }

  return (
    <Dialog judul={eksemplar ? `Ubah eksemplar ${eksemplar.kode_barcode}` : 'Tambah eksemplar'} onTutup={onTutup}>
      <form onSubmit={simpan} className="space-y-4">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-gelap">{buku.judul}</span>
          {!eksemplar && '. Barcode dibuat otomatis melanjutkan nomor terakhir.'}
        </p>

        {!eksemplar && (
          <div className="max-w-40">
            <label className="label" htmlFor="eks-jumlah">
              Jumlah
            </label>
            <input id="eks-jumlah" type="number" className="input" min={1} max={50} value={jumlah} onChange={(e) => setJumlah(e.target.value)} required autoFocus />
          </div>
        )}

        {eksemplar && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="eks-kondisi">
                Kondisi
              </label>
              <select id="eks-kondisi" className="input" value={kondisi} onChange={(e) => setKondisi(e.target.value)}>
                {Object.entries(LABEL_KONDISI).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="eks-status">
                Status
              </label>
              {sedangDipakai ? (
                <p className="rounded-lg bg-panel px-3 py-2 text-sm text-slate-600">
                  {LABEL_STATUS_EKSEMPLAR[eksemplar.status]} (berubah lewat sirkulasi)
                </p>
              ) : (
                <select id="eks-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {STATUS_MANUAL.map((s) => (
                    <option key={s} value={s}>
                      {LABEL_STATUS_EKSEMPLAR[s]}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="label" htmlFor="eks-rak">
            Lokasi rak
          </label>
          <input id="eks-rak" className="input" maxLength={30} value={rak} onChange={(e) => setRak(e.target.value)} />
        </div>

        <PesanError>{error}</PesanError>
        <div className="flex flex-wrap justify-between gap-2">
          {eksemplar && !sedangDipakai ? (
            <button type="button" className="tombol border border-red-200 bg-white text-bahaya hover:bg-red-50" onClick={hapus} disabled={menyimpan}>
              {yakinHapus ? 'Yakin? Klik lagi untuk menghapus' : 'Hapus eksemplar'}
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" className="tombol-garis" onClick={onTutup}>
              Batal
            </button>
            <button type="submit" className="tombol-gelap" disabled={menyimpan}>
              {menyimpan ? 'Menyimpan...' : eksemplar ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  )
}

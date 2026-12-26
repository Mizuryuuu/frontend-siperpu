import { ArrowLeft, BookMarked, BookPlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import SampulBuku from '../../components/SampulBuku.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import api, { bacaError } from '../../lib/api.js'
import { LABEL_KONDISI, LABEL_STATUS_EKSEMPLAR } from '../../lib/format.js'
import Dialog from '../../components/Dialog.jsx'
import DialogBuku from '../petugas/buku/DialogBuku.jsx'
import DialogEksemplar from '../petugas/buku/DialogEksemplar.jsx'

const WARNA_STATUS = {
  tersedia: 'bg-green-100 text-green-800',
  dipinjam: 'bg-red-100 text-red-700',
  ditahan: 'bg-amber-100 text-amber-800',
  rusak: 'bg-slate-200 text-slate-700',
  hilang: 'bg-slate-200 text-slate-700',
}

export default function DetailBuku() {
  const { id } = useParams()
  const { pengguna } = useAuth()
  const [buku, setBuku] = useState(null)
  const [error, setError] = useState('')
  const [mengajukan, setMengajukan] = useState(false)
  const navigate = useNavigate()
  const petugas = pengguna.role === 'petugas'
  // Dialog kelola (petugas): { jenis: 'buku' } atau { jenis: 'eksemplar', eksemplar: null | {...} }
  const [dialog, setDialog] = useState(null)
  const [kelola, setKelola] = useState({ sukses: '', gagal: '' })
  const [hasilAjuan, setHasilAjuan] = useState({ sukses: '', gagal: '' })

  const muat = () =>
    api
      .get(`/buku/${id}`)
      .then((res) => setBuku(res.data))
      .catch((err) => setError(err.response?.status === 404 ? 'Buku tidak ditemukan.' : bacaError(err).pesan))

  useEffect(() => {
    setBuku(null)
    setError('')
    setHasilAjuan({ sukses: '', gagal: '' })
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Ajukan pinjam (satu eksemplar ditahan sampai diverifikasi) atau masuk antrean reservasi.
  const kirim = async (jenis) => {
    setMengajukan(true)
    setHasilAjuan({ sukses: '', gagal: '' })
    try {
      const res = await api.post(`/anggota/${jenis}`, { id_buku: buku.id_buku })
      setHasilAjuan({ sukses: res.data.message, gagal: '', jenis })
      await muat()
    } catch (err) {
      setHasilAjuan({ sukses: '', gagal: bacaError(err).pesan })
    } finally {
      setMengajukan(false)
    }
  }

  const kembali = pengguna.role === 'anggota' ? '/anggota/katalog' : '/petugas/buku'

  const selesaiKelola = async (pesan) => {
    setDialog(null)
    setKelola({ sukses: pesan, gagal: '' })
    await muat()
  }

  const hapusBuku = async () => {
    setDialog(null)
    setKelola({ sukses: '', gagal: '' })
    try {
      await api.delete(`/petugas/buku/${buku.id_buku}`)
      navigate('/petugas/buku')
    } catch (err) {
      setKelola({ sukses: '', gagal: bacaError(err).pesan })
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <PesanError>{error}</PesanError>
        <Link to={kembali} className="tombol-garis">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke katalog
        </Link>
      </div>
    )
  }
  if (!buku) return <Memuat teks="Memuat detail buku..." />

  const hitung = (...status) => buku.eksemplar.filter((e) => status.includes(e.status)).length
  const info = [
    ['Pengarang', buku.pengarang],
    ['Penerbit', buku.penerbit],
    ['Tahun terbit', buku.tahun_terbit],
    ['ISBN', buku.isbn || '-'],
    ['Bahasa', buku.bahasa || '-'],
    ['Jumlah halaman', buku.jumlah_halaman || '-'],
    ['Nomor panggil', buku.nomor_panggil || '-'],
    ['Lokasi rak', buku.lokasi_rak || '-'],
  ]

  return (
    <div className="space-y-6">
      <Link to={kembali} className="inline-flex items-center gap-1 text-sm font-semibold text-primer hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke katalog
      </Link>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Kolom kiri: sampul dan aksi */}
        <div className="space-y-4">
          <SampulBuku buku={buku} className="h-96 w-full rounded-xl shadow-kartu" />

          {petugas && (
            <div className="kartu space-y-2 p-4">
              <button type="button" className="tombol-gelap w-full" onClick={() => setDialog({ jenis: 'buku' })}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Ubah data buku
              </button>
              <button type="button" className="tombol w-full border border-red-200 bg-white text-bahaya hover:bg-red-50" onClick={() => setDialog({ jenis: 'hapus' })}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus buku
              </button>
              <PesanError>{kelola.gagal}</PesanError>
              <PesanSukses>{kelola.sukses}</PesanSukses>
            </div>
          )}

          {pengguna.role === 'anggota' && (
            <div className="kartu space-y-2 p-4">
              {buku.stok > 0 || hasilAjuan.jenis === 'peminjaman' ? (
                <button type="button" className="tombol-gelap w-full" onClick={() => kirim('peminjaman')} disabled={mengajukan || Boolean(hasilAjuan.sukses)}>
                  <BookPlus className="h-4 w-4" aria-hidden="true" /> {mengajukan ? 'Mengirim...' : 'Ajukan Pinjam'}
                </button>
              ) : (
                <>
                  <button type="button" className="tombol-primer w-full" onClick={() => kirim('reservasi')} disabled={mengajukan || Boolean(hasilAjuan.sukses)}>
                    <BookMarked className="h-4 w-4" aria-hidden="true" /> {mengajukan ? 'Mengirim...' : 'Reservasi'}
                  </button>
                  {!hasilAjuan.sukses && (
                    <p className="text-center text-xs text-slate-500">
                      Stok habis. Masuk antrean dan buku akan ditahan untuk Anda saat tersedia.
                    </p>
                  )}
                </>
              )}
              <PesanError>{hasilAjuan.gagal}</PesanError>
              <PesanSukses>{hasilAjuan.sukses}</PesanSukses>
              {hasilAjuan.sukses && (
                <Link
                  to={hasilAjuan.jenis === 'reservasi' ? '/anggota/reservasi' : '/anggota/pinjaman'}
                  className="block text-center text-sm font-semibold text-primer hover:underline"
                >
                  {hasilAjuan.jenis === 'reservasi' ? 'Lihat Reservasi Saya' : 'Lihat Pinjaman Saya'}
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Kolom kanan: informasi buku */}
        <div className="space-y-6">
          <section className="kartu p-6">
            <span className="lencana bg-primer-muda text-primer">{buku.kategori}</span>
            <h1 className="mt-3 text-3xl font-bold leading-tight">{buku.judul}</h1>

            <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
              {info.map(([label, nilai]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-gelap">{nilai}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ['Tersedia di rak', hitung('tersedia'), 'text-sukses'],
                ['Dipinjam / ditahan', hitung('dipinjam', 'ditahan'), 'text-primer'],
                ['Rusak / hilang', hitung('rusak', 'hilang'), 'text-slate-500'],
              ].map(([label, nilai, warna]) => (
                <div key={label} className="rounded-lg bg-panel p-3">
                  <p className="text-xs text-slate-600">{label}</p>
                  <p className={`font-judul text-2xl font-bold ${warna}`}>{nilai}</p>
                </div>
              ))}
            </div>
            {buku.antrean_reservasi > 0 && (
              <p className="mt-3 text-sm text-slate-600">{buku.antrean_reservasi} anggota sedang mengantre reservasi buku ini.</p>
            )}

            {buku.sinopsis && (
              <>
                <h2 className="mt-6 text-lg font-bold">Sinopsis</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{buku.sinopsis}</p>
              </>
            )}
          </section>

          <section className="kartu overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="text-lg font-bold">Daftar Eksemplar</h2>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">{buku.total_eksemplar} eksemplar</span>
                {petugas && (
                  <button type="button" className="tombol-garis px-3 py-1.5 text-xs" onClick={() => setDialog({ jenis: 'eksemplar', eksemplar: null })}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Tambah eksemplar
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-semibold">Barcode</th>
                    <th scope="col" className="px-6 py-3 font-semibold">Lokasi rak</th>
                    <th scope="col" className="px-6 py-3 font-semibold">Kondisi</th>
                    <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                    {petugas && <th scope="col" className="px-6 py-3 font-semibold"><span className="sr-only">Aksi</span></th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {buku.eksemplar.map((e) => (
                    <tr key={e.id_eksemplar}>
                      <td className="px-6 py-3 font-mono text-xs font-semibold text-gelap">{e.kode_barcode}</td>
                      <td className="px-6 py-3">{e.lokasi_rak || '-'}</td>
                      <td className="px-6 py-3">{LABEL_KONDISI[e.kondisi] ?? e.kondisi}</td>
                      <td className="px-6 py-3">
                        <span className={`lencana ${WARNA_STATUS[e.status] ?? 'bg-slate-100 text-slate-700'}`}>
                          {LABEL_STATUS_EKSEMPLAR[e.status] ?? e.status}
                        </span>
                      </td>
                      {petugas && (
                        <td className="px-6 py-3 text-right">
                          <button
                            type="button"
                            className="rounded p-1.5 text-slate-500 hover:bg-panel hover:text-primer"
                            aria-label={`Ubah eksemplar ${e.kode_barcode}`}
                            onClick={() => setDialog({ jenis: 'eksemplar', eksemplar: e })}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {buku.eksemplar.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-slate-500">
                        Belum ada eksemplar untuk buku ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {dialog?.jenis === 'buku' && (
        <DialogBuku buku={buku} onTutup={() => setDialog(null)} onSelesai={(_, pesan) => selesaiKelola(pesan)} />
      )}
      {dialog?.jenis === 'hapus' && (
        <Dialog judul="Hapus buku" onTutup={() => setDialog(null)}>
          <p className="text-sm text-slate-600">
            Buku <span className="font-semibold text-gelap">{buku.judul}</span> beserta {buku.total_eksemplar} eksemplarnya akan
            dihapus dari katalog. Tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="tombol-garis" onClick={() => setDialog(null)}>
              Batal
            </button>
            <button type="button" className="tombol bg-bahaya text-white hover:bg-red-700" onClick={hapusBuku}>
              Ya, hapus buku
            </button>
          </div>
        </Dialog>
      )}
      {dialog?.jenis === 'eksemplar' && (
        <DialogEksemplar buku={buku} eksemplar={dialog.eksemplar} onTutup={() => setDialog(null)} onSelesai={selesaiKelola} />
      )}
    </div>
  )
}

import { ChevronLeft, ChevronRight, Search, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { rupiah, tanggal } from '../../lib/format.js'

const FILTER = [['', 'Semua'], ['aktif', 'Aktif'], ['tidak_aktif', 'Tidak aktif']]
const KOLOM = [['nama', 'Nama'], ['username', 'Username'], ['email', 'Email', 'email'], ['no_telp', 'Nomor telepon'], ['alamat', 'Alamat']]
const KOSONG = { nama: '', username: '', email: '', no_telp: '', alamat: '', jenis_kelamin: 'L', password: '', status_anggota: 'aktif' }
const pesanDari = (err) => {
  const { pesan, perKolom } = bacaError(err)
  return Object.values(perKolom)[0] || pesan
}

export default function Anggota() {
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [form, setForm] = useState(null) // { id?, ...kolom }
  const [detail, setDetail] = useState(null)
  const [errorDialog, setErrorDialog] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const muat = () =>
    api.get('/petugas/anggota', { params: { status, q: q.trim(), page: halaman } })
      .then((res) => { setHasil(res.data); setError('') })
      .catch((err) => setError(pesanDari(err)))

  useEffect(() => {
    const jeda = setTimeout(muat, 300)
    return () => clearTimeout(jeda)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q, halaman])

  const bukaForm = (a) => {
    setErrorDialog('')
    setSukses('')
    setForm(a ? { ...KOSONG, ...Object.fromEntries(Object.keys(KOSONG).map((k) => [k, a.pengguna[k] ?? ''])), status_anggota: a.status_anggota, id: a.id_anggota } : KOSONG)
  }

  async function simpan(e) {
    e.preventDefault()
    setMenyimpan(true)
    setErrorDialog('')
    try {
      const { id, ...data } = form
      const res = id ? await api.put(`/petugas/anggota/${id}`, data) : await api.post('/petugas/anggota', data)
      setSukses(res.data.message)
      setForm(null)
      await muat()
    } catch (err) {
      setErrorDialog(pesanDari(err))
    }
    setMenyimpan(false)
  }

  const riwayat = (id) =>
    api.get(`/petugas/anggota/${id}`).then((res) => setDetail(res.data)).catch((err) => setError(pesanDari(err)))

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Manajemen Anggota</h1>
          <p className="mt-1 text-sm text-slate-600">Tambah, ubah, dan nonaktifkan anggota perpustakaan.</p>
        </div>
        <button type="button" className="tombol-gelap" onClick={() => bukaForm()}>
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Tambah anggota
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input type="search" className="input pl-9" placeholder="Cari nama atau nomor anggota..." aria-label="Cari anggota"
            value={q} onChange={(e) => { setQ(e.target.value); setHalaman(1) }} />
        </div>
        <div className="flex gap-2">
          {FILTER.map(([kunci, label]) => (
            <button key={kunci} type="button" onClick={() => { setStatus(kunci); setHalaman(1) }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${status === kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'}`}>
              {label}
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
                <tr>{['Anggota', 'Kontak', 'Pinjaman', 'Denda', 'Status', ''].map((k) => <th key={k} className="px-5 py-3 font-semibold">{k}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((a) => (
                  <tr key={a.id_anggota} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gelap">{a.pengguna.nama}</p>
                      <p className="text-xs text-slate-500">{a.no_anggota} • {tanggal(a.tgl_daftar)}</p>
                    </td>
                    <td className="px-5 py-3">{a.pengguna.email}<p className="text-xs text-slate-500">{a.pengguna.no_telp}</p></td>
                    <td className="px-5 py-3">{a.kuota_terpakai} buku</td>
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-gelap">{rupiah(a.denda_tertunggak)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status_anggota === 'aktif' ? 'bg-green-50 text-sukses' : 'bg-red-50 text-bahaya'}`}>
                        {a.status_anggota === 'aktif' ? 'Aktif' : 'Tidak aktif'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button type="button" className="tombol-garis mr-2" onClick={() => riwayat(a.id_anggota)}>Riwayat</button>
                      <button type="button" className="tombol-gelap" onClick={() => bukaForm(a)}>Ubah</button>
                    </td>
                  </tr>
                ))}
                {!hasil.data.length && <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">Tidak ada anggota.</td></tr>}
              </tbody>
            </table>
          </div>
          {hasil.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
              <button type="button" className="tombol-garis" disabled={halaman <= 1} onClick={() => setHalaman(halaman - 1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Sebelumnya
              </button>
              <span className="text-slate-600">Halaman {hasil.current_page} dari {hasil.last_page}</span>
              <button type="button" className="tombol-garis" disabled={halaman >= hasil.last_page} onClick={() => setHalaman(halaman + 1)}>
                Selanjutnya <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {form && (
        <Dialog judul={form.id ? 'Ubah anggota' : 'Tambah anggota'} onTutup={() => setForm(null)}>
          <form onSubmit={simpan} className="space-y-3">
            {KOLOM.map(([k, label, tipe]) => (
              <label key={k} className="label block">{label}
                <input name={k} type={tipe || 'text'} required className="input" value={form[k]} onChange={ubah} />
              </label>
            ))}
            <label className="label block">Jenis kelamin
              <select name="jenis_kelamin" className="input" value={form.jenis_kelamin} onChange={ubah}>
                <option value="L">Laki-laki</option><option value="P">Perempuan</option>
              </select>
            </label>
            {form.id && (
              <label className="label block">Status
                <select name="status_anggota" className="input" value={form.status_anggota} onChange={ubah}>
                  <option value="aktif">Aktif</option><option value="tidak_aktif">Tidak aktif</option>
                </select>
              </label>
            )}
            <label className="label block">{form.id ? 'Kata sandi baru (boleh kosong)' : 'Kata sandi (min. 8 karakter)'}
              <input name="password" type="password" minLength={8} required={!form.id} className="input" value={form.password} onChange={ubah} />
            </label>
            <PesanError>{errorDialog}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setForm(null)}>Batal</button>
              <button type="submit" className="tombol-gelap" disabled={menyimpan}>{menyimpan ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </Dialog>
      )}

      {detail && (
        <Dialog judul={`Riwayat ${detail.pengguna.nama}`} onTutup={() => setDetail(null)}>
          <div className="space-y-2 text-sm">
            {detail.peminjaman.map((p) => (
              <div key={p.id_peminjaman} className="rounded-lg bg-panel p-3">
                <p className="font-semibold text-gelap">{p.eksemplar.map((e) => e.buku.judul).join(', ')}</p>
                <p className="text-xs text-slate-500">{tanggal(p.tgl_pinjam)} • {p.status_pinjam}</p>
              </div>
            ))}
            {!detail.peminjaman.length && <p className="text-slate-500">Belum pernah meminjam.</p>}
          </div>
        </Dialog>
      )}
    </div>
  )
}

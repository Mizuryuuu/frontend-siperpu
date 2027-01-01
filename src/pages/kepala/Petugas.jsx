import { Search, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog.jsx'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import PesanSukses from '../../components/PesanSukses.jsx'
import api, { bacaError } from '../../lib/api.js'
import { tanggal } from '../../lib/format.js'

const KOLOM = [['nama', 'Nama'], ['nip', 'NIP'], ['jabatan', 'Jabatan'], ['tgl_bergabung', 'Tanggal bergabung', 'date'], ['username', 'Username'], ['email', 'Email', 'email'], ['no_telp', 'Nomor telepon'], ['alamat', 'Alamat']]
const KOSONG = { ...Object.fromEntries(KOLOM.map(([k]) => [k, ''])), jenis_kelamin: 'L', password: '' }
const pesanDari = (err) => {
  const { pesan, perKolom } = bacaError(err)
  return Object.values(perKolom)[0] || pesan
}

export default function Petugas() {
  const [q, setQ] = useState('')
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState('')
  const [form, setForm] = useState(null)
  const [hapus, setHapus] = useState(null)
  const [errorDialog, setErrorDialog] = useState('')
  const [sibuk, setSibuk] = useState(false)

  const muat = () =>
    api.get('/kepala/petugas', { params: { q: q.trim() } })
      .then((res) => { setDaftar(res.data.data); setError('') })
      .catch((err) => setError(pesanDari(err)))

  useEffect(() => {
    const jeda = setTimeout(muat, 300)
    return () => clearTimeout(jeda)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const buka = (p) => {
    setErrorDialog('')
    setSukses('')
    const nilai = (k) => (k in p ? p[k] : p.pengguna[k]) ?? ''
    setForm(p ? { ...Object.fromEntries(Object.keys(KOSONG).map((k) => [k, k === 'password' ? '' : nilai(k)])), tgl_bergabung: String(p.tgl_bergabung).slice(0, 10), id: p.id_petugas } : KOSONG)
  }

  async function kirim(aksi) {
    setSibuk(true)
    setErrorDialog('')
    try {
      const res = await aksi()
      setSukses(res.data.message)
      setForm(null)
      setHapus(null)
      await muat()
    } catch (err) {
      setErrorDialog(pesanDari(err))
    }
    setSibuk(false)
  }

  function simpan(e) {
    e.preventDefault()
    const { id, ...data } = form
    kirim(() => (id ? api.put(`/kepala/petugas/${id}`, data) : api.post('/kepala/petugas', data)))
  }

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Kelola Petugas</h1>
          <p className="mt-1 text-sm text-slate-600">Tambah, ubah, dan hapus akun petugas perpustakaan.</p>
        </div>
        <button type="button" className="tombol-gelap" onClick={() => buka()}>
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Tambah petugas
        </button>
      </div>

      <div className="relative w-full max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input type="search" className="input pl-9" placeholder="Cari nama, NIP, atau jabatan..." aria-label="Cari petugas" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <PesanError>{error}</PesanError>
      <PesanSukses>{sukses}</PesanSukses>
      {!daftar && !error && <Memuat />}

      {daftar && (
        <div className="kartu overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-[11px] uppercase tracking-wide text-slate-600">
              <tr>{['Petugas', 'Jabatan', 'Kontak', 'Bergabung', ''].map((k) => <th key={k} className="px-5 py-3 font-semibold">{k}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {daftar.map((p) => (
                <tr key={p.id_petugas}>
                  <td className="px-5 py-3"><p className="font-semibold text-gelap">{p.pengguna.nama}</p><p className="text-xs text-slate-500">{p.nip}</p></td>
                  <td className="px-5 py-3">{p.jabatan}</td>
                  <td className="px-5 py-3">{p.pengguna.email}<p className="text-xs text-slate-500">{p.pengguna.no_telp}</p></td>
                  <td className="px-5 py-3">{tanggal(p.tgl_bergabung)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <button type="button" className="tombol-garis mr-2" onClick={() => { setErrorDialog(''); setSukses(''); setHapus(p) }}>Hapus</button>
                    <button type="button" className="tombol-gelap" onClick={() => buka(p)}>Ubah</button>
                  </td>
                </tr>
              ))}
              {!daftar.length && <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-500">Tidak ada petugas.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <Dialog judul={form.id ? 'Ubah petugas' : 'Tambah petugas'} onTutup={() => setForm(null)}>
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
            <label className="label block">{form.id ? 'Kata sandi baru (boleh kosong)' : 'Kata sandi (min. 8 karakter)'}
              <input name="password" type="password" minLength={8} required={!form.id} className="input" value={form.password} onChange={ubah} />
            </label>
            <PesanError>{errorDialog}</PesanError>
            <div className="flex justify-end gap-2">
              <button type="button" className="tombol-garis" onClick={() => setForm(null)}>Batal</button>
              <button type="submit" className="tombol-gelap" disabled={sibuk}>{sibuk ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </Dialog>
      )}

      {hapus && (
        <Dialog judul="Hapus petugas" onTutup={() => setHapus(null)}>
          <p className="mb-3 text-sm">Hapus akun {hapus.pengguna.nama}? Tindakan ini tidak bisa dibatalkan.</p>
          <PesanError>{errorDialog}</PesanError>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className="tombol-garis" onClick={() => setHapus(null)}>Batal</button>
            <button type="button" className="tombol-gelap" disabled={sibuk} onClick={() => kirim(() => api.delete(`/kepala/petugas/${hapus.id_petugas}`))}>Hapus</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

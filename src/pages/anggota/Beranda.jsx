import { ArrowRight, BadgeCheck, BookOpen, BookmarkCheck, CalendarCheck, Eye, Search, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Memuat from '../../components/Memuat.jsx'
import PesanError from '../../components/PesanError.jsx'
import SampulBuku from '../../components/SampulBuku.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import api, { bacaError } from '../../lib/api.js'
import { rupiah, tanggal } from '../../lib/format.js'

// Tanggal pendek untuk kotak statistik, mis. "29 Okt".
const tglPendek = (t) => new Date(`${t.slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

/**
 * Beranda Utama anggota (desain Figma "Beranda Utama").
 * Tidak butuh endpoint baru: data disusun dari tiga endpoint yang sudah ada.
 *   /anggota/ringkasan  -> angka di banner (jumlah dipinjam, denda)
 *   /anggota/peminjaman -> daftar pinjaman aktif
 *   /buku               -> koleksi pilihan
 */
export default function Beranda() {
  const { pengguna } = useAuth() // siapa yang login (nama, role, dst.)

  // Tiap data punya state sendiri. null = "belum selesai diambil".
  const [ringkasan, setRingkasan] = useState(null)
  const [pinjaman, setPinjaman] = useState(null)
  const [koleksi, setKoleksi] = useState(null)
  const [error, setError] = useState('')

  // useEffect dengan [] di akhir = jalan SEKALI saat halaman pertama dibuka.
  useEffect(() => {
    // Promise.all memanggil ketiga API bersamaan (lebih cepat daripada satu-satu).
    Promise.all([
      api.get('/anggota/ringkasan'),
      api.get('/anggota/peminjaman', { params: { riwayat: 0 } }), // 0 = yang sedang berjalan
      api.get('/buku', { params: { tersedia: 1 } }), // hanya yang stoknya ada
    ])
      .then(([r, p, b]) => {
        setRingkasan(r.data)
        // Dari semua yang berjalan, ambil yang benar-benar sedang dipinjam
        // (bukan yang masih "diajukan").
        setPinjaman(p.data.data.filter((x) => ['dipinjam', 'terlambat'].includes(x.status_pinjam)))
        setKoleksi(b.data.data.slice(0, 3)) // tampilkan 3 buku saja
      })
      .catch((err) => setError(bacaError(err).pesan))
  }, [])

  if (error) return <PesanError>{error}</PesanError>
  if (!ringkasan || !pinjaman || !koleksi) return <Memuat />

  // Jatuh tempo terdekat = tanggal terkecil. Format YYYY-MM-DD bisa diurutkan sebagai teks.
  const jatuhTempoTerdekat = pinjaman
    .map((p) => p.tgl_jatuh_tempo)
    .filter(Boolean)
    .sort()[0]

  // Sisa kuota = batas pinjam anggota dikurangi yang sedang terpakai.
  const kuotaTersedia = Math.max(ringkasan.kuota_pinjam - ringkasan.kuota_terpakai, 0)

  // Satu peminjaman bisa berisi beberapa eksemplar. Ratakan jadi satu daftar kartu.
  const kartuPinjaman = pinjaman.flatMap((p) => p.eksemplar.map((e) => ({ ...e, jatuhTempo: p.tgl_jatuh_tempo })))

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* ---------- 1. Banner sambutan ---------- */}
      <section className="space-y-5 rounded-2xl bg-gelap p-6 text-white lg:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="lencana bg-[#6FFBBE] text-[#002113]">Selamat datang kembali</span>
            <h1 className="mt-3 text-2xl font-bold text-white">Halo, {pengguna.nama}</h1>
            <p className="mt-1 text-sm text-[#8590A6]">
              Temukan buku referensi, cek ketersediaan rak, dan pantau pinjaman Anda dengan mudah.
            </p>
          </div>
          <Link to="/anggota/katalog" className="tombol-primer self-start md:self-auto">
            <Search className="h-4 w-4" aria-hidden="true" />
            Cari Buku Sekarang
          </Link>
        </div>

        {/* Tiga kotak statistik. Dibuat dari array supaya tidak menulis HTML yang sama 3x. */}
        <dl className="grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Sedang Dipinjam', `${ringkasan.sedang_dipinjam} Buku`, BookOpen, 'text-[#D8E2FF]', 'text-white'],
            ['Kuota Tersedia', `${kuotaTersedia} dari ${ringkasan.kuota_pinjam}`, BookmarkCheck, 'text-[#D8E2FF]', 'text-white'],
            ['Jatuh Tempo Terdekat', jatuhTempoTerdekat ? tglPendek(jatuhTempoTerdekat) : '-', CalendarCheck, 'text-[#6FFBBE]', 'text-white'],
            ringkasan.denda_tertunggak > 0
              ? ['Status Denda', rupiah(ringkasan.denda_tertunggak), TriangleAlert, 'text-red-300', 'text-red-300']
              : ['Status Denda', rupiah(0), BadgeCheck, 'text-[#6FFBBE]', 'text-[#6FFBBE]'],
          ].map(([label, nilai, Ikon, warnaIkon, warnaNilai]) => {
            // Kotak denda berubah merah penuh kalau ada denda yang belum dibayar.
            const merah = label === 'Status Denda' && ringkasan.denda_tertunggak > 0
            return (
            <div
              key={label}
              className={`flex items-center justify-between rounded-xl px-4 py-3 ${merah ? 'bg-red-500/20 ring-1 ring-red-400/50' : 'bg-white/10'}`}
            >
              <div>
                <dt className={`text-[11px] font-medium ${merah ? 'text-red-200' : 'text-[#D8E2FF]'}`}>{label}</dt>
                <dd className={`font-judul text-2xl font-bold ${warnaNilai}`}>{nilai}</dd>
              </div>
              <Ikon className={`h-7 w-7 ${warnaIkon}`} aria-hidden="true" />
            </div>
            )
          })}
        </dl>
      </section>

      {/* ---------- 2. Pinjaman aktif ---------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Pinjaman Aktif Anda</h2>
            <p className="text-sm text-slate-600">Buka detail buku untuk melihat lokasi rak.</p>
          </div>
          <Link to="/anggota/pinjaman" className="flex items-center gap-1 text-xs font-semibold text-primer hover:underline">
            Kelola pinjaman <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {kartuPinjaman.length === 0 ? (
          <div className="kartu p-6 text-center text-sm text-slate-600">Anda belum meminjam buku apa pun.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {kartuPinjaman.map((e) => (
              <article key={e.id_eksemplar} className="kartu flex gap-4 p-4">
                {/* SampulBuku otomatis membuat sampul berwarna kalau kolom cover di database kosong */}
                <SampulBuku buku={e.buku} kecil className="h-28 w-20 shrink-0 rounded-lg" />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-primer-muda px-2 py-0.5 text-[11px] font-semibold text-primer">
                        {e.buku?.lokasi_rak ?? e.lokasi_rak ?? '-'}
                      </span>
                      <span className="text-[11px] text-slate-500">Kembali: {tanggal(e.jatuhTempo)}</span>
                    </div>
                    <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug">{e.buku?.judul}</h3>
                    <p className="text-sm text-slate-600">{e.buku?.pengarang}</p>
                  </div>
                  <Link
                    to={`/anggota/buku/${e.id_buku}`}
                    className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-gelap hover:text-primer"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" /> Lihat Buku
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------- 3. Koleksi pilihan ---------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Koleksi Pilihan Perpustakaan</h2>
            <p className="text-sm text-slate-600">Buku yang tersedia untuk dipinjam hari ini.</p>
          </div>
          <Link to="/anggota/katalog" className="flex items-center gap-1 text-xs font-semibold text-primer hover:underline">
            Jelajah semua buku <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {koleksi.map((b) => (
            <Link key={b.id_buku} to={`/anggota/buku/${b.id_buku}`} className="kartu group space-y-3 p-3 transition hover:border-primer">
              <SampulBuku buku={b} className="h-40 w-full rounded-lg" />
              <div>
                <p className="text-[11px] font-semibold text-primer">
                  {b.kategori} • {b.lokasi_rak}
                </p>
                <h3 className="mt-0.5 line-clamp-2 text-base font-bold leading-snug transition group-hover:text-primer">{b.judul}</h3>
                <p className="text-sm text-slate-600">{b.pengarang}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
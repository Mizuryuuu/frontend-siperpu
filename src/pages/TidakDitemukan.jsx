import { Link } from 'react-router-dom'

export default function TidakDitemukan() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-judul text-6xl font-bold text-gelap">404</p>
      <p className="text-slate-600">Halaman yang Anda cari tidak ditemukan.</p>
      <Link to="/" className="tombol-gelap">
        Kembali ke beranda
      </Link>
    </div>
  )
}

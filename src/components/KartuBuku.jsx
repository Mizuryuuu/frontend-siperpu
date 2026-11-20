import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import SampulBuku from './SampulBuku.jsx'

export default function KartuBuku({ buku, tautan }) {
  const tersedia = buku.stok > 0

  return (
    <article className="kartu flex flex-col overflow-hidden">
      <div className="relative">
        <SampulBuku buku={buku} className="h-48 w-full" />
        <span
          className={`lencana absolute right-3 top-3 ${tersedia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${tersedia ? 'bg-sukses' : 'bg-bahaya'}`} />
          {tersedia ? `Tersedia: ${buku.stok}` : 'Stok habis'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primer">{buku.kategori}</p>
        <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug">{buku.judul}</h3>
        <p className="mt-1 text-sm text-slate-600">{buku.pengarang}</p>
        <p className="text-xs text-slate-500">
          {buku.penerbit} &bull; {buku.tahun_terbit}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Rak {buku.lokasi_rak || '-'}
          </span>
          <Link to={tautan} className="tombol-gelap px-3 py-1.5 text-xs">
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  )
}

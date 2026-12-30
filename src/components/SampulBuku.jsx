import { useEffect, useState } from 'react'

/**
 * Sampul buku. Jika kolom cover kosong (atau gambarnya gagal dimuat), dibuat
 * sampul sederhana dari judul dan pengarang dengan warna berdasarkan kategori.
 */
const PALET = [
  'from-slate-800 to-slate-600',
  'from-blue-800 to-blue-500',
  'from-emerald-800 to-emerald-500',
  'from-amber-700 to-amber-500',
  'from-teal-800 to-teal-500',
  'from-indigo-800 to-indigo-500',
]

// Alamat server backend (tanpa /api), dipakai bila cover hanya berisi path file.
const ORIGIN_BACKEND = (() => {
  try {
    return new URL(import.meta.env.VITE_API_URL || 'http://localhost:8000/api').origin
  } catch {
    return ''
  }
})()

// URL penuh dipakai apa adanya; path relatif diarahkan ke storage Laravel.
function urlCover(cover) {
  if (/^(https?:)?\/\//i.test(cover) || cover.startsWith('data:')) return cover
  if (cover.startsWith('/')) return ORIGIN_BACKEND + cover
  return `${ORIGIN_BACKEND}/storage/${cover}`
}

function warnaKategori(kategori = '') {
  // Hash sederhana supaya kategori yang sama selalu mendapat warna yang sama.
  let hash = 0
  for (const huruf of kategori) hash = (hash * 2 + huruf.charCodeAt(0)) % 9973
  return PALET[hash % PALET.length]
}

export default function SampulBuku({ buku, className = '', kecil = false }) {
  const [gagal, setGagal] = useState(false)
  useEffect(() => setGagal(false), [buku.cover])

  if (buku.cover && !gagal) {
    return (
      <img
        src={urlCover(buku.cover)}
        alt={`Sampul ${buku.judul}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setGagal(true)}
        className={`object-cover ${className}`}
      />
    )
  }
  // Sampul kecil (mis. kartu pinjaman): hanya judul, supaya teks tidak meluber.
  if (kecil) {
    return (
      <div
        className={`flex flex-col justify-end overflow-hidden bg-gradient-to-br p-2 text-white ${warnaKategori(buku.kategori)} ${className}`}
        aria-hidden="true"
      >
        <p className="line-clamp-4 font-judul text-[11px] font-semibold leading-tight">{buku.judul}</p>
      </div>
    )
  }
  return (
    <div
      className={`flex flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white ${warnaKategori(buku.kategori)} ${className}`}
      aria-hidden="true"
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-white/70">{buku.kategori}</span>
      <div>
        <p className="font-judul text-lg font-bold leading-snug">{buku.judul}</p>
        <p className="mt-1 text-xs text-white/80">{buku.pengarang}</p>
      </div>
    </div>
  )
} 
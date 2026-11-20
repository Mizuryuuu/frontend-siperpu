/**
 * Sampul buku. Jika kolom cover kosong, dibuat sampul sederhana dari
 * judul dan pengarang dengan warna berdasarkan kategori.
 */
const PALET = [
  'from-slate-800 to-slate-600',
  'from-blue-800 to-blue-500',
  'from-emerald-800 to-emerald-500',
  'from-amber-700 to-amber-500',
  'from-teal-800 to-teal-500',
  'from-indigo-800 to-indigo-500',
]

function warnaKategori(kategori = '') {
  // Hash sederhana supaya kategori yang sama selalu mendapat warna yang sama.
  let hash = 0
  for (const huruf of kategori) hash = (hash * 2 + huruf.charCodeAt(0)) % 9973
  return PALET[hash % PALET.length]
}

export default function SampulBuku({ buku, className = '' }) {
  if (buku.cover) {
    return <img src={buku.cover} alt={`Sampul ${buku.judul}`} className={`object-cover ${className}`} />
  }
  return (
    <div
      className={`flex flex-col justify-between bg-gradient-to-br p-4 text-white ${warnaKategori(buku.kategori)} ${className}`}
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

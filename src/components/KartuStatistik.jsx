/**
 * Kartu angka ringkasan untuk dashboard.
 * warna: 'biru' | 'hijau' | 'merah' | 'kuning'
 */
const WARNA = {
  biru: 'bg-primer-muda text-primer',
  hijau: 'bg-green-50 text-sukses',
  merah: 'bg-red-50 text-bahaya',
  kuning: 'bg-amber-50 text-peringatan',
}

export default function KartuStatistik({ label, nilai, keterangan, ikon: Ikon, warna = 'biru' }) {
  return (
    <div className="kartu p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {Ikon && (
          <span className={`rounded-lg p-2 ${WARNA[warna]}`}>
            <Ikon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 font-judul text-3xl font-bold text-gelap">{nilai}</p>
      {keterangan && <p className="mt-1 text-xs text-slate-500">{keterangan}</p>}
    </div>
  )
}

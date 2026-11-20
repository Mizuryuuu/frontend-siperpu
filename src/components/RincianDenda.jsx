import { LABEL_JENIS_DENDA, rupiah } from '../lib/format.js'

/** Daftar butir sebuah denda: jenis, buku, dan nominalnya. */
export default function RincianDenda({ detail }) {
  return (
    <ul className="space-y-1 text-sm">
      {detail.map((d) => (
        <li key={d.id_detail_denda} className="flex items-baseline justify-between gap-4">
          <span className="text-slate-600">
            <span className="font-semibold text-gelap">{LABEL_JENIS_DENDA[d.jenis_denda?.nama_jenis] ?? d.jenis_denda?.nama_jenis}</span>
            {d.jumlah_hari_terlambat > 0 && ` ${d.jumlah_hari_terlambat} hari`} • {d.buku?.judul}
          </span>
          <span className="whitespace-nowrap font-medium text-gelap">{rupiah(d.nominal)}</span>
        </li>
      ))}
    </ul>
  )
}

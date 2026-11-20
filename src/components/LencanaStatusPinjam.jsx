import { LABEL_STATUS_PINJAM, WARNA_STATUS_PINJAM } from '../lib/format.js'

export default function LencanaStatusPinjam({ status }) {
  return (
    <span className={`lencana ${WARNA_STATUS_PINJAM[status] ?? 'bg-slate-100 text-slate-700'}`}>
      {LABEL_STATUS_PINJAM[status] ?? status}
    </span>
  )
}

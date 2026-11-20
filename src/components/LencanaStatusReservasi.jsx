import { LABEL_STATUS_RESERVASI, WARNA_STATUS_RESERVASI } from '../lib/format.js'

export default function LencanaStatusReservasi({ status }) {
  return (
    <span className={`lencana whitespace-nowrap ${WARNA_STATUS_RESERVASI[status] ?? 'bg-slate-100 text-slate-700'}`}>
      {LABEL_STATUS_RESERVASI[status] ?? status}
    </span>
  )
}

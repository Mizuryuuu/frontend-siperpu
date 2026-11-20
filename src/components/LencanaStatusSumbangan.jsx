const LABEL = { menunggu: 'Menunggu verifikasi', disetujui: 'Disetujui', ditolak: 'Ditolak' }
const WARNA = {
  menunggu: 'bg-amber-100 text-amber-800',
  disetujui: 'bg-green-100 text-green-800',
  ditolak: 'bg-slate-200 text-slate-700',
}

export default function LencanaStatusSumbangan({ status }) {
  return (
    <span className={`lencana whitespace-nowrap ${WARNA[status] ?? 'bg-slate-100 text-slate-700'}`}>{LABEL[status] ?? status}</span>
  )
}

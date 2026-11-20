import { useEffect, useState } from 'react'
import api from '../../lib/api.js'
import Pengembalian from './sirkulasi/Pengembalian.jsx'
import PinjamLangsung from './sirkulasi/PinjamLangsung.jsx'

const TAB = [
  { kunci: 'kembali', label: 'Pengembalian' },
  { kunci: 'pinjam', label: 'Peminjaman langsung' },
]

/**
 * Sirkulasi di meja petugas (SRS Proses 5, 8, 9).
 */
export default function Sirkulasi() {
  const [tab, setTab] = useState('kembali')
  const [acuan, setAcuan] = useState(null) // pilihan lama pinjam, kuota, tarif denda

  useEffect(() => {
    api.get('/petugas/sirkulasi/acuan').then((res) => setAcuan(res.data)).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sirkulasi</h1>
        <p className="mt-1 text-sm text-slate-600">Catat pengembalian buku dan peminjaman langsung di meja petugas.</p>
      </div>

      <div className="flex gap-2" role="tablist">
        {TAB.map((t) => (
          <button
            key={t.kunci}
            type="button"
            role="tab"
            aria-selected={tab === t.kunci}
            onClick={() => setTab(t.kunci)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === t.kunci ? 'bg-gelap text-white' : 'bg-panel text-gelap hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'kembali' ? <Pengembalian acuan={acuan} /> : <PinjamLangsung acuan={acuan} />}
    </div>
  )
}

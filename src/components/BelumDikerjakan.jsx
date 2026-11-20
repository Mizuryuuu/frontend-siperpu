import { Hammer } from 'lucide-react'

/**
 * Halaman sementara untuk modul yang belum dibuat.
 * Isinya diambil dari components/menu.js. Setelah halaman aslinya jadi,
 * daftarkan di App.jsx dan ubah "selesai" menjadi true di menu.js.
 */
export default function BelumDikerjakan({ menu }) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="kartu p-8">
        <span className="inline-flex rounded-lg bg-amber-50 p-3 text-peringatan">
          <Hammer className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">{menu.label}</h1>
        <p className="mt-1 text-sm font-medium text-peringatan">Modul ini belum dikerjakan.</p>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">{menu.deskripsi}</p>

        <dl className="mt-6 space-y-4 text-sm">
          <div>
            <dt className="font-semibold text-gelap">Acuan SRS</dt>
            <dd className="text-slate-600">{menu.srs}</dd>
          </div>
          {menu.endpoint?.length > 0 && (
            <div>
              <dt className="font-semibold text-gelap">Usulan endpoint backend</dt>
              <dd>
                <ul className="mt-1 space-y-1">
                  {menu.endpoint.map((e) => (
                    <li key={e}>
                      <code className="rounded bg-panel px-2 py-0.5 text-xs text-gelap">{e}</code>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  )
}

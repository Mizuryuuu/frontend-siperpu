import { X } from 'lucide-react'
import { useEffect } from 'react'

/**
 * Jendela dialog sederhana di tengah layar. Tutup dengan tombol X, klik latar, atau Esc.
 */
export default function Dialog({ judul, onTutup, children, lebar = 'max-w-lg' }) {
  useEffect(() => {
    const tekan = (e) => e.key === 'Escape' && onTutup()
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  }, [onTutup])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gelap/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onTutup()}
    >
      <div className={`kartu max-h-[90vh] w-full ${lebar} overflow-y-auto p-6`} role="dialog" aria-modal="true" aria-label={judul}>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold">{judul}</h2>
          <button type="button" onClick={onTutup} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label="Tutup">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

import { LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { NAMA_ROLE } from '../lib/format.js'
import { MENU } from './menu.js'

/**
 * Kerangka halaman setelah login: sidebar menu + header + isi halaman.
 * Menu yang tampil mengikuti role akun yang login (tidak ada pemilih role).
 */
export default function LayoutAplikasi() {
  const { pengguna, keluar } = useAuth()
  const navigate = useNavigate()
  const [menuTerbuka, setMenuTerbuka] = useState(false)

  const daftarMenu = MENU[pengguna.role] ?? []
  const nomorInduk = pengguna.anggota?.no_anggota ?? pengguna.petugas?.nip ?? pengguna.kepala?.nip

  async function tanganiKeluar() {
    await keluar()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* Latar gelap saat menu terbuka di layar kecil */}
      {menuTerbuka && (
        <div className="fixed inset-0 z-30 bg-gelap/40 lg:hidden" onClick={() => setMenuTerbuka(false)} aria-hidden="true" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          menuTerbuka ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <span className="h-8 w-1.5 rounded bg-primer" aria-hidden="true" />
          <div>
            <p className="font-judul text-lg font-bold leading-none text-gelap">SIPERPU</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Sistem Informasi Perpustakaan
            </p>
          </div>
        </div>

        <nav className="p-3" aria-label="Menu utama">
          <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Menu</p>
          <ul className="space-y-1">
            {daftarMenu.map(({ path, label, ikon: Ikon }) => (
              <li key={path}>
                <NavLink
                  to={`/${pengguna.role}${path ? `/${path}` : ''}`}
                  end={path === ''}
                  onClick={() => setMenuTerbuka(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive ? 'bg-primer-muda text-primer' : 'text-slate-600 hover:bg-slate-50 hover:text-gelap'
                    }`
                  }
                >
                  <Ikon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
          <button
            type="button"
            className="rounded-lg p-2 text-gelap hover:bg-slate-100 lg:hidden"
            onClick={() => setMenuTerbuka((v) => !v)}
            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
          >
            {menuTerbuka ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <p className="hidden text-sm font-semibold text-gelap sm:block">Perpustakaan Umum</p>

          <div className="ml-auto flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-gelap">{pengguna.nama}</p>
              <p className="text-xs text-slate-500">
                {NAMA_ROLE[pengguna.role]}
                {nomorInduk ? ` • ${nomorInduk}` : ''}
              </p>
            </div>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gelap text-sm font-bold text-white"
              aria-hidden="true"
            >
              {pengguna.nama.charAt(0)}
            </span>
            <button type="button" onClick={tanganiKeluar} className="tombol-garis px-3 py-1.5 text-xs">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

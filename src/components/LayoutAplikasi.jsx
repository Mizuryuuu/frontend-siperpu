import { LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import logoNavy from '../assets/logo-navy.png'
import { useAuth } from '../context/AuthContext.jsx'
import { NAMA_ROLE } from '../lib/format.js'
import Dialog from './Dialog.jsx'
import { MENU } from './menu.js'

/**
 * Kerangka halaman setelah login: sidebar menu + header + isi halaman.
 * Menu yang tampil mengikuti role akun yang login (tidak ada pemilih role).
 */
export default function LayoutAplikasi() {
  const { pengguna, keluar } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuTerbuka, setMenuTerbuka] = useState(false)
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false)
  const [sedangKeluar, setSedangKeluar] = useState(false)

  const daftarMenu = MENU[pengguna.role] ?? []
  const nomorInduk = pengguna.anggota?.no_anggota ?? pengguna.petugas?.nip ?? pengguna.kepala?.nip

  // Judul header mengikuti halaman yang dibuka, mis. "Beranda Utama Anggota".
  const dasar = `/${pengguna.role}`
  const menuAktif = daftarMenu.find((m) => (m.path ? pathname.startsWith(`${dasar}/${m.path}`) : pathname === dasar))
  const judulHeader = menuAktif
    ? menuAktif.path === ''
      ? `${menuAktif.label} ${NAMA_ROLE[pengguna.role]}`
      : menuAktif.label
    : 'Perpustakaan Umum'

  async function tanganiKeluar() {
    setSedangKeluar(true)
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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 transform flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          menuTerbuka ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Link to={`/${pengguna.role}`} aria-label="SIPERPU, ke halaman utama" className="flex">
            <img src={logoNavy} alt="SIPERPU" className="h-14 w-auto" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Menu utama">
          <ul className="space-y-1">
            {daftarMenu.map(({ path, label, ikon: Ikon }) => (
              <li key={path}>
                <NavLink
                  to={`/${pengguna.role}${path ? `/${path}` : ''}`}
                  end={path === ''}
                  onClick={() => setMenuTerbuka(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive ? 'bg-gelap text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-gelap'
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

        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={() => setKonfirmasiKeluar(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#EFF4FF] px-3 py-2 text-xs font-semibold text-[#BA1A1A] transition hover:bg-[#FFDAD6]/60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar (Logout)
          </button>
        </div>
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

          <p className="hidden text-sm font-semibold text-gelap sm:block">{judulHeader}</p>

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
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {konfirmasiKeluar && (
        <Dialog judul="Keluar dari akun?" lebar="max-w-sm" onTutup={() => !sedangKeluar && setKonfirmasiKeluar(false)}>
          <p className="text-sm text-slate-600">Anda akan keluar dari SIPERPU dan perlu masuk lagi untuk melanjutkan.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="tombol-garis" onClick={() => setKonfirmasiKeluar(false)} disabled={sedangKeluar}>
              Batal
            </button>
            <button type="button" className="tombol bg-bahaya text-white hover:bg-red-700" onClick={tanganiKeluar} disabled={sedangKeluar}>
              {sedangKeluar ? 'Keluar...' : 'Ya, keluar'}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
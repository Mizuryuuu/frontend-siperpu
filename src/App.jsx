import { Navigate, Route, Routes } from 'react-router-dom'
import BelumDikerjakan from './components/BelumDikerjakan.jsx'
import LayoutAplikasi from './components/LayoutAplikasi.jsx'
import Memuat from './components/Memuat.jsx'
import { MENU } from './components/menu.js'
import RuteTerproteksi from './components/RuteTerproteksi.jsx'
import { useAuth } from './context/AuthContext.jsx'
import Daftar from './pages/Daftar.jsx'
import Login from './pages/Login.jsx'
import TidakDitemukan from './pages/TidakDitemukan.jsx'
import DetailBuku from './pages/anggota/DetailBuku.jsx'
import Katalog from './pages/anggota/Katalog.jsx'
import PinjamanSaya from './pages/anggota/PinjamanSaya.jsx'
import ReservasiSaya from './pages/anggota/ReservasiSaya.jsx'
import RiwayatDenda from './pages/anggota/RiwayatDenda.jsx'
import SumbanganAnggota from './pages/anggota/Sumbangan.jsx'
import LaporanKepala from './pages/kepala/Laporan.jsx'
import KelolaPetugas from './pages/kepala/Petugas.jsx'
import DashboardKepala from './pages/kepala/Dashboard.jsx'
import DashboardPetugas from './pages/petugas/Dashboard.jsx'
import Denda from './pages/petugas/Denda.jsx'
import Anggota from './pages/petugas/Anggota.jsx'
import Laporan from './pages/petugas/Laporan.jsx'
import PengajuanPinjam from './pages/petugas/PengajuanPinjam.jsx'
import Reservasi from './pages/petugas/Reservasi.jsx'
import Sirkulasi from './pages/petugas/Sirkulasi.jsx'
import SumbanganPetugas from './pages/petugas/Sumbangan.jsx'
import BerandaAnggota from './pages/anggota/Beranda.jsx'
import Notifikasi from './pages/anggota/Notifikasi.jsx'

// Halaman awal: arahkan ke halaman utama sesuai role, atau ke login.
function Beranda() {
  const { pengguna, memuat } = useAuth()
  if (memuat) return <Memuat layarPenuh />
  return <Navigate to={pengguna ? `/${pengguna.role}` : '/login'} replace />
}

// Membuat rute sementara untuk semua menu yang belum selesai.
function ruteBelumDikerjakan(role) {
  return MENU[role]
    .filter((m) => !m.selesai)
    .map((m) => <Route key={m.path} path={m.path} element={<BelumDikerjakan menu={m} />} />)
}

function area(role) {
  return (
    <RuteTerproteksi role={role}>
      <LayoutAplikasi />
    </RuteTerproteksi>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Beranda />} />
      <Route path="/login" element={<Login />} />
      <Route path="/daftar" element={<Daftar />} />

      {/* ---------- Anggota ---------- */}
      <Route path="/anggota" element={area('anggota')}>
        <Route index element={<BerandaAnggota />} />
        <Route path="katalog" element={<Katalog />} />
        <Route path="buku/:id" element={<DetailBuku />} />
        <Route path="pinjaman" element={<PinjamanSaya />} />
        <Route path="reservasi" element={<ReservasiSaya />} />
        <Route path="riwayat" element={<RiwayatDenda />} />
        <Route path="sumbangan" element={<SumbanganAnggota />} />
        <Route path="notifikasi" element={<Notifikasi />} />
        {ruteBelumDikerjakan('anggota')}
      </Route>

      {/* ---------- Petugas ---------- */}
      <Route path="/petugas" element={area('petugas')}>
        <Route index element={<DashboardPetugas />} />
        <Route path="buku" element={<Katalog />} />
        <Route path="buku/:id" element={<DetailBuku />} />
        <Route path="pengajuan" element={<PengajuanPinjam />} />
        <Route path="sirkulasi" element={<Sirkulasi />} />
        <Route path="reservasi" element={<Reservasi />} />
        <Route path="sumbangan" element={<SumbanganPetugas />} />
        <Route path="denda" element={<Denda />} />
        <Route path="anggota" element={<Anggota />} />
        <Route path="laporan" element={<Laporan />} />
        {ruteBelumDikerjakan('petugas')}
      </Route>

      {/* ---------- Kepala Perpustakaan ---------- */}
      <Route path="/kepala" element={area('kepala')}>
        <Route index element={<DashboardKepala />} />
        <Route path="laporan" element={<LaporanKepala />} />
        <Route path="petugas" element={<KelolaPetugas />} />
        {ruteBelumDikerjakan('kepala')}
      </Route>

      <Route path="*" element={<TidakDitemukan />} />
    </Routes>
  )
}

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Memuat from './Memuat.jsx'

/**
 * Hanya menampilkan isi jika pengguna sudah login DAN role-nya sesuai.
 * Belum login -> ke /login. Role lain -> ke halaman utama role-nya sendiri.
 */
export default function RuteTerproteksi({ role, children }) {
  const { pengguna, memuat } = useAuth()

  if (memuat) return <Memuat layarPenuh />
  if (!pengguna) return <Navigate to="/login" replace />
  if (pengguna.role !== role) return <Navigate to={`/${pengguna.role}`} replace />

  return children
}

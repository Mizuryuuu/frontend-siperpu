import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  History,
  Home,
  LayoutDashboard,
  Library,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react'

/**
 * Daftar menu per role. Satu entri = satu halaman.
 *
 *  path     : alamat relatif terhadap /<role> ('' = halaman utama role)
 *  selesai  : true jika halamannya sudah dibuat. Jika false, aplikasi otomatis
 *             menampilkan halaman "belum dikerjakan" berisi deskripsi di bawah.
 *  srs      : proses pada SRS yang dicakup halaman ini
 *  endpoint : usulan endpoint backend (lihat backend/routes/api.php)
 */
export const MENU = {
  anggota: [
    { path: '', label: 'Beranda Utama', ikon: Home, selesai: true },
    { path: 'katalog', label: 'Jelajah & Cari Buku', ikon: BookOpen, selesai: true },
    {
      path: 'pinjaman',
      label: 'Pinjaman Saya',
      ikon: BookMarked,
      selesai: true,
      srs: 'Proses 5 (Meminjam Buku)',
      deskripsi:
        'Daftar pengajuan dan pinjaman yang sedang berjalan milik anggota, lengkap dengan status (diajukan, disetujui, dipinjam, terlambat) dan tanggal jatuh tempo.',
      endpoint: ['POST /anggota/peminjaman', 'GET /anggota/peminjaman'],
    },
    {
      path: 'reservasi',
      label: 'Reservasi Saya',
      ikon: ClipboardCheck,
      selesai: true,
      srs: 'Tambahan (tidak ada di SRS)',
      deskripsi:
        'Antrean reservasi anggota untuk buku yang stoknya habis: posisi antrean, status, dan batas waktu pengambilan (2x24 jam setelah buku siap).',
      endpoint: ['POST /anggota/reservasi', 'GET /anggota/reservasi'],
    },
    {
      path: 'riwayat',
      label: 'Riwayat & Denda',
      ikon: History,
      selesai: true,
      srs: 'Proses 5 dan 6',
      deskripsi: 'Riwayat peminjaman yang sudah selesai serta daftar denda beserta status pembayarannya.',
      endpoint: ['GET /anggota/peminjaman?riwayat=1', 'GET /anggota/denda'],
    },
    {
      path: 'sumbangan',
      label: 'Sumbangan Buku',
      ikon: HeartHandshake,
      selesai: true,
      srs: 'Proses 11 (alur diubah: perlu verifikasi petugas)',
      deskripsi:
        'Formulir pengajuan sumbangan buku (judul, pengarang, jumlah) dan riwayat sumbangan dengan status menunggu, disetujui, atau ditolak.',
      endpoint: ['POST /anggota/sumbangan', 'GET /anggota/sumbangan'],
    },
    {
      path: 'notifikasi',
      label: 'Notifikasi',
      ikon: Bell,
      selesai: true,
      srs: 'Tambahan (tidak ada di SRS)',
      deskripsi:
        'Notifikasi di dalam aplikasi: pengajuan disetujui/ditolak, buku reservasi siap diambil, dan pengingat jatuh tempo.',
      endpoint: ['GET /notifikasi', 'PATCH /notifikasi/{id}/baca'],
    },
  ],

  petugas: [
    { path: '', label: 'Dashboard', ikon: LayoutDashboard, selesai: true },
    {
      path: 'pengajuan',
      label: 'Pengajuan Pinjam',
      ikon: ClipboardCheck,
      selesai: true,
      srs: 'Proses 5 (Meminjam Buku)',
      deskripsi:
        'Daftar pengajuan pinjam dari anggota yang menunggu verifikasi. Petugas menyetujui (mengisi tanggal pinjam dan jatuh tempo) atau menolak dengan alasan.',
      endpoint: [
        'GET /petugas/peminjaman?status=diajukan',
        'POST /petugas/peminjaman/{id}/setujui',
        'POST /petugas/peminjaman/{id}/tolak',
      ],
    },
    {
      path: 'sirkulasi',
      label: 'Sirkulasi',
      ikon: ArrowLeftRight,
      selesai: true,
      srs: 'Proses 5, 8, dan 9',
      deskripsi:
        'Peminjaman langsung di meja petugas (pilih anggota, masukkan barcode eksemplar, durasi 7/14/21 hari) dan proses pengembalian (kondisi buku, hitung denda otomatis, stok kembali tersedia).',
      endpoint: ['POST /petugas/peminjaman', 'POST /petugas/peminjaman/{id}/kembalikan'],
    },
    {
      path: 'reservasi',
      label: 'Reservasi',
      ikon: BookMarked,
      selesai: true,
      srs: 'Tambahan (tidak ada di SRS)',
      deskripsi:
        'Antrean reservasi semua anggota. Saat buku dikembalikan, eksemplar ditahan untuk antrean pertama selama 2x24 jam, lalu kedaluwarsa otomatis jika tidak diambil.',
      endpoint: ['GET /petugas/reservasi', 'POST /petugas/reservasi/{id}/selesai'],
    },
    {
      path: 'buku',
      label: 'Katalog & Inventaris',
      ikon: Library,
      selesai: true,
    },
    {
      path: 'sumbangan',
      label: 'Sumbangan & Verifikasi',
      ikon: HeartHandshake,
      selesai: true,
      srs: 'Proses 11 (Sumbangan Buku)',
      deskripsi:
        'Verifikasi sumbangan dari anggota dan input sumbangan offline. Jika disetujui, buku dan eksemplarnya masuk ke katalog; jika ditolak, alasan dicatat.',
      endpoint: [
        'GET /petugas/sumbangan?status=menunggu',
        'POST /petugas/sumbangan',
        'POST /petugas/sumbangan/{id}/setujui',
        'POST /petugas/sumbangan/{id}/tolak',
      ],
    },
    {
      path: 'anggota',
      label: 'Manajemen Anggota',
      ikon: Users,
      selesai: false,
      srs: 'Proses 3 (Kelola Anggota)',
      deskripsi: 'Tambah, ubah, cari, dan nonaktifkan anggota, serta melihat riwayat peminjaman tiap anggota.',
      endpoint: ['GET /petugas/anggota', 'POST /petugas/anggota', 'PUT /petugas/anggota/{id}'],
    },
    {
      path: 'denda',
      label: 'Denda & Pembayaran',
      ikon: Wallet,
      selesai: true,
      srs: 'Proses 6 dan 7',
      deskripsi:
        'Daftar denda anggota dan pelunasan tunai (uang diterima, kembalian, status lunas). QRIS dan VA cukup sebagai label metode.',
      endpoint: ['GET /petugas/denda', 'POST /petugas/denda/{id}/bayar'],
    },
    {
      path: 'laporan',
      label: 'Laporan',
      ikon: BarChart3,
      selesai: false,
      srs: 'Proses 12 (Membuat Laporan)',
      deskripsi:
        'Membuat laporan per periode (buku, anggota, peminjaman, denda) yang tersimpan dan bisa dibaca Kepala Perpustakaan.',
      endpoint: ['GET /petugas/laporan', 'POST /petugas/laporan'],
    },
  ],

  kepala: [
    { path: '', label: 'Dashboard', ikon: LayoutDashboard, selesai: true },
    {
      path: 'laporan',
      label: 'Laporan',
      ikon: BarChart3,
      selesai: false,
      srs: 'Proses 13 (Informasi Laporan)',
      deskripsi: 'Membaca dan mencetak laporan yang dibuat petugas, difilter per jenis dan periode.',
      endpoint: ['GET /kepala/laporan'],
    },
    {
      path: 'petugas',
      label: 'Kelola Petugas',
      ikon: UserCog,
      selesai: false,
      srs: 'Proses 1 (Kelola Data Petugas dan Hak Akses)',
      deskripsi: 'Tambah, ubah, hapus, dan melihat data petugas. Akun petugas hanya bisa dibuat dari halaman ini.',
      endpoint: ['GET /kepala/petugas', 'POST /kepala/petugas', 'PUT /kepala/petugas/{id}', 'DELETE /kepala/petugas/{id}'],
    },
  ],
}

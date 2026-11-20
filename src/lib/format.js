export const rupiah = (angka) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(angka || 0),
  )

export const tanggal = (nilai) =>
  nilai
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(nilai))
    : '-'

export const NAMA_ROLE = {
  anggota: 'Anggota',
  petugas: 'Petugas Perpustakaan',
  kepala: 'Kepala Perpustakaan',
}

export const LABEL_STATUS_EKSEMPLAR = {
  tersedia: 'Tersedia',
  dipinjam: 'Dipinjam',
  ditahan: 'Ditahan',
  rusak: 'Rusak',
  hilang: 'Hilang',
}

export const LABEL_KONDISI = {
  baik: 'Baik',
  rusak_ringan: 'Rusak ringan',
  rusak_berat: 'Rusak berat',
}

export const LABEL_STATUS_PINJAM = {
  diajukan: 'Menunggu verifikasi',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  dipinjam: 'Dipinjam',
  dikembalikan: 'Dikembalikan',
  terlambat: 'Terlambat',
}

export const WARNA_STATUS_PINJAM = {
  diajukan: 'bg-amber-100 text-amber-800',
  disetujui: 'bg-primer-muda text-primer',
  ditolak: 'bg-slate-200 text-slate-700',
  dipinjam: 'bg-primer-muda text-primer',
  dikembalikan: 'bg-green-100 text-green-800',
  terlambat: 'bg-red-100 text-red-700',
}

export const LABEL_JENIS_DENDA = {
  terlambat: 'Terlambat',
  rusak: 'Rusak',
  hilang: 'Hilang',
}

export const LABEL_METODE_BAYAR = {
  tunai: 'Tunai',
  qris: 'QRIS',
  va: 'Virtual Account',
}

export const LABEL_STATUS_RESERVASI = {
  mengantre: 'Mengantre',
  siap_diambil: 'Siap diambil',
  selesai: 'Selesai',
  kedaluwarsa: 'Kedaluwarsa',
}

export const WARNA_STATUS_RESERVASI = {
  mengantre: 'bg-amber-100 text-amber-800',
  siap_diambil: 'bg-green-100 text-green-800',
  selesai: 'bg-primer-muda text-primer',
  kedaluwarsa: 'bg-slate-200 text-slate-700',
}

// Tanggal beserta jam, misalnya "15 Nov 2026 21.30".
export const tanggalJam = (nilai) =>
  nilai
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
        new Date(nilai),
      )
    : '-'

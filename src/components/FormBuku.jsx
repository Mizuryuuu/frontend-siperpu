/**
 * Kolom-kolom data buku. Dipakai di dialog tambah/ubah buku dan saat
 * menyetujui sumbangan sebagai judul baru.
 *
 *  nilai, onUbah  : objek isian dan fungsi (nama, nilai) => void
 *  perKolom       : pesan validasi per kolom dari bacaError
 *  daftarKategori : saran kategori yang sudah ada
 *  wajibJudul     : false jika judul/pengarang boleh kosong (bawaan dari sumbangan)
 */
export const BUKU_KOSONG = {
  judul: '',
  pengarang: '',
  penerbit: '',
  tahun_terbit: '',
  isbn: '',
  kategori: '',
  lokasi_rak: '',
  nomor_panggil: '',
  bahasa: 'Indonesia',
  jumlah_halaman: '',
  cover: '',
  sinopsis: '',
}

// Kolom kosong dikirim sebagai null supaya lolos aturan "nullable" di server.
export const siapkanBuku = (nilai) =>
  Object.fromEntries(Object.entries(nilai).map(([k, v]) => [k, v === '' || v === undefined ? null : v]))

export default function FormBuku({ nilai, onUbah, perKolom = {}, daftarKategori = [], wajibJudul = true }) {
  const kolom = (nama, label, opsi = {}) => (
    <div className={opsi.lebar ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={`buku-${nama}`}>
        {label}
        {opsi.wajib && <span className="text-bahaya"> *</span>}
      </label>
      <input
        id={`buku-${nama}`}
        className="input"
        type={opsi.type ?? 'text'}
        value={nilai[nama] ?? ''}
        onChange={(e) => onUbah(nama, e.target.value)}
        required={opsi.wajib}
        maxLength={opsi.maks}
        min={opsi.min}
        max={opsi.max}
        list={opsi.list}
        placeholder={opsi.placeholder}
      />
      {perKolom[nama] && <p className="mt-1 text-xs text-bahaya">{perKolom[nama]}</p>}
    </div>
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {kolom('judul', 'Judul', { wajib: wajibJudul, maks: 200, lebar: true })}
      {kolom('pengarang', 'Pengarang', { wajib: wajibJudul, maks: 100 })}
      {kolom('penerbit', 'Penerbit', { wajib: true, maks: 100 })}
      {kolom('tahun_terbit', 'Tahun terbit', { wajib: true, type: 'number', min: 1901, max: new Date().getFullYear() })}
      {kolom('kategori', 'Kategori', { wajib: true, maks: 50, list: 'saran-kategori' })}
      {kolom('isbn', 'ISBN', { maks: 20 })}
      {kolom('bahasa', 'Bahasa', { maks: 30 })}
      {kolom('lokasi_rak', 'Lokasi rak', { maks: 30, placeholder: 'mis. FIK-01' })}
      {kolom('nomor_panggil', 'Nomor panggil', { maks: 30 })}
      {kolom('jumlah_halaman', 'Jumlah halaman', { type: 'number', min: 1 })}
      {kolom('cover', 'Alamat gambar sampul (URL)', { type: 'url', maks: 255, placeholder: 'https://...' })}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="buku-sinopsis">
          Sinopsis
        </label>
        <textarea
          id="buku-sinopsis"
          className="input"
          rows={3}
          value={nilai.sinopsis ?? ''}
          onChange={(e) => onUbah('sinopsis', e.target.value)}
        />
        {perKolom.sinopsis && <p className="mt-1 text-xs text-bahaya">{perKolom.sinopsis}</p>}
      </div>
      <datalist id="saran-kategori">
        {daftarKategori.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
    </div>
  )
}

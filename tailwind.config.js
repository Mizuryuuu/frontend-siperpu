/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Palet diambil dari referensi Figma (warna perkiraan dari tangkapan layar).
      colors: {
        primer: {
          DEFAULT: '#2170E4', // biru utama: tombol aksi, tautan, menu aktif
          tua: '#1A5CC0',
          muda: '#E8F0FE',
        },
        gelap: '#1E293B', // navy: tombol utama, hero, teks judul
        latar: '#F8F9FF', // latar halaman
        panel: '#EEF3FB', // panel biru muda
        sukses: '#16A34A',
        bahaya: '#DC2626',
        peringatan: '#D97706',
      },
      fontFamily: {
        // Judul & angka besar = Lexend (paling mirip wordmark logo), isi = Hanken Grotesk.
        // Font dimuat dari Google Fonts di index.html (cadangan: font bawaan sistem).
        judul: ['Lexend', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        sans: ['"Hanken Grotesk"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        kartu: '0 1px 2px rgba(30, 41, 59, 0.06), 0 1px 3px rgba(30, 41, 59, 0.08)',
      },
    },
  },
  plugins: [],
}
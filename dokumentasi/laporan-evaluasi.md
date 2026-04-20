# Laporan Evaluasi Hasil & Pengembangan Lanjutan

## Fungsi yang Telah Berhasil Berjalan dengan Baik
1. **Multi-Role**: Admin, Petugas, dan Peminjam telah berhasil masuk ke dashboard yang sesuai berkat JWT Session dari NextAuth.
2. **Kalkulasi Otomatis Stok (Triggers & Procedures)**: Saat peminjaman disetujui, jumlah ketersediaan alat langsung di-update. Denda terhitung otomatis.
3. **Cetak Laporan**: File cetak siap print (Ctrl+P) memilah kolom tertentu yang dibutuhkan.
4. **Keamanan (Route Guards)**: Usaha masuk ke URL beda peran tanpa izin langsung dihadang Middleware untuk diarahkan kembali ke login.

## Catatan Bug (Masalah Tersisa)
1. **Timezone Denda**: Function Postgre `CURRENT_TIMESTAMP` atau komputasi JS `new Date()` dapat bertabrakan jika server di-deploy di negara yang beda (seperti Vercel Edge Server) dibanding letak institusi SMK (Indonesia Barat/dll).
   - *Rencana perbaikan*: Mem-passing date yang di set format (GMT+7) dari Front-End pada saat panggil eksekusi pemulangan.

## Rencana Pengembangan Selanjutnya (Pasca-UKK)
- **Bar-code & QR-code Scanner**: Menambahkan kapabilitas kamera pada komponen UI Next.js untuk memperkirakan kecepatan petugas dalam menyetujui barang dengan *Scan ID barang*.
- **Peringatan Email otomatis**: Mengintegrasikan sistem dengan API seperti *Resend* atau *Nodemailer* saat deadline tanggal pengembalian peminjam tinggal 1 hari.
- **Aplikasi PWA (Progressive Web App)**: Membuat *manifest.json* supaya tampilan web bisa diunduh ke Homescreen Smartphone sebagai aplikasi native.

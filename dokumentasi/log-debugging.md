# Log Debugging Singkat

Sebagian error umum yang harus dicatat dan telah diselesaikan saat masa pengembangan proyek (23 Jam):

## 1. Auth NextAuth selalu melempar error "CredentialsSignin"
- **Penyebab**: Hash bcrypt tidak dibandingkan dengan string secara benar di Postgres (Type-mismatch pada server actions) atau kolom password tidak terpanggil (Prisma mem-filter password by default kadang kala).
- **Solusi**: Memastikan di dalam `authorize(credentials)` kita memanggil `.findUnique` dengan mem-passing parameter data yang dieksekusi `bcrypt.compare` secara explisit dengan Async Await (Promise).

## 2. Trigger Perhitungan Denda tidak Tereksekusi
- **Penyebab**: Kondisi IF di trigger membandingkan operator `=` untuk string enum. Di Postgres, saat tipe enum digunakan dari ORM, kadang ORM melempar string murni.
- **Solusi**: Memastikan enum dibuat di level Postgres (`CREATE TYPE "StatusPeminjaman"...`) dan Next.js juga menyimpan nilainya secara selaras di `schema.prisma`. Trigger hanya peduli saat row `OLD.status` dan `NEW.status` dievaluasi di block `AFTER UPDATE`.

## 3. Hydration Error Next.js
- **Penyebab**: Komponen di `Header.tsx` merender tanggal/waktu spesifik dari server secara acak, tidak sinkron antara HTML pra-render dan HTML browser klien.
- **Solusi**: Ditambahkan `suppressHydrationWarning` atau komponen jam/waktu dipindahkan ke `useEffect` yang hanya akan dimuat setelah first-render komplit di sisi Klien.

## 4. Prisma $executeRaw Error Parameter Type
- **Penyebab**: Stored procedure SQL Murni tidak mengetahui jenis tipe data JavaScript yang dioper (terutama tipe date).
- **Solusi**: Dilakukan Type Casting secara eksplisit pada variable template lateral. Contoh: `${tanggal_pinjam}::date` atau `${petugasId}::int`.

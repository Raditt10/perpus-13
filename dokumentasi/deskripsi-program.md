# Deskripsi Program - Aplikasi Peminjaman Alat Gudang 13

## 1. Latar Belakang & Tujuan
Gudang 13 merupakan sistem simulasi inventarisasi dan peminjaman alat praktik sekolah, ditujukan sebagai proyek *Uji Kompetensi Keahlian (UKK)* bidang Rekayasa Perangkat Lunak. Tujuan sistem ini adalah memastikan aset inventaris (seperti kabel jaringan, proyektor, dll) terjaga riwayat keluar-masuknya dan otomatis terhitung sanksi/denda jika siswa telat mengembalikan sesuai tenggat waktu yang dijanjikan.

## 2. Metodologi Pengembangan: Prototype
Aplikasi ini dikembangkan menggunakan **Metode Prototype** yang berfokus pada kecepatan pembuatan modul interaksi pengguna awal (MVP / *Minimum Viable Product*), didesain lalu disempurnakan berdasarkan umpan balik fungsional hingga memenuhi standar spesifikasi database (SP & Triggers) yang diminta oleh penguji.

Tahapan ringkas:
1. Analisis Kebutuhan (Menjabarkan 3 peran user & kebutuhan database/SQL).
2. Mendesain prototipe UI Next.js + TailwindCSS.
3. Menulis kerangka SQL & Prisma Schema.
4. Menghubungkan Back-End API & Front-End.
5. Pengujian & Evaluasi Flow.

## 3. Teknologi yang Digunakan
* **Frontend**: Next.js 15 (React), Tailwind CSS v4, Heroicons.
* **Backend**: Route Handlers Next.js App Router (Node.js).
* **Database**: PostgreSQL (di-host pada Supabase).
* **ORM**: Prisma 6 (untuk query SQL, schema management, dan eksekusi Stored Procedure Mentah).
* **Autentikasi**: JSON Web Token (JWT) dikelola oleh *NextAuth.js v5 (Auth.js)* dengan sistem hash Bcrypt.

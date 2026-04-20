# Flowchart / Alur Logika Sistem

Berikut adalah representasi alur (flowchart) dari fitur-fitur transaksi fundamental yang diperlukan pada Soal Praktik Kejuruan (UKK).

### 1. Alur Login (Autentikasi Multi-User)
```mermaid
graph TD
    A([Mulai]) --> B[Buka Halaman /login]
    B --> C[/Input Email & Password/]
    C --> D{Apakah Kredensial Valid?}
    D -- Tidak --> E[Tampilkan Pesan Error: Email/Sandi Salah]
    E --> C
    D -- Ya --> F{Pengecekan Role?}
    F -- Admin --> G[Redirect ke /admin]
    F -- Petugas --> H[Redirect ke /petugas]
    F -- Peminjam --> I[Redirect ke /peminjam]
    G --> J([Selesai])
    H --> J
    I --> J
```

### 2. Alur Pengajuan Peminjaman Alat (Peminjam & Petugas)
```mermaid
graph TD
    A([Mulai]) --> B[Peminjam Buka /daftar-alat]
    B --> C[Klik Ajukan Alat]
    C --> D[/Input Alat, Jumlah, Tgl Kembali/]
    D --> E[Simpan sbg Status 'Menunggu']
    E --> F[Petugas Buka /peminjaman]
    F --> G{Setujui Peminjaman?}
    G -- Tidak --> H[Biarkan / Ubah jd Ditolak]
    H --> Z([Selesai])
    
    G -- Ya --> I[Hitung Ketersediaan Stok PostgreSQL]
    I --> J{Apakah Stok >= Jumlah Pinjam?}
    J -- Tidak --> K[Tolak, Error Stok Kosong]
    J -- Ya --> L[PostgreSQL Ubah Status jadi 'Dipinjam']
    L --> M[PostgreSQL Kurangi 'jumlah_tersedia' di tabel Alat]
    M --> Z
```

### 3. Alur Pengembalian Alat & Penghitungan Denda (Trigger PostgreSQL)
```mermaid
graph TD
    A([Mulai]) --> B[Peminjam Menekan Tombol 'Kembalikan Sekarang']
    B --> C[Ubah status di database menjadi 'dikembalikan']
    C --> D[PostgreSQL TRIGGER TRG_PENGEMBALIAN_ALAT AKTIF!]
    D --> E[Catat 'tanggal_kembali_aktual']
    E --> F{Apakah Tgl Aktual > Tgl Rencana?}
    F -- Ya --> G[Panggil Function PostgreSQL fn_hitung_denda]
    G --> H[Kalkulasi Selisih Hari * Rp5000]
    H --> I[Simpan Total Denda ke Record]
    F -- Tidak --> J[Set Denda = Rp 0]
    I --> K
    J --> K
    K[Tambahkan / Kembalikan 'jumlah_tersedia' di Tabel Alat secara Otomatis]
    K --> Z([Selesai])
```

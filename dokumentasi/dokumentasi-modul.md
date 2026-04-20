# Template Dokumentasi Modul (Input - Proses - Output)

## Modul Login (Contoh)
- **Input**: Email & Kata Sandi
- **Proses**: Komparasi hash Bcrypt, pembuatan session JWT via NextAuth
- **Output**: JSON Web Token & Akses ke Dashboard
- **Fungsi/Prosedur terkait**: `/api/auth/[...nextauth]`

## Modul Pengajuan Peminjaman
- **Input**: 
- **Proses**: 
- **Output**: 
- **Fungsi/Prosedur terkait**: Stored Procedure `sp_ajukan_peminjaman`

## Modul Persetujuan Peminjaman
- **Input**: 
- **Proses**: 
- **Output**: 
- **Fungsi/Prosedur terkait**: Stored Procedure `sp_setujui_peminjaman`

## Modul Pengembalian & Denda
- **Input**: 
- **Proses**: 
- **Output**: 
- **Fungsi/Prosedur terkait**: Function `fn_hitung_denda`, Trigger `trg_pengembalian_alat`

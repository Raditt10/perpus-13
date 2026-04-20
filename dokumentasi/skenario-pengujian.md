# Skenario Pengujian (Test Cases)

| No | Modul | Skenario Uji | Status | Hasil (Screenshot) | Keterangan |
|----|-------|--------------|--------|--------------------|------------|
| 1 | Login | Login dengan kredensial valid (Admin) | [ ] | *Screenshot di sini* | Harusnya diarahkan ke dashboard Admin |
| 2 | Login | Login dengan password salah | [ ] | *Screenshot di sini* | Harusnya muncul pesan error sandi salah |
| 3 | CRUD Alat | Tambah alat baru sebagai Admin | [ ] | *Screenshot di sini* | Data tersimpan di database dan tampil di tabel |
| 4 | Hak Akses | Peminjam mencoba akses URL `/admin/alat` | [ ] | *Screenshot di sini* | Harusnya ditolak (redirect ke halaman yang sesuai) |
| 5 | Transaksi | Peminjam mengajukan alat | [ ] | *Screenshot di sini* | Status masuk ke 'menunggu' |
| 6 | Transaksi | Petugas setujui alat (Stok Valid) | [ ] | *Screenshot di sini* | Stok berkurang, status jadi 'dipinjam' |
| 7 | Transaksi | Pengembalian terlambat (tes denda) | [ ] | *Screenshot di sini* | Denda dihitung (Rp5.000/hari) via Trigger PostgreSQL |

# Entity Relationship Diagram (ERD) & Struktur Database

Gudang 13 menggunakan **PostgreSQL** yang dihosting oleh Supabase. Diagram ini menggambarkan bagaimana tabel-tabel saling terhubung. Relasi menggunakan integritas referensial (Foreign Key) yang valid.

## Mermaid ERD Visualization

```mermaid
erDiagram
    pengguna {
        int id PK
        varchar nama_lengkap
        varchar email UK
        varchar kata_sandi
        Peran peran "admin | petugas | peminjam"
        varchar no_telepon
        varchar alamat
        boolean aktif
    }

    kategori_alat {
        int id PK
        varchar nama_kategori UK
        text deskripsi
    }

    alat {
        int id PK
        varchar nama_alat
        int kategori_id FK
        int jumlah_total
        int jumlah_tersedia
        KondisiAlat kondisi "baik | rusak_ringan | rusak_berat"
        varchar lokasi_penyimpanan
    }

    peminjaman {
        int id PK
        int pengguna_id FK
        int alat_id FK
        int jumlah_pinjam
        date tanggal_pinjam
        date tanggal_kembali_rencana
        date tanggal_kembali_aktual
        StatusPeminjaman status "menunggu | disetujui | dipinjam | dikembalikan"
        int denda
        int disetujui_oleh FK
    }

    log_aktivitas {
        int id PK
        int pengguna_id FK
        varchar aksi
        varchar tabel_terkait
        text keterangan
    }

    pengguna ||--o{ peminjaman : "mengajukan_sbg_peminjam"
    pengguna ||--o{ peminjaman : "menyetujui_sbg_petugas"
    pengguna ||--o{ log_aktivitas : "melakukan"
    kategori_alat ||--o{ alat : "memiliki"
    alat ||--o{ peminjaman : "dipinjam_dalam"
```

## Relasi Database (Cascades)
- Hapus Data Kategori ➔ Semua Data Alat dengan Kategori tersebut akan ikut terhapus (`CASCADE`).
- Hapus Data Alat ➔ Semua Histori Peminjaman terkait Alat tersebut akan ikut terhapus (`CASCADE`).
- Hapus Data Peminjam ➔ Semua Histori Peminjamannya ikut terhapus (`CASCADE`), tapi `log_aktivitas` nya menjadi `NULL` (`SET NULL`) agar rekam jejak sistem tidak hilang secara keseluruhan.

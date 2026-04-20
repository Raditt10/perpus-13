# Panduan Alert Component

Alert component yang telah dibuat adalah sistem notifikasi yang sederhana namun elegan untuk menampilkan pesan feedback kepada user.

## Struktur File

```
src/
├── components/
│   ├── Alert.tsx           # Komponen alert individual
│   └── AlertContainer.tsx  # Container untuk semua alert
├── context/
│   └── AlertContext.tsx    # Context untuk state management
└── hooks/
    └── useAlert.ts         # Custom hook untuk menggunakan alert
```

## Fitur

- ✅ 4 tipe alert: `success`, `error`, `info`, `warning`
- ✅ Auto-dismiss dengan durasi kustom (default 5 detik)
- ✅ Animasi smooth fade in/out
- ✅ Close button manual
- ✅ Responsive dan elegan
- ✅ Menggunakan Heroicons untuk icon
- ✅ Styled dengan Tailwind CSS

## Cara Penggunaan

### 1. Di Client Component (Halaman/Dialog)

```typescript
"use client";

import { useAlert } from "@/hooks/useAlert";

export default function MyComponent() {
  const { success, error, info, warning } = useAlert();

  const handleSave = async () => {
    try {
      const res = await fetch("/api/data", { method: "POST" });
      if (res.ok) {
        success("Data berhasil disimpan!", 3000); // durasi 3 detik
      } else {
        error("Gagal menyimpan data");
      }
    } catch (err) {
      error("Terjadi kesalahan pada server");
    }
  };

  return (
    <button onClick={handleSave}>Simpan</button>
  );
}
```

### 2. Tipe-Tipe Alert

```typescript
// Success - untuk operasi berhasil
success("Login berhasil!", 3000);

// Error - untuk error message
error("Email sudah terdaftar");

// Info - untuk informasi
info("Data sedang diproses...", 5000);

// Warning - untuk peringatan
warning("Anda akan menghapus data ini");
```

### 3. Durasi Custom

```typescript
// Default 5 detik
success("Berhasil!");

// Custom 3 detik
success("Berhasil!", 3000);

// Tidak auto-dismiss (user harus klik close)
error("Error kritis", 0);
```

## Contoh Integrasi di CRUD Operations

### Di Frontend (Client Component)

```typescript
"use client";

import { useAlert } from "@/hooks/useAlert";
import { useState } from "react";

export default function AlatForm() {
  const { success, error } = useAlert();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch("/api/alat", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(formData)),
      });

      if (!res.ok) {
        const { error: errMsg } = await res.json();
        throw new Error(errMsg);
      }

      success("Alat berhasil ditambahkan!");
      e.currentTarget.reset();
    } catch (err) {
      error(err instanceof Error ? err.message : "Gagal menambahkan alat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button type="submit" disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}
```

### Di Backend (API Route)

```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nama_alat, kategori_id } = body;

    // Validasi
    if (!nama_alat || !kategori_id) {
      return NextResponse.json(
        { error: "Nama alat dan kategori wajib diisi" },
        { status: 400 }
      );
    }

    // Create
    const newAlat = await prisma.alat.create({
      data: {
        nama_alat,
        kategori_id: Number(kategori_id),
        // ... field lainnya
      },
    });

    return NextResponse.json(newAlat, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal menambahkan alat" },
      { status: 500 }
    );
  }
}
```

## Styling

Alert component sudah ter-styling dengan Tailwind CSS. Setiap tipe memiliki warna unik:

- **Success (Hijau)**: Untuk operasi berhasil
- **Error (Merah)**: Untuk error/kegagalan
- **Info (Biru)**: Untuk informasi umum
- **Warning (Kuning)**: Untuk peringatan

## Lokasi Alert

Alert akan muncul di **top-right** layar dan dapat di-close secara manual atau otomatis sesuai durasi.

## Tips Penggunaan

1. **Gunakan pesan yang jelas dan singkat** - Hindari pesan yang terlalu panjang
2. **Durasi yang tepat**:
   - Success: 2-3 detik (user senang)
   - Error: 5-7 detik (user perlu waktu baca)
   - Info: 5 detik
   - Warning: 7 detik (penting untuk diperhatikan)

3. **Konsistensi pesan**:
   - Gunakan bahasa Indonesia
   - Gunakan format: "Aksi + Hasil" (contoh: "Data berhasil dihapus")
   - Hindari technical jargon

## Troubleshooting

### Alert tidak muncul
- Pastikan component di-wrap dengan `AlertProvider` (sudah di layout.tsx)
- Pastikan menggunakan `useAlert()` di client component (`"use client"`)

### Alert muncul di tempat aneh
- Check z-index di file AlertContainer.tsx
- Default z-50 (sesuaikan jika perlu)

### Icon tidak muncul
- Pastikan `@heroicons/react` sudah terinstall
- Run `npm install` jika belum

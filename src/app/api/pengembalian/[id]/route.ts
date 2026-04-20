import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "peminjam") {
      return NextResponse.json({ error: "Hanya peminjam yang bisa kembalikan alat" }, { status: 403 });
    }

    const peminjamanId = parseInt(params.id);
    const currentDate = new Date();

    // Verifikasi peminjaman
    const peminjaman = await prisma.peminjaman.findUnique({
      where: { id: peminjamanId, pengguna_id: parseInt(session.user.id) }
    });

    if (!peminjaman || peminjaman.status !== "dipinjam") {
       throw new Error("Transaski ini tidak valid untuk dikembalikan");
    }

    // Melakukan proses update biasa
    // Trigger pada database 'trg_pengembalian_alat' akan secara otomatis:
    // 1. Menghitung denda 'fn_hitung_denda()'
    // 2. Mengembalikan jumlah_tersedia stok di tabel Alat
    await prisma.peminjaman.update({
      where: { id: peminjamanId },
      data: {
        status: "dikembalikan",
        tanggal_kembali_aktual: currentDate,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Gagal mengembalikan alat" }, { status: 500 });
  }
}

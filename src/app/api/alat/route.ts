import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAuthSession();
    // Petugas dan Peminjam mungkin butuh GET data alat juga, bisa di bypass atau dipisah
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await prisma.alat.findMany({
      include: {
        kategori: true,
      },
      orderBy: { dibuat_pada: "desc" },
    });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { nama_alat, kategori_id, jumlah_total, kondisi, lokasi_penyimpanan, deskripsi } = body;

    const newAlat = await prisma.alat.create({
      data: {
        nama_alat,
        kategori_id: Number(kategori_id),
        jumlah_total: Number(jumlah_total),
        jumlah_tersedia: Number(jumlah_total), // Asumsi awal semua tersedia
        kondisi,
        lokasi_penyimpanan,
        deskripsi,
      },
    });

    return NextResponse.json(newAlat, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat alat" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let data;
    if (session.user.role === "peminjam") {
      // Peminjam hanya melihat riwayat pinjamannya sendiri
      data = await prisma.peminjaman.findMany({
        where: { pengguna_id: parseInt(session.user.id) },
        include: { alat: true, pengguna: true },
        orderBy: { dibuat_pada: "desc" },
      });
    } else {
      // Admin dan Petugas melihat semua
      data = await prisma.peminjaman.findMany({
        include: { alat: true, pengguna: true },
        orderBy: { dibuat_pada: "desc" },
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "peminjam") {
      return NextResponse.json({ error: "Hanya peminjam yang dapat mengajukan" }, { status: 403 });
    }

    const body = await req.json();
    const { alat_id, jumlah_pinjam, tanggal_kembali_rencana, catatan } = body;
    const tanggal_pinjam = new Date().toISOString().split('T')[0]; // Hari ini YYYY-MM-DD
    const tgl_kembali = new Date(tanggal_kembali_rencana).toISOString().split('T')[0];

    // Memanggil Stored Procedure PostgreSQL via Prisma Raw Query
    await prisma.$executeRaw`CALL sp_ajukan_peminjaman(
      ${parseInt(session.user.id)}::int, 
      ${parseInt(alat_id)}::int, 
      ${parseInt(jumlah_pinjam)}::int, 
      ${tanggal_pinjam}::date, 
      ${tgl_kembali}::date, 
      ${catatan || null}::text
    )`;

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    // Parse database error message untuk user-friendly message
    let errorMessage = "Gagal mengajukan peminjaman";
    
    if (error.message) {
      const msg = error.message;
      // Extract pesan dari ERROR: [message]
      if (msg.includes("Stok alat tidak mencukupi")) {
        const match = msg.match(/Terisa:\s*(\d+)/);
        const remaining = match ? match[1] : "0";
        errorMessage = `Stok alat tidak mencukupi. Sisa stok hanya ${remaining} unit.`;
      } else if (msg.includes("tanggal kembali")) {
        errorMessage = "Tanggal pengembalian harus di masa depan.";
      } else if (msg.includes("ERROR:")) {
        // Generic database error - extract user-friendly part
        const parts = msg.split("ERROR:");
        errorMessage = parts[1]?.trim() || errorMessage;
      }
    }
    
    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}

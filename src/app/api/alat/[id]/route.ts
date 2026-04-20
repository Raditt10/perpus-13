import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });

    const body = await req.json();
    const updated = await prisma.alat.update({
      where: { id: parseInt(params.id) },
      data: {
        nama_alat: body.nama_alat,
        kategori_id: parseInt(body.kategori_id),
        jumlah_total: parseInt(body.jumlah_total),
        jumlah_tersedia: parseInt(body.jumlah_total), // Asumsi reset ketersediaan saat diedit admin
        kondisi: body.kondisi as any,
        lokasi_penyimpanan: body.lokasi_penyimpanan,
        deskripsi: body.deskripsi,
      }
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: "Gagal update alat: " + error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });
      
      await prisma.alat.delete({
          where: { id: parseInt(params.id) }
      });
      return NextResponse.json({ success: true });
    } catch (error) {
      return NextResponse.json({ error: "Gagal menghapus alat" }, { status: 500 });
    }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });

    const body = await req.json();
    const updated = await prisma.kategoriBuku.update({
      where: { id: parseInt(params.id) },
      data: {
          nama_kategori: body.nama_kategori,
          deskripsi: body.deskripsi
      }
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: "Gagal update kategori: " + error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });
      
      await prisma.kategoriBuku.delete({
          where: { id: parseInt(params.id) }
      });
      return NextResponse.json({ success: true });
    } catch (error) {
      return NextResponse.json({ error: "Gagal menghapus kategori (hapus dulu buku yang berkaitan)" }, { status: 500 });
    }
}

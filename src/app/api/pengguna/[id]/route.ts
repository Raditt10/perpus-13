import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });

    const body = await req.json();
    const updateData: any = {
        nama_lengkap: body.nama_lengkap,
        email: body.email,
        peran: body.peran,
        aktif: body.aktif === "true" || body.aktif === true,
    };
    
    // Jangan update password jika kosong
    if (body.kata_sandi && body.kata_sandi.trim() !== "") {
        updateData.kata_sandi = await bcrypt.hash(body.kata_sandi, 10);
    }

    const updated = await prisma.pengguna.update({
      where: { id: parseInt(params.id) },
      data: updateData
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: "Gagal update pengguna: " + error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });
      
      await prisma.pengguna.delete({
          where: { id: parseInt(params.id) }
      });
      return NextResponse.json({ success: true });
    } catch (error) {
      return NextResponse.json({ error: "Gagal menghapus" }, { status: 500 });
    }
}

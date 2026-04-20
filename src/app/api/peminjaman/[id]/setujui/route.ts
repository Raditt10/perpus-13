import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "petugas") {
      return NextResponse.json({ error: "Hanya petugas yang bisa menyetujui" }, { status: 403 });
    }

    const { id } = params; // ID Peminjaman
    const petugasId = parseInt(session.user.id);

    // Memanggil Stored Procedure untuk menyetujui
    await prisma.$executeRaw`CALL sp_setujui_peminjaman(${parseInt(id)}::int, ${petugasId}::int)`;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Gagal menyetujui peminjaman" }, { status: 500 });
  }
}

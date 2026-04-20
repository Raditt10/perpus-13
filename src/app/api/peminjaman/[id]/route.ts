import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });
      
      await prisma.peminjaman.delete({
          where: { id: parseInt(params.id) }
      });
      return NextResponse.json({ success: true });
    } catch (error) {
      return NextResponse.json({ error: "Gagal menghapus riwayat peminjaman" }, { status: 500 });
    }
}

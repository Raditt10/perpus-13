import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || (session.user.role !== "admin" && session.user.role !== "petugas")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      
      const body = await req.json();
      const { status } = body;
      
      if (!status) {
        return NextResponse.json({ error: "Status harus diisi" }, { status: 400 });
      }

      const validStatuses = ["menunggu", "disetujui", "dipinjam", "dikembalikan", "ditolak"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
      }

      // Update data: jika status jadi "dikembalikan", set tanggal_kembali_aktual hari ini
      const updateData: any = { status };
      if (status === "dikembalikan") {
        // Set ke hari ini (format lokal, tanpa timezone offset issues)
        const today = new Date();
        const localDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        updateData.tanggal_kembali_aktual = localDate;
      } else if (status === "dipinjam") {
        updateData.tanggal_kembali_aktual = null;
      }

      const updated = await prisma.peminjaman.update({
          where: { id: parseInt(params.id) },
          data: updateData,
          include: { alat: true, pengguna: true }
      });
      
      return NextResponse.json(updated);
    } catch (error: any) {
      console.error("PUT peminjaman error:", error);
      // Don't expose internal error messages to client
      return NextResponse.json({ error: "Gagal mengupdate status peminjaman" }, { status: 500 });
    }
}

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

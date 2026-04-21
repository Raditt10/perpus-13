import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
    try {
      const params = await context.params;
      const session = await getAuthSession();
      if (!session || session.user.role !== "admin") {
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
        const today = new Date();
        const localDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        updateData.tanggal_kembali_aktual = localDate;
      } else if (status === "dipinjam") {
        updateData.tanggal_kembali_aktual = null;
      }

      // Gunakan transaksi untuk memastikan konsistensi antara status peminjaman dan stok buku
      const updated = await prisma.$transaction(async (tx) => {
        // 1. Ambil data peminjaman saat ini untuk mengecek status lama dan buku terkait
        const currentLoan = await tx.peminjaman.findUnique({
          where: { id: parseInt(params.id) },
          include: { buku: true }
        });

        if (!currentLoan) {
          throw new Error("Peminjaman tidak ditemukan");
        }

        // 2. Logika Update Stok: Jika status diubah menjadi 'dipinjam'
        // dan sebelumnya belum berstatus 'dipinjam' (untuk mencegah double decrement)
        if (status === "dipinjam" && currentLoan.status !== "dipinjam") {
          // Validasi stok sekali lagi sebelum menyetujui
          if (currentLoan.buku.stok_tersedia < currentLoan.jumlah_pinjam) {
            throw new Error(`Stok buku tidak mencukupi. Tersisa: ${currentLoan.buku.stok_tersedia}`);
          }

          // Kurangi stok_tersedia di tabel buku
          await tx.buku.update({
            where: { id: currentLoan.buku_id },
            data: {
              stok_tersedia: { decrement: currentLoan.jumlah_pinjam }
            }
          });
        }

        // 3. Update status peminjaman
        return await tx.peminjaman.update({
          where: { id: parseInt(params.id) },
          data: updateData,
          include: { buku: true, pengguna: true }
        });
      });
      
      return NextResponse.json(updated);
    } catch (error: any) {
      console.error("PUT peminjaman error:", error);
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

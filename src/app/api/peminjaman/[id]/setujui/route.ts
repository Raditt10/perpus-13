import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Hanya admin yang bisa menyetujui" }, { status: 403 });
    }
    
    const adminId = parseInt(session.user.id);

    // Update status langsung ke "dipinjam" (status setelah disetujui)
    // dan set disetujui_oleh dengan admin yang approve
    const updated = await prisma.peminjaman.update({
      where: { id: parseInt(id) },
      data: {
        status: "dipinjam",
        disetujui_oleh: adminId
      },
      include: { buku: true, pengguna: true }
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    // Parse database error message untuk user-friendly message
    let errorMessage = "Gagal menyetujui peminjaman";
    
    if (error.message) {
      const msg = error.message;
      // Extract pesan dari ERROR: [message]
      if (msg.includes("Stok buku tidak mencukupi")) {
        const match = msg.match(/Terisa:\s*(\d+)/);
        const remaining = match ? match[1] : "0";
        errorMessage = `Stok buku tidak mencukupi. Sisa stok hanya ${remaining} unit.`;
      } else if (msg.includes("sudah disetujui")) {
        errorMessage = "Peminjaman ini sudah disetujui sebelumnya.";
      } else if (msg.includes("ERROR:")) {
        // Generic database error - extract user-friendly part
        const parts = msg.split("ERROR:");
        errorMessage = parts[1]?.trim() || errorMessage;
      }
    }
    
    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}

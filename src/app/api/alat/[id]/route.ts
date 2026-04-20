import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });

    const contentType = req.headers.get("content-type") || "";
    let updateData: any = {};

    if (contentType.includes("multipart/form-data")) {
      // Handle FormData with file
      const formData = await req.formData();
      
      // Validate required fields
      const nama_alat = formData.get("nama_alat") as string;
      const kategori_id = formData.get("kategori_id") as string;
      const jumlah_total = formData.get("jumlah_total") as string;
      
      if (!nama_alat || !kategori_id || !jumlah_total) {
        return NextResponse.json({ error: "Field wajib diisi" }, { status: 400 });
      }
      
      updateData = {
        nama_alat,
        kategori_id: parseInt(kategori_id),
        jumlah_total: parseInt(jumlah_total),
        jumlah_tersedia: parseInt(jumlah_total),
        kondisi: formData.get("kondisi") as any,
        lokasi_penyimpanan: formData.get("lokasi_penyimpanan") as string,
        deskripsi: formData.get("deskripsi") as string,
      };

      const fotoFile = formData.get("foto") as File | null;
      if (fotoFile && fotoFile.size > 0) {
        try {
          const bytes = await fotoFile.arrayBuffer();
          const buffer = Buffer.from(bytes);

          const uploadDir = join(process.cwd(), "public", "uploads", "alat");
          await mkdir(uploadDir, { recursive: true });

          const filename = `${Date.now()}-${fotoFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
          const filepath = join(uploadDir, filename);

          await writeFile(filepath, buffer);
          updateData.foto_url = `/uploads/alat/${filename}`;
        } catch (fileError) {
          console.error("File upload error:", fileError);
          return NextResponse.json({ error: "Gagal upload foto: " + (fileError as any).message }, { status: 400 });
        }
      }
    } else {
      // Handle JSON request (no file upload)
      const body = await req.json();
      updateData = {
        nama_alat: body.nama_alat,
        kategori_id: parseInt(body.kategori_id),
        jumlah_total: parseInt(body.jumlah_total),
        jumlah_tersedia: parseInt(body.jumlah_total),
        kondisi: body.kondisi as any,
        lokasi_penyimpanan: body.lokasi_penyimpanan,
        deskripsi: body.deskripsi,
      };
      // Keep existing foto_url if not updating
      if (body.foto_url) {
        updateData.foto_url = body.foto_url;
      }
    }

    const updated = await prisma.alat.update({
      where: { id: parseInt(params.id) },
      data: updateData,
      include: { kategori: true }
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT alat error:", error);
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

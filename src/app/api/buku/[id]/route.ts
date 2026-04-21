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
      const nama_buku = formData.get("nama_buku") as string;
      const penulis = formData.get("penulis") as string;
      const penerbit = formData.get("penerbit") as string;
      const tahun_terbit = formData.get("tahun_terbit") as string;
      const kategori_id = formData.get("kategori_id") as string;
      const stok_total = formData.get("stok_total") as string;

      if (!nama_buku || !penulis || !penerbit || !tahun_terbit || !kategori_id || !stok_total) {
        return NextResponse.json({ error: "Field wajib diisi" }, { status: 400 });
      }

      updateData = {
        nama_buku,
        penulis,
        penerbit,
        isbn: (formData.get("isbn") as string) || null,
        tahun_terbit: parseInt(tahun_terbit),
        kategori_id: parseInt(kategori_id),
        stok_total: parseInt(stok_total),
        stok_tersedia: parseInt(stok_total),
        jumlah_halaman: formData.get("jumlah_halaman") ? parseInt(formData.get("jumlah_halaman") as string) : null,
        deskripsi: formData.get("deskripsi") as string,
      };

      const fotoFile = formData.get("foto") as File | null;
      if (fotoFile && fotoFile.size > 0) {
        try {
          const bytes = await fotoFile.arrayBuffer();
          const buffer = Buffer.from(bytes);

          const uploadDir = join(process.cwd(), "public", "uploads", "buku");
          await mkdir(uploadDir, { recursive: true });

          const filename = `${Date.now()}-${fotoFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
          const filepath = join(uploadDir, filename);

          await writeFile(filepath, buffer);
          updateData.foto_url = `/uploads/buku/${filename}`;
        } catch (fileError) {
          console.error("File upload error:", fileError);
          return NextResponse.json({ error: "Gagal upload foto: " + (fileError as any).message }, { status: 400 });
        }
      }
    } else {
      // Handle JSON request (no file upload)
      const body = await req.json();
      updateData = {
        nama_buku: body.nama_buku,
        penulis: body.penulis,
        penerbit: body.penerbit,
        isbn: body.isbn || null,
        tahun_terbit: parseInt(body.tahun_terbit),
        kategori_id: parseInt(body.kategori_id),
        stok_total: parseInt(body.stok_total),
        stok_tersedia: parseInt(body.stok_total),
        jumlah_halaman: body.jumlah_halaman ? parseInt(body.jumlah_halaman) : null,
        deskripsi: body.deskripsi,
      };
      // Keep existing foto_url if not updating
      if (body.foto_url) {
        updateData.foto_url = body.foto_url;
      }
    }

    const updated = await prisma.buku.update({
      where: { id: parseInt(params.id) },
      data: updateData,
      include: { kategori: true },
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT buku error:", error);
    return NextResponse.json({ error: "Gagal update buku: " + error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const params = await context.params;
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") return NextResponse.json({}, { status: 403 });

    await prisma.buku.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus buku" }, { status: 500 });
  }
}

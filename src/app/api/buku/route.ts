import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await prisma.buku.findMany({
      include: {
        kategori: true,
      },
      orderBy: { dibuat_pada: "desc" },
    });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const formData = await req.formData();
    const nama_buku = formData.get("nama_buku") as string;
    const penulis = formData.get("penulis") as string;
    const penerbit = formData.get("penerbit") as string;
    const isbn = formData.get("isbn") as string;
    const tahun_terbit = formData.get("tahun_terbit") as string;
    const kategori_id = formData.get("kategori_id") as string;
    const stok_total = formData.get("stok_total") as string;
    const jumlah_halaman = formData.get("jumlah_halaman") as string;
    const deskripsi = formData.get("deskripsi") as string;
    const fotoFile = formData.get("foto") as File | null;

    // Validate required fields
    if (!nama_buku || !penulis || !penerbit || !tahun_terbit || !kategori_id || !stok_total) {
      return NextResponse.json(
        { error: "Field wajib diisi: nama buku, penulis, penerbit, tahun terbit, kategori, dan stok total" },
        { status: 400 }
      );
    }

    let fotoUrl: string | null = null;

    // Handle file upload if provided
    if (fotoFile && fotoFile.size > 0) {
      try {
        const bytes = await fotoFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create uploads directory if not exists
        const uploadDir = join(process.cwd(), "public", "uploads", "buku");
        await mkdir(uploadDir, { recursive: true });

        // Create filename with timestamp
        const filename = `${Date.now()}-${fotoFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        const filepath = join(uploadDir, filename);

        // Write file
        await writeFile(filepath, buffer);
        fotoUrl = `/uploads/buku/${filename}`;
      } catch (fileError) {
        console.error("File upload error:", fileError);
        return NextResponse.json({ error: "Gagal upload foto: " + (fileError as any).message }, { status: 400 });
      }
    }

    const newBuku = await prisma.buku.create({
      data: {
        nama_buku,
        penulis,
        penerbit,
        isbn: isbn || null,
        tahun_terbit: Number(tahun_terbit),
        kategori_id: Number(kategori_id),
        stok_total: Number(stok_total),
        stok_tersedia: Number(stok_total),
        jumlah_halaman: jumlah_halaman ? Number(jumlah_halaman) : null,
        deskripsi,
        foto_url: fotoUrl,
      },
    });

    return NextResponse.json(newBuku, { status: 201 });
  } catch (error: any) {
    console.error("POST buku error:", error);
    return NextResponse.json({ error: "Gagal membuat buku: " + error.message }, { status: 500 });
  }
}

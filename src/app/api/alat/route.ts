import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function GET() {
  try {
    const session = await getAuthSession();
    // Petugas dan Peminjam mungkin butuh GET data alat juga, bisa di bypass atau dipisah
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await prisma.alat.findMany({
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
    const nama_alat = formData.get("nama_alat") as string;
    const kategori_id = formData.get("kategori_id") as string;
    const jumlah_total = formData.get("jumlah_total") as string;
    const kondisi = formData.get("kondisi") as string;
    const lokasi_penyimpanan = formData.get("lokasi_penyimpanan") as string;
    const deskripsi = formData.get("deskripsi") as string;
    const fotoFile = formData.get("foto") as File | null;

    // Validate required fields
    if (!nama_alat || !kategori_id || !jumlah_total || !kondisi) {
      return NextResponse.json({ error: "Field wajib diisi: nama alat, kategori, jumlah total, dan kondisi" }, { status: 400 });
    }

    let fotoUrl: string | null = null;

    // Handle file upload if provided
    if (fotoFile && fotoFile.size > 0) {
      try {
        const bytes = await fotoFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create uploads directory if not exists
        const uploadDir = join(process.cwd(), "public", "uploads", "alat");
        await mkdir(uploadDir, { recursive: true });

        // Create filename with timestamp
        const filename = `${Date.now()}-${fotoFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        const filepath = join(uploadDir, filename);

        // Write file
        await writeFile(filepath, buffer);
        fotoUrl = `/uploads/alat/${filename}`;
      } catch (fileError) {
        console.error("File upload error:", fileError);
        return NextResponse.json({ error: "Gagal upload foto: " + (fileError as any).message }, { status: 400 });
      }
    }

    const newAlat = await prisma.alat.create({
      data: {
        nama_alat,
        kategori_id: Number(kategori_id),
        jumlah_total: Number(jumlah_total),
        jumlah_tersedia: Number(jumlah_total),
        kondisi: kondisi as any,
        lokasi_penyimpanan,
        deskripsi,
        foto_url: fotoUrl,
      },
    });

    return NextResponse.json(newAlat, { status: 201 });
  } catch (error: any) {
    console.error("POST alat error:", error);
    return NextResponse.json({ error: "Gagal membuat alat: " + error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nama_lengkap, email, kata_sandi } = body;

    if (!nama_lengkap || !email || !kata_sandi) {
        return NextResponse.json({ error: "Semua isian wajib diisi" }, { status: 400 });
    }

    // Hash sandi
    const hashedPassword = await bcrypt.hash(kata_sandi, 10);

    const newUser = await prisma.pengguna.create({
      data: {
        nama_lengkap,
        email,
        kata_sandi: hashedPassword,
        peran: "peminjam", // Peminjam yang mendaftar otomatis menjadi anggota perpustakaan
        aktif: true,
      },
    });

    const { kata_sandi: _, ...safeUser } = newUser;
    return NextResponse.json(safeUser, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Email sudah terdaftar. Silakan gunakan email lain." }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal membuat akun" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const currentUserId = parseInt(session.user.id);

    const data = await prisma.pengguna.findMany({
      where: { id: { not: currentUserId } },
      orderBy: { dibuat_pada: "desc" },
    });

    // Jangan kembalikan password
    const safeData = data.map(({ kata_sandi, ...user }) => user);

    return NextResponse.json(safeData);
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

    const body = await req.json();
    const { nama_lengkap, email, kata_sandi, peran, no_telepon, alamat, aktif } = body;

    // Hash sandi
    const hashedPassword = await bcrypt.hash(kata_sandi, 10);

    const newUser = await prisma.pengguna.create({
      data: {
        nama_lengkap,
        email,
        kata_sandi: hashedPassword,
        peran,
        no_telepon,
        alamat,
        aktif: aktif !== undefined ? aktif : true,
      },
    });

    const { kata_sandi: _, ...safeUser } = newUser;
    return NextResponse.json(safeUser, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal membuat pengguna" }, { status: 500 });
  }
}

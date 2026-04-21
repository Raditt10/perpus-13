import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const aksi = searchParams.get("aksi") || "";
    const tabel = searchParams.get("tabel") || "";

    // Build filter
    const where: any = {};
    if (aksi) where.aksi = { contains: aksi, mode: "insensitive" };
    if (tabel) where.tabel_terkait = { contains: tabel, mode: "insensitive" };

    // Fetch logs with pagination
    const logs = await prisma.logAktivitas.findMany({
      where,
      include: {
        pengguna: {
          select: {
            id: true,
            nama_lengkap: true,
            peran: true,
          },
        },
      },
      orderBy: {
        dibuat_pada: "desc",
      },
      skip,
      take: limit,
    });

    // Get total count
    const total = await prisma.logAktivitas.count({ where });

    // Format response
    const formattedLogs = logs.map((log) => ({
      id: log.id,
      waktu: log.dibuat_pada,
      pelaku: log.pengguna ? `${log.pengguna.nama_lengkap} (${log.pengguna.peran})` : "Unknown",
      aksi: log.aksi,
      tabel_terkait: log.tabel_terkait,
      data_id: log.data_id,
      keterangan: log.keterangan,
    }));

    return NextResponse.json({
      data: formattedLogs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error("Log Aktivitas error:", error);
    return NextResponse.json({ error: "Gagal mengambil data log" }, { status: 500 });
  }
}

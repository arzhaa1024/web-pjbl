import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createUserSchema = z.object({
  fullName: z.string().min(3),
  identifier: z.string().min(3),
  role: z.enum(["SUPER_ADMIN", "DOSEN", "MAHASISWA"]),
  password: z.string().min(6),
  phone: z.string().optional(),
  department: z.string().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json({ error: "Khusus Super Admin" }, { status: 403 });
  }

  const [users, stats] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        fullName: true,
        identifier: true,
        role: true,
        department: true,
        phone: true,
        currentStreak: true,
        longestStreak: true,
        lastLogbookDate: true,
        createdAt: true,
        _count: {
          select: {
            coursesTaught: true,
            memberships: true,
            logbooks: true,
          },
        },
      },
    }),
    Promise.all([
      prisma.user.count({ where: { role: Role.DOSEN } }),
      prisma.user.count({ where: { role: Role.MAHASISWA } }),
      prisma.course.count(),
      prisma.project.count(),
      prisma.logbookEntry.count(),
      prisma.attendance.count(),
    ]),
  ]);

  return NextResponse.json({
    users,
    stats: {
      totalDosen: stats[0],
      totalMahasiswa: stats[1],
      totalCourses: stats[2],
      totalProjects: stats[3],
      totalLogbooks: stats[4],
      totalAttendances: stats[5],
    },
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json({ error: "Khusus Super Admin" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data user tidak valid" },
      { status: 400 }
    );
  }

  const { fullName, identifier, role, password, phone, department } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { identifier: identifier.trim() } });
  if (exists) {
    return NextResponse.json({ error: "NIP / NIM / ID sudah terdaftar." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await prisma.user.create({
    data: {
      fullName: fullName.trim(),
      identifier: identifier.trim(),
      role: role as Role,
      passwordHash,
      phone: phone?.trim() || null,
      department: department?.trim() || "Teknik Komputer dan Jaringan",
    },
    select: {
      id: true,
      fullName: true,
      identifier: true,
      role: true,
      department: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: created }, { status: 201 });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateJoinCode } from "@/lib/utils";

const createCourseSchema = z.object({
  code: z.string().min(2, "Nama kelas wajib diisi (contoh: 2A TKJ)"),
  name: z.string().min(3, "Nama mata kuliah wajib diisi"),
  semester: z.string().min(3, "Semester wajib diisi"),
  description: z.string().min(5, "Deskripsi PjBL wajib diisi"),
  scheduleDay: z.string().min(3, "Hari jadwal wajib dipilih"),
  scheduleTime: z.string().min(3, "Jam jadwal wajib diisi"),
  totalWeeks: z.number().int().min(1, "Minimal 1 pekan").max(52, "Maksimal 52 pekan").optional().default(8),
  maxGroupSize: z.number().int().min(1, "Minimal 1 orang").max(15, "Maksimal 15 orang").optional().default(4),
  startDate: z.string().optional().nullable(),
  finalDate: z.string().optional().nullable(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const where =
    session.role === Role.DOSEN
      ? { dosenId: session.userId }
      : { isActive: true };

  const courses = await prisma.course.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      dosen: {
        select: { id: true, fullName: true, identifier: true, department: true, phone: true },
      },
      _count: {
        select: { projects: true, attendances: true },
      },
    },
  });

  return NextResponse.json({ courses });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || (session.role !== Role.DOSEN && session.role !== Role.SUPER_ADMIN)) {
    return NextResponse.json(
      { error: "Hanya Dosen atau Super Admin yang dapat membuat PjBL Mata Kuliah." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createCourseSchema.safeParse({
    ...body,
    totalWeeks: body.totalWeeks ? Number(body.totalWeeks) : 8,
    maxGroupSize: body.maxGroupSize ? Number(body.maxGroupSize) : 4,
    startDate: body.startDate ? String(body.startDate).trim() : null,
    finalDate: body.finalDate ? String(body.finalDate).trim() : null,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data mata kuliah tidak valid" },
      { status: 400 }
    );
  }

  let joinCode = generateJoinCode(6);
  const existing = await prisma.course.findUnique({ where: { joinCode } });
  if (existing) joinCode = generateJoinCode(7);

  const course = await prisma.course.create({
    data: {
      ...parsed.data,
      joinCode,
      dosenId: session.userId,
    },
    include: {
      dosen: { select: { id: true, fullName: true, identifier: true } },
      _count: { select: { projects: true, attendances: true } },
    },
  });

  return NextResponse.json({ course }, { status: 201 });
}

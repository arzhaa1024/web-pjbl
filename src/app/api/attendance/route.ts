import { NextResponse } from "next/server";
import { z } from "zod";
import { AttendanceStatus, InviteStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const attendanceSchema = z.object({
  courseId: z.string().min(1, "Mata kuliah wajib dipilih"),
  weekNumber: z.number().int().min(1).max(52),
  status: z.enum(["HADIR", "IZIN", "SAKIT"]).default("HADIR"),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  let where: Record<string, unknown> = {};
  if (courseId) where.courseId = courseId;

  if (session.role === Role.MAHASISWA) {
    where.studentId = session.userId;
  } else if (session.role === Role.DOSEN) {
    where.course = { dosenId: session.userId };
  }

  const attendances = await prisma.attendance.findMany({
    where,
    orderBy: [{ weekNumber: "desc" }, { checkedInAt: "desc" }],
    include: {
      course: {
        select: { id: true, code: true, name: true, scheduleDay: true, scheduleTime: true, totalWeeks: true },
      },
      student: { select: { id: true, fullName: true, identifier: true } },
    },
  });

  return NextResponse.json({ attendances });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== Role.MAHASISWA) {
    return NextResponse.json(
      { error: "Hanya Mahasiswa yang dapat mengisi daftar hadir." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = attendanceSchema.safeParse({
    ...body,
    weekNumber: Number(body.weekNumber),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kehadiran tidak valid" },
      { status: 400 }
    );
  }

  const { courseId, weekNumber, status, notes } = parsed.data;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }

  if (weekNumber > course.totalWeeks) {
    return NextResponse.json(
      { error: `Mata kuliah ini hanya berlangsung ${course.totalWeeks} pekan.` },
      { status: 400 }
    );
  }

  // Pastikan mahasiswa sudah mendaftar / bergabung dalam proyek PjBL pada mata kuliah ini
  const hasProjectInCourse = await prisma.projectMember.findFirst({
    where: {
      userId: session.userId,
      status: InviteStatus.ACCEPTED,
      project: { courseId },
    },
  });

  if (!hasProjectInCourse) {
    return NextResponse.json(
      {
        error:
          "Anda harus mendaftarkan atau bergabung dalam proyek PjBL pada mata kuliah ini terlebih dahulu sebelum mengisi daftar hadir.",
      },
      { status: 403 }
    );
  }

  const attendance = await prisma.attendance.upsert({
    where: {
      courseId_studentId_weekNumber: {
        courseId,
        studentId: session.userId,
        weekNumber,
      },
    },
    update: {
      status: status as AttendanceStatus,
      notes: notes?.trim() || null,
      checkedInAt: new Date(),
    },
    create: {
      courseId,
      studentId: session.userId,
      weekNumber,
      status: status as AttendanceStatus,
      notes: notes?.trim() || null,
    },
    include: {
      course: { select: { id: true, code: true, name: true } },
    },
  });

  return NextResponse.json({ attendance }, { status: 201 });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { ApprovalStatus, AttendanceStatus, InviteStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const singleAttendanceSchema = z.object({
  courseId: z.string().min(1, "Mata kuliah wajib dipilih"),
  weekNumber: z.number().int().min(1).max(52),
  status: z.enum(["HADIR", "IZIN", "SAKIT"]).default("HADIR"),
  notes: z.string().optional(),
});

const teamAttendanceSchema = z.object({
  projectId: z.string().min(1),
  weekNumber: z.number().int().min(1).max(52),
  notes: z.string().optional(),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(["HADIR", "IZIN", "SAKIT"]),
      })
    )
    .min(1, "Minimal 1 anggota harus dipilih"),
});

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const projectId = searchParams.get("projectId");

  // If projectId is passed, return attendance for all accepted members of that project in that course
  if (projectId) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        course: { select: { id: true, dosenId: true } },
        members: { where: { status: InviteStatus.ACCEPTED }, select: { userId: true } },
      },
    });
    if (!project) {
      return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    }

    const memberIds = project.members.map((m) => m.userId);
    const isAllowed =
      session.role === Role.SUPER_ADMIN ||
      (session.role === Role.DOSEN && project.course.dosenId === session.userId) ||
      memberIds.includes(session.userId);

    if (!isAllowed) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }

    const attendances = await prisma.attendance.findMany({
      where: {
        courseId: project.course.id,
        studentId: { in: memberIds },
      },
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

  const where: Record<string, unknown> = {};
  if (courseId) where.courseId = courseId;

  if (session.role === Role.MAHASISWA) {
    // Mahasiswa melihat absensinya sendiri + absensi anggota kelompok yang dipimpinnya
    const ledProjects = await prisma.project.findMany({
      where: { leaderId: session.userId },
      include: { members: { where: { status: InviteStatus.ACCEPTED }, select: { userId: true } } },
    });
    const visibleStudentIds = new Set<string>([session.userId]);
    for (const lp of ledProjects) {
      for (const m of lp.members) visibleStudentIds.add(m.userId);
    }
    where.studentId = { in: Array.from(visibleStudentIds) };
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

  // MODE 1: Batch Team Attendance by Ketua Kelompok
  if (Array.isArray(body.entries) && body.projectId) {
    const parsed = teamAttendanceSchema.safeParse({
      ...body,
      weekNumber: Number(body.weekNumber),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data daftar hadir kelompok tidak valid" },
        { status: 400 }
      );
    }

    const { projectId, weekNumber, notes, entries } = parsed.data;
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        course: true,
        members: { where: { status: InviteStatus.ACCEPTED } },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    }

    if (project.leaderId !== session.userId) {
      return NextResponse.json(
        { error: "Hanya Ketua Kelompok yang dapat mengisi daftar hadir anggota kelompok." },
        { status: 403 }
      );
    }

    if (weekNumber > project.course.totalWeeks) {
      return NextResponse.json(
        { error: `Mata kuliah ini hanya berlangsung ${project.course.totalWeeks} pekan.` },
        { status: 400 }
      );
    }

    const acceptedIds = new Set(project.members.map((m) => m.userId));
    const validEntries = entries.filter((e) => acceptedIds.has(e.studentId));
    if (validEntries.length === 0) {
      return NextResponse.json({ error: "Tidak ada anggota kelompok valid." }, { status: 400 });
    }

    const results = await prisma.$transaction(
      validEntries.map((entry) =>
        prisma.attendance.upsert({
          where: {
            courseId_studentId_weekNumber: {
              courseId: project.courseId,
              studentId: entry.studentId,
              weekNumber,
            },
          },
          update: {
            status: entry.status as AttendanceStatus,
            approvalStatus: ApprovalStatus.PENDING,
            approvedAt: null,
            notes: notes?.trim() || null,
            checkedInAt: new Date(),
          },
          create: {
            courseId: project.courseId,
            studentId: entry.studentId,
            weekNumber,
            status: entry.status as AttendanceStatus,
            approvalStatus: ApprovalStatus.PENDING,
            notes: notes?.trim() || null,
          },
        })
      )
    );

    return NextResponse.json({ count: results.length, attendances: results }, { status: 201 });
  }

  // MODE 2: Single Student Attendance
  const parsed = singleAttendanceSchema.safeParse({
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
      approvalStatus: ApprovalStatus.PENDING,
      approvedAt: null,
      notes: notes?.trim() || null,
      checkedInAt: new Date(),
    },
    create: {
      courseId,
      studentId: session.userId,
      weekNumber,
      status: status as AttendanceStatus,
      approvalStatus: ApprovalStatus.PENDING,
      notes: notes?.trim() || null,
    },
    include: {
      course: { select: { id: true, code: true, name: true } },
    },
  });

  return NextResponse.json({ attendance }, { status: 201 });
}

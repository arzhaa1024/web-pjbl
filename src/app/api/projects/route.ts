import { NextResponse } from "next/server";
import { z } from "zod";
import { InviteStatus, MemberRole, ProjectType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createProjectSchema = z.object({
  courseId: z.string().min(1, "Pilih mata kuliah PjBL terlebih dahulu"),
  title: z.string().min(4, "Judul proyek minimal 4 karakter"),
  description: z.string().min(10, "Deskripsi proyek minimal 10 karakter"),
  type: z.enum(["INDIVIDU", "KELOMPOK"]),
  memberNims: z.array(z.string()).optional().default([]),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let whereClause = {};
  if (session.role === Role.DOSEN) {
    whereClause = { course: { dosenId: session.userId } };
  } else if (session.role === Role.MAHASISWA) {
    whereClause = {
      members: {
        some: {
          userId: session.userId,
          status: { in: [InviteStatus.ACCEPTED, InviteStatus.PENDING] },
        },
      },
    };
  }

  const projects = await prisma.project.findMany({
    where: whereClause,
    orderBy: { updatedAt: "desc" },
    include: {
      course: {
        select: {
          id: true,
          code: true,
          name: true,
          scheduleDay: true,
          scheduleTime: true,
          totalWeeks: true,
          startDate: true,
          finalDate: true,
          dosen: { select: { id: true, fullName: true, identifier: true, phone: true } },
        },
      },
      leader: { select: { id: true, fullName: true, identifier: true, phone: true } },
      members: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              identifier: true,
              phone: true,
              currentStreak: true,
              lastLogbookDate: true,
            },
          },
        },
      },
      _count: { select: { logbooks: true } },
    },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== Role.MAHASISWA) {
    return NextResponse.json(
      { error: "Hanya Mahasiswa yang dapat mendaftarkan judul PjBL." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data proyek tidak valid" },
      { status: 400 }
    );
  }

  const { courseId, title, description, type, memberNims } = parsed.data;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }

  // Resolve invited members by NIM if KELOMPOK
  const invitedUsers: { id: string; identifier: string }[] = [];
  const notFoundNims: string[] = [];

  if (type === "KELOMPOK" && memberNims.length > 0) {
    const cleanNims = Array.from(
      new Set(
        memberNims
          .map((n) => n.trim())
          .filter((n) => n.length > 0 && n !== session.identifier)
      )
    );

    if (cleanNims.length > 0) {
      const found = await prisma.user.findMany({
        where: { identifier: { in: cleanNims }, role: Role.MAHASISWA },
        select: { id: true, identifier: true },
      });
      const foundSet = new Set(found.map((u) => u.identifier));
      for (const nim of cleanNims) {
        if (!foundSet.has(nim)) notFoundNims.push(nim);
      }
      invitedUsers.push(...found);
    }
  }

  const project = await prisma.project.create({
    data: {
      courseId,
      title: title.trim(),
      description: description.trim(),
      type: type === "INDIVIDU" ? ProjectType.INDIVIDU : ProjectType.KELOMPOK,
      leaderId: session.userId,
      members: {
        create: [
          {
            userId: session.userId,
            role: MemberRole.KETUA,
            status: InviteStatus.ACCEPTED,
            respondedAt: new Date(),
          },
          ...invitedUsers.map((u) => ({
            userId: u.id,
            role: MemberRole.ANGGOTA,
            status: InviteStatus.PENDING,
          })),
        ],
      },
    },
    include: {
      course: { select: { id: true, code: true, name: true } },
      members: {
        include: { user: { select: { id: true, fullName: true, identifier: true } } },
      },
    },
  });

  return NextResponse.json(
    {
      project,
      warning:
        notFoundNims.length > 0
          ? `Proyek dibuat, namun NIM berikut belum terdaftar: ${notFoundNims.join(", ")}`
          : null,
    },
    { status: 201 }
  );
}

import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      dosen: { select: { id: true, fullName: true, identifier: true, department: true, phone: true } },
      projects: {
        orderBy: { updatedAt: "desc" },
        include: {
          leader: { select: { id: true, fullName: true, identifier: true, phone: true, currentStreak: true } },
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
      },
      attendances: {
        orderBy: [{ weekNumber: "desc" }, { checkedInAt: "desc" }],
        include: {
          student: { select: { id: true, fullName: true, identifier: true } },
        },
      },
      weeklyTargets: {
        orderBy: { weekNumber: "asc" },
      },
    },
  });

  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }

  // Monitoring kelas & proyek hanya boleh dilihat oleh Super Admin dan Dosen pembuat PjBL mata kuliahnya
  if (session.role !== Role.SUPER_ADMIN && course.dosenId !== session.userId) {
    return NextResponse.json(
      {
        error:
          "Monitoring proyek & kelas hanya dapat diakses oleh Super Admin dan Dosen pengampu mata kuliah ini.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ course });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }

  if (session.role !== Role.SUPER_ADMIN && course.dosenId !== session.userId) {
    return NextResponse.json({ error: "Tidak memiliki akses menghapus mata kuliah ini." }, { status: 403 });
  }

  await prisma.course.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

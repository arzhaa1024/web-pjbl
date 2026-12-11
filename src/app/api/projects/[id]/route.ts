import { NextResponse } from "next/server";
import { z } from "zod";
import { InviteStatus, ProjectStatus, ProjectType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const updateProjectSchema = z.object({
  title: z.string().min(4, "Judul proyek minimal 4 karakter").optional(),
  description: z.string().min(10, "Deskripsi proyek minimal 10 karakter").optional(),
  type: z.enum(["INDIVIDU", "KELOMPOK"]).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      course: {
        include: {
          dosen: { select: { id: true, fullName: true, identifier: true, department: true, phone: true } },
          weeklyTargets: { orderBy: { weekNumber: "asc" } },
        },
      },
      leader: { select: { id: true, fullName: true, identifier: true, phone: true } },
      members: {
        orderBy: [{ role: "asc" }, { invitedAt: "asc" }],
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              identifier: true,
              phone: true,
              currentStreak: true,
              longestStreak: true,
              lastLogbookDate: true,
            },
          },
        },
      },
      logbooks: {
        orderBy: [{ logDate: "desc" }, { createdAt: "desc" }],
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              identifier: true,
              currentStreak: true,
              lastLogbookDate: true,
            },
          },
          links: { orderBy: { createdAt: "asc" } },
          comments: {
            orderBy: { createdAt: "asc" },
            include: {
              author: { select: { id: true, fullName: true, identifier: true, role: true } },
            },
          },
        },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  // Hak akses ketat: Super Admin, Dosen pembuat mata kuliahnya, atau anggota proyek yang sudah bergabung
  const isOwnerDosen = session.role === Role.DOSEN && project.course.dosenId === session.userId;
  const isMember =
    session.role === Role.MAHASISWA &&
    project.members.some(
      (m) => m.userId === session.userId && m.status === InviteStatus.ACCEPTED
    );

  if (session.role !== Role.SUPER_ADMIN && !isOwnerDosen && !isMember) {
    return NextResponse.json(
      {
        error:
          "Anda tidak memiliki akses untuk memantau proyek ini. Hanya Super Admin, Dosen pengampu, atau anggota proyek yang diizinkan.",
      },
      { status: 403 }
    );
  }

  const resourceVault = project.logbooks.flatMap((entry) =>
    entry.links.map((link) => ({
      ...link,
      logbookTitle: entry.title,
      logDate: entry.logDate,
      authorName: entry.author.fullName,
    }))
  );

  // Build daily activity counts for heatmap
  const activityByDate: Record<string, number> = {};
  for (const entry of project.logbooks) {
    activityByDate[entry.logDate] = (activityByDate[entry.logDate] || 0) + 1;
  }

  return NextResponse.json({ project, resourceVault, activityByDate });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (project.leaderId !== session.userId && session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Hanya Ketua Kelompok atau Super Admin yang dapat mengubah proyek." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = updateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data proyek tidak valid" },
      { status: 400 }
    );
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...(parsed.data.title ? { title: parsed.data.title.trim() } : {}),
      ...(parsed.data.description ? { description: parsed.data.description.trim() } : {}),
      ...(parsed.data.type ? { type: parsed.data.type as ProjectType } : {}),
      ...(parsed.data.status ? { status: parsed.data.status as ProjectStatus } : {}),
    },
  });

  return NextResponse.json({ project: updated });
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
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (project.leaderId !== session.userId && session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Hanya Ketua Kelompok atau Super Admin yang dapat menghapus proyek." },
      { status: 403 }
    );
  }

  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

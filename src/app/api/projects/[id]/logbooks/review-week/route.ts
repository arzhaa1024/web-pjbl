import { NextResponse } from "next/server";
import { z } from "zod";
import { ReviewStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const reviewWeekSchema = z.object({
  weekNumber: z.number().int().min(1).max(52),
  reviewStatus: z.enum(["APPROVED", "NEEDS_REVISION", "PENDING"]),
  comment: z.string().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== Role.DOSEN && session.role !== Role.SUPER_ADMIN)) {
    return NextResponse.json(
      { error: "Hanya Dosen pengampu atau Super Admin yang dapat menyetujui logbook per pekan." },
      { status: 403 }
    );
  }

  const { id: projectId } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { course: { select: { dosenId: true } } },
  });

  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (session.role !== Role.SUPER_ADMIN && project.course.dosenId !== session.userId) {
    return NextResponse.json(
      { error: "Anda bukan dosen pengampu mata kuliah proyek ini." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = reviewWeekSchema.safeParse({
    ...body,
    weekNumber: Number(body.weekNumber),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data review pekanan tidak valid" },
      { status: 400 }
    );
  }

  const { weekNumber, reviewStatus, comment } = parsed.data;

  const updated = await prisma.logbookEntry.updateMany({
    where: { projectId, weekNumber },
    data: { reviewStatus: reviewStatus as ReviewStatus },
  });

  if (updated.count === 0) {
    return NextResponse.json(
      { error: `Belum ada logbook pada Pekan ke-${weekNumber}.` },
      { status: 404 }
    );
  }

  // Optional weekly comment attached to the latest logbook entry of that week
  if (comment && comment.trim().length > 0) {
    const latestEntry = await prisma.logbookEntry.findFirst({
      where: { projectId, weekNumber },
      orderBy: { createdAt: "desc" },
    });
    if (latestEntry) {
      await prisma.logbookComment.create({
        data: {
          logbookId: latestEntry.id,
          authorId: session.userId,
          content: `[Review Pekan ${weekNumber}] ${comment.trim()}`,
        },
      });
    }
  }

  return NextResponse.json({ count: updated.count, weekNumber, reviewStatus });
}

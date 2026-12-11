import { NextResponse } from "next/server";
import { ReviewStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === Role.DOSEN) {
    // Logbook menunggu review pada mata kuliah dosen ini
    const pendingLogbooks = await prisma.logbookEntry.findMany({
      where: {
        reviewStatus: ReviewStatus.PENDING,
        project: { course: { dosenId: session.userId } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        author: { select: { fullName: true, identifier: true } },
        project: {
          select: {
            id: true,
            title: true,
            course: { select: { code: true, name: true } },
          },
        },
      },
    });

    return NextResponse.json({
      role: session.role,
      pendingLogbooks,
      recentFeedback: [],
      activityByDate: {},
    });
  }

  if (session.role === Role.MAHASISWA) {
    const [recentFeedback, myLogbooks] = await Promise.all([
      prisma.logbookComment.findMany({
        where: {
          author: { role: { in: [Role.DOSEN, Role.SUPER_ADMIN] } },
          logbook: {
            project: {
              members: { some: { userId: session.userId } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          author: { select: { fullName: true, role: true } },
          logbook: {
            select: {
              id: true,
              title: true,
              reviewStatus: true,
              project: { select: { id: true, title: true } },
            },
          },
        },
      }),
      prisma.logbookEntry.findMany({
        where: { authorId: session.userId },
        select: { logDate: true },
      }),
    ]);

    const activityByDate: Record<string, number> = {};
    for (const l of myLogbooks) {
      activityByDate[l.logDate] = (activityByDate[l.logDate] || 0) + 1;
    }

    return NextResponse.json({
      role: session.role,
      pendingLogbooks: [],
      recentFeedback,
      activityByDate,
    });
  }

  // SUPER_ADMIN
  const recentLogbooks = await prisma.logbookEntry.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      author: { select: { fullName: true, identifier: true } },
      project: { select: { id: true, title: true, course: { select: { code: true } } } },
    },
  });

  return NextResponse.json({
    role: session.role,
    pendingLogbooks: recentLogbooks,
    recentFeedback: [],
    activityByDate: {},
  });
}

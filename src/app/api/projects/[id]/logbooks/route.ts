import { NextResponse } from "next/server";
import { z } from "zod";
import { InviteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  computeNextStreak,
  getEffectiveStreakStatus,
  getJakartaDateString,
  isAfterFinalDate,
} from "@/lib/streak";
import { detectLinkPlatform } from "@/lib/smart-links";

const linkItemSchema = z.object({
  url: z.string().url("Format URL link tidak valid (gunakan https://...)"),
  label: z.string().min(1, "Label link wajib diisi"),
});

const createLogbookSchema = z.object({
  weekNumber: z.number().int().min(1).max(52).optional().default(1),
  title: z.string().min(3, "Judul kegiatan minimal 3 karakter"),
  activity: z.string().min(10, "Deskripsi progress minimal 10 karakter"),
  progress: z.number().int().min(0).max(100),
  links: z.array(linkItemSchema).optional().default([]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId } = await context.params;

  // Verify user is an ACCEPTED member of this project + load course finalDate
  const [membership, project] = await Promise.all([
    prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: session.userId } },
    }),
    prisma.project.findUnique({
      where: { id: projectId },
      include: { course: { select: { finalDate: true, totalWeeks: true } } },
    }),
  ]);

  if (!membership || membership.status !== InviteStatus.ACCEPTED || !project) {
    return NextResponse.json(
      { error: "Hanya anggota proyek yang sudah bergabung yang bisa mengisi logbook." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createLogbookSchema.safeParse({
    ...body,
    weekNumber: body.weekNumber ? Number(body.weekNumber) : 1,
    progress: Number(body.progress ?? 0),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data logbook tidak valid" },
      { status: 400 }
    );
  }

  const { weekNumber, title, activity, progress, links } = parsed.data;
  if (weekNumber > project.course.totalWeeks) {
    return NextResponse.json(
      { error: `Mata kuliah ini hanya berlangsung ${project.course.totalWeeks} pekan.` },
      { status: 400 }
    );
  }
  const todayStr = getJakartaDateString();

  const currentUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { currentStreak: true, longestStreak: true, lastLogbookDate: true },
  });

  if (!currentUser) {
    return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
  }

  const streakFrozen = isAfterFinalDate(project.course.finalDate, todayStr);

  // Per-project streak (only advances up to the PjBL finalDate, then preserved in history)
  const nextProjectStreak = streakFrozen
    ? {
        currentStreak: membership.currentStreak,
        longestStreak: membership.longestStreak,
        lastLogbookDate: membership.lastLogbookDate,
        incremented: false,
      }
    : computeNextStreak(
        membership.currentStreak,
        membership.longestStreak,
        membership.lastLogbookDate,
        todayStr
      );

  // User global streak
  const nextUserStreak = streakFrozen
    ? {
        currentStreak: currentUser.currentStreak,
        longestStreak: currentUser.longestStreak,
        lastLogbookDate: currentUser.lastLogbookDate,
        incremented: false,
      }
    : computeNextStreak(
        currentUser.currentStreak,
        currentUser.longestStreak,
        currentUser.lastLogbookDate,
        todayStr
      );

  const [entry] = await prisma.$transaction([
    prisma.logbookEntry.create({
      data: {
        projectId,
        authorId: session.userId,
        weekNumber,
        title: title.trim(),
        activity: activity.trim(),
        progress,
        logDate: todayStr,
        links: {
          create: links.map((l) => ({
            url: l.url.trim(),
            label: l.label.trim(),
            platform: detectLinkPlatform(l.url),
          })),
        },
      },
      include: {
        author: {
          select: { id: true, fullName: true, identifier: true, currentStreak: true },
        },
        links: true,
        comments: true,
      },
    }),
    prisma.project.update({
      where: { id: projectId },
      data: { progressPercent: progress },
    }),
    prisma.projectMember.update({
      where: { id: membership.id },
      data: {
        currentStreak: nextProjectStreak.currentStreak,
        longestStreak: nextProjectStreak.longestStreak,
        lastLogbookDate: nextProjectStreak.lastLogbookDate,
      },
    }),
    prisma.user.update({
      where: { id: session.userId },
      data: {
        currentStreak: nextUserStreak.currentStreak,
        longestStreak: nextUserStreak.longestStreak,
        lastLogbookDate: nextUserStreak.lastLogbookDate,
      },
    }),
  ]);

  return NextResponse.json(
    {
      entry,
      streak: {
        ...nextProjectStreak,
        frozen: streakFrozen,
        finalDate: project.course.finalDate,
        status: getEffectiveStreakStatus(
          nextProjectStreak.currentStreak,
          nextProjectStreak.lastLogbookDate
        ),
      },
    },
    { status: 201 }
  );
}

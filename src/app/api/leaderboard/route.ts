import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getEffectiveStreakStatus } from "@/lib/streak";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const students = await prisma.user.findMany({
    where: { role: Role.MAHASISWA },
    select: {
      id: true,
      fullName: true,
      identifier: true,
      department: true,
      currentStreak: true,
      longestStreak: true,
      lastLogbookDate: true,
      _count: { select: { logbooks: true } },
    },
    orderBy: [{ currentStreak: "desc" }, { longestStreak: "desc" }],
    take: 15,
  });

  const ranked = students
    .map((s) => ({
      ...s,
      streakStatus: getEffectiveStreakStatus(s.currentStreak, s.lastLogbookDate),
    }))
    .sort((a, b) => b.streakStatus.activeStreak - a.streakStatus.activeStreak);

  return NextResponse.json({ leaderboard: ranked });
}

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getEffectiveStreakStatus } from "@/lib/streak";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        ...user,
        streakStatus: getEffectiveStreakStatus(user.currentStreak, user.lastLogbookDate),
      },
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

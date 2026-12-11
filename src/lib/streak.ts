/**
 * Daily TikTok-style Streak Engine (Asia/Jakarta UTC+7)
 * Streak hanya bertambah ketika mahasiswa mengisi logbook di hari yang baru secara berturut-turut.
 */

export function getJakartaDateString(date: Date = new Date()): string {
  const jakarta = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return jakarta.toISOString().slice(0, 10);
}

export function getJakartaYesterdayString(date: Date = new Date()): string {
  const jakarta = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  jakarta.setUTCDate(jakarta.getUTCDate() - 1);
  return jakarta.toISOString().slice(0, 10);
}

export interface StreakComputation {
  currentStreak: number;
  longestStreak: number;
  lastLogbookDate: string;
  incremented: boolean;
}

export function computeNextStreak(
  currentStreak: number,
  longestStreak: number,
  lastLogbookDate: string | null,
  todayStr: string = getJakartaDateString()
): StreakComputation {
  const yesterdayStr = getJakartaYesterdayString();

  // Sudah isi logbook hari ini -> streak tetap terjaga, tidak double-increment
  if (lastLogbookDate === todayStr) {
    return {
      currentStreak: Math.max(currentStreak, 1),
      longestStreak: Math.max(longestStreak, currentStreak, 1),
      lastLogbookDate: todayStr,
      incremented: false,
    };
  }

  // Isi kemarin -> lanjut streak!
  if (lastLogbookDate === yesterdayStr) {
    const next = currentStreak + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastLogbookDate: todayStr,
      incremented: true,
    };
  }

  // Baru mulai atau sempat putus -> mulai dari 1
  return {
    currentStreak: 1,
    longestStreak: Math.max(longestStreak, 1),
    lastLogbookDate: todayStr,
    incremented: true,
  };
}

export interface EffectiveStreakStatus {
  activeStreak: number;
  isLoggedToday: boolean;
  isAtRisk: boolean; // Kemarin isi, hari ini belum isi
  tier: "COLD" | "SPARK" | "BLAZE" | "GOLDEN" | "MYTHIC";
  tierLabel: string;
}

export function getEffectiveStreakStatus(
  currentStreak: number,
  lastLogbookDate: string | null
): EffectiveStreakStatus {
  const today = getJakartaDateString();
  const yesterday = getJakartaYesterdayString();

  let activeStreak = 0;
  let isLoggedToday = false;
  let isAtRisk = false;

  if (lastLogbookDate === today) {
    activeStreak = currentStreak;
    isLoggedToday = true;
  } else if (lastLogbookDate === yesterday) {
    activeStreak = currentStreak;
    isAtRisk = true;
  } else {
    activeStreak = 0;
  }

  let tier: EffectiveStreakStatus["tier"] = "COLD";
  let tierLabel = "Belum Menyala";

  if (activeStreak >= 30) {
    tier = "MYTHIC";
    tierLabel = "Mythic Flame";
  } else if (activeStreak >= 14) {
    tier = "GOLDEN";
    tierLabel = "Royal Gold Flame";
  } else if (activeStreak >= 7) {
    tier = "BLAZE";
    tierLabel = "Blazing Streak";
  } else if (activeStreak >= 1) {
    tier = "SPARK";
    tierLabel = "Active Spark";
  }

  return {
    activeStreak,
    isLoggedToday,
    isAtRisk,
    tier,
    tierLabel,
  };
}

export function isAfterFinalDate(
  finalDate: string | null | undefined,
  todayStr: string = getJakartaDateString()
): boolean {
  if (!finalDate) return false;
  return todayStr > finalDate;
}

export function getDaysUntilFinal(
  finalDate: string | null | undefined,
  todayStr: string = getJakartaDateString()
): number | null {
  if (!finalDate) return null;
  const t = new Date(`${todayStr}T00:00:00Z`).getTime();
  const f = new Date(`${finalDate}T00:00:00Z`).getTime();
  if (Number.isNaN(t) || Number.isNaN(f)) return null;
  return Math.ceil((f - t) / (1000 * 60 * 60 * 24));
}


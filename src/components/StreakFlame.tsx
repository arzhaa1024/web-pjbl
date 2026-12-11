"use client";

import { motion } from "framer-motion";
import { Flame, Sparkles, AlertTriangle } from "lucide-react";
import type { EffectiveStreakStatus } from "@/lib/streak";

interface StreakFlameProps {
  status: EffectiveStreakStatus;
  longestStreak?: number;
  compact?: boolean;
}

const TIER_STYLES = {
  COLD: {
    flameColor: "text-slate-400",
    cardBg: "bg-[#F4F6F9] border-slate-200 text-[#111318]",
    compactBg: "border-slate-200 bg-[#F4F6F9] text-[#111318]",
    badge: "bg-slate-200 text-slate-700",
    iconBox: "bg-white border-slate-200",
  },
  SPARK: {
    flameColor: "text-orange-500",
    cardBg: "bg-gradient-to-r from-[#0B74DE] via-[#0E8BE8] to-[#38BDF8] border-transparent text-white",
    compactBg: "border-orange-200 bg-orange-50 text-orange-700",
    badge: "bg-white/20 text-white",
    iconBox: "bg-white/15 border-white/25",
  },
  BLAZE: {
    flameColor: "text-amber-400",
    cardBg: "bg-[#111318] border-[#111318] text-white",
    compactBg: "border-amber-200 bg-amber-50 text-amber-800",
    badge: "bg-[#D4FF4F] text-[#111318]",
    iconBox: "bg-white/10 border-white/15",
  },
  GOLDEN: {
    flameColor: "text-orange-500",
    cardBg: "bg-[#D4FF4F] border-[#c5f536] text-[#111318]",
    compactBg: "border-[#c5f536] bg-[#D4FF4F] text-[#111318]",
    badge: "bg-[#111318] text-[#D4FF4F]",
    iconBox: "bg-[#111318] border-[#111318]",
  },
  MYTHIC: {
    flameColor: "text-cyan-300",
    cardBg: "bg-gradient-to-r from-[#0763BE] via-[#0B74DE] to-[#111318] border-transparent text-white",
    compactBg: "border-sky-300 bg-sky-50 text-sky-800",
    badge: "bg-[#D4FF4F] text-[#111318]",
    iconBox: "bg-white/15 border-white/25",
  },
};

export function StreakFlame({ status, longestStreak = 0, compact = false }: StreakFlameProps) {
  const style = TIER_STYLES[status.tier];
  const isLit = status.activeStreak > 0;
  const isDarkCard = status.tier === "SPARK" || status.tier === "BLAZE" || status.tier === "MYTHIC";

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${style.compactBg} transition-all`}
        title={`Streak Logbook: ${status.activeStreak} hari (${status.tierLabel})`}
      >
        <motion.div
          animate={
            isLit
              ? {
                  scale: [1, 1.18, 0.96, 1.12, 1],
                  rotate: [-3, 3, -2, 2, 0],
                }
              : {}
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <Flame className={`w-4 h-4 ${style.flameColor} ${isLit ? "fill-current" : ""}`} />
        </motion.div>
        <span className="text-sm font-extrabold">{status.activeStreak}</span>
        <span className="text-xs font-semibold opacity-75 hidden sm:inline">hari</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-3xl border p-6 shadow-sm ${style.cardBg}`}>
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border ${style.iconBox}`}
          >
            <motion.div
              animate={
                isLit
                  ? {
                      scale: [1, 1.16, 0.95, 1.12, 1],
                      y: [0, -2, 1, -1, 0],
                    }
                  : {}
              }
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Flame
                className={`w-9 h-9 ${style.flameColor} ${isLit ? "fill-current drop-shadow-[0_0_10px_rgba(249,115,22,0.65)]" : ""}`}
              />
            </motion.div>
            {isLit && (
              <motion.span
                className="absolute -top-1 -right-1 text-[#D4FF4F]"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.2, 0.85] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.span>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-3xl font-extrabold tracking-tight">{status.activeStreak}</span>
              <span className={`text-sm font-bold ${isDarkCard ? "text-white/85" : "text-slate-700"}`}>
                Hari Streak
              </span>
              <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${style.badge}`}>
                {status.tierLabel}
              </span>
            </div>

            {status.isLoggedToday ? (
              <p className={`mt-1 text-xs font-semibold ${isDarkCard ? "text-[#D4FF4F]" : "text-emerald-800"}`}>
                Api menyala hari ini! Logbook progress harian sudah tercatat.
              </p>
            ) : status.isAtRisk ? (
              <p className={`mt-1 text-xs font-semibold flex items-center gap-1 ${isDarkCard ? "text-amber-200" : "text-amber-800"}`}>
                <AlertTriangle className="w-3.5 h-3.5" />
                Isi logbook hari ini sebelum tengah malam agar api tidak padam!
              </p>
            ) : (
              <p className={`mt-1 text-xs ${isDarkCard ? "text-white/75" : "text-slate-500"}`}>
                Isi logbook progress harian di proyekmu untuk menyalakan api streak.
              </p>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-current/10 pt-3 sm:pt-0">
          <span className={`text-[11px] font-bold uppercase tracking-wider ${isDarkCard ? "text-white/70" : "text-slate-600"}`}>
            Rekor Terbaik
          </span>
          <span className="text-xl font-extrabold">{longestStreak} hari</span>
        </div>
      </div>
    </div>
  );
}

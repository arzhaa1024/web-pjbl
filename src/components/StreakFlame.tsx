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
    glow: "from-slate-500/20 via-slate-600/10 to-transparent",
    ring: "border-slate-600/40 bg-slate-800/40",
    badge: "bg-slate-700/60 text-slate-300",
  },
  SPARK: {
    flameColor: "text-orange-400",
    glow: "from-orange-500/35 via-amber-500/15 to-transparent",
    ring: "border-orange-500/40 bg-orange-500/10",
    badge: "bg-orange-500/20 text-orange-300",
  },
  BLAZE: {
    flameColor: "text-amber-400",
    glow: "from-amber-400/40 via-orange-500/20 to-transparent",
    ring: "border-amber-400/50 bg-amber-500/15",
    badge: "bg-amber-500/20 text-amber-200",
  },
  GOLDEN: {
    flameColor: "text-[#F3D98B]",
    glow: "from-[#D4AF37]/45 via-amber-400/20 to-transparent",
    ring: "border-[#D4AF37]/60 bg-[#D4AF37]/15",
    badge: "bg-[#D4AF37]/25 text-[#F3D98B]",
  },
  MYTHIC: {
    flameColor: "text-cyan-300",
    glow: "from-cyan-400/45 via-blue-500/25 to-transparent",
    ring: "border-cyan-400/60 bg-cyan-500/15",
    badge: "bg-cyan-500/25 text-cyan-200",
  },
};

export function StreakFlame({ status, longestStreak = 0, compact = false }: StreakFlameProps) {
  const style = TIER_STYLES[status.tier];
  const isLit = status.activeStreak > 0;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${style.ring} transition-all`}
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
        <span className="text-sm font-bold text-white">{status.activeStreak}</span>
        <span className="text-xs text-slate-300 hidden sm:inline">hari</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl border p-5 ${style.ring}`}>
      {/* Animated Radial Aura */}
      {isLit && (
        <motion.div
          className={`pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-gradient-radial ${style.glow} blur-2xl`}
          animate={{ scale: [1, 1.25, 1], opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A1128]/80 border border-white/10 shadow-inner">
            <motion.div
              animate={
                isLit
                  ? {
                      scale: [1, 1.15, 0.95, 1.1, 1],
                      y: [0, -2, 1, -1, 0],
                    }
                  : {}
              }
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Flame
                className={`w-9 h-9 ${style.flameColor} ${isLit ? "fill-current drop-shadow-[0_0_12px_rgba(245,158,11,0.75)]" : ""}`}
              />
            </motion.div>
            {isLit && (
              <motion.span
                className="absolute -top-1 -right-1 text-[#F3D98B]"
                animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-white">
                {status.activeStreak}
              </span>
              <span className="text-sm font-medium text-slate-300">Hari Streak</span>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
                {status.tierLabel}
              </span>
            </div>

            {status.isLoggedToday ? (
              <p className="mt-1 text-xs text-emerald-300 font-medium">
                Api menyala hari ini! Logbook progress sudah tercatat.
              </p>
            ) : status.isAtRisk ? (
              <p className="mt-1 text-xs text-amber-300 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Isi logbook hari ini sebelum tengah malam agar api tidak padam!
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">
                Isi logbook progress harian di proyekmu untuk menyalakan api streak.
              </p>
            )}
          </div>
        </div>

        <div className="hidden sm:flex flex-col items-end text-right">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">Rekor Terbaik</span>
          <span className="text-lg font-bold text-[#F3D98B]">{longestStreak} hari</span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { usePreferences } from "./PreferencesProvider";

function FlagID() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 rounded-full overflow-hidden shrink-0 ring-1 ring-black/15" aria-hidden="true">
      <rect width="20" height="10" fill="#DC2626" />
      <rect y="10" width="20" height="10" fill="#FFFFFF" />
    </svg>
  );
}

function FlagEN() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 rounded-full overflow-hidden shrink-0 ring-1 ring-black/15" aria-hidden="true">
      <rect width="20" height="20" fill="#1D4ED8" />
      <path d="M0 0L20 20M20 0L0 20" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L20 20M20 0L0 20" stroke="#DC2626" strokeWidth="1.4" />
      <path d="M10 0V20M0 10H20" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M10 0V20M0 10H20" stroke="#DC2626" strokeWidth="2.4" />
    </svg>
  );
}

export function ThemeLangControls({ onDarkHero = false }: { onDarkHero?: boolean }) {
  const { theme, toggleTheme, lang, setLang } = usePreferences();
  const [pulseKey, setPulseKey] = useState(0);
  const isDark = theme === "dark";

  function handleToggleTheme() {
    setPulseKey((k) => k + 1);
    toggleTheme();
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      {/* Expressive Animated Language Switcher (ID | EN with mini flags + spring slider) */}
      <motion.div
        whileHover={{ scale: 1.04 }}
        role="group"
        aria-label="Language switcher"
        className={`relative inline-flex h-9 items-center rounded-full border p-1 text-[11px] font-extrabold select-none shadow-sm ${
          onDarkHero
            ? "border-white/30 bg-white/15 backdrop-blur-md"
            : "border-slate-200 bg-[#F4F6F9] dark:border-slate-700 dark:bg-slate-800/95"
        }`}
      >
        {/* Sliding Spring Capsule */}
        <motion.span
          aria-hidden="true"
          animate={{ x: lang === "id" ? 0 : 48 }}
          transition={{ type: "spring", stiffness: 540, damping: 30 }}
          className={`pointer-events-none absolute left-1 top-1 h-[26px] w-[46px] rounded-full shadow-md ${
            onDarkHero
              ? "bg-[#D4FF4F] shadow-[#D4FF4F]/35"
              : "bg-[#111318] dark:bg-[#D4FF4F] shadow-slate-900/20"
          }`}
        />

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setLang("id")}
          className={`relative z-10 flex h-[26px] w-[46px] items-center justify-center gap-1 rounded-full transition-colors duration-200 cursor-pointer ${
            lang === "id"
              ? onDarkHero
                ? "text-ink-fixed"
                : isDark
                  ? "text-ink-fixed"
                  : "text-[#D4FF4F]"
              : onDarkHero
                ? "text-white/85 hover:text-white"
                : "text-slate-500 hover:text-[#111318] dark:text-slate-300"
          }`}
        >
          <motion.span
            animate={lang === "id" ? { scale: [1, 1.25, 1], rotate: [0, -10, 0] } : { scale: 0.9 }}
            transition={{ duration: 0.35 }}
          >
            <FlagID />
          </motion.span>
          <span>ID</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setLang("en")}
          className={`relative z-10 flex h-[26px] w-[46px] items-center justify-center gap-1 rounded-full transition-colors duration-200 cursor-pointer ${
            lang === "en"
              ? onDarkHero
                ? "text-ink-fixed"
                : isDark
                  ? "text-ink-fixed"
                  : "text-[#D4FF4F]"
              : onDarkHero
                ? "text-white/85 hover:text-white"
                : "text-slate-500 hover:text-[#111318] dark:text-slate-300"
          }`}
        >
          <motion.span
            animate={lang === "en" ? { scale: [1, 1.25, 1], rotate: [0, 10, 0] } : { scale: 0.9 }}
            transition={{ duration: 0.35 }}
          >
            <FlagEN />
          </motion.span>
          <span>EN</span>
        </motion.button>
      </motion.div>

      {/* Animated Day / Night Scenic Pill Toggle */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        onClick={handleToggleTheme}
        title={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`relative flex h-9 w-[74px] items-center rounded-full border p-1 transition-all duration-500 cursor-pointer overflow-hidden shadow-md ${
          isDark
            ? "border-indigo-400/50 bg-gradient-to-r from-[#090D24] via-[#1E1B4B] to-[#312E81] shadow-indigo-950/40"
            : "border-sky-200/80 bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#BAE6FD] shadow-sky-500/25"
        }`}
      >
        {/* Expanding Ripple Glow on Toggle */}
        <AnimatePresence>
          {pulseKey > 0 && (
            <motion.span
              key={pulseKey}
              initial={{ scale: 0.3, opacity: 0.7 }}
              animate={{ scale: 2.6, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full ${
                isDark ? "bg-[#D4FF4F]/40" : "bg-amber-300/50"
              }`}
            />
          )}
        </AnimatePresence>

        {/* Scenic Backdrop: Twinkling Stars & Shooting Star (Night) vs Drifting Clouds (Day) */}
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="night-sky"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-0"
            >
              {/* Twinkling Stars */}
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.7, 1.3, 0.7] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="absolute left-2.5 top-2 h-1.5 w-1.5 rounded-full bg-[#D4FF4F] shadow-[0_0_6px_#D4FF4F]"
              />
              <motion.span
                animate={{ opacity: [1, 0.25, 1], scale: [1.2, 0.7, 1.2] }}
                transition={{ duration: 2.1, repeat: Infinity, delay: 0.4 }}
                className="absolute left-6 top-5 h-1 w-1 rounded-full bg-white"
              />
              <motion.span
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.9, repeat: Infinity, delay: 0.8 }}
                className="absolute left-8 top-2 h-1 w-1 rounded-full bg-sky-300"
              />
              {/* Subtle Shooting Star */}
              <motion.span
                animate={{ x: [-12, 26], y: [-6, 12], opacity: [0, 0.9, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.2, ease: "easeOut" }}
                className="absolute left-2 top-1.5 h-[1.5px] w-4 rotate-[24deg] rounded-full bg-gradient-to-r from-transparent to-[#D4FF4F]"
              />
            </motion.div>
          ) : (
            <motion.div
              key="day-sky"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-0"
            >
              {/* Drifting Soft Clouds */}
              <motion.span
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-2 top-2 h-2 w-4 rounded-full bg-white/90 shadow-sm"
              />
              <motion.span
                animate={{ x: [0, -3, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute right-4 bottom-1.5 h-2 w-5 rounded-full bg-white/75"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sliding Sun / Moon Glowing Orb */}
        <motion.div
          animate={{
            x: isDark ? 36 : 0,
            rotate: isDark ? 360 : 0,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full ${
            isDark
              ? "bg-[#D4FF4F] text-[#111318] shadow-[0_0_14px_rgba(212,255,79,0.8)]"
              : "bg-gradient-to-tr from-amber-400 via-yellow-300 to-white text-amber-600 shadow-[0_0_14px_rgba(251,191,36,0.85)]"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon-icon"
                initial={{ scale: 0.3, rotate: -120, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.3, rotate: 120, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Moon className="w-4 h-4 fill-current" />
              </motion.span>
            ) : (
              <motion.span
                key="sun-icon"
                initial={{ scale: 0.3, rotate: 120, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.3, rotate: -120, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                >
                  <Sun className="w-4 h-4 fill-current" />
                </motion.div>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.button>
    </div>
  );
}

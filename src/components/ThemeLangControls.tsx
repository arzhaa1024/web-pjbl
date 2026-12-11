"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Sparkles } from "lucide-react";
import { usePreferences } from "./PreferencesProvider";

export function ThemeLangControls({ onDarkHero = false }: { onDarkHero?: boolean }) {
  const { theme, toggleTheme, lang, setLang } = usePreferences();
  const isDark = theme === "dark";

  return (
    <div className="inline-flex items-center gap-2">
      {/* Animated Sliding Language Segmented Pill (ID | EN) */}
      <div
        role="group"
        aria-label="Language switcher"
        className={`relative inline-flex h-8 items-center rounded-full border p-0.5 text-[11px] font-extrabold select-none ${
          onDarkHero
            ? "border-white/25 bg-white/15 backdrop-blur-md"
            : "border-slate-200 bg-[#F4F6F9] dark:border-slate-700 dark:bg-slate-800/90"
        }`}
      >
        {/* Sliding Spring Pill Background */}
        <motion.span
          aria-hidden="true"
          animate={{ x: lang === "id" ? 0 : 32 }}
          transition={{ type: "spring", stiffness: 520, damping: 32 }}
          className={`pointer-events-none absolute left-0.5 top-0.5 h-[26px] w-[32px] rounded-full shadow-sm ${
            onDarkHero ? "bg-[#D4FF4F]" : "bg-[#111318] dark:bg-[#D4FF4F]"
          }`}
        />

        <button
          type="button"
          onClick={() => setLang("id")}
          className={`relative z-10 flex h-[26px] w-[32px] items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
            lang === "id"
              ? onDarkHero
                ? "text-[#111318]"
                : "text-[#D4FF4F] dark:text-[#111318]"
              : onDarkHero
                ? "text-white/80 hover:text-white"
                : "text-slate-500 hover:text-[#111318] dark:text-slate-300"
          }`}
        >
          ID
        </button>

        <button
          type="button"
          onClick={() => setLang("en")}
          className={`relative z-10 flex h-[26px] w-[32px] items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
            lang === "en"
              ? onDarkHero
                ? "text-[#111318]"
                : "text-[#D4FF4F] dark:text-[#111318]"
              : onDarkHero
                ? "text-white/80 hover:text-white"
                : "text-slate-500 hover:text-[#111318] dark:text-slate-300"
          }`}
        >
          EN
        </button>
      </div>

      {/* Animated Day / Night Scenic Pill Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`relative flex h-8 w-[60px] items-center rounded-full border p-1 transition-all duration-500 cursor-pointer overflow-hidden shadow-inner ${
          isDark
            ? "border-indigo-400/40 bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0B1120]"
            : "border-sky-300/60 bg-gradient-to-r from-[#0EA5E9] via-[#38BDF8] to-[#7DD3FC]"
        }`}
      >
        {/* Background Scenic Details: Twinkling Stars (Dark) vs Soft Cloud Dots (Light) */}
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="stars"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute left-2 flex items-center gap-0.5 text-[#D4FF4F]"
            >
              <motion.span
                animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.15, 0.85] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                <Sparkles className="w-3 h-3" />
              </motion.span>
            </motion.div>
          ) : (
            <motion.div
              key="clouds"
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute right-2 flex items-center gap-0.5"
            >
              <span className="h-2 w-3 rounded-full bg-white/80 blur-[0.3px]" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sliding Sun / Moon Orb */}
        <motion.div
          animate={{
            x: isDark ? 26 : 0,
            rotate: isDark ? 360 : 0,
          }}
          transition={{ type: "spring", stiffness: 460, damping: 26 }}
          className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md ${
            isDark
              ? "bg-[#D4FF4F] text-[#111318] shadow-[#D4FF4F]/40"
              : "bg-white text-amber-500 shadow-amber-500/30"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon"
                initial={{ scale: 0.4, rotate: -90, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.4, rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Moon className="w-3.5 h-3.5 fill-current" />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={{ scale: 0.4, rotate: 90, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.4, rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Sun className="w-3.5 h-3.5 fill-current" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </button>
    </div>
  );
}

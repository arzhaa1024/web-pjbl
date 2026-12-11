"use client";

import { Moon, Sun, Globe } from "lucide-react";
import { usePreferences } from "./PreferencesProvider";

export function ThemeLangControls({ onDarkHero = false }: { onDarkHero?: boolean }) {
  const { theme, toggleTheme, lang, toggleLang } = usePreferences();

  const btnBase = onDarkHero
    ? "border-white/25 bg-white/15 text-white hover:bg-white/25 backdrop-blur-md"
    : "border-slate-200 bg-[#F4F6F9] text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700";

  return (
    <div className="inline-flex items-center gap-1.5">
      {/* Language Switcher (ID / EN) */}
      <button
        type="button"
        onClick={toggleLang}
        title={lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-extrabold tracking-wide transition-all cursor-pointer ${btnBase}`}
      >
        <Globe className="w-3.5 h-3.5" />
        <span>{lang.toUpperCase()}</span>
      </button>

      {/* Light / Dark Mode Switcher */}
      <button
        type="button"
        onClick={toggleTheme}
        title={theme === "light" ? "Aktifkan Mode Gelap" : "Aktifkan Mode Terang"}
        aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all cursor-pointer ${btnBase}`}
      >
        {theme === "light" ? (
          <Moon className="w-3.5 h-3.5" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-[#D4FF4F]" />
        )}
      </button>
    </div>
  );
}

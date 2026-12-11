"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DICT, type DictKey, type Lang } from "@/lib/i18n";

export type ThemeMode = "light" | "dark";

interface PreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: DictKey) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("pjbl_theme") as ThemeMode | null;
      const savedLang = localStorage.getItem("pjbl_lang") as Lang | null;

      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      }
      if (savedLang === "en" || savedLang === "id") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("pjbl_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  }

  function setLang(next: Lang) {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("pjbl_lang", next);
    } catch {
      // ignore
    }
  }

  function toggleLang() {
    setLang(lang === "id" ? "en" : "id");
  }

  function t(key: DictKey): string {
    return DICT[lang][key] ?? DICT.id[key];
  }

  return (
    <PreferencesContext.Provider
      value={{ theme, toggleTheme, lang, setLang, toggleLang, t }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}

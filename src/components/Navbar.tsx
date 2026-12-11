"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, GraduationCap, BookOpenCheck } from "lucide-react";
import { StreakFlame } from "./StreakFlame";
import { ThemeLangControls } from "./ThemeLangControls";
import { usePreferences } from "./PreferencesProvider";
import type { EffectiveStreakStatus } from "@/lib/streak";

export interface NavbarUser {
  id: string;
  fullName: string;
  identifier: string;
  role: "SUPER_ADMIN" | "DOSEN" | "MAHASISWA";
  department?: string | null;
  currentStreak: number;
  longestStreak: number;
  streakStatus?: EffectiveStreakStatus;
}

export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <div className="group flex items-center gap-2.5 select-none">
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${
          dark
            ? "bg-white/15 border border-white/25 backdrop-blur-md shadow-lg shadow-sky-950/15"
            : "bg-[#111318] shadow-md shadow-slate-900/10"
        }`}
      >
        <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none" aria-hidden="true">
          <path
            d="M14 23.5C14 21.6 15.6 20 17.5 20H24.5C28.4 20 31.2 21.7 32 24.5C32.8 21.7 35.6 20 39.5 20H46.5C48.4 20 50 21.6 50 23.5V43.5C50 45.2 48.6 46.5 46.9 46.5H39C35.8 46.5 33.4 47.4 32 49C30.6 47.4 28.2 46.5 25 46.5H17.1C15.4 46.5 14 45.2 14 43.5V23.5Z"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path d="M32 24.5V48.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M20 29H26.5M20 35H25.5" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M37.5 29H44M37.5 35H43" stroke="#D4FF4F" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="14" r="3.4" fill="#D4FF4F" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? "text-white" : "text-[#111318]"
          }`}
        >
          PjBL<span className={dark ? "text-[#D4FF4F]" : "text-[#0B74DE]"}>.id</span>
        </span>
        <span
          className={`mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] ${
            dark ? "text-white/75" : "text-slate-400"
          }`}
        >
          JTIK
        </span>
      </div>
    </div>
  );
}

export function Navbar({ user }: { user: NavbarUser }) {
  const router = useRouter();
  const { t } = usePreferences();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const roleBadge =
    user.role === "SUPER_ADMIN"
      ? { label: "Super Admin", icon: ShieldCheck, cls: "bg-rose-50 text-rose-700 border-rose-200" }
      : user.role === "DOSEN"
        ? { label: "Dosen", icon: BookOpenCheck, cls: "bg-[#D4FF4F] text-[#111318] border-[#c5f536]" }
        : { label: "Mahasiswa", icon: GraduationCap, cls: "bg-sky-50 text-[#0B74DE] border-sky-200" };

  const RoleIcon = roleBadge.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="group flex items-center gap-3">
          <BrandMark />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeLangControls />

          {user.role === "MAHASISWA" && user.streakStatus && (
            <StreakFlame status={user.streakStatus} compact />
          )}

          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-bold text-[#111318] leading-tight">{user.fullName}</span>
            <span className="text-xs text-slate-500">
              {user.role === "DOSEN" ? "NIP" : user.role === "MAHASISWA" ? "NIM" : "ID"}: {user.identifier}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${roleBadge.cls}`}
          >
            <RoleIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{roleBadge.label}</span>
          </span>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F4F6F9] px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-[#111318] hover:text-white hover:border-[#111318] transition-all cursor-pointer"
            title={t("logout")}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("logout")}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

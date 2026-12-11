"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, GraduationCap, BookOpenCheck } from "lucide-react";
import { StreakFlame } from "./StreakFlame";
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
            d="M17 47V17H34.5C41.8 17 46.5 21.3 46.5 27.8C46.5 34.3 41.8 38.6 34.5 38.6H25.5V47H17ZM25.5 31.8H33.8C36.8 31.8 38.5 30.3 38.5 27.8C38.5 25.3 36.8 23.8 33.8 23.8H25.5V31.8Z"
            fill="#FFFFFF"
          />
          <circle cx="45" cy="44" r="6" fill="#D4FF4F" />
          <path d="M35.5 44H39" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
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
          JTIK Campus
        </span>
      </div>
    </div>
  );
}

export function Navbar({ user }: { user: NavbarUser }) {
  const router = useRouter();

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

        <div className="flex items-center gap-2.5 sm:gap-4">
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
            title="Keluar"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}

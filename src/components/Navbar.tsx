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
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          dark ? "bg-white/15 text-white backdrop-blur-md" : "bg-[#111318] text-[#D4FF4F]"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M4 18L10.5 5h3L20 18h-3.4l-1.4-3H8.8l-1.4 3H4zm5.8-5.6h4.4L12 7.8l-2.2 4.6z" />
        </svg>
      </div>
      <span
        className={`text-lg font-extrabold tracking-tight ${
          dark ? "text-white" : "text-[#111318]"
        }`}
      >
        PjBL<span className={dark ? "text-[#D4FF4F]" : "text-[#0B74DE]"}>.id</span>
      </span>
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

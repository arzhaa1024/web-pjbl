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

export function Navbar({ user }: { user: NavbarUser }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const roleBadge =
    user.role === "SUPER_ADMIN"
      ? { label: "Super Admin", icon: ShieldCheck, cls: "bg-rose-500/20 text-rose-200 border-rose-500/30" }
      : user.role === "DOSEN"
        ? { label: "Dosen", icon: BookOpenCheck, cls: "bg-[#D4AF37]/20 text-[#F3D98B] border-[#D4AF37]/40" }
        : { label: "Mahasiswa", icon: GraduationCap, cls: "bg-sky-500/20 text-sky-200 border-sky-500/30" };

  const RoleIcon = roleBadge.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#070D1F]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-[#D4AF37]/40 bg-[#0A1128] shadow-md">
            <img
              src="/images/pjbl-logo.jpg"
              alt="PJBL Logo"
              className="h-full w-full object-cover object-left scale-150 translate-x-1.5"
            />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-wide text-gold-gradient leading-tight">
              PJBL CAMPUS
            </div>
            <div className="text-[10px] tracking-[0.18em] text-slate-400 uppercase hidden sm:block">
              Innovation • Collaboration • Creativity
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {user.role === "MAHASISWA" && user.streakStatus && (
            <StreakFlame status={user.streakStatus} compact />
          )}

          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-semibold text-white leading-tight">{user.fullName}</span>
            <span className="text-xs text-slate-400">
              {user.role === "DOSEN" ? "NIP" : user.role === "MAHASISWA" ? "NIM" : "ID"}: {user.identifier}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${roleBadge.cls}`}
          >
            <RoleIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{roleBadge.label}</span>
          </span>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-500/30 transition-all cursor-pointer"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}

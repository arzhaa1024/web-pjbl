"use client";

import { useState, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  Sparkles,
  Flame,
  CheckCircle2,
  UserPlus,
  MessageSquare,
  CalendarDays,
  Trophy,
} from "lucide-react";

interface ShowcaseCard {
  id: string;
  render: () => React.ReactNode;
}

const CARDS: ShowcaseCard[] = [
  {
    id: "progress",
    render: () => (
      <div className="h-full rounded-2xl bg-white/95 p-5 text-[#111318] shadow-2xl border border-white flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-bold text-slate-400">Progress Proyek</div>
          <div className="mt-1 text-2xl font-extrabold text-[#111318]">85%</div>
        </div>
        <div className="mt-3 flex items-end gap-1.5 h-16">
          {[35, 50, 45, 68, 74, 85].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-md bg-gradient-to-t from-[#0B74DE] to-sky-300"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "vault",
    render: () => (
      <div className="h-full rounded-2xl bg-white/95 p-5 text-[#111318] shadow-2xl border border-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500">Smart Resource Vault</span>
          <FolderGit2 className="w-4 h-4 text-[#0B74DE]" />
        </div>
        <div className="my-2 flex flex-wrap gap-1.5">
          {["Google Drive", "Figma", "Colab", "GitHub", "Canva"].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#F4F6F9] border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-700"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="text-[10px] font-bold text-[#0B74DE]">Auto-deteksi 14+ platform link</div>
      </div>
    ),
  },
  {
    id: "all-in-one",
    render: () => (
      <div className="h-full rounded-2xl bg-[#111318] p-5 text-white shadow-2xl border border-white/15 flex flex-col justify-between">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D4FF4F]">
          <Sparkles className="w-3.5 h-3.5" />
          All-in-One PjBL
        </div>
        <p className="text-sm font-bold leading-snug text-white">
          Kolaborasi <span className="text-[#D4FF4F]">Dosen &amp; Mahasiswa</span> dengan Logbook
          Harian, Review Instan, dan Absensi.
        </p>
        <div className="text-[11px] text-slate-400">TKJ &amp; TMJ • JTIK</div>
      </div>
    ),
  },
  {
    id: "streak",
    render: () => (
      <div className="h-full rounded-2xl bg-[#0B74DE]/65 border border-white/40 backdrop-blur-md p-5 text-white shadow-2xl flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-white/90">Streak Api Harian</span>
          <Flame className="w-5 h-5 text-[#D4FF4F] fill-[#D4FF4F]" />
        </div>
        <div className="text-3xl font-extrabold">15 Hari</div>
        <p className="text-[11px] text-white/90 leading-snug">
          Api menyala otomatis saat rutin mengisi logbook setiap hari!
        </p>
      </div>
    ),
  },
  {
    id: "attendance",
    render: () => (
      <div className="h-full rounded-2xl bg-white/95 p-5 text-[#111318] shadow-2xl border border-white flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-bold text-slate-400">Durasi PjBL &amp; Absensi</div>
          <div className="mt-1 text-2xl font-extrabold text-[#111318]">Fleksibel</div>
        </div>
        <div className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
          <CheckCircle2 className="w-3 h-3" /> 8–16+ Pekan &amp; Export CSV
        </div>
      </div>
    ),
  },
  {
    id: "invite",
    render: () => (
      <div className="h-full rounded-2xl bg-[#D4FF4F] p-5 text-[#111318] shadow-2xl border border-[#c5f536] flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-[#111318]/75">Undang via NIM</span>
          <UserPlus className="w-4 h-4 text-[#111318]" />
        </div>
        <div className="text-lg font-extrabold leading-tight">
          Kelompok &amp; Individu Fleksibel
        </div>
        <div className="rounded-xl bg-[#111318] px-3 py-1.5 text-[10px] font-bold text-[#D4FF4F] w-fit font-mono">
          NIM: 47125002 • Aktif
        </div>
      </div>
    ),
  },
  {
    id: "review",
    render: () => (
      <div className="h-full rounded-2xl bg-white/95 p-5 text-[#111318] shadow-2xl border border-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500">Review Dosen</span>
          <MessageSquare className="w-4 h-4 text-[#0B74DE]" />
        </div>
        <p className="text-xs font-semibold text-slate-700 leading-snug">
          &ldquo;Desain topologi &amp; prototipe sudah sangat rapi, lanjutkan ke tahap pengujian!&rdquo;
        </p>
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
          Disetujui Dosen
        </span>
      </div>
    ),
  },
  {
    id: "heatmap",
    render: () => (
      <div className="h-full rounded-2xl bg-[#111318] p-5 text-white shadow-2xl border border-white/15 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300">Activity Heatmap</span>
          <CalendarDays className="w-4 h-4 text-[#38BDF8]" />
        </div>
        <div className="grid grid-cols-7 gap-1 my-2">
          {[1, 2, 0, 3, 2, 1, 3, 2, 3, 1, 0, 2, 3, 3].map((lvl, idx) => (
            <span
              key={idx}
              className={`h-3.5 w-3.5 rounded-[4px] ${
                lvl === 0
                  ? "bg-white/10"
                  : lvl === 1
                    ? "bg-sky-400/50"
                    : lvl === 2
                      ? "bg-[#0B74DE]"
                      : "bg-[#D4FF4F]"
              }`}
            />
          ))}
        </div>
        <div className="text-[10px] text-slate-400">Konsistensi logbook 12 minggu</div>
      </div>
    ),
  },
  {
    id: "leaderboard",
    render: () => (
      <div className="h-full rounded-2xl bg-white/95 p-5 text-[#111318] shadow-2xl border border-white flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500">Top Streak Kelas</span>
          <Trophy className="w-4 h-4 text-amber-500" />
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between font-bold">
            <span>#1 Tim Jaringan A</span>
            <span className="text-orange-500">15 🔥</span>
          </div>
          <div className="flex items-center justify-between text-slate-600 font-semibold">
            <span>#2 Tim Multimedia B</span>
            <span className="text-orange-500">12 🔥</span>
          </div>
        </div>
        <div className="text-[10px] font-bold text-[#0B74DE]">Motivasi harian sehat</div>
      </div>
    ),
  },
];

export function HeroCarousel3D() {
  const [activeIndex, setActiveIndex] = useState(2); // Center on "All-in-One PjBL"
  const dragStartX = useRef<number | null>(null);
  const total = CARDS.length;

  function prev() {
    setActiveIndex((i) => (i - 1 + total) % total);
  }

  function next() {
    setActiveIndex((i) => (i + 1) % total);
  }

  function getRelativeOffset(index: number) {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  }

  function handlePointerDown(e: React.PointerEvent) {
    dragStartX.current = e.clientX;
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (delta > 45) prev();
    else if (delta < -45) next();
  }

  return (
    <div className="relative z-10 mx-auto mt-10 sm:mt-14 max-w-6xl select-none">
      {/* 3D Curved Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative h-[220px] sm:h-[240px] w-full overflow-hidden cursor-grab active:cursor-grabbing"
        style={{ perspective: "1200px" }}
      >
        {CARDS.map((card, index) => {
          const offset = getRelativeOffset(index);
          const abs = Math.abs(offset);
          const isVisible = abs <= 3;

          if (!isVisible) return null;

          // Curved 3D arc math
          const translateX = offset * 215;
          const translateY = abs * abs * 7;
          const rotateY = -offset * 14;
          const scale = Math.max(0.76, 1.04 - abs * 0.08);
          const zIndex = 30 - abs * 5;
          const opacity = abs === 3 ? 0.45 : abs === 2 ? 0.85 : 1;

          return (
            <div
              key={card.id}
              onClick={() => {
                if (offset !== 0) setActiveIndex(index);
              }}
              className="absolute left-1/2 top-1/2 h-[185px] w-[225px] sm:w-[240px] transition-all duration-500 ease-out cursor-pointer"
              style={{
                zIndex,
                opacity,
                transform: `translate(-50%, -50%) translateX(${translateX}px) translateY(${translateY}px) rotateY(${rotateY}deg) scale(${scale})`,
              }}
            >
              {card.render()}
            </div>
          );
        })}
      </div>

      {/* Controls: Left / Dots / Right */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Geser ke kiri"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/25 text-white backdrop-blur-md hover:bg-[#D4FF4F] hover:text-[#111318] hover:border-[#D4FF4F] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {CARDS.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Kartu ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? "w-6 bg-[#D4FF4F]"
                  : "w-2 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Geser ke kanan"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/25 text-white backdrop-blur-md hover:bg-[#D4FF4F] hover:text-[#111318] hover:border-[#D4FF4F] transition-all cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  FolderGit2,
  CalendarCheck,
  Users,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
  Lock,
  User,
  IdCard,
  Building2,
  CheckCircle2,
  Star,
  Lightbulb,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { BrandMark } from "@/components/Navbar";
import { JURUSAN_NAME, STUDY_PROGRAMS } from "@/lib/campus";

type AuthMode = "LOGIN" | "REGISTER";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [role, setRole] = useState<"MAHASISWA" | "DOSEN">("MAHASISWA");
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState<string>(STUDY_PROGRAMS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function scrollToLogin(preset?: "ADMIN" | "DOSEN" | "MAHASISWA") {
    if (preset) fillDemo(preset);
    const el = document.getElementById("portal-login");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function fillDemo(preset: "ADMIN" | "DOSEN" | "MAHASISWA") {
    setMode("LOGIN");
    setError(null);
    if (preset === "ADMIN") {
      setFullName("Super Admin JTIK");
      setIdentifier("ADMIN-001");
      setPassword("admin123");
    } else if (preset === "DOSEN") {
      setFullName("Dr. Budi Santoso, M.Kom.");
      setIdentifier("198504122010121001");
      setPassword("dosen123");
    } else {
      setFullName("Arzha Pratama");
      setIdentifier("47125002");
      setPassword("mhs123");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "LOGIN" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "LOGIN"
          ? { fullName, identifier, password }
          : { fullName, identifier, role, password, department };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses autentikasi.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Koneksi gagal. Pastikan database MySQL terhubung.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#111318]">
      {/* ================= HERO SECTION (ROUNDED SKY CONTAINER) ================= */}
      <div className="p-3 sm:p-5">
        <section className="hero-sky-bg relative mx-auto max-w-[1400px] overflow-hidden rounded-[28px] sm:rounded-[36px] px-5 pt-5 pb-12 sm:px-10 sm:pt-7 sm:pb-16 text-white shadow-xl shadow-sky-900/10">
          {/* Transparent Floating Navbar */}
          <nav className="mx-auto flex max-w-6xl items-center justify-between">
            <BrandMark dark />

            <div className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-wider text-white/85 uppercase">
              <a href="#fitur" className="hover:text-white transition-colors">
                Fitur
              </a>
              <a href="#tentang" className="hover:text-white transition-colors">
                Tentang
              </a>
              <a href="#portal-login" className="hover:text-white transition-colors">
                Portal Login
              </a>
            </div>

            <button
              type="button"
              onClick={() => scrollToLogin()}
              className="rounded-full bg-[#D4FF4F] px-5 py-2.5 text-xs font-extrabold tracking-wide text-[#111318] uppercase shadow-md hover:bg-[#c5f536] transition-all cursor-pointer"
            >
              Masuk Portal
            </button>
          </nav>

          {/* Hero Center Headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mt-12 sm:mt-16 max-w-3xl text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-[11px] font-bold tracking-wide text-white backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#D4FF4F]" />
              {JURUSAN_NAME}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
              Pantau proyek PjBL
              <br />
              <span className="text-white/95">lebih cerdas &amp; terarah</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-white/85 leading-relaxed">
              Platform resmi <strong>{JURUSAN_NAME}</strong> (Prodi{" "}
              <strong>Teknik Komputer dan Jaringan</strong> &amp;{" "}
              <strong>Teknik Multimedia dan Komputer</strong>) untuk logbook harian, Smart Link
              Resource Vault, daftar hadir mingguan, dan Streak Api.
            </p>

            {/* Pill CTA Row */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollToLogin("MAHASISWA")}
                className="rounded-full bg-[#064E9B]/55 border border-white/20 px-6 py-3 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md hover:bg-[#064E9B]/75 transition-all cursor-pointer"
              >
                Coba Demo
              </button>

              <button
                type="button"
                onClick={() => scrollToLogin()}
                className="group inline-flex items-center gap-3 rounded-full bg-[#D4FF4F] pl-6 pr-2 py-2 text-xs font-extrabold tracking-wider text-[#111318] uppercase shadow-lg shadow-sky-950/15 hover:bg-[#c5f536] transition-all cursor-pointer"
              >
                Mulai Sekarang
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111318] text-[#D4FF4F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </motion.div>

          {/* 3D Curved Floating Showcase Cards (mirroring the reference carousel) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mx-auto mt-12 sm:mt-16 grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 items-center"
          >
            {/* Card 1 */}
            <div className="hidden lg:block rounded-2xl bg-white/95 p-4 text-[#111318] shadow-xl -rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="text-[11px] font-bold text-slate-400">Progress Proyek</div>
              <div className="mt-1 text-xl font-extrabold text-[#111318]">85%</div>
              <div className="mt-3 flex items-end gap-1.5 h-14">
                {[35, 50, 45, 68, 74, 85].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-[#0B74DE] to-sky-300"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl bg-white/95 p-4 text-[#111318] shadow-xl lg:-rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500">Smart Resource Vault</span>
                <FolderGit2 className="w-4 h-4 text-[#0B74DE]" />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["Google Drive", "Figma", "Colab", "GitHub", "Canva"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F4F6F9] border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Center Dark Contrast Card */}
            <div className="rounded-2xl bg-[#111318] p-5 text-white shadow-2xl border border-white/10 scale-[1.03]">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D4FF4F]">
                <Sparkles className="w-3.5 h-3.5" />
                All-in-One PjBL
              </div>
              <p className="mt-2.5 text-sm font-bold leading-snug text-white">
                Kolaborasi <span className="text-[#D4FF4F]">Dosen &amp; Mahasiswa</span> dengan
                Logbook Harian, Review Instan, dan Absensi.
              </p>
              <div className="mt-3 text-[11px] text-slate-400">Siap dipakai satu kampus</div>
            </div>

            {/* Card 4 - Streak Api */}
            <div className="rounded-2xl bg-sky-500/35 border border-white/30 backdrop-blur-md p-4 text-white shadow-xl lg:rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-white/90">Streak Api Harian</span>
                <Flame className="w-5 h-5 text-[#D4FF4F] fill-[#D4FF4F]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold">15 Hari</div>
              <p className="mt-1 text-[11px] text-white/85">
                Api menyala otomatis saat rutin isi logbook!
              </p>
            </div>

            {/* Card 5 */}
            <div className="hidden lg:block rounded-2xl bg-white/95 p-4 text-[#111318] shadow-xl rotate-3 hover:rotate-0 transition-transform duration-300">
              <div className="text-[11px] font-bold text-slate-400">Daftar Hadir</div>
              <div className="mt-1 text-xl font-extrabold text-[#111318]">16 Minggu</div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 className="w-3 h-3" /> Export CSV Siap
              </div>
            </div>
          </motion.div>

          {/* Rating Strip */}
          <div className="mt-10 flex flex-col items-center justify-center gap-1.5 text-center">
            <span className="text-xs font-semibold text-white/90">
              Khusus {JURUSAN_NAME} • TKJ &amp; TMK
            </span>
            <div className="flex items-center gap-1 text-[#D4FF4F]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ================= PLATFORM / TOOL STRIP ================= */}
      <section className="mx-auto max-w-6xl px-6 py-7 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-xs sm:text-sm font-bold text-slate-400">
          {["Google Drive", "Figma", "Google Colab", "GitHub", "Canva", "Notion", "YouTube"].map(
            (tool) => (
              <span key={tool} className="flex items-center gap-2 tracking-tight hover:text-[#0B74DE] transition-colors">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                {tool}
              </span>
            )
          )}
        </div>
      </section>

      {/* ================= ABOUT + BENTO GRID SECTION ================= */}
      <section id="tentang" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-[#111318]" />
            Tentang PJBL Campus
          </div>

          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.15] text-[#111318]">
            Ekosistem pemantauan proyek untuk kelas{" "}
            <span className="inline-flex h-9 w-9 align-middle items-center justify-center rounded-full bg-[#38BDF8] text-white mx-1">
              <PieChart className="w-4 h-4" />
            </span>{" "}
            lebih cerdas{" "}
            <span className="text-slate-400">
              dan{" "}
              <span className="inline-flex h-9 w-9 align-middle items-center justify-center rounded-full bg-[#D4FF4F] text-[#111318] mx-1">
                <Lightbulb className="w-4 h-4" />
              </span>{" "}
              lebih adaptif
            </span>
          </h2>
        </div>

        {/* 3-Column Bento Grid (matching reference bottom section) */}
        <div id="fitur" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Bento 1: Sky Blue Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#0B74DE] to-[#38BDF8] p-5 text-white flex flex-col justify-between min-h-[290px]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold tracking-wide uppercase">Smart Team</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#111318]">
                <Users className="w-4 h-4" />
              </span>
            </div>

            <div className="mt-10 rounded-2xl bg-white p-5 text-[#111318] shadow-lg">
              <div className="text-3xl font-extrabold tracking-tight">Individu &amp; Tim</div>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Daftar judul PjBL sendiri atau berkelompok. Ketua kelompok mengundang anggota cukup
                lewat <strong>NIM</strong> dengan konfirmasi instan.
              </p>
            </div>
          </div>

          {/* Bento 2: Soft Ice Gray Card */}
          <div className="bento-card-soft rounded-3xl p-6 flex flex-col justify-between min-h-[290px]">
            <div>
              <div className="text-xs font-semibold text-slate-500">Smart Link Resource Vault</div>
              <div className="mt-2 text-4xl font-extrabold tracking-tight text-[#111318]">100%</div>
              <p className="mt-1 text-xs font-semibold text-[#0B74DE]">
                Bebas spreadsheet manual
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-2">
                {["Drive", "Figma", "Colab", "GitHub"].map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-700"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                &ldquo;Semua link Google Drive, Figma, Google Colab, GitHub, dan komentar review
                dosen otomatis tersusun rapi dalam satu proyek.&rdquo;
              </p>
            </div>
          </div>

          {/* Bento 3: Stacked Electric Lime + Jet Black Cards */}
          <div className="flex flex-col gap-5">
            <div className="bento-card-lime rounded-3xl p-6 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111318]/75">Gamifikasi Logbook</span>
                <Flame className="w-5 h-5 text-orange-600 fill-orange-500" />
              </div>
              <div className="my-3 text-3xl font-extrabold tracking-tight text-[#111318]">
                Streak Api Harian
              </div>
              <p className="text-xs text-[#111318]/80 leading-relaxed">
                Api hanya menyala &amp; naik level ketika mahasiswa konsisten mengisi logbook
                progress setiap hari.
              </p>
            </div>

            <div className="bento-card-dark rounded-3xl px-6 py-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-slate-400">Absensi &amp; Review Dosen</div>
                <div className="text-sm font-bold text-white mt-0.5 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-[#D4FF4F]" />
                  Terjadwal &amp; Export CSV
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#D4FF4F]">16 Mgg</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PORTAL LOGIN & REGISTER SECTION ================= */}
      <section id="portal-login" className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-[32px] bg-[#F4F6F9] border border-slate-200/80 p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            {/* Left info */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-[#0B74DE]">
                <TrendingUp className="w-3.5 h-3.5" />
                {JURUSAN_NAME}
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#111318] leading-tight">
                Masuk dengan Nama Lengkap &amp; NIP / NIM
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Khusus Dosen, Mahasiswa Prodi <strong>Teknik Komputer dan Jaringan</strong> serta{" "}
                <strong>Teknik Multimedia dan Komputer</strong>, dan Super Admin jurusan.
              </p>

              {/* Quick Demo Pills */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-[#0B74DE]" />
                  1-Klik Isi Akun Demo:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("MAHASISWA")}
                    className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-bold text-[#0B74DE] hover:bg-[#0B74DE] hover:text-white transition-colors cursor-pointer"
                  >
                    Mahasiswa
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("DOSEN")}
                    className="rounded-xl bg-[#D4FF4F] border border-[#c5f536] px-3 py-2 text-xs font-extrabold text-[#111318] hover:brightness-95 transition-all cursor-pointer"
                  >
                    Dosen
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("ADMIN")}
                    className="rounded-xl bg-[#111318] px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Admin
                  </button>
                </div>
              </div>
            </div>

            {/* Right Form Card */}
            <div className="lg:col-span-7">
              <div className="bento-card rounded-3xl p-6 sm:p-8">
                {/* Toggle Login / Register */}
                <div className="mb-6 grid grid-cols-2 rounded-full bg-[#F4F6F9] p-1 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("LOGIN");
                      setError(null);
                    }}
                    className={`rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === "LOGIN"
                        ? "bg-[#111318] text-white shadow-sm"
                        : "text-slate-500 hover:text-[#111318]"
                    }`}
                  >
                    Masuk Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("REGISTER");
                      setError(null);
                    }}
                    className={`rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === "REGISTER"
                        ? "bg-[#111318] text-white shadow-sm"
                        : "text-slate-500 hover:text-[#111318]"
                    }`}
                  >
                    Daftar Baru
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <AnimatePresence mode="wait">
                    {mode === "REGISTER" && (
                      <motion.div
                        key="role-picker"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-2 gap-2.5"
                      >
                        {(["MAHASISWA", "DOSEN"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setRole(r)}
                            className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                              role === r
                                ? "border-[#0B74DE] bg-sky-50 text-[#0B74DE]"
                                : "border-slate-200 bg-white text-slate-500 hover:text-[#111318]"
                            }`}
                          >
                            <CheckCircle2
                              className={`w-4 h-4 ${role === r ? "opacity-100" : "opacity-30"}`}
                            />
                            {r === "MAHASISWA" ? "Mahasiswa (NIM)" : "Dosen (NIP)"}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Nama Lengkap
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Arzha Pratama"
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        {mode === "REGISTER"
                          ? role === "DOSEN"
                            ? "NIP Dosen"
                            : "NIM Mahasiswa"
                          : "NIP / NIM / ID Admin"}
                      </label>
                      <div className="relative">
                        <IdCard className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder={
                            mode === "REGISTER" && role === "DOSEN"
                              ? "198504122010121001"
                              : "47125002"
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/15"
                        />
                      </div>
                    </div>
                  </div>

                  {mode === "REGISTER" && (
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Program Studi ({JURUSAN_NAME})
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                        >
                          {STUDY_PROGRAMS.map((prodi) => (
                            <option key={prodi} value={prodi}>
                              {prodi}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password..."
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/15"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#D4FF4F] py-3 px-6 text-xs font-extrabold uppercase tracking-wider text-[#111318] shadow-sm hover:bg-[#c5f536] transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {loading
                      ? "Memproses..."
                      : mode === "LOGIN"
                        ? "Masuk ke Dashboard"
                        : "Daftar & Masuk"}
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111318] text-[#D4FF4F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

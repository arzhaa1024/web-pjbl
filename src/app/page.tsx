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
  Monitor,
  Eye,
  EyeOff,
  Phone,
} from "lucide-react";
import { BrandMark } from "@/components/Navbar";
import { HeroCarousel3D } from "@/components/HeroCarousel3D";
import { ThemeLangControls } from "@/components/ThemeLangControls";
import { usePreferences } from "@/components/PreferencesProvider";
import { JURUSAN_NAME, STUDY_PROGRAMS } from "@/lib/campus";

type AuthMode = "LOGIN" | "REGISTER";

export default function HomePage() {
  const router = useRouter();
  const { t } = usePreferences();
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [role, setRole] = useState<"MAHASISWA" | "DOSEN">("MAHASISWA");
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState<string>(STUDY_PROGRAMS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function scrollToLogin() {
    const el = document.getElementById("portal-login");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "LOGIN" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "LOGIN"
          ? { identifier, password }
          : { fullName, identifier, role, password, phone, department };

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
                {t("navFeatures")}
              </a>
              <a href="#tentang" className="hover:text-white transition-colors">
                {t("navAbout")}
              </a>
              <a href="#portal-login" className="hover:text-white transition-colors">
                {t("navPortal")}
              </a>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeLangControls onDarkHero />
              <button
                type="button"
                onClick={() => scrollToLogin()}
                className="rounded-full bg-[#D4FF4F] px-4 sm:px-5 py-2.5 text-xs font-extrabold tracking-wide text-[#111318] uppercase shadow-md hover:bg-[#c5f536] transition-all cursor-pointer"
              >
                {t("navEnter")}
              </button>
            </div>
          </nav>

          {/* Hero Center Headline */}
          <div className="relative z-10 mx-auto mt-10 sm:mt-14 max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-[11px] font-bold tracking-wide text-white backdrop-blur-md">
              <Monitor className="w-3.5 h-3.5 text-[#D4FF4F]" />
              {JURUSAN_NAME}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white drop-shadow-sm">
              {t("heroTitle1")}
              <br />
              <span className="text-white">{t("heroTitle2")}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm sm:text-base text-white/90 leading-relaxed">
              {t("heroSubtitle")}
            </p>

            {/* Pill CTA Row */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#fitur"
                className="rounded-full bg-[#064E9B]/65 border border-white/25 px-6 py-3 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md hover:bg-[#064E9B]/85 transition-all"
              >
                {t("heroCtaSecondary")}
              </a>

              <button
                type="button"
                onClick={() => scrollToLogin()}
                className="group inline-flex items-center gap-3 rounded-full bg-[#D4FF4F] pl-6 pr-2 py-2 text-xs font-extrabold tracking-wider text-[#111318] uppercase shadow-lg shadow-sky-950/20 hover:bg-[#c5f536] transition-all cursor-pointer"
              >
                {t("heroCtaPrimary")}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111318] text-[#D4FF4F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>

          {/* 3D Interactive Curved Showcase Carousel (9 cards, drag/click/arrows) */}
          <HeroCarousel3D />

          {/* Rating Strip */}
          <div className="mt-8 flex flex-col items-center justify-center gap-1.5 text-center">
            <span className="text-xs font-semibold text-white/90">
              {t("heroTrust")}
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
            {t("aboutEyebrow")}
          </div>

          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.15] text-[#111318]">
            {t("aboutTitle1")}{" "}
            <span className="inline-flex h-9 w-9 align-middle items-center justify-center rounded-full bg-[#38BDF8] text-white mx-1">
              <PieChart className="w-4 h-4" />
            </span>{" "}
            {t("aboutSmarter")}{" "}
            <span className="text-slate-400">
              {t("aboutAnd")}{" "}
              <span className="inline-flex h-9 w-9 align-middle items-center justify-center rounded-full bg-[#D4FF4F] text-[#111318] mx-1">
                <Lightbulb className="w-4 h-4" />
              </span>{" "}
              {t("aboutAdaptive")}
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
                <div className="text-xs font-medium text-slate-400">Durasi PjBL &amp; Absensi</div>
                <div className="text-sm font-bold text-white mt-0.5 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-[#D4FF4F]" />
                  Fleksibel (8–16+ Pekan) &amp; CSV
                </div>
              </div>
              <div className="text-xl font-extrabold text-[#D4FF4F]">Fleksibel</div>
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
                {t("authTitle")}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t("authSubtitle")}
              </p>

              {/* Official JTIK Access Highlights */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111318]">
                  <ShieldCheck className="w-4 h-4 text-[#0B74DE]" />
                  {t("authRulesTitle")}
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0B74DE] shrink-0" />
                    <span>{t("authRule1")}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0B74DE] shrink-0" />
                    <span>{t("authRule2")}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0B74DE] shrink-0" />
                    <span>{t("authRule3")}</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Form Card (Animated Interactive Auth Portal) */}
            <div className="lg:col-span-7 relative">
              {/* Dynamic Ambient Glow Behind Card */}
              <motion.div
                aria-hidden="true"
                animate={{
                  background:
                    mode === "LOGIN"
                      ? "radial-gradient(circle at 25% 20%, rgba(11,116,222,0.28), transparent 60%), radial-gradient(circle at 80% 85%, rgba(212,255,79,0.18), transparent 55%)"
                      : "radial-gradient(circle at 75% 20%, rgba(212,255,79,0.25), transparent 60%), radial-gradient(circle at 20% 85%, rgba(56,189,248,0.25), transparent 55%)",
                }}
                transition={{ duration: 0.6 }}
                className="pointer-events-none absolute -inset-3 rounded-[36px] blur-2xl"
              />

              <motion.div
                layout
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
                className="bento-card relative overflow-hidden rounded-3xl p-6 sm:p-8"
              >
                {/* Animated Sliding Toggle: Login / Register */}
                <div className="relative mb-6 grid grid-cols-2 rounded-full bg-[#F4F6F9] p-1 border border-slate-200 select-none">
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: mode === "LOGIN" ? "0%" : "100%" }}
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    className="pointer-events-none absolute left-1 top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-[#0B74DE] shadow-md shadow-sky-600/25"
                  />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setMode("LOGIN");
                      setError(null);
                    }}
                    className={`relative z-10 rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
                      mode === "LOGIN"
                        ? "text-white"
                        : "text-slate-500 hover:text-[#111318]"
                    }`}
                  >
                    {t("tabLogin")}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setMode("REGISTER");
                      setError(null);
                    }}
                    className={`relative z-10 rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
                      mode === "REGISTER"
                        ? "text-white"
                        : "text-slate-500 hover:text-[#111318]"
                    }`}
                  >
                    {t("tabRegister")}
                  </motion.button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={mode}
                      initial={{ opacity: 0, x: mode === "REGISTER" ? 22 : -22 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: mode === "REGISTER" ? -22 : 22 }}
                      transition={{ duration: 0.26, ease: "easeOut" }}
                      className="space-y-4"
                    >
                      {mode === "REGISTER" && (
                        <div className="grid grid-cols-2 gap-2.5">
                          {(["MAHASISWA", "DOSEN"] as const).map((r) => (
                            <motion.button
                              key={r}
                              type="button"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setRole(r)}
                              className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                                role === r
                                  ? "border-[#0B74DE] bg-sky-50 text-[#0B74DE] shadow-sm"
                                  : "border-slate-200 bg-white text-slate-500 hover:text-[#111318]"
                              }`}
                            >
                              <CheckCircle2
                                className={`w-4 h-4 transition-transform ${
                                  role === r ? "opacity-100 scale-110" : "opacity-30 scale-95"
                                }`}
                              />
                              {r === "MAHASISWA" ? "Mahasiswa (NIM)" : "Dosen (NIP)"}
                            </motion.button>
                          ))}
                        </div>
                      )}

                      <div className={mode === "REGISTER" ? "grid grid-cols-1 gap-4 sm:grid-cols-2" : ""}>
                        {mode === "REGISTER" && (
                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                              {t("labelFullName")}
                            </label>
                            <div className="relative group">
                              <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-[#0B74DE]" />
                              <input
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Arzha Pratama"
                                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 transition-all focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/20"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            {mode === "REGISTER"
                              ? role === "DOSEN"
                                ? t("labelNip")
                                : t("labelNim")
                              : t("labelIdAll")}
                          </label>
                          <div className="relative group">
                            <IdCard className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-[#0B74DE]" />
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
                              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 transition-all focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/20"
                            />
                          </div>
                        </div>
                      </div>

                      {mode === "REGISTER" && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            {t("labelProdi")} ({JURUSAN_NAME})
                          </label>
                          <div className="relative group">
                            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-[#0B74DE]" />
                            <select
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] transition-all focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/20"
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

                      {mode === "REGISTER" && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            {t("labelPhone")}
                          </label>
                          <div className="relative group">
                            <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-[#0B74DE]" />
                            <input
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="Contoh: 081234567890"
                              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-[#111318] placeholder:text-slate-400 transition-all focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/20"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          {t("labelPassword")}
                        </label>
                        <div className="relative group">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors group-focus-within:text-[#0B74DE]" />
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t("placeholderPass")}
                            className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-10 pr-11 text-sm text-[#111318] placeholder:text-slate-400 transition-all focus:border-[#0B74DE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B74DE]/20"
                          />
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                            title={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#111318] transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        key={error}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.35 }}
                        className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative overflow-hidden flex w-full items-center justify-center gap-3 rounded-full bg-[#D4FF4F] py-3 px-6 text-xs font-extrabold uppercase tracking-wider text-[#111318] shadow-md shadow-[#D4FF4F]/20 hover:bg-[#c5f536] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative z-10">
                      {loading
                        ? t("btnProcessing")
                        : mode === "LOGIN"
                          ? t("btnLogin")
                          : t("btnRegister")}
                    </span>
                    <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#111318] text-[#D4FF4F] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

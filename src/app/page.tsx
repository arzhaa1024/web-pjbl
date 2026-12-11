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
  ArrowRight,
  Sparkles,
  Lock,
  User,
  IdCard,
  Building2,
  CheckCircle2,
} from "lucide-react";

type AuthMode = "LOGIN" | "REGISTER";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [role, setRole] = useState<"MAHASISWA" | "DOSEN">("MAHASISWA");
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("Teknik Informatika");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function fillDemo(preset: "ADMIN" | "DOSEN" | "MAHASISWA") {
    setMode("LOGIN");
    setError(null);
    if (preset === "ADMIN") {
      setFullName("Super Admin Kampus");
      setIdentifier("ADMIN-001");
      setPassword("admin123");
    } else if (preset === "DOSEN") {
      setFullName("Dr. Budi Santoso, M.Kom.");
      setIdentifier("198504122010121001");
      setPassword("dosen123");
    } else {
      setFullName("Arzha Pratama");
      setIdentifier("220101001");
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
      setError("Koneksi gagal. Pastikan server berjalan dan database terhubung.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Decorative Gold & Navy Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Branding Section */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold text-[#F3D98B]">
              <Sparkles className="w-3.5 h-3.5" />
              Platform Resmi Pemantauan Project-Based Learning Kampus
            </div>

            {/* Banner Logo Card */}
            <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#0A1128] shadow-2xl">
              <img
                src="/images/pjbl-logo.jpg"
                alt="PJBL — Project-Based Learning: Innovation, Collaboration, Creativity"
                className="w-full max-h-60 object-cover object-center"
              />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] leading-tight">
                Tinggalkan Spreadsheet Manual.{" "}
                <span className="text-gold-gradient">Pantau PjBL Lebih Modern.</span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                Satu ekosistem terpadu bagi Dosen dan Mahasiswa untuk mengelola logbook proyek harian,
                mengumpulkan tautan Google Drive, Figma, Google Colab, GitHub, dan lainnya dalam{" "}
                <span className="text-[#F3D98B] font-semibold">Smart Resource Vault</span>, mengisi
                daftar hadir mingguan, serta menjaga konsistensi belajar lewat{" "}
                <span className="text-amber-400 font-semibold">Streak Api Harian</span>.
              </p>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                {
                  icon: Flame,
                  title: "Streak Api Harian",
                  desc: "Api menyala otomatis saat mahasiswa rutin mengisi logbook progress setiap hari.",
                  color: "text-amber-400",
                },
                {
                  icon: FolderGit2,
                  title: "Smart Link Resource Vault",
                  desc: "Auto-deteksi link Drive, Figma, Colab, GitHub, Canva & link bebas lainnya.",
                  color: "text-[#F3D98B]",
                },
                {
                  icon: Users,
                  title: "Tim Individu & Kelompok",
                  desc: "Ketua kelompok mengundang anggota langsung via NIM dengan konfirmasi instan.",
                  color: "text-sky-400",
                },
                {
                  icon: CalendarCheck,
                  title: "Absensi & Review Dosen",
                  desc: "Daftar hadir mingguan sesuai jadwal mata kuliah + komentar & status review dosen.",
                  color: "text-emerald-400",
                },
              ].map((feat, idx) => (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + idx * 0.08 }}
                  className="glass-card glass-card-hover rounded-2xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-white/5 p-2.5 border border-white/10">
                      <feat.icon className={`w-5 h-5 ${feat.color}`} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{feat.title}</h3>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Auth Portal Card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="glass-card rounded-3xl p-6 sm:p-8">
              {/* Toggle Login / Register */}
              <div className="mb-6 grid grid-cols-2 rounded-2xl bg-[#060B19]/80 p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setMode("LOGIN");
                    setError(null);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                    mode === "LOGIN"
                      ? "bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#050914] shadow-lg"
                      : "text-slate-400 hover:text-white"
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
                  className={`rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                    mode === "REGISTER"
                      ? "bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#050914] shadow-lg"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Daftar Baru
                </button>
              </div>

              <div className="mb-5">
                <h2 className="text-xl font-extrabold text-white">
                  {mode === "LOGIN" ? "Portal Login Kampus" : "Registrasi Dosen / Mahasiswa"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {mode === "LOGIN"
                    ? "Masuk menggunakan Nama Lengkap, NIP (Dosen) / NIM (Mahasiswa), dan Password."
                    : "Buat akun baru menggunakan Nama Lengkap dan NIP atau NIM resmi kampus."}
                </p>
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
                          className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                            role === r
                              ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D98B]"
                              : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                          }`}
                        >
                          <CheckCircle2 className={`w-4 h-4 ${role === r ? "opacity-100" : "opacity-30"}`} />
                          {r === "MAHASISWA" ? "Mahasiswa (NIM)" : "Dosen (NIP)"}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Arzha Pratama"
                      className="w-full rounded-xl border border-white/10 bg-[#060B19]/75 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    {mode === "REGISTER"
                      ? role === "DOSEN"
                        ? "NIP Dosen"
                        : "NIM Mahasiswa"
                      : "NIP (Dosen) / NIM (Mahasiswa) / ID Admin"}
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
                          ? "Contoh: 198504122010121001"
                          : "Contoh: 220101001"
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#060B19]/75 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                {mode === "REGISTER" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Program Studi / Fakultas
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="Teknik Informatika"
                        className="w-full rounded-xl border border-white/10 bg-[#060B19]/75 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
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
                      className="w-full rounded-xl border border-white/10 bg-[#060B19]/75 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#B8860B] py-3.5 text-sm font-extrabold text-[#050914] shadow-lg shadow-[#D4AF37]/20 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                  {loading
                    ? "Memproses..."
                    : mode === "LOGIN"
                      ? "Masuk ke Dashboard"
                      : "Daftar & Masuk"}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>

              {/* Quick Demo Account Pills */}
              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Coba Cepat Akun Demo (1-Klik Isi Form)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("MAHASISWA")}
                    className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-2.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/20 transition-colors cursor-pointer"
                  >
                    Mahasiswa
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("DOSEN")}
                    className="rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-2 text-xs font-semibold text-[#F3D98B] hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
                  >
                    Dosen
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("ADMIN")}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
                  >
                    Super Admin
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}

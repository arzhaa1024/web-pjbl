"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Users,
  FolderKanban,
  CalendarCheck,
  ArrowUpRight,
  Flame,
  Trash2,
  Download,
  Target,
  Plus,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { WhatsAppButton } from "@/components/WhatsAppButton";

interface CourseDetail {
  id: string;
  code: string;
  name: string;
  semester: string;
  description: string;
  scheduleDay: string;
  scheduleTime: string;
  totalWeeks: number;
  maxGroupSize: number;
  startDate?: string | null;
  finalDate?: string | null;
  joinCode: string;
  dosen: { id: string; fullName: string; identifier: string; department: string | null; phone?: string | null };
  projects: {
    id: string;
    title: string;
    description: string;
    type: "INDIVIDU" | "KELOMPOK";
    progressPercent: number;
    leader: { id: string; fullName: string; identifier: string; phone?: string | null; currentStreak: number };
    members: {
      id: string;
      status: string;
      user: { id: string; fullName: string; identifier: string; currentStreak: number };
    }[];
    _count: { logbooks: number };
  }[];
  attendances: {
    id: string;
    weekNumber: number;
    status: "HADIR" | "IZIN" | "SAKIT";
    notes: string | null;
    checkedInAt: string;
    student: { id: string; fullName: string; identifier: string };
  }[];
  weeklyTargets: {
    id: string;
    weekNumber: number;
    title: string;
    description: string;
  }[];
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: courseId } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"PROJECTS" | "TARGETS" | "MATRIX">("PROJECTS");

  // Weekly target form state (Dosen / Admin)
  const [tWeek, setTWeek] = useState(1);
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [savingTarget, setSavingTarget] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [meRes, cRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch(`/api/courses/${courseId}`),
      ]);
      if (!meRes.ok) {
        router.push("/");
        return;
      }
      setUser((await meRes.json()).user);
      if (!cRes.ok) {
        router.push("/dashboard");
        return;
      }
      setCourse((await cRes.json()).course);
    } finally {
      setLoading(false);
    }
  }, [courseId, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleDeleteCourse() {
    if (!course) return;
    if (!confirm(`Hapus mata kuliah "${course.name}" beserta seluruh proyek dan absensinya?`)) {
      return;
    }
    const res = await fetch(`/api/courses/${course.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  async function handleSaveTarget(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setSavingTarget(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/targets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: Number(tWeek),
          title: tTitle,
          description: tDesc,
        }),
      });
      if (res.ok) {
        setTTitle("");
        setTDesc("");
        setTWeek((w) => Math.min(w + 1, course.totalWeeks));
        await loadData();
      }
    } finally {
      setSavingTarget(false);
    }
  }

  async function handleDeleteTarget(weekNumber: number) {
    if (!course) return;
    if (!confirm(`Hapus target Pekan ke-${weekNumber}?`)) return;
    const res = await fetch(`/api/courses/${course.id}/targets?weekNumber=${weekNumber}`, {
      method: "DELETE",
    });
    if (res.ok) loadData();
  }

  function exportMatrixCSV() {
    if (!course) return;
    const weeks = Array.from({ length: course.totalWeeks }, (_, i) => i + 1);
    const studentMap = new Map<
      string,
      { fullName: string; identifier: string; map: Record<number, string> }
    >();

    for (const a of course.attendances) {
      if (!studentMap.has(a.student.id)) {
        studentMap.set(a.student.id, {
          fullName: a.student.fullName,
          identifier: a.student.identifier,
          map: {},
        });
      }
      studentMap.get(a.student.id)!.map[a.weekNumber] = a.status;
    }

    const header = ["Nama Mahasiswa", "NIM", ...weeks.map((w) => `M${w}`)];
    const rows = Array.from(studentMap.values()).map((s) => [
      `"${s.fullName}"`,
      s.identifier,
      ...weeks.map((w) => s.map[w] || "-"),
    ]);

    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `matriks-absensi-${course.code}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading || !user || !course) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#0B74DE] border-t-transparent" />
      </div>
    );
  }

  const canManage = user.role === "SUPER_ADMIN" || course.dosen.id === user.id;
  const weeks = Array.from({ length: course.totalWeeks }, (_, i) => i + 1);

  // Build unique students from projects + attendances for matrix
  const studentMap = new Map<
    string,
    { id: string; fullName: string; identifier: string; byWeek: Record<number, string> }
  >();

  for (const p of course.projects) {
    for (const m of p.members) {
      if (m.status === "ACCEPTED" && !studentMap.has(m.user.id)) {
        studentMap.set(m.user.id, {
          id: m.user.id,
          fullName: m.user.fullName,
          identifier: m.user.identifier,
          byWeek: {},
        });
      }
    }
  }
  for (const a of course.attendances) {
    if (!studentMap.has(a.student.id)) {
      studentMap.set(a.student.id, {
        id: a.student.id,
        fullName: a.student.fullName,
        identifier: a.student.identifier,
        byWeek: {},
      });
    }
    studentMap.get(a.student.id)!.byWeek[a.weekNumber] = a.status;
  }
  const matrixStudents = Array.from(studentMap.values());

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-[#111318]">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0B74DE]"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>

        {/* Course Sky Hero */}
        <div className="hero-sky-bg rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-sky-900/10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#D4FF4F] px-3 py-1 text-xs font-extrabold text-[#111318]">
                  Kelas {course.code}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
                  {course.semester}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
                  Kode Kelas: {course.joinCode}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
                  Maks. {course.maxGroupSize} org/kelompok
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{course.name}</h1>
              <p className="text-sm text-white/85 leading-relaxed">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-white/90">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Clock className="w-4 h-4 text-[#D4FF4F]" />
                  Setiap {course.scheduleDay}, {course.scheduleTime} ({course.totalWeeks} minggu)
                </span>
                <span>•</span>
                <span>Dosen: {course.dosen.fullName}</span>
                <WhatsAppButton
                  phone={course.dosen.phone}
                  label="Hubungi Dosen via WA"
                  compact
                  darkBg
                  prefill={`Halo Bapak/Ibu ${course.dosen.fullName}, terkait PjBL mata kuliah ${course.code} - ${course.name}.`}
                />
              </div>
            </div>

            {canManage && (
              <button
                onClick={handleDeleteCourse}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-300/40 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Mata Kuliah
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTab("PROJECTS")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === "PROJECTS"
                ? "bg-[#111318] text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            Proyek PjBL Kelas ({course.projects.length})
          </button>
          <button
            onClick={() => setTab("TARGETS")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === "TARGETS"
                ? "bg-[#111318] text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <Target className="w-4 h-4" />
            Target Pekanan ({course.weeklyTargets?.length || 0}/{course.totalWeeks})
          </button>
          <button
            onClick={() => setTab("MATRIX")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === "MATRIX"
                ? "bg-[#111318] text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            Matriks Absensi {course.totalWeeks} Pekan ({matrixStudents.length} mhs)
          </button>
        </div>

        {tab === "TARGETS" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {canManage && (
              <div className="lg:col-span-5">
                <div className="bento-card rounded-3xl p-6">
                  <h2 className="text-lg font-extrabold text-[#111318] flex items-center gap-2">
                    <Plus className="w-5 h-5 text-[#0B74DE]" />
                    Atur Target Capaian Pekan
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Masukkan apa yang harus dicapai mahasiswa pada tiap pekan PjBL.
                  </p>
                  <form onSubmit={handleSaveTarget} className="mt-4 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Pilih Pekan Ke-
                      </label>
                      <select
                        value={tWeek}
                        onChange={(e) => setTWeek(Number(e.target.value))}
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                      >
                        {weeks.map((w) => (
                          <option key={w} value={w}>
                            Pekan ke-{w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Judul Target / Milestone
                      </label>
                      <input
                        required
                        value={tTitle}
                        onChange={(e) => setTTitle(e.target.value)}
                        placeholder="Contoh: Perancangan Topologi & Wireframe Figma"
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Rincian Capaian &amp; Deliverables
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={tDesc}
                        onChange={(e) => setTDesc(e.target.value)}
                        placeholder="Jelaskan output yang wajib dilampirkan mahasiswa pada pekan ini..."
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingTarget}
                      className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer disabled:opacity-60"
                    >
                      {savingTarget ? "Menyimpan..." : "Simpan Target Pekan"}
                    </button>
                  </form>
                </div>
              </div>
            )}

            <div className={canManage ? "lg:col-span-7" : "lg:col-span-12"}>
              <div className="bento-card rounded-3xl p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-[#111318]">
                  Roadmap Target Pekanan ({course.totalWeeks} Pekan)
                </h2>
                {(!course.weeklyTargets || course.weeklyTargets.length === 0) ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    Dosen belum menambahkan target capaian pekanan untuk mata kuliah ini.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {course.weeklyTargets.map((tg) => (
                      <div
                        key={tg.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
                      >
                        <div className="space-y-1">
                          <span className="inline-block rounded-full bg-[#111318] px-2.5 py-0.5 text-[10px] font-extrabold text-[#D4FF4F]">
                            PEKAN KE-{tg.weekNumber}
                          </span>
                          <h3 className="text-sm font-extrabold text-[#111318]">{tg.title}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">{tg.description}</p>
                        </div>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTarget(tg.weekNumber)}
                            className="rounded-full p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Hapus target"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === "PROJECTS" ? (
          course.projects.length === 0 ? (
            <div className="bento-card rounded-3xl p-10 text-center text-sm text-slate-500">
              Belum ada proyek yang didaftarkan pada mata kuliah ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {course.projects.map((p) => (
                <div key={p.id} className="bento-card bento-card-hover rounded-3xl p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[#F4F6F9] border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {p.type}
                      </span>
                      <h3 className="mt-2 text-lg font-extrabold text-[#111318]">{p.title}</h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{p.description}</p>
                    </div>
                    <Link
                      href={`/projects/${p.id}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#111318] pl-3.5 pr-2 py-1.5 text-xs font-bold text-white hover:bg-[#0B74DE]"
                    >
                      Pantau
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D4FF4F] text-[#111318]">
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </Link>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Progress</span>
                      <span className="font-extrabold text-[#0B74DE]">{p.progressPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4F6F9]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0B74DE] to-[#38BDF8]"
                        style={{ width: `${p.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="w-3.5 h-3.5 text-[#0B74DE]" />
                      {p.members.filter((m) => m.status === "ACCEPTED").length} anggota
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-orange-500">
                      <Flame className="w-3.5 h-3.5 fill-current" /> Ketua {p.leader.currentStreak} hari
                    </span>
                    <WhatsAppButton
                      phone={p.leader.phone}
                      label="WA Ketua"
                      compact
                      prefill={`Halo ${p.leader.fullName}, terkait proyek PjBL "${p.title}" (${course.code}).`}
                    />
                    <span>{p._count.logbooks} logbook</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="bento-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#111318]">
                  Matriks Kehadiran Mingguan
                </h2>
                <p className="text-xs text-slate-500">
                  H = Hadir • I = Izin • S = Sakit • - = Belum Mengisi
                </p>
              </div>
              {matrixStudents.length > 0 && (
                <button
                  onClick={exportMatrixCSV}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-bold text-[#D4FF4F] hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Matriks CSV
                </button>
              )}
            </div>

            {matrixStudents.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Belum ada mahasiswa yang tercatat di proyek atau absensi mata kuliah ini.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4 sticky left-0 bg-white">Mahasiswa</th>
                      {weeks.map((w) => (
                        <th key={w} className="px-2 py-2.5 text-center font-bold">
                          M{w}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matrixStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 sticky left-0 bg-white">
                          <div className="font-bold text-[#111318] whitespace-nowrap">{s.fullName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{s.identifier}</div>
                        </td>
                        {weeks.map((w) => {
                          const st = s.byWeek[w];
                          return (
                            <td key={w} className="px-1.5 py-2.5 text-center">
                              <span
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                                  st === "HADIR"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : st === "IZIN"
                                      ? "bg-amber-100 text-amber-800"
                                      : st === "SAKIT"
                                        ? "bg-rose-100 text-rose-800"
                                        : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {st ? st[0] : "-"}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

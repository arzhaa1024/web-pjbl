"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  BookOpen,
  FolderKanban,
  Users,
  CalendarCheck,
  Flame,
  Trophy,
  Clock,
  Check,
  X,
  ArrowUpRight,
  Download,
  Trash2,
  UserPlus,
  ShieldCheck,
  Sparkles,
  Bell,
  MessageSquare,
  Eye,
  EyeOff,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { StreakFlame } from "@/components/StreakFlame";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { usePreferences } from "@/components/PreferencesProvider";
import { JURUSAN_NAME, STUDY_PROGRAMS } from "@/lib/campus";
import { formatDateId } from "@/lib/utils";
import type { EffectiveStreakStatus } from "@/lib/streak";

interface CourseItem {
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
  dosen: { id: string; fullName: string; identifier: string; phone?: string | null };
  _count: { projects: number; attendances: number };
}

interface ProjectMemberItem {
  id: string;
  role: "KETUA" | "ANGGOTA";
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  currentStreak: number;
  longestStreak: number;
  lastLogbookDate?: string | null;
  user: {
    id: string;
    fullName: string;
    identifier: string;
    currentStreak: number;
  };
}

interface ProjectItem {
  id: string;
  title: string;
  description: string;
  type: "INDIVIDU" | "KELOMPOK";
  progressPercent: number;
  updatedAt: string;
  course: {
    id: string;
    code: string;
    name: string;
    scheduleDay: string;
    scheduleTime: string;
    totalWeeks: number;
    startDate?: string | null;
    finalDate?: string | null;
    dosen: { id: string; fullName: string; phone?: string | null };
  };
  leader: { id: string; fullName: string; identifier: string; phone?: string | null };
  members: ProjectMemberItem[];
  _count: { logbooks: number };
}

interface AttendanceItem {
  id: string;
  weekNumber: number;
  status: "HADIR" | "IZIN" | "SAKIT";
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  notes: string | null;
  checkedInAt: string;
  course: { id: string; code: string; name: string; scheduleDay: string; scheduleTime: string };
  student: { id: string; fullName: string; identifier: string };
}

interface LeaderboardItem {
  id: string;
  fullName: string;
  identifier: string;
  department: string | null;
  longestStreak: number;
  streakStatus: EffectiveStreakStatus;
  _count: { logbooks: number };
}

interface AdminUserItem {
  id: string;
  fullName: string;
  identifier: string;
  role: "SUPER_ADMIN" | "DOSEN" | "MAHASISWA";
  department: string | null;
  phone?: string | null;
  currentStreak: number;
  createdAt: string;
}

interface AdminStats {
  totalDosen: number;
  totalMahasiswa: number;
  totalCourses: number;
  totalProjects: number;
  totalLogbooks: number;
  totalAttendances: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { t } = usePreferences();
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "ATTENDANCE" | "COURSES" | "USERS">("OVERVIEW");

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [attendances, setAttendances] = useState<AttendanceItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [activityByDate, setActivityByDate] = useState<Record<string, number>>({});
  const [pendingReviews, setPendingReviews] = useState<
    { id: string; title: string; author: { fullName: string }; project: { id: string; title: string; course: { code: string } } }[]
  >([]);
  const [recentFeedback, setRecentFeedback] = useState<
    { id: string; content: string; author: { fullName: string }; logbook: { title: string; project: { id: string; title: string } } }[]
  >([]);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [classFilter, setClassFilter] = useState<string>("ALL");

  const [cCode, setCCode] = useState("");
  const [cName, setCName] = useState("");
  const [cSemester, setCSemester] = useState("Ganjil 2026/2027");
  const [cDay, setCDay] = useState("Senin");
  const [cTime, setCTime] = useState("08:00 - 10:30 WIB");
  const [cWeeks, setCWeeks] = useState(8);
  const [cMaxGroup, setCMaxGroup] = useState(4);
  const [cStartDate, setCStartDate] = useState("");
  const [cFinalDate, setCFinalDate] = useState("");
  const [cDesc, setCDesc] = useState("");

  const [pCourseId, setPCourseId] = useState("");
  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pType, setPType] = useState<"INDIVIDU" | "KELOMPOK">("KELOMPOK");
  const [pMemberNims, setPMemberNims] = useState("");

  const [aCourseId, setACourseId] = useState("");
  const [aWeek, setAWeek] = useState(1);
  const [aStatus, setAStatus] = useState<"HADIR" | "IZIN" | "SAKIT">("HADIR");
  const [aNotes, setANotes] = useState("");

  const [uName, setUName] = useState("");
  const [uIdentifier, setUIdentifier] = useState("");
  const [uRole, setURole] = useState<"DOSEN" | "MAHASISWA" | "SUPER_ADMIN">("MAHASISWA");
  const [uDept, setUDept] = useState<string>(STUDY_PROGRAMS[0]);
  const [uPhone, setUPhone] = useState("");
  const [uPass, setUPass] = useState("");
  const [showAdminPass, setShowAdminPass] = useState(false);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }

  const loadAllData = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      const [cRes, pRes, aRes, lRes, nRes] = await Promise.all([
        fetch("/api/courses"),
        fetch("/api/projects"),
        fetch("/api/attendance"),
        fetch("/api/leaderboard"),
        fetch("/api/notifications"),
      ]);

      if (cRes.ok) {
        const d = await cRes.json();
        setCourses(d.courses || []);
        if (d.courses?.length > 0) {
          setPCourseId((prev) => prev || d.courses[0].id);
          setACourseId((prev) => prev || d.courses[0].id);
        }
      }
      if (pRes.ok) setProjects((await pRes.json()).projects || []);
      if (aRes.ok) setAttendances((await aRes.json()).attendances || []);
      if (lRes.ok) setLeaderboard((await lRes.json()).leaderboard || []);
      if (nRes.ok) {
        const nd = await nRes.json();
        setActivityByDate(nd.activityByDate || {});
        setPendingReviews(nd.pendingLogbooks || []);
        setRecentFeedback(nd.recentFeedback || []);
      }

      if (meData.user?.role === "SUPER_ADMIN") {
        const adminRes = await fetch("/api/admin/users");
        if (adminRes.ok) {
          const ad = await adminRes.json();
          setAdminUsers(ad.users || []);
          setAdminStats(ad.stats || null);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cCode,
        name: cName,
        semester: cSemester,
        scheduleDay: cDay,
        scheduleTime: cTime,
        totalWeeks: Number(cWeeks),
        maxGroupSize: Number(cMaxGroup),
        startDate: cStartDate || null,
        finalDate: cFinalDate || null,
        description: cDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal membuat mata kuliah");
      return;
    }
    showToast("success", `PjBL Mata Kuliah "${cName}" berhasil dibuat!`);
    setShowCourseModal(false);
    setCCode("");
    setCName("");
    setCStartDate("");
    setCFinalDate("");
    setCDesc("");
    loadAllData();
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const memberNims = pMemberNims
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: pCourseId,
        title: pTitle,
        description: pDesc,
        type: pType,
        memberNims,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal mendaftarkan proyek PjBL");
      return;
    }
    showToast(
      "success",
      data.warning ? data.warning : `Proyek "${pTitle}" berhasil didaftarkan!`
    );
    setShowProjectModal(false);
    setPTitle("");
    setPDesc("");
    setPMemberNims("");
    loadAllData();
  }

  async function handleRespondInvite(projectId: string, action: "ACCEPT" | "REJECT") {
    const res = await fetch(`/api/projects/${projectId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      showToast(
        "success",
        action === "ACCEPT"
          ? "Kamu berhasil bergabung ke kelompok PjBL!"
          : "Undangan kelompok ditolak."
      );
      loadAllData();
    }
  }

  async function handleSubmitAttendance(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: effectiveAttendanceCourseId || aCourseId,
        weekNumber: Number(aWeek),
        status: aStatus,
        notes: aNotes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal mencatat daftar hadir");
      return;
    }
    showToast("success", `Daftar hadir Minggu ke-${aWeek} berhasil dicatat!`);
    setANotes("");
    loadAllData();
  }

  async function handleApproveAttendance(
    attendanceId: string,
    approvalStatus: "APPROVED" | "REJECTED"
  ) {
    const res = await fetch(`/api/attendance/${attendanceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus }),
    });
    if (res.ok) {
      showToast(
        "success",
        approvalStatus === "APPROVED"
          ? "Daftar hadir mahasiswa disetujui!"
          : "Daftar hadir mahasiswa ditolak."
      );
      loadAllData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal memproses approval");
    }
  }

  async function handleAdminCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: uName,
        identifier: uIdentifier,
        role: uRole,
        department: uDept,
        phone: uPhone,
        password: uPass,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal menambahkan pengguna");
      return;
    }
    showToast("success", `Akun ${uName} berhasil dibuat!`);
    setShowUserModal(false);
    setUName("");
    setUIdentifier("");
    setUPhone("");
    setUPass("");
    loadAllData();
  }

  async function handleDeleteUser(id: string, name: string) {
    if (!confirm(`Hapus akun ${name}?`)) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", `Akun ${name} telah dihapus.`);
      loadAllData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal menghapus akun");
    }
  }

  function exportAttendanceCSV() {
    const header = ["Mata Kuliah", "Kelas", "Nama Mahasiswa", "NIM", "Pekan Ke", "Status", "Catatan", "Waktu Presensi"];
    const rows = attendances.map((a) => [
      `"${a.course.name}"`,
      a.course.code,
      `"${a.student.fullName}"`,
      a.student.identifier,
      a.weekNumber,
      a.status,
      `"${(a.notes || "").replace(/"/g, '""')}"`,
      new Date(a.checkedInAt).toLocaleString("id-ID"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-kehadiran-pjbl-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#0B74DE] border-t-transparent" />
          <p className="text-xs font-semibold text-slate-500">Memuat Dashboard PjBL...</p>
        </div>
      </div>
    );
  }

  const pendingInvites =
    user.role === "MAHASISWA"
      ? projects.filter((p) =>
          p.members.some((m) => m.user.id === user.id && m.status === "PENDING")
        )
      : [];

  const activeProjects =
    user.role === "MAHASISWA"
      ? projects.filter((p) =>
          p.members.some((m) => m.user.id === user.id && m.status === "ACCEPTED")
        )
      : projects;

  const enrolledCourseIds = new Set(activeProjects.map((p) => p.course.id));
  const attendanceCourses =
    user.role === "MAHASISWA"
      ? courses.filter((c) => enrolledCourseIds.has(c.id))
      : courses;

  const effectiveAttendanceCourseId = attendanceCourses.some((c) => c.id === aCourseId)
    ? aCourseId
    : attendanceCourses[0]?.id || "";

  const selectedAttendanceCourse = attendanceCourses.find(
    (c) => c.id === effectiveAttendanceCourseId
  );
  const attendanceTotalWeeks = selectedAttendanceCourse?.totalWeeks || 8;
  const todayJakarta = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16 text-[#111318]">
      <Navbar user={user} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-5 top-20 z-50 rounded-2xl border px-4 py-3 text-sm font-bold shadow-xl ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        {/* Welcome Hero Banner (Sky Blue SaaS Header) */}
        <div className="hero-sky-bg rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-sky-900/10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#D4FF4F]">
                Dashboard {user.role === "SUPER_ADMIN" ? "Super Admin" : user.role === "DOSEN" ? "Dosen Pengampu" : "Mahasiswa"}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t("hello")}, {user.fullName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-white/85 max-w-2xl">
                {user.role === "MAHASISWA"
                  ? "Pantau proyek PjBL, isi logbook harian agar api streak tetap menyala, dan catat daftar hadir mingguan."
                  : user.role === "DOSEN"
                    ? "Kelola mata kuliah PjBL, pantau progress tim mahasiswa, beri komentar logbook, dan rekap kehadiran."
                    : "Panel kendali Super Admin untuk manajemen akun dosen, mahasiswa, mata kuliah, dan pemantauan kampus."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {user.role === "MAHASISWA" && (
                <button
                  onClick={() => setShowProjectModal(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D4FF4F] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] shadow-md hover:bg-[#c5f536] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Daftar Judul PjBL
                </button>
              )}
              {(user.role === "DOSEN" || user.role === "SUPER_ADMIN") && (
                <button
                  onClick={() => setShowCourseModal(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D4FF4F] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] shadow-md hover:bg-[#c5f536] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Buat PjBL Mata Kuliah
                </button>
              )}
              {user.role === "SUPER_ADMIN" && (
                <button
                  onClick={() => setShowUserModal(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Tambah Akun
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Pill Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "OVERVIEW", label: t("dashTabOverview"), icon: FolderKanban },
            { id: "COURSES", label: t("dashTabCourses"), icon: BookOpen },
            { id: "ATTENDANCE", label: t("dashTabAttendance"), icon: CalendarCheck },
            ...(user.role === "SUPER_ADMIN"
              ? [{ id: "USERS", label: t("dashTabUsers"), icon: ShieldCheck }]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#111318] text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#111318]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & PROJECTS */}
        {activeTab === "OVERVIEW" && (
          <div className="space-y-6">
            {user.role === "SUPER_ADMIN" && adminStats && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: "Total Dosen", val: adminStats.totalDosen, cls: "bg-white border-slate-200" },
                  { label: "Total Mahasiswa", val: adminStats.totalMahasiswa, cls: "bg-sky-50 border-sky-200" },
                  { label: "Mata Kuliah", val: adminStats.totalCourses, cls: "bg-white border-slate-200" },
                  { label: "Proyek PjBL", val: adminStats.totalProjects, cls: "bg-[#D4FF4F] border-[#c5f536]" },
                  { label: "Total Logbook", val: adminStats.totalLogbooks, cls: "bg-white border-slate-200" },
                  { label: "Catatan Hadir", val: adminStats.totalAttendances, cls: "bg-[#111318] text-white border-[#111318]" },
                ].map((s) => (
                  <div key={s.label} className={`rounded-2xl border p-4 ${s.cls}`}>
                    <div className="text-xs font-semibold opacity-70">{s.label}</div>
                    <div className="mt-1 text-2xl font-extrabold">{s.val}</div>
                  </div>
                ))}
              </div>
            )}

            {user.role === "MAHASISWA" && user.streakStatus && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <StreakFlame status={user.streakStatus} longestStreak={user.longestStreak} />
                </div>
                <div className="lg:col-span-5">
                  <ActivityHeatmap
                    activityByDate={activityByDate}
                    title="Aktivitas Logbook Saya"
                    weeks={12}
                  />
                </div>
              </div>
            )}

            {pendingInvites.length > 0 && (
              <div className="rounded-3xl border border-[#c5f536] bg-[#D4FF4F]/40 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#111318]">
                  <Sparkles className="w-4 h-4 text-[#0B74DE]" />
                  Undangan Kelompok PjBL Masuk ({pendingInvites.length})
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {pendingInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#111318]">{inv.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {inv.course.code} • Ketua: <strong className="text-[#0B74DE]">{inv.leader.fullName}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRespondInvite(inv.id, "ACCEPT")}
                          className="inline-flex items-center gap-1 rounded-full bg-[#111318] px-3.5 py-1.5 text-xs font-bold text-[#D4FF4F] hover:bg-slate-800 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Terima
                        </button>
                        <button
                          onClick={() => handleRespondInvite(inv.id, "REJECT")}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Tolak
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-[#111318] flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-[#0B74DE]" />
                    {user.role === "MAHASISWA" ? "Proyek PjBL Saya" : "Monitoring Proyek Mahasiswa"}
                  </h2>
                  <span className="text-xs font-bold text-slate-500">{activeProjects.length} proyek</span>
                </div>

                {activeProjects.length === 0 ? (
                  <div className="bento-card rounded-3xl p-10 text-center">
                    <FolderKanban className="mx-auto w-10 h-10 text-slate-300" />
                    <h3 className="mt-3 text-base font-extrabold text-[#111318]">Belum Ada Proyek PjBL</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {user.role === "MAHASISWA"
                        ? 'Klik "Daftar Judul PjBL" untuk mulai proyek individu atau kelompok.'
                        : "Belum ada mahasiswa yang mendaftarkan proyek pada mata kuliah Anda."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {activeProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="bento-card bento-card-hover rounded-3xl p-5"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-sky-50 border border-sky-200 px-3 py-0.5 text-[11px] font-bold text-[#0B74DE]">
                                {proj.course.code} — {proj.course.name}
                              </span>
                              <span className="rounded-full bg-[#F4F6F9] border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                                {proj.type === "KELOMPOK" ? "Kelompok" : "Individu"}
                              </span>
                            </div>
                            <h3 className="text-lg font-extrabold text-[#111318]">{proj.title}</h3>
                            <p className="text-xs text-slate-500 line-clamp-2">{proj.description}</p>
                          </div>

                          <Link
                            href={`/projects/${proj.id}`}
                            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#111318] pl-4 pr-2.5 py-2 text-xs font-extrabold text-white hover:bg-[#0B74DE] transition-colors"
                          >
                            Buka Logbook
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D4FF4F] text-[#111318]">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </Link>
                        </div>

                        <div className="mt-4">
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-500">Progress Proyek</span>
                            <span className="font-extrabold text-[#0B74DE]">{proj.progressPercent}%</span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F6F9]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0B74DE] to-[#38BDF8] transition-all duration-500"
                              style={{ width: `${proj.progressPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                              <Users className="w-3.5 h-3.5 text-[#0B74DE]" />
                              {proj.members.filter((m) => m.status === "ACCEPTED").length} anggota
                            </span>
                            <span>•</span>
                            <span>{proj._count.logbooks} logbook</span>
                            <span>•</span>
                            <span className="font-semibold text-slate-700">
                              {proj.course.totalWeeks} pekan
                            </span>
                            {proj.course.finalDate && (
                              <>
                                <span>•</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    todayJakarta > proj.course.finalDate
                                      ? "bg-[#111318] text-[#D4FF4F]"
                                      : "bg-sky-50 text-[#0B74DE]"
                                  }`}
                                >
                                  {todayJakarta > proj.course.finalDate
                                    ? `Final Selesai (${formatDateId(proj.course.finalDate)})`
                                    : `Final: ${formatDateId(proj.course.finalDate)}`}
                                </span>
                              </>
                            )}
                          </div>
                          {(() => {
                            const myMem = proj.members.find((m) => m.user.id === user.id);
                            if (myMem) {
                              const best = Math.max(myMem.currentStreak || 0, myMem.longestStreak || 0);
                              return (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-600">
                                  <Flame className="w-3.5 h-3.5 fill-current" />
                                  Riwayat Streak: {best} hari
                                </span>
                              );
                            }
                            return <span>Dosen: {proj.course.dosen.fullName}</span>;
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Sidebar: Notifications/Reviews + Streak Leaderboard */}
              <div className="lg:col-span-4 space-y-4">
                {(pendingReviews.length > 0 || recentFeedback.length > 0) && (
                  <div className="bento-card rounded-3xl p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-[#111318] flex items-center gap-2">
                        {user.role === "MAHASISWA" ? (
                          <>
                            <MessageSquare className="w-4 h-4 text-[#0B74DE]" />
                            Feedback Terbaru Dosen
                          </>
                        ) : (
                          <>
                            <Bell className="w-4 h-4 text-[#0B74DE]" />
                            Menunggu Review ({pendingReviews.length})
                          </>
                        )}
                      </h2>
                    </div>

                    <div className="space-y-2">
                      {user.role === "MAHASISWA"
                        ? recentFeedback.slice(0, 4).map((fb) => (
                            <Link
                              key={fb.id}
                              href={`/projects/${fb.logbook.project.id}`}
                              className="block rounded-2xl border border-sky-100 bg-sky-50/60 p-3 hover:border-sky-300 transition-colors"
                            >
                              <div className="text-[11px] font-extrabold text-[#0B74DE]">
                                {fb.author.fullName}
                              </div>
                              <div className="mt-0.5 text-xs text-[#111318] line-clamp-2">
                                &ldquo;{fb.content}&rdquo;
                              </div>
                              <div className="mt-1 text-[10px] text-slate-500 truncate">
                                {fb.logbook.project.title}
                              </div>
                            </Link>
                          ))
                        : pendingReviews.slice(0, 4).map((pr) => (
                            <Link
                              key={pr.id}
                              href={`/projects/${pr.project.id}`}
                              className="block rounded-2xl border border-amber-200/70 bg-amber-50/50 p-3 hover:border-amber-400 transition-colors"
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold text-amber-800">
                                <span>{pr.project.course.code}</span>
                                <span>{pr.author.fullName}</span>
                              </div>
                              <div className="mt-0.5 text-xs font-extrabold text-[#111318] line-clamp-1">
                                {pr.title}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {pr.project.title}
                              </div>
                            </Link>
                          ))}
                    </div>
                  </div>
                )}

                <div className="bento-card rounded-3xl p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#111318] flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-[#0B74DE]" />
                      Top Streak Logbook
                    </h2>
                    <span className="rounded-full bg-[#D4FF4F] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111318]">
                      HARIAN
                    </span>
                  </div>

                  {leaderboard.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada data streak mahasiswa.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {leaderboard.slice(0, 7).map((item, i) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                i === 0
                                  ? "bg-[#D4FF4F] text-[#111318]"
                                  : i === 1
                                    ? "bg-[#111318] text-white"
                                    : i === 2
                                      ? "bg-[#0B74DE] text-white"
                                      : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[#111318]">
                                {item.fullName}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {item.identifier} • {item._count.logbooks} logbook
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 text-orange-500 font-extrabold text-xs">
                            <Flame className="w-4 h-4 fill-current" />
                            {item.streakStatus.activeStreak}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COURSES */}
        {activeTab === "COURSES" && (
          <div className="space-y-4">
            {/* Filter per Kelas */}
            {courses.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 mr-1">Filter Kelas:</span>
                <button
                  type="button"
                  onClick={() => setClassFilter("ALL")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                    classFilter === "ALL"
                      ? "bg-[#111318] text-[#D4FF4F]"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  Semua Kelas ({courses.length})
                </button>
                {Array.from(new Set(courses.map((c) => c.code))).map((kelas) => (
                  <button
                    key={kelas}
                    type="button"
                    onClick={() => setClassFilter(kelas)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                      classFilter === kelas
                        ? "bg-[#111318] text-[#D4FF4F]"
                        : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    Kelas {kelas}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {courses
                .filter((c) => classFilter === "ALL" || c.code === classFilter)
                .map((c) => (
                <div key={c.id} className="bento-card bento-card-hover rounded-3xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-extrabold text-[#0B74DE]">
                        Kelas {c.code}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">{c.semester}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-[#111318]">{c.name}</h3>
                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{c.description}</p>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <div className="flex items-center gap-2 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#0B74DE]" />
                      <span>
                        Setiap {c.scheduleDay}, {c.scheduleTime} ({c.totalWeeks} pekan • maks {c.maxGroupSize || 4} org/tim)
                      </span>
                    </div>
                    {c.finalDate && (
                      <div className="text-[11px] font-bold text-[#0B74DE]">
                        Target Final PjBL: {formatDateId(c.finalDate)}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
                      <div className="flex items-center gap-2">
                        <span>Dosen: {c.dosen.fullName}</span>
                        <WhatsAppButton
                          phone={c.dosen.phone}
                          label="WA"
                          compact
                          prefill={`Halo Bapak/Ibu ${c.dosen.fullName}, saya ingin bertanya terkait PjBL kelas ${c.code} - ${c.name}.`}
                        />
                      </div>
                      <span className="rounded-full bg-[#D4FF4F] px-2.5 py-0.5 font-extrabold text-[#111318]">
                        {c._count.projects} proyek
                      </span>
                    </div>
                    {(user.role === "SUPER_ADMIN" ||
                      (user.role === "DOSEN" && c.dosen.id === user.id)) && (
                      <Link
                        href={`/courses/${c.id}`}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111318] py-2 text-xs font-extrabold text-white hover:bg-[#0B74DE] transition-colors"
                      >
                        Monitoring Kelas &amp; Matriks Absensi
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#D4FF4F]" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: WEEKLY ATTENDANCE */}
        {activeTab === "ATTENDANCE" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {user.role === "MAHASISWA" && (
              <div className="lg:col-span-5">
                <div className="bento-card rounded-3xl p-6">
                  <h2 className="text-lg font-extrabold text-[#111318] mb-1">
                    Isi Daftar Hadir Mingguan
                  </h2>
                  <p className="text-xs text-slate-500 mb-5">
                    Catat kehadiranmu sesuai jadwal mata kuliah PjBL setiap minggunya.
                  </p>

                  {attendanceCourses.length === 0 ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-center space-y-3">
                      <CalendarCheck className="mx-auto w-9 h-9 text-amber-600" />
                      <div className="text-sm font-extrabold text-[#111318]">
                        Daftarkan Proyek PjBL Terlebih Dahulu
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Mahasiswa hanya dapat mengisi daftar hadir setelah mendaftarkan atau
                        bergabung ke dalam proyek PjBL pada mata kuliah terkait.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowProjectModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF4F] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Daftar Judul PjBL
                      </button>
                    </div>
                  ) : (
                  <form onSubmit={handleSubmitAttendance} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Mata Kuliah PjBL
                      </label>
                      <select
                        value={effectiveAttendanceCourseId}
                        onChange={(e) => {
                          setACourseId(e.target.value);
                          setAWeek(1);
                        }}
                        required
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                      >
                        {attendanceCourses.map((c) => (
                          <option key={c.id} value={c.id}>
                            Kelas {c.code} — {c.name} ({c.dosen.fullName} • {c.totalWeeks} pekan)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          Pertemuan Pekan Ke-
                        </label>
                        <select
                          value={aWeek}
                          onChange={(e) => setAWeek(Number(e.target.value))}
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                        >
                          {Array.from({ length: attendanceTotalWeeks }, (_, i) => i + 1).map((w) => (
                            <option key={w} value={w}>
                              Pekan ke-{w}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                          Status Kehadiran
                        </label>
                        <select
                          value={aStatus}
                          onChange={(e) => setAStatus(e.target.value as "HADIR" | "IZIN" | "SAKIT")}
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                        >
                          <option value="HADIR">Hadir</option>
                          <option value="IZIN">Izin</option>
                          <option value="SAKIT">Sakit</option>
                        </select>
                      </div>
                    </div>

                    {/* Dynamic Flexible-Week Quick Picker Grid */}
                    <div>
                      <div className="mb-1.5 text-[11px] font-bold text-slate-500">
                        Status Pekan 1–{attendanceTotalWeeks} (durasi fleksibel mata kuliah ini):
                      </div>
                      <div className="grid grid-cols-8 gap-1.5">
                        {Array.from({ length: attendanceTotalWeeks }, (_, i) => i + 1).map((w) => {
                          const existing = attendances.find(
                            (a) => a.course.id === effectiveAttendanceCourseId && a.weekNumber === w
                          );
                          const isSelected = aWeek === w;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => setAWeek(w)}
                              className={`h-8 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#111318] text-[#D4FF4F] border-[#111318] scale-105"
                                  : existing?.status === "HADIR"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : existing?.status === "IZIN"
                                      ? "bg-amber-50 text-amber-700 border-amber-200"
                                      : existing?.status === "SAKIT"
                                        ? "bg-rose-50 text-rose-700 border-rose-200"
                                        : "bg-[#F4F6F9] text-slate-500 border-slate-200 hover:border-slate-400"
                              }`}
                              title={existing ? `Pekan ${w}: ${existing.status}` : `Pekan ${w}: Belum diisi`}
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Catatan Kegiatan Pertemuan (Opsional)
                      </label>
                      <textarea
                        rows={3}
                        value={aNotes}
                        onChange={(e) => setANotes(e.target.value)}
                        placeholder="Contoh: Presentasi desain Figma dan pembagian task backend..."
                        className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318] placeholder:text-slate-400 focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] transition-all cursor-pointer"
                    >
                      Simpan Daftar Hadir
                    </button>
                  </form>
                  )}
                </div>
              </div>
            )}

            <div className={user.role === "MAHASISWA" ? "lg:col-span-7" : "lg:col-span-12"}>
              <div className="bento-card rounded-3xl p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#111318]">
                      {user.role === "MAHASISWA"
                        ? "Riwayat Kehadiran Saya"
                        : "Rekap Daftar Hadir Mahasiswa"}
                    </h2>
                    <p className="text-xs text-slate-500">Total {attendances.length} catatan kehadiran</p>
                  </div>
                  {attendances.length > 0 && (
                    <button
                      onClick={exportAttendanceCSV}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-bold text-[#D4FF4F] hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  )}
                </div>

                {attendances.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Belum ada catatan daftar hadir.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2.5 pr-3">Pekan</th>
                          <th className="py-2.5 pr-3">Mata Kuliah</th>
                          <th className="py-2.5 pr-3">Mahasiswa</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 pr-3">Approval Dosen</th>
                          <th className="py-2.5 pr-3">Catatan</th>
                          {user.role !== "MAHASISWA" && <th className="py-2.5 text-right">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {attendances.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3 font-extrabold text-[#0B74DE]">
                              Pekan {a.weekNumber}
                            </td>
                            <td className="py-3 pr-3 font-bold text-[#111318]">
                              Kelas {a.course.code} — {a.course.name}
                            </td>
                            <td className="py-3 pr-3 text-slate-600">
                              {a.student.fullName} ({a.student.identifier})
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  a.status === "HADIR"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : a.status === "IZIN"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {a.status}
                              </span>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                                  a.approvalStatus === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : a.approvalStatus === "REJECTED"
                                      ? "bg-rose-100 text-rose-800"
                                      : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {a.approvalStatus === "APPROVED"
                                  ? "Disetujui"
                                  : a.approvalStatus === "REJECTED"
                                    ? "Ditolak"
                                    : "Menunggu"}
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-slate-500 max-w-xs truncate">
                              {a.notes || "-"}
                            </td>
                            {user.role !== "MAHASISWA" && (
                              <td className="py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleApproveAttendance(a.id, "APPROVED")}
                                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveAttendance(a.id, "REJECTED")}
                                    className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" /> Tolak
                                  </button>
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SUPER ADMIN USER MANAGEMENT */}
        {activeTab === "USERS" && user.role === "SUPER_ADMIN" && (
          <div className="bento-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#111318]">Manajemen Akun Kampus</h2>
              <button
                onClick={() => setShowUserModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF4F] px-4 py-2 text-xs font-extrabold text-[#111318] cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Tambah Akun
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-3">Nama Lengkap</th>
                    <th className="py-2.5 pr-3">NIP / NIM / ID</th>
                    <th className="py-2.5 pr-3">Role</th>
                    <th className="py-2.5 pr-3">Prodi</th>
                    <th className="py-2.5 pr-3">WhatsApp</th>
                    <th className="py-2.5 pr-3">Streak</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adminUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-bold text-[#111318]">{u.fullName}</td>
                      <td className="py-3 pr-3 text-slate-600 font-mono">{u.identifier}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            u.role === "SUPER_ADMIN"
                              ? "bg-rose-50 text-rose-700"
                              : u.role === "DOSEN"
                                ? "bg-[#D4FF4F] text-[#111318]"
                                : "bg-sky-50 text-[#0B74DE]"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-slate-500">{u.department || "-"}</td>
                      <td className="py-3 pr-3">
                        {u.phone ? (
                          <WhatsAppButton phone={u.phone} label={u.phone} compact />
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-orange-600 font-extrabold">
                        {u.role === "MAHASISWA" ? `${u.currentStreak} hari` : "-"}
                      </td>
                      <td className="py-3 text-right">
                        {u.id !== user.id && (
                          <button
                            onClick={() => handleDeleteUser(u.id, u.fullName)}
                            className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: CREATE COURSE */}
      <AnimatePresence>
        {showCourseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#111318]">Buat PjBL Mata Kuliah Baru</h3>
                <button
                  onClick={() => setShowCourseModal(false)}
                  className="text-slate-400 hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateCourse} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Kelas</label>
                    <input
                      required
                      value={cCode}
                      onChange={(e) => setCCode(e.target.value)}
                      placeholder="Contoh: 2A TKJ"
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Semester</label>
                    <input
                      required
                      value={cSemester}
                      onChange={(e) => setCSemester(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nama Mata Kuliah PjBL</label>
                  <input
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Pemrograman Web Lanjut"
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Hari</label>
                    <select
                      value={cDay}
                      onChange={(e) => setCDay(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#111318]"
                    >
                      {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Jam</label>
                    <input
                      required
                      value={cTime}
                      onChange={(e) => setCTime(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Durasi (Pekan)</label>
                    <input
                      type="number"
                      min={1}
                      max={52}
                      value={cWeeks}
                      onChange={(e) => setCWeeks(Number(e.target.value))}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Maks. Anggota/Kelompok</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={cMaxGroup}
                      onChange={(e) => setCMaxGroup(Number(e.target.value))}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 mr-1">Preset cepat:</span>
                  {[4, 6, 8, 12, 16].map((pw) => (
                    <button
                      key={pw}
                      type="button"
                      onClick={() => setCWeeks(pw)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                        cWeeks === pw
                          ? "bg-[#111318] text-[#D4FF4F]"
                          : "bg-[#F4F6F9] text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {pw} pekan
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Tanggal Mulai PjBL
                    </label>
                    <input
                      type="date"
                      value={cStartDate}
                      onChange={(e) => setCStartDate(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Tanggal Final PjBL
                    </label>
                    <input
                      type="date"
                      value={cFinalDate}
                      onChange={(e) => setCFinalDate(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Deskripsi &amp; Capaian PjBL</label>
                  <textarea
                    required
                    rows={3}
                    value={cDesc}
                    onChange={(e) => setCDesc(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer"
                >
                  Simpan Mata Kuliah PjBL
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: REGISTER PROJECT */}
      <AnimatePresence>
        {showProjectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#111318]">Daftarkan Judul Proyek PjBL</h3>
                <button
                  onClick={() => setShowProjectModal(false)}
                  className="text-slate-400 hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateProject} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Pilih Mata Kuliah PjBL</label>
                  <select
                    required
                    value={pCourseId}
                    onChange={(e) => setPCourseId(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        Kelas {c.code} — {c.name} (Dosen: {c.dosen.fullName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {(["KELOMPOK", "INDIVIDU"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPType(t)}
                      className={`rounded-2xl border py-2.5 text-xs font-bold cursor-pointer ${
                        pType === t
                          ? "border-[#0B74DE] bg-sky-50 text-[#0B74DE]"
                          : "border-slate-200 bg-white text-slate-500"
                      }`}
                    >
                      {t === "KELOMPOK" ? "Proyek Kelompok" : "Proyek Individu"}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Judul Proyek PjBL</label>
                  <input
                    required
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="Contoh: Aplikasi Smart Parking Kampus Berbasis IoT"
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Deskripsi Singkat Proyek</label>
                  <textarea
                    required
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>

                {pType === "KELOMPOK" && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Undang Anggota via NIM (pisahkan koma, opsional)
                    </label>
                    <input
                      value={pMemberNims}
                      onChange={(e) => setPMemberNims(e.target.value)}
                      placeholder="Contoh: 47125003, 47125004"
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer"
                >
                  Daftarkan Proyek Sekarang
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL: ADMIN CREATE USER */}
      <AnimatePresence>
        {showUserModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#111318]">Tambah Akun Baru</h3>
                <button
                  onClick={() => setShowUserModal(false)}
                  className="text-slate-400 hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAdminCreateUser} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Role</label>
                  <select
                    value={uRole}
                    onChange={(e) => setURole(e.target.value as "DOSEN" | "MAHASISWA" | "SUPER_ADMIN")}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  >
                    <option value="MAHASISWA">Mahasiswa</option>
                    <option value="DOSEN">Dosen</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nama Lengkap</label>
                  <input
                    required
                    value={uName}
                    onChange={(e) => setUName(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">NIP / NIM / ID</label>
                  <input
                    required
                    value={uIdentifier}
                    onChange={(e) => setUIdentifier(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Program Studi ({JURUSAN_NAME})
                  </label>
                  <select
                    value={uDept}
                    onChange={(e) => setUDept(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  >
                    {STUDY_PROGRAMS.map((prodi) => (
                      <option key={prodi} value={prodi}>
                        {prodi}
                      </option>
                    ))}
                    <option value={JURUSAN_NAME}>{JURUSAN_NAME}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Nomor HP / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={uPhone}
                    onChange={(e) => setUPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
                  <div className="relative">
                    <input
                      required
                      type={showAdminPass ? "text" : "password"}
                      value={uPass}
                      onChange={(e) => setUPass(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 pr-11 py-2.5 text-sm text-[#111318]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass((prev) => !prev)}
                      aria-label={showAdminPass ? "Sembunyikan password" : "Tampilkan password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-[#111318] cursor-pointer"
                    >
                      {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] cursor-pointer"
                >
                  Buat Akun
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

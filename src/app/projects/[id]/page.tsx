"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Flame,
  Plus,
  Trash2,
  Link2,
  MessageSquare,
  Send,
  Users,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Clock,
  FolderGit2,
  BookText,
  Download,
  Sparkles,
  Pencil,
  X,
  Target,
  CalendarCheck,
  Check,
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { SmartLinkBadge } from "@/components/SmartLinkBadge";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { detectLinkPlatform, getPlatformMeta } from "@/lib/smart-links";
import { formatDateId } from "@/lib/utils";

interface LinkItem {
  id: string;
  url: string;
  label: string;
  platform: string;
  logbookTitle?: string;
  logDate?: string;
  authorName?: string;
}

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    identifier: string;
    role: "SUPER_ADMIN" | "DOSEN" | "MAHASISWA";
  };
}

interface LogbookItem {
  id: string;
  weekNumber: number;
  title: string;
  activity: string;
  progress: number;
  logDate: string;
  reviewStatus: "PENDING" | "APPROVED" | "NEEDS_REVISION";
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    identifier: string;
    currentStreak: number;
  };
  links: LinkItem[];
  comments: CommentItem[];
}

interface ProjectDetail {
  id: string;
  title: string;
  description: string;
  type: "INDIVIDU" | "KELOMPOK";
  progressPercent: number;
  leaderId: string;
  course: {
    id: string;
    code: string;
    name: string;
    scheduleDay: string;
    scheduleTime: string;
    totalWeeks: number;
    maxGroupSize: number;
    startDate?: string | null;
    finalDate?: string | null;
    dosen: { id: string; fullName: string; identifier: string; phone?: string | null };
    weeklyTargets?: {
      id: string;
      weekNumber: number;
      title: string;
      description: string;
    }[];
  };
  members: {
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
      phone?: string | null;
      currentStreak: number;
    };
  }[];
  logbooks: LogbookItem[];
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: projectId } = use(params);
  const router = useRouter();

  const [user, setUser] = useState<NavbarUser | null>(null);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [resourceVault, setResourceVault] = useState<LinkItem[]>([]);
  const [activityByDate, setActivityByDate] = useState<Record<string, number>>({});
  const [projectAttendances, setProjectAttendances] = useState<
    {
      id: string;
      weekNumber: number;
      status: "HADIR" | "IZIN" | "SAKIT";
      approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
      notes: string | null;
      checkedInAt: string;
      student: { id: string; fullName: string; identifier: string };
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"LOGBOOK" | "VAULT" | "TARGETS" | "ATTENDANCE">("LOGBOOK");
  const [vaultFilter, setVaultFilter] = useState<string>("ALL");

  // Team / Student Attendance form state
  const [attWeek, setAttWeek] = useState(1);
  const [attNotes, setAttNotes] = useState("");
  const [teamStatuses, setTeamStatuses] = useState<Record<string, "HADIR" | "IZIN" | "SAKIT">>({});
  const [submittingAtt, setSubmittingAtt] = useState(false);

  // Edit Project Modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editType, setEditType] = useState<"INDIVIDU" | "KELOMPOK">("KELOMPOK");

  const [logWeek, setLogWeek] = useState(1);
  const [logWeekFilter, setLogWeekFilter] = useState<number | "ALL">("ALL");
  const [title, setTitle] = useState("");
  const [activity, setActivity] = useState("");
  const [progress, setProgress] = useState(0);
  const [draftLinks, setDraftLinks] = useState<{ label: string; url: string }[]>([
    { label: "", url: "" },
  ]);
  const [submittingLog, setSubmittingLog] = useState(false);

  const [inviteNim, setInviteNim] = useState("");
  const [inviting, setInviting] = useState(false);

  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, "PENDING" | "APPROVED" | "NEEDS_REVISION">
  >({});

  const [streakPopup, setStreakPopup] = useState<{
    currentStreak: number;
    tierLabel: string;
    incremented: boolean;
    frozen?: boolean;
    finalDate?: string | null;
  } | null>(null);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }

  const loadData = useCallback(async () => {
    try {
      const [meRes, projRes, attRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/attendance?projectId=${projectId}`),
      ]);

      if (!meRes.ok) {
        router.push("/");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      if (!projRes.ok) {
        router.push("/dashboard");
        return;
      }
      const projData = await projRes.json();
      setProject(projData.project);
      setResourceVault(projData.resourceVault || []);
      setActivityByDate(projData.activityByDate || {});
      setProgress(projData.project.progressPercent || 0);
      setEditTitle(projData.project.title);
      setEditDesc(projData.project.description);
      setEditType(projData.project.type);

      // Initialize default HADIR status for all accepted members
      const defaultMap: Record<string, "HADIR" | "IZIN" | "SAKIT"> = {};
      for (const m of projData.project.members || []) {
        if (m.status === "ACCEPTED") defaultMap[m.user.id] = "HADIR";
      }
      setTeamStatuses((prev) => ({ ...defaultMap, ...prev }));

      if (attRes.ok) {
        const ad = await attRes.json();
        setProjectAttendances(ad.attendances || []);
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function addLinkRow() {
    setDraftLinks((prev) => [...prev, { label: "", url: "" }]);
  }

  function removeLinkRow(index: number) {
    setDraftLinks((prev) => prev.filter((_, i) => i !== index));
  }

  function updateLinkRow(index: number, field: "label" | "url", value: string) {
    setDraftLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleSubmitLogbook(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingLog(true);

    const validLinks = draftLinks
      .filter((l) => l.url.trim().length > 0)
      .map((l) => ({
        url: l.url.trim().startsWith("http") ? l.url.trim() : `https://${l.url.trim()}`,
        label: l.label.trim() || getPlatformMeta(detectLinkPlatform(l.url)).name,
      }));

    try {
      const res = await fetch(`/api/projects/${projectId}/logbooks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: Number(logWeek),
          title,
          activity,
          progress: Number(progress),
          links: validLinks,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal menyimpan logbook");
        return;
      }

      setTitle("");
      setActivity("");
      setDraftLinks([{ label: "", url: "" }]);

      if (data.streak) {
        setStreakPopup({
          currentStreak: data.streak.currentStreak,
          tierLabel: data.streak.status?.tierLabel || "Active Streak",
          incremented: data.streak.incremented,
          frozen: data.streak.frozen,
          finalDate: data.streak.finalDate,
        });
      }
      await loadData();
    } finally {
      setSubmittingLog(false);
    }
  }

  async function handleInviteMember(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteNim.trim()) return;
    setInviting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nim: inviteNim.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal mengundang anggota");
        return;
      }
      showToast("success", `Undangan berhasil dikirim ke NIM ${inviteNim.trim()}!`);
      setInviteNim("");
      loadData();
    } finally {
      setInviting(false);
    }
  }

  async function handlePostComment(logbookId: string) {
    const content = (commentDrafts[logbookId] || "").trim();
    if (!content) return;

    const reviewStatus = reviewDrafts[logbookId];
    const res = await fetch(`/api/logbooks/${logbookId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, reviewStatus }),
    });
    if (res.ok) {
      setCommentDrafts((prev) => ({ ...prev, [logbookId]: "" }));
      showToast("success", "Komentar berhasil ditambahkan!");
      loadData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal mengirim komentar");
    }
  }

  async function handleUpdateProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        description: editDesc,
        type: editType,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal memperbarui proyek");
      return;
    }
    showToast("success", "Informasi proyek berhasil diperbarui!");
    setShowEditModal(false);
    loadData();
  }

  async function handleDeleteProject() {
    if (!project) return;
    if (!confirm(`Hapus proyek "${project.title}" beserta semua logbook dan komentarnya?`)) {
      return;
    }
    const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal menghapus proyek");
    }
  }

  async function handleRemoveMember(memberId: string, name: string) {
    if (!confirm(`Keluarkan / batalkan undangan ${name} dari proyek ini?`)) return;
    const res = await fetch(`/api/projects/${projectId}/members/${memberId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("success", `${name} telah dikeluarkan dari proyek.`);
      loadData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal mengeluarkan anggota");
    }
  }

  async function handleSubmitTeamAttendance(e: React.FormEvent) {
    e.preventDefault();
    if (!project || !user) return;
    setSubmittingAtt(true);
    try {
      const acceptedMembers = project.members.filter((m) => m.status === "ACCEPTED");
      const isActualLeader = project.leaderId === user.id;

      const payload = isActualLeader
        ? {
            projectId: project.id,
            weekNumber: Number(attWeek),
            notes: attNotes,
            entries: acceptedMembers.map((m) => ({
              studentId: m.user.id,
              status: teamStatuses[m.user.id] || "HADIR",
            })),
          }
        : {
            courseId: project.course.id,
            weekNumber: Number(attWeek),
            status: teamStatuses[user.id] || "HADIR",
            notes: attNotes,
          };

      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal menyimpan daftar hadir");
        return;
      }
      showToast(
        "success",
        isActualLeader
          ? `Daftar hadir seluruh anggota Pekan ke-${attWeek} berhasil dikirim (Menunggu Approval Dosen)!`
          : `Daftar hadir Pekan ke-${attWeek} berhasil dikirim (Menunggu Approval Dosen)!`
      );
      setAttNotes("");
      await loadData();
    } finally {
      setSubmittingAtt(false);
    }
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
        approvalStatus === "APPROVED" ? "Daftar hadir disetujui!" : "Daftar hadir ditolak."
      );
      loadData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal memperbarui approval");
    }
  }

  async function handleReviewWeek(
    weekNumber: number,
    reviewStatus: "APPROVED" | "NEEDS_REVISION"
  ) {
    const res = await fetch(`/api/projects/${projectId}/logbooks/review-week`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekNumber, reviewStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(
        "success",
        reviewStatus === "APPROVED"
          ? `Seluruh logbook Pekan ke-${weekNumber} (${data.count} entri) disetujui!`
          : `Seluruh logbook Pekan ke-${weekNumber} ditandai Perlu Revisi.`
      );
      loadData();
    } else {
      showToast("error", data.error || "Gagal memproses review pekanan");
    }
  }

  async function handleDeleteLogbook(logbookId: string) {
    if (!confirm("Hapus entri logbook ini?")) return;
    const res = await fetch(`/api/logbooks/${logbookId}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", "Entri logbook telah dihapus.");
      loadData();
    } else {
      const d = await res.json();
      showToast("error", d.error || "Gagal menghapus logbook");
    }
  }

  function exportLogbookCSV() {
    if (!project) return;
    const header = ["Pekan Ke", "Tanggal", "Penulis", "NIM", "Judul Kegiatan", "Progress (%)", "Status Review", "Deskripsi", "Tautan Lampiran"];
    const rows = project.logbooks.map((l) => [
      l.weekNumber || 1,
      l.logDate,
      `"${l.author.fullName}"`,
      l.author.identifier,
      `"${l.title.replace(/"/g, '""')}"`,
      l.progress,
      l.reviewStatus,
      `"${l.activity.replace(/"/g, '""')}"`,
      `"${l.links.map((x) => `${x.label}: ${x.url}`).join(" | ")}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `logbook-${project.course.code}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading || !user || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#0B74DE] border-t-transparent" />
      </div>
    );
  }

  const isAcceptedMember = project.members.some(
    (m) => m.user.id === user.id && m.status === "ACCEPTED"
  );
  const isLeader = project.leaderId === user.id || user.role === "SUPER_ADMIN";
  const isDosenOrAdmin = user.role === "DOSEN" || user.role === "SUPER_ADMIN";

  const uniquePlatforms = Array.from(new Set(resourceVault.map((l) => l.platform)));
  const filteredVault =
    vaultFilter === "ALL"
      ? resourceVault
      : resourceVault.filter((l) => l.platform === vaultFilter);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-[#111318]">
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

      {/* Streak Fire Celebration Modal */}
      <AnimatePresence>
        {streakPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/65 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="bg-white relative max-w-sm w-full rounded-3xl p-8 text-center shadow-2xl border border-slate-200"
            >
              <motion.div
                animate={{
                  scale: [1, 1.25, 0.95, 1.18, 1],
                  rotate: [-5, 5, -3, 3, 0],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-[#D4FF4F] shadow-[0_0_40px_rgba(212,255,79,0.7)]"
              >
                <Flame className="w-14 h-14 text-orange-500 fill-orange-500" />
              </motion.div>
              <div className="inline-flex items-center gap-1 rounded-full bg-[#111318] px-3 py-1 text-xs font-bold text-[#D4FF4F]">
                <Sparkles className="w-3.5 h-3.5" />
                {streakPopup.tierLabel}
              </div>
              <h3 className="mt-3 text-3xl font-extrabold text-[#111318]">
                {streakPopup.currentStreak} Hari Streak!
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {streakPopup.frozen
                  ? `PjBL ini telah melewati hari final (${streakPopup.finalDate}). Rekor streak finalmu tetap tersimpan permanen di riwayat!`
                  : streakPopup.incremented
                    ? "Luar biasa! Logbook harianmu berhasil menyalakan api streak hari ini. Pertahankan konsistensi sampai hari final PjBL!"
                    : "Logbook baru tersimpan! Api streak hari ini tetap menyala kuat."}
              </p>
              <button
                onClick={() => setStreakPopup(null)}
                className="mt-6 w-full rounded-full bg-[#111318] py-3 text-xs font-extrabold uppercase tracking-wider text-[#D4FF4F] cursor-pointer"
              >
                Lanjutkan Proyek
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0B74DE] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>

        {/* Project Hero Card (Sky Blue Header) */}
        <div className="hero-sky-bg rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-sky-900/10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#D4FF4F] px-3 py-1 text-xs font-extrabold text-[#111318]">
                  Kelas {project.course.code} — {project.course.name}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                  {project.type === "KELOMPOK" ? "Proyek Kelompok" : "Proyek Individu"}
                </span>
                <span className="text-xs text-white/85">
                  Jadwal: {project.course.scheduleDay}, {project.course.scheduleTime} • {project.course.totalWeeks} pekan
                </span>
                {project.course.finalDate && (
                  <span className="rounded-full bg-[#111318]/75 border border-white/20 px-3 py-1 text-xs font-bold text-[#D4FF4F]">
                    Final PjBL: {formatDateId(project.course.finalDate)}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{project.title}</h1>
              <p className="text-sm text-white/85 leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/80">
                <span>
                  Dosen Pengampu: <strong className="text-[#D4FF4F]">{project.course.dosen.fullName}</strong> (NIP:{" "}
                  {project.course.dosen.identifier})
                </span>
                <WhatsAppButton
                  phone={project.course.dosen.phone}
                  label="Hubungi Dosen via WA"
                  compact
                  darkBg
                  prefill={`Halo Bapak/Ibu ${project.course.dosen.fullName}, saya ${user.fullName} terkait proyek PjBL "${project.title}".`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-[240px]">
              <div className="rounded-2xl bg-white p-4 text-[#111318] shadow-md">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-500">Total Progress</span>
                  <span className="text-base font-extrabold text-[#0B74DE]">
                    {project.progressPercent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F6F9]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0B74DE] to-[#38BDF8] transition-all duration-500"
                    style={{ width: `${project.progressPercent}%` }}
                  />
                </div>
              </div>
              <button
                onClick={exportLogbookCSV}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111318] px-4 py-2.5 text-xs font-extrabold text-[#D4FF4F] hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Logbook (CSV)
              </button>
              {isLeader && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/20 border border-white/30 px-3 py-2 text-xs font-bold text-white hover:bg-white/30 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={handleDeleteProject}
                    className="inline-flex items-center justify-center gap-1 rounded-full bg-rose-500/25 border border-rose-300/40 px-3 py-2 text-xs font-bold text-white hover:bg-rose-600 cursor-pointer"
                    title="Hapus Proyek"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            {/* Pill Tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("LOGBOOK")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "LOGBOOK"
                    ? "bg-[#111318] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-[#111318]"
                }`}
              >
                <BookText className="w-4 h-4" />
                Logbook Harian ({project.logbooks.length})
              </button>
              <button
                onClick={() => setActiveTab("VAULT")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "VAULT"
                    ? "bg-[#111318] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-[#111318]"
                }`}
              >
                <FolderGit2 className="w-4 h-4" />
                Smart Resource Vault ({resourceVault.length})
              </button>
              <button
                onClick={() => setActiveTab("TARGETS")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "TARGETS"
                    ? "bg-[#111318] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-[#111318]"
                }`}
              >
                <Target className="w-4 h-4" />
                Target Pekanan ({project.course.weeklyTargets?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("ATTENDANCE")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "ATTENDANCE"
                    ? "bg-[#111318] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-[#111318]"
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                Daftar Hadir ({projectAttendances.length})
              </button>
            </div>

            {activeTab === "LOGBOOK" ? (
              <div className="space-y-6">
                {isAcceptedMember && user.role === "MAHASISWA" && (
                  <div className="bento-card rounded-3xl p-6">
                    <div className="mb-4">
                      <h2 className="text-lg font-extrabold text-[#111318] flex items-center gap-2">
                        <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
                        Catat Progress Logbook Hari Ini
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Lampirkan link Google Drive, Figma, Google Colab, GitHub, Canva, atau link lainnya.
                      </p>
                    </div>

                    <form onSubmit={handleSubmitLogbook} className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-4">
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Pekan PjBL Ke-
                          </label>
                          <select
                            value={logWeek}
                            onChange={(e) => setLogWeek(Number(e.target.value))}
                            className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-bold text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                          >
                            {Array.from(
                              { length: project.course.totalWeeks || 8 },
                              (_, i) => i + 1
                            ).map((w) => (
                              <option key={w} value={w}>
                                Pekan ke-{w}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-8">
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Judul Kegiatan / Progress Harian
                          </label>
                          <input
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Contoh: Finalisasi Prototipe Figma & Training Model Colab"
                            className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Auto-context Target Pekanan Dosen untuk Pekan yang dipilih */}
                      {(() => {
                        const matchedTarget = project.course.weeklyTargets?.find(
                          (tg) => tg.weekNumber === logWeek
                        );
                        if (!matchedTarget) return null;
                        return (
                          <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-3.5 text-xs space-y-1">
                            <div className="flex items-center gap-1.5 font-extrabold text-[#0B74DE]">
                              <Target className="w-3.5 h-3.5" />
                              Target Pekan ke-{logWeek} dari Dosen: {matchedTarget.title}
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                              {matchedTarget.description}
                            </p>
                          </div>
                        );
                      })()}

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Detail Aktivitas &amp; Hasil yang Dicapai
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={activity}
                          onChange={(e) => setActivity(e.target.value)}
                          placeholder="Jelaskan apa yang dikerjakan hari ini, kendala, dan rencana selanjutnya..."
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>Update Persentase Progress Proyek</span>
                          <span className="text-[#0B74DE] font-extrabold">{progress}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={progress}
                          onChange={(e) => setProgress(Number(e.target.value))}
                          className="w-full accent-[#0B74DE]"
                        />
                      </div>

                      {/* Multi-Link Builder */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <Link2 className="w-4 h-4 text-[#0B74DE]" />
                            Lampiran Tautan (Drive, Figma, Colab, GitHub, Canva, dll)
                          </label>
                          <button
                            type="button"
                            onClick={addLinkRow}
                            className="inline-flex items-center gap-1 rounded-full bg-[#F4F6F9] border border-slate-200 px-3 py-1 text-[11px] font-bold text-[#0B74DE] hover:bg-sky-50 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Tambah Link
                          </button>
                        </div>

                        {draftLinks.map((row, idx) => {
                          const detected = row.url.trim()
                            ? getPlatformMeta(detectLinkPlatform(row.url))
                            : null;
                          return (
                            <div
                              key={idx}
                              className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 sm:grid-cols-12 sm:items-center"
                            >
                              <input
                                value={row.label}
                                onChange={(e) => updateLinkRow(idx, "label", e.target.value)}
                                placeholder="Label (mis: Desain Figma / Folder Drive)"
                                className="sm:col-span-4 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#111318] focus:border-[#0B74DE] focus:outline-none"
                              />
                              <input
                                value={row.url}
                                onChange={(e) => updateLinkRow(idx, "url", e.target.value)}
                                placeholder="https://drive.google.com/... atau https://figma.com/..."
                                className="sm:col-span-6 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#111318] focus:border-[#0B74DE] focus:outline-none"
                              />
                              <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                                {detected && (
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${detected.badgeBg} ${detected.badgeText} ${detected.borderColor}`}
                                  >
                                    {detected.shortTag}
                                  </span>
                                )}
                                {draftLinks.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeLinkRow(idx)}
                                    className="text-slate-400 hover:text-rose-500 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="submit"
                        disabled={submittingLog}
                        className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] shadow-sm hover:bg-[#c5f536] transition-all disabled:opacity-60 cursor-pointer"
                      >
                        {submittingLog ? "Menyimpan Logbook..." : "Kirim Logbook & Nyalakan Api Streak"}
                      </button>
                    </form>
                  </div>
                )}

                {/* Panel Approval Logbook per Pekan (khusus Dosen & Super Admin) */}
                {isDosenOrAdmin && project.logbooks.length > 0 && (
                  <div className="bento-card rounded-3xl p-5 space-y-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#111318] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0B74DE]" />
                        Approval Logbook per Pekan (Dosen)
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Setujui atau minta revisi seluruh logbook harian dalam satu pekan sekaligus.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {Array.from(new Set(project.logbooks.map((l) => l.weekNumber || 1)))
                        .sort((a, b) => a - b)
                        .map((w) => {
                          const weekEntries = project.logbooks.filter(
                            (l) => (l.weekNumber || 1) === w
                          );
                          const allApproved = weekEntries.every(
                            (l) => l.reviewStatus === "APPROVED"
                          );
                          const hasRevision = weekEntries.some(
                            (l) => l.reviewStatus === "NEEDS_REVISION"
                          );
                          return (
                            <div
                              key={w}
                              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5"
                            >
                              <div>
                                <div className="text-xs font-extrabold text-[#111318] flex items-center gap-1.5">
                                  <span>Pekan ke-{w}</span>
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    ({weekEntries.length} log)
                                  </span>
                                </div>
                                <div
                                  className={`text-[10px] font-bold ${
                                    allApproved
                                      ? "text-emerald-600"
                                      : hasRevision
                                        ? "text-rose-600"
                                        : "text-amber-600"
                                  }`}
                                >
                                  {allApproved
                                    ? "Semua Disetujui"
                                    : hasRevision
                                      ? "Perlu Revisi"
                                      : "Menunggu Approval"}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleReviewWeek(w, "APPROVED")}
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" /> Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReviewWeek(w, "NEEDS_REVISION")}
                                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                >
                                  <X className="w-3 h-3" /> Revisi
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Filter Logbook per Pekan */}
                {project.logbooks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 mr-1">Filter Pekan:</span>
                    <button
                      type="button"
                      onClick={() => setLogWeekFilter("ALL")}
                      className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                        logWeekFilter === "ALL"
                          ? "bg-[#111318] text-[#D4FF4F]"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400"
                      }`}
                    >
                      Semua ({project.logbooks.length})
                    </button>
                    {Array.from(new Set(project.logbooks.map((l) => l.weekNumber || 1)))
                      .sort((a, b) => a - b)
                      .map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setLogWeekFilter(w)}
                          className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                            logWeekFilter === w
                              ? "bg-[#111318] text-[#D4FF4F]"
                              : "bg-white border border-slate-200 text-slate-600 hover:border-slate-400"
                          }`}
                        >
                          Pekan {w}
                        </button>
                      ))}
                  </div>
                )}

                {/* Logbook Timeline */}
                <div className="space-y-4">
                  {project.logbooks.length === 0 ? (
                    <div className="bento-card rounded-3xl p-8 text-center text-sm text-slate-500">
                      Belum ada entri logbook pada proyek ini.
                    </div>
                  ) : (
                    project.logbooks
                      .filter((e) => logWeekFilter === "ALL" || (e.weekNumber || 1) === logWeekFilter)
                      .map((entry) => (
                      <div key={entry.id} className="bento-card rounded-3xl p-5 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-full bg-[#111318] px-2.5 py-0.5 text-[10px] font-extrabold text-[#D4FF4F]">
                                PEKAN {entry.weekNumber || 1}
                              </span>
                              <span className="font-extrabold text-[#0B74DE]">
                                {entry.author.fullName}
                              </span>
                              <span className="text-slate-400">({entry.author.identifier})</span>
                              <span className="text-slate-300">•</span>
                              <span className="text-slate-500">{formatDateId(entry.logDate)}</span>
                              <span className="rounded-full bg-[#F4F6F9] border border-slate-200 px-2.5 py-0.5 font-bold text-[#111318]">
                                Progress {entry.progress}%
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-base font-extrabold text-[#111318]">
                              {entry.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border ${
                                entry.reviewStatus === "APPROVED"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : entry.reviewStatus === "NEEDS_REVISION"
                                    ? "bg-rose-50 text-rose-700 border-rose-200"
                                    : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {entry.reviewStatus === "APPROVED" ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Disetujui Dosen
                                </>
                              ) : entry.reviewStatus === "NEEDS_REVISION" ? (
                                <>
                                  <AlertCircle className="w-3.5 h-3.5" /> Perlu Revisi
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3.5 h-3.5" /> Menunggu Review
                                </>
                              )}
                            </span>
                            {(entry.author.id === user.id || user.role === "SUPER_ADMIN") && (
                              <button
                                type="button"
                                onClick={() => handleDeleteLogbook(entry.id)}
                                className="rounded-full p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                title="Hapus Logbook"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {entry.activity}
                        </p>

                        {entry.links.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {entry.links.map((lk) => (
                              <SmartLinkBadge
                                key={lk.id}
                                url={lk.url}
                                label={lk.label}
                                platform={lk.platform}
                              />
                            ))}
                          </div>
                        )}

                        <div className="border-t border-slate-100 pt-4 space-y-3">
                          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-[#0B74DE]" />
                            Komentar &amp; Feedback ({entry.comments.length})
                          </div>

                          {entry.comments.map((c) => (
                            <div
                              key={c.id}
                              className={`rounded-2xl border p-3.5 text-xs ${
                                c.author.role === "DOSEN" || c.author.role === "SUPER_ADMIN"
                                  ? "border-sky-200 bg-sky-50/70"
                                  : "border-slate-200 bg-[#F8FAFC]"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-extrabold text-[#111318] flex items-center gap-1.5">
                                  {c.author.fullName}
                                  {c.author.role === "DOSEN" && (
                                    <span className="rounded-full bg-[#D4FF4F] px-2 py-0.5 text-[9px] font-extrabold text-[#111318]">
                                      DOSEN
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {formatDateId(c.createdAt)}
                                </span>
                              </div>
                              <p className="text-slate-700 leading-relaxed">{c.content}</p>
                            </div>
                          ))}

                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              value={commentDrafts[entry.id] || ""}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({
                                  ...prev,
                                  [entry.id]: e.target.value,
                                }))
                              }
                              placeholder={
                                isDosenOrAdmin
                                  ? "Tulis komentar / arahan untuk mahasiswa..."
                                  : "Tulis balasan atau catatan tim..."
                              }
                              className="flex-1 rounded-full border border-slate-200 bg-[#F8FAFC] px-4 py-2 text-xs text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                            />
                            {isDosenOrAdmin && (
                              <select
                                value={reviewDrafts[entry.id] || entry.reviewStatus}
                                onChange={(e) =>
                                  setReviewDrafts((prev) => ({
                                    ...prev,
                                    [entry.id]: e.target.value as
                                      | "PENDING"
                                      | "APPROVED"
                                      | "NEEDS_REVISION",
                                  }))
                                }
                                className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#111318]"
                              >
                                <option value="APPROVED">Setujui</option>
                                <option value="NEEDS_REVISION">Perlu Revisi</option>
                                <option value="PENDING">Menunggu</option>
                              </select>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePostComment(entry.id)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-extrabold text-[#D4FF4F] hover:bg-slate-800 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" /> Kirim
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : activeTab === "ATTENDANCE" ? (
              <div className="space-y-6">
                {/* Form Daftar Hadir (Ketua mengisi seluruh anggota, atau anggota mengisi sendiri) */}
                {isAcceptedMember && user.role === "MAHASISWA" && (
                  <div className="bento-card rounded-3xl p-6 space-y-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#111318] flex items-center gap-2">
                        <CalendarCheck className="w-5 h-5 text-[#0B74DE]" />
                        {project.leaderId === user.id
                          ? "Isi Daftar Hadir Kelompok (Ketua)"
                          : "Isi Daftar Hadir Saya"}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {project.leaderId === user.id
                          ? "Sebagai Ketua Kelompok, Anda dapat langsung mengisi status kehadiran seluruh anggota kelompok per pekan. Absensi akan diverifikasi (Approve) oleh Dosen."
                          : "Catat kehadiranmu per pekan. Absensi akan diverifikasi (Approve) oleh Dosen pengampu."}
                      </p>
                    </div>

                    <form onSubmit={handleSubmitTeamAttendance} className="space-y-4">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Pertemuan Pekan Ke-
                        </label>
                        <select
                          value={attWeek}
                          onChange={(e) => setAttWeek(Number(e.target.value))}
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                        >
                          {Array.from({ length: project.course.totalWeeks || 8 }, (_, i) => i + 1).map(
                            (w) => (
                              <option key={w} value={w}>
                                Pekan ke-{w}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      {project.leaderId === user.id ? (
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-slate-700">
                            Status Kehadiran Anggota Kelompok
                          </label>
                          {project.members
                            .filter((m) => m.status === "ACCEPTED")
                            .map((m) => (
                              <div
                                key={m.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5"
                              >
                                <div>
                                  <div className="text-xs font-extrabold text-[#111318]">
                                    {m.user.fullName}{" "}
                                    {m.role === "KETUA" && (
                                      <span className="ml-1 rounded-full bg-[#D4FF4F] px-2 py-0.5 text-[9px] text-[#111318]">
                                        KETUA
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-500 font-mono">
                                    NIM: {m.user.identifier}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {(["HADIR", "IZIN", "SAKIT"] as const).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() =>
                                        setTeamStatuses((prev) => ({ ...prev, [m.user.id]: st }))
                                      }
                                      className={`rounded-full px-3 py-1 text-[11px] font-extrabold cursor-pointer transition-all ${
                                        (teamStatuses[m.user.id] || "HADIR") === st
                                          ? st === "HADIR"
                                            ? "bg-emerald-600 text-white"
                                            : st === "IZIN"
                                              ? "bg-amber-500 text-white"
                                              : "bg-rose-600 text-white"
                                          : "bg-white border border-slate-200 text-slate-500"
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Status Kehadiran
                          </label>
                          <select
                            value={teamStatuses[user.id] || "HADIR"}
                            onChange={(e) =>
                              setTeamStatuses((prev) => ({
                                ...prev,
                                [user.id]: e.target.value as "HADIR" | "IZIN" | "SAKIT",
                              }))
                            }
                            className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                          >
                            <option value="HADIR">Hadir</option>
                            <option value="IZIN">Izin</option>
                            <option value="SAKIT">Sakit</option>
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Catatan Kegiatan Pertemuan (Opsional)
                        </label>
                        <input
                          value={attNotes}
                          onChange={(e) => setAttNotes(e.target.value)}
                          placeholder="Contoh: Bimbingan progres desain & pembagian modul pekan ini..."
                          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingAtt}
                        className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer disabled:opacity-60"
                      >
                        {submittingAtt
                          ? "Menyimpan..."
                          : project.leaderId === user.id
                            ? "Simpan Daftar Hadir Seluruh Anggota"
                            : "Simpan Daftar Hadir"}
                      </button>
                    </form>
                  </div>
                )}

                {/* Riwayat Daftar Hadir Proyek + Tombol Approve Dosen */}
                <div className="bento-card rounded-3xl p-6 space-y-4">
                  <h2 className="text-lg font-extrabold text-[#111318]">
                    Riwayat Daftar Hadir Tim ({projectAttendances.length})
                  </h2>
                  {projectAttendances.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      Belum ada daftar hadir yang diisi untuk proyek ini.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2.5 pr-3">Pekan</th>
                            <th className="py-2.5 pr-3">Mahasiswa</th>
                            <th className="py-2.5 pr-3">Kehadiran</th>
                            <th className="py-2.5 pr-3">Approval Dosen</th>
                            {isDosenOrAdmin && <th className="py-2.5 text-right">Aksi</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {projectAttendances.map((a) => (
                            <tr key={a.id} className="hover:bg-slate-50">
                              <td className="py-3 pr-3 font-extrabold text-[#0B74DE]">
                                Pekan {a.weekNumber}
                              </td>
                              <td className="py-3 pr-3">
                                <div className="font-bold text-[#111318]">{a.student.fullName}</div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {a.student.identifier}
                                </div>
                              </td>
                              <td className="py-3 pr-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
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
                              {isDosenOrAdmin && (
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
            ) : activeTab === "TARGETS" ? (
              <div className="bento-card rounded-3xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#111318]">
                    Target Capaian Pekanan dari Dosen
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Panduan target dan deliverables yang harus dicapai setiap pekannya ({project.course.totalWeeks} pekan).
                  </p>
                </div>

                {!project.course.weeklyTargets || project.course.weeklyTargets.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    Dosen belum menetapkan target pekanan untuk mata kuliah ini.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {project.course.weeklyTargets.map((tg) => (
                      <div
                        key={tg.id}
                        className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-1"
                      >
                        <span className="inline-block rounded-full bg-[#111318] px-2.5 py-0.5 text-[10px] font-extrabold text-[#D4FF4F]">
                          PEKAN KE-{tg.weekNumber}
                        </span>
                        <h3 className="text-sm font-extrabold text-[#111318]">{tg.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{tg.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bento-card rounded-3xl p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-extrabold text-[#111318]">
                    Smart Link Resource Vault
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Semua link lampiran dari seluruh logbook (Google Drive, Figma, Colab, GitHub, Canva, dll) terkumpul otomatis di sini.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setVaultFilter("ALL")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                      vaultFilter === "ALL"
                        ? "bg-[#111318] text-[#D4FF4F]"
                        : "bg-[#F4F6F9] text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Semua ({resourceVault.length})
                  </button>
                  {uniquePlatforms.map((plat) => {
                    const meta = getPlatformMeta(plat);
                    const count = resourceVault.filter((l) => l.platform === plat).length;
                    return (
                      <button
                        key={plat}
                        onClick={() => setVaultFilter(plat)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                          vaultFilter === plat
                            ? "bg-[#111318] text-[#D4FF4F]"
                            : "bg-[#F4F6F9] text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {meta.name} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredVault.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    Belum ada tautan yang dilampirkan pada proyek ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredVault.map((lk) => (
                      <SmartLinkBadge
                        key={lk.id}
                        url={lk.url}
                        label={lk.label}
                        platform={lk.platform}
                        subtitle={lk.logDate ? formatDateId(lk.logDate) : undefined}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Team Members + Invite by NIM */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bento-card rounded-3xl p-5 space-y-4">
              <h2 className="text-base font-extrabold text-[#111318] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0B74DE]" />
                Anggota Tim ({project.members.length}/{project.course.maxGroupSize || 4})
              </h2>

              <div className="space-y-2.5">
                {project.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#111318] flex items-center gap-1.5">
                        {m.user.fullName}
                        {m.role === "KETUA" && (
                          <span className="rounded-full bg-[#D4FF4F] px-2 py-0.5 text-[9px] font-extrabold text-[#111318]">
                            KETUA
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        NIM: {m.user.identifier}
                      </div>
                      {m.user.phone && (
                        <div className="mt-1">
                          <WhatsAppButton
                            phone={m.user.phone}
                            label="Chat WA"
                            compact
                            prefill={`Halo ${m.user.fullName}, terkait proyek PjBL "${project.title}" (${project.course.code}).`}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            m.status === "ACCEPTED"
                              ? "bg-emerald-50 text-emerald-700"
                              : m.status === "PENDING"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {m.status === "ACCEPTED"
                            ? "Aktif"
                            : m.status === "PENDING"
                              ? "Menunggu"
                              : "Ditolak"}
                        </span>
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-orange-500"
                          title={`Rekor streak di PjBL ini: ${Math.max(m.currentStreak || 0, m.longestStreak || 0)} hari`}
                        >
                          <Flame className="w-3 h-3 fill-current" />{" "}
                          {Math.max(m.currentStreak || 0, m.longestStreak || 0)} hari
                        </span>
                      </div>
                      {isLeader && m.role !== "KETUA" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.id, m.user.fullName)}
                          className="rounded-full p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Keluarkan / Batalkan Undangan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isLeader && project.type === "KELOMPOK" && (
                <form
                  onSubmit={handleInviteMember}
                  className="border-t border-slate-100 pt-4 space-y-2.5"
                >
                  <label className="block text-xs font-extrabold text-[#111318] flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-[#0B74DE]" />
                    Undang Anggota via NIM
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={inviteNim}
                      onChange={(e) => setInviteNim(e.target.value)}
                      placeholder="Masukkan NIM teman..."
                      className="flex-1 rounded-full border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#111318] focus:border-[#0B74DE] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={inviting}
                      className="rounded-full bg-[#D4FF4F] px-4 py-2 text-xs font-extrabold text-[#111318] hover:bg-[#c5f536] cursor-pointer disabled:opacity-50"
                    >
                      Undang
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Anggota yang diundang akan menerima notifikasi undangan di Dashboard mereka.
                  </p>
                </form>
              )}
            </div>

            <ActivityHeatmap
              activityByDate={activityByDate}
              title="Heatmap Logbook Proyek"
              weeks={10}
            />
          </div>
        </div>
      </main>

      {/* Edit Project Modal */}
      <AnimatePresence>
        {showEditModal && (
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
                <h3 className="text-lg font-extrabold text-[#111318]">Edit Informasi Proyek</h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-slate-400 hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleUpdateProject} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2.5">
                  {(["KELOMPOK", "INDIVIDU"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setEditType(t)}
                      className={`rounded-2xl border py-2.5 text-xs font-bold cursor-pointer ${
                        editType === t
                          ? "border-[#0B74DE] bg-sky-50 text-[#0B74DE]"
                          : "border-slate-200 bg-white text-slate-500"
                      }`}
                    >
                      {t === "KELOMPOK" ? "Proyek Kelompok" : "Proyek Individu"}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Judul Proyek</label>
                  <input
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Deskripsi Proyek</label>
                  <textarea
                    required
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#111318]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#D4FF4F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#111318] hover:bg-[#c5f536] cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

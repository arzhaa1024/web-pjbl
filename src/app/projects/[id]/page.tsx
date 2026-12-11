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
} from "lucide-react";
import { Navbar, type NavbarUser } from "@/components/Navbar";
import { SmartLinkBadge } from "@/components/SmartLinkBadge";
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
    dosen: { id: string; fullName: string; identifier: string };
  };
  members: {
    id: string;
    role: "KETUA" | "ANGGOTA";
    status: "PENDING" | "ACCEPTED" | "REJECTED";
    user: {
      id: string;
      fullName: string;
      identifier: string;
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
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"LOGBOOK" | "VAULT">("LOGBOOK");
  const [vaultFilter, setVaultFilter] = useState<string>("ALL");

  // Logbook Form state
  const [title, setTitle] = useState("");
  const [activity, setActivity] = useState("");
  const [progress, setProgress] = useState(0);
  const [draftLinks, setDraftLinks] = useState<{ label: string; url: string }[]>([
    { label: "", url: "" },
  ]);
  const [submittingLog, setSubmittingLog] = useState(false);

  // Invite by NIM state
  const [inviteNim, setInviteNim] = useState("");
  const [inviting, setInviting] = useState(false);

  // Comment drafts per logbookId
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, "PENDING" | "APPROVED" | "NEEDS_REVISION">
  >({});

  // Streak Celebration Modal
  const [streakPopup, setStreakPopup] = useState<{
    currentStreak: number;
    tierLabel: string;
    incremented: boolean;
  } | null>(null);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }

  const loadData = useCallback(async () => {
    try {
      const [meRes, projRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch(`/api/projects/${projectId}`),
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
      setProgress(projData.project.progressPercent || 0);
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

  function exportLogbookCSV() {
    if (!project) return;
    const header = ["Tanggal", "Penulis", "NIM", "Judul Kegiatan", "Progress (%)", "Status Review", "Deskripsi", "Tautan Lampiran"];
    const rows = project.logbooks.map((l) => [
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
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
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
    <div className="min-h-screen pb-20">
      <Navbar user={user} />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed right-5 top-20 z-50 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl ${
              toast.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
                : "border-rose-500/40 bg-rose-950/90 text-rose-200"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="glass-card relative max-w-sm w-full rounded-3xl p-8 text-center border-[#D4AF37]/50"
            >
              <motion.div
                animate={{
                  scale: [1, 1.25, 0.95, 1.18, 1],
                  rotate: [-5, 5, -3, 3, 0],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-orange-600/30 via-amber-500/30 to-[#F3D98B]/30 border border-amber-400/50 shadow-[0_0_50px_rgba(245,158,11,0.45)]"
              >
                <Flame className="w-14 h-14 text-amber-400 fill-amber-400" />
              </motion.div>
              <div className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/20 px-3 py-1 text-xs font-bold text-[#F3D98B]">
                <Sparkles className="w-3.5 h-3.5" />
                {streakPopup.tierLabel}
              </div>
              <h3 className="mt-3 text-3xl font-extrabold text-white">
                {streakPopup.currentStreak} Hari Streak!
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                {streakPopup.incremented
                  ? "Luar biasa! Logbook harianmu berhasil menyalakan api streak hari ini. Pertahankan konsistensi besok!"
                  : "Logbook baru tersimpan! Api streak hari ini tetap menyala kuat."}
              </p>
              <button
                onClick={() => setStreakPopup(null)}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] py-3 text-sm font-extrabold text-[#050914] cursor-pointer"
              >
                Lanjutkan Proyek
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        {/* Back button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#F3D98B] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>

        {/* Project Hero Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-2.5 py-1 text-xs font-bold text-[#F3D98B]">
                  {project.course.code} — {project.course.name}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-300">
                  {project.type === "KELOMPOK" ? "Proyek Kelompok" : "Proyek Individu"}
                </span>
                <span className="text-xs text-slate-400">
                  Jadwal: {project.course.scheduleDay}, {project.course.scheduleTime}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{project.title}</h1>
              <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
              <p className="text-xs text-slate-400">
                Dosen Pengampu:{" "}
                <span className="font-semibold text-[#F3D98B]">
                  {project.course.dosen.fullName}
                </span>{" "}
                (NIP: {project.course.dosen.identifier})
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-[230px]">
              <div className="rounded-2xl border border-white/10 bg-[#060B19]/70 p-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Total Progress</span>
                  <span className="text-base font-extrabold text-[#F3D98B]">
                    {project.progressPercent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F3D98B] transition-all duration-500"
                    style={{ width: `${project.progressPercent}%` }}
                  />
                </div>
              </div>
              <button
                onClick={exportLogbookCSV}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2.5 text-xs font-bold text-[#F3D98B] hover:bg-[#D4AF37]/20 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Logbook (CSV)
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Content: Tabs (Logbook & Resource Vault) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <button
                onClick={() => setActiveTab("LOGBOOK")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "LOGBOOK"
                    ? "bg-[#D4AF37]/20 text-[#F3D98B] border border-[#D4AF37]/45"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <BookText className="w-4 h-4" />
                Logbook Harian ({project.logbooks.length})
              </button>
              <button
                onClick={() => setActiveTab("VAULT")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
                  activeTab === "VAULT"
                    ? "bg-[#D4AF37]/20 text-[#F3D98B] border border-[#D4AF37]/45"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <FolderGit2 className="w-4 h-4" />
                Smart Resource Vault ({resourceVault.length})
              </button>
            </div>

            {activeTab === "LOGBOOK" ? (
              <div className="space-y-6">
                {/* New Logbook Form (for Accepted Mahasiswa Members) */}
                {isAcceptedMember && user.role === "MAHASISWA" && (
                  <div className="glass-card rounded-3xl p-6 border-[#D4AF37]/30">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                          <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
                          Catat Progress Logbook Hari Ini
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Lampirkan link Google Drive, Figma, Google Colab, GitHub, Canva, atau link lainnya.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmitLogbook} className="space-y-4">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-300">
                          Judul Kegiatan / Progress
                        </label>
                        <input
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Contoh: Finalisasi Prototipe Figma & Training Model Colab"
                          className="w-full rounded-xl border border-white/10 bg-[#060B19]/80 px-4 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-300">
                          Detail Aktivitas & Hasil yang Dicapai
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={activity}
                          onChange={(e) => setActivity(e.target.value)}
                          placeholder="Jelaskan apa yang dikerjakan hari ini, kendala, dan rencana selanjutnya..."
                          className="w-full rounded-xl border border-white/10 bg-[#060B19]/80 px-4 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-300">
                          <span>Update Persentase Progress Proyek</span>
                          <span className="text-[#F3D98B] font-extrabold">{progress}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={progress}
                          onChange={(e) => setProgress(Number(e.target.value))}
                          className="w-full accent-[#D4AF37]"
                        />
                      </div>

                      {/* Multi-Link Builder with Live Smart Platform Detector */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <Link2 className="w-4 h-4 text-[#D4AF37]" />
                            Lampiran Tautan (Drive, Figma, Colab, GitHub, Canva, dll)
                          </label>
                          <button
                            type="button"
                            onClick={addLinkRow}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#F3D98B] hover:bg-white/15 cursor-pointer"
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
                              className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#060B19]/50 p-3 sm:grid-cols-12 sm:items-center"
                            >
                              <input
                                value={row.label}
                                onChange={(e) => updateLinkRow(idx, "label", e.target.value)}
                                placeholder="Label (mis: Desain Figma / Folder Drive)"
                                className="sm:col-span-4 rounded-lg border border-white/10 bg-[#0A1128] px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                              />
                              <input
                                value={row.url}
                                onChange={(e) => updateLinkRow(idx, "url", e.target.value)}
                                placeholder="https://drive.google.com/... atau https://figma.com/..."
                                className="sm:col-span-6 rounded-lg border border-white/10 bg-[#0A1128] px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                              />
                              <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                                {detected && (
                                  <span
                                    className={`rounded-md px-2 py-1 text-[10px] font-bold ${detected.badgeBg} ${detected.badgeText}`}
                                  >
                                    {detected.shortTag}
                                  </span>
                                )}
                                {draftLinks.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeLinkRow(idx)}
                                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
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
                        className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#B8860B] py-3 text-sm font-extrabold text-[#050914] shadow-lg shadow-[#D4AF37]/20 hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer"
                      >
                        {submittingLog ? "Menyimpan Logbook..." : "Kirim Logbook & Nyalakan Api Streak"}
                      </button>
                    </form>
                  </div>
                )}

                {/* Logbook Entries Timeline */}
                <div className="space-y-4">
                  {project.logbooks.length === 0 ? (
                    <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
                      Belum ada entri logbook pada proyek ini.
                    </div>
                  ) : (
                    project.logbooks.map((entry) => (
                      <div key={entry.id} className="glass-card rounded-2xl p-5 space-y-4">
                        {/* Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#F3D98B]">
                                {entry.author.fullName}
                              </span>
                              <span className="text-slate-500">({entry.author.identifier})</span>
                              <span className="text-slate-500">•</span>
                              <span className="text-slate-400">{formatDateId(entry.logDate)}</span>
                              <span className="rounded-md bg-white/10 px-2 py-0.5 font-bold text-white">
                                Progress {entry.progress}%
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-base font-extrabold text-white">
                              {entry.title}
                            </h3>
                          </div>

                          {/* Review Status Badge */}
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              entry.reviewStatus === "APPROVED"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35"
                                : entry.reviewStatus === "NEEDS_REVISION"
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/35"
                                  : "bg-amber-500/15 text-amber-200 border border-amber-500/30"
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
                        </div>

                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                          {entry.activity}
                        </p>

                        {/* Attached Smart Links */}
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

                        {/* Comments Section (Dosen Feedback & Discussion) */}
                        <div className="border-t border-white/10 pt-4 space-y-3">
                          <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
                            Komentar & Feedback ({entry.comments.length})
                          </div>

                          {entry.comments.map((c) => (
                            <div
                              key={c.id}
                              className={`rounded-xl border p-3 text-xs ${
                                c.author.role === "DOSEN" || c.author.role === "SUPER_ADMIN"
                                  ? "border-[#D4AF37]/35 bg-[#D4AF37]/10"
                                  : "border-white/10 bg-white/[0.03]"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-white flex items-center gap-1.5">
                                  {c.author.fullName}
                                  {c.author.role === "DOSEN" && (
                                    <span className="rounded bg-[#D4AF37] px-1.5 py-0.5 text-[9px] font-extrabold text-[#050914]">
                                      DOSEN
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {formatDateId(c.createdAt)}
                                </span>
                              </div>
                              <p className="text-slate-200 leading-relaxed">{c.content}</p>
                            </div>
                          ))}

                          {/* Add Comment Input */}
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
                              className="flex-1 rounded-xl border border-white/10 bg-[#060B19]/80 px-3.5 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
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
                                className="rounded-xl border border-white/10 bg-[#060B19] px-3 py-2 text-xs text-[#F3D98B] font-semibold"
                              >
                                <option value="APPROVED">Setujui</option>
                                <option value="NEEDS_REVISION">Perlu Revisi</option>
                                <option value="PENDING">Menunggu</option>
                              </select>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePostComment(entry.id)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-extrabold text-[#050914] hover:brightness-110 cursor-pointer"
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
            ) : (
              /* TAB 2: SMART LINK RESOURCE VAULT */
              <div className="glass-card rounded-3xl p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Smart Link Resource Vault
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Semua link lampiran dari seluruh logbook (Google Drive, Figma, Colab, GitHub, Canva, dll) terkumpul otomatis di sini.
                  </p>
                </div>

                {/* Filter Chips */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setVaultFilter("ALL")}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      vaultFilter === "ALL"
                        ? "bg-[#D4AF37] text-[#050914]"
                        : "bg-white/10 text-slate-300 hover:bg-white/15"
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
                        className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                          vaultFilter === plat
                            ? "bg-[#D4AF37] text-[#050914]"
                            : "bg-white/10 text-slate-300 hover:bg-white/15"
                        }`}
                      >
                        {meta.name} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredVault.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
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
            <div className="glass-card rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#D4AF37]" />
                  Anggota Tim ({project.members.length})
                </h2>
              </div>

              <div className="space-y-2.5">
                {project.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        {m.user.fullName}
                        {m.role === "KETUA" && (
                          <span className="rounded bg-[#D4AF37]/20 px-1.5 py-0.5 text-[9px] font-extrabold text-[#F3D98B]">
                            KETUA
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        NIM: {m.user.identifier}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          m.status === "ACCEPTED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : m.status === "PENDING"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {m.status === "ACCEPTED"
                          ? "Aktif"
                          : m.status === "PENDING"
                            ? "Menunggu"
                            : "Ditolak"}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-400">
                        <Flame className="w-3 h-3 fill-current" /> {m.user.currentStreak} hari
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Invite Member via NIM (Only for Ketua Kelompok on KELOMPOK project) */}
              {isLeader && project.type === "KELOMPOK" && (
                <form
                  onSubmit={handleInviteMember}
                  className="border-t border-white/10 pt-4 space-y-2.5"
                >
                  <label className="block text-xs font-bold text-[#F3D98B] flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4" />
                    Undang Anggota via NIM
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={inviteNim}
                      onChange={(e) => setInviteNim(e.target.value)}
                      placeholder="Masukkan NIM teman..."
                      className="flex-1 rounded-xl border border-white/10 bg-[#060B19] px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={inviting}
                      className="rounded-xl bg-[#D4AF37] px-3.5 py-2 text-xs font-extrabold text-[#050914] hover:brightness-110 cursor-pointer disabled:opacity-50"
                    >
                      Undang
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Anggota yang diundang akan menerima notifikasi undangan di Dashboard mereka.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

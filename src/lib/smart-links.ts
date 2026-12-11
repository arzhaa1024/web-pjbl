export type LinkPlatform =
  | "GOOGLE_DRIVE"
  | "FIGMA"
  | "GOOGLE_COLAB"
  | "GITHUB"
  | "CANVA"
  | "NOTION"
  | "YOUTUBE"
  | "GOOGLE_DOCS"
  | "GOOGLE_SHEETS"
  | "GOOGLE_SLIDES"
  | "LIVE_DEMO"
  | "TRELLO"
  | "MIRO"
  | "KAGGLE"
  | "OTHER";

export interface PlatformMeta {
  id: LinkPlatform;
  name: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  shortTag: string;
}

export const PLATFORM_META: Record<LinkPlatform, PlatformMeta> = {
  GOOGLE_DRIVE: {
    id: "GOOGLE_DRIVE",
    name: "Google Drive",
    badgeBg: "bg-emerald-500/15",
    badgeText: "text-emerald-300",
    borderColor: "border-emerald-500/30",
    shortTag: "Drive",
  },
  FIGMA: {
    id: "FIGMA",
    name: "Figma",
    badgeBg: "bg-fuchsia-500/15",
    badgeText: "text-fuchsia-300",
    borderColor: "border-fuchsia-500/30",
    shortTag: "Figma",
  },
  GOOGLE_COLAB: {
    id: "GOOGLE_COLAB",
    name: "Google Colab",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-300",
    borderColor: "border-amber-500/30",
    shortTag: "Colab",
  },
  GITHUB: {
    id: "GITHUB",
    name: "GitHub",
    badgeBg: "bg-slate-400/15",
    badgeText: "text-slate-200",
    borderColor: "border-slate-400/30",
    shortTag: "GitHub",
  },
  CANVA: {
    id: "CANVA",
    name: "Canva",
    badgeBg: "bg-cyan-500/15",
    badgeText: "text-cyan-300",
    borderColor: "border-cyan-500/30",
    shortTag: "Canva",
  },
  NOTION: {
    id: "NOTION",
    name: "Notion",
    badgeBg: "bg-zinc-400/15",
    badgeText: "text-zinc-200",
    borderColor: "border-zinc-400/30",
    shortTag: "Notion",
  },
  YOUTUBE: {
    id: "YOUTUBE",
    name: "YouTube",
    badgeBg: "bg-red-500/15",
    badgeText: "text-red-300",
    borderColor: "border-red-500/30",
    shortTag: "YouTube",
  },
  GOOGLE_DOCS: {
    id: "GOOGLE_DOCS",
    name: "Google Docs",
    badgeBg: "bg-blue-500/15",
    badgeText: "text-blue-300",
    borderColor: "border-blue-500/30",
    shortTag: "Docs",
  },
  GOOGLE_SHEETS: {
    id: "GOOGLE_SHEETS",
    name: "Google Sheets",
    badgeBg: "bg-green-500/15",
    badgeText: "text-green-300",
    borderColor: "border-green-500/30",
    shortTag: "Sheets",
  },
  GOOGLE_SLIDES: {
    id: "GOOGLE_SLIDES",
    name: "Google Slides",
    badgeBg: "bg-yellow-500/15",
    badgeText: "text-yellow-300",
    borderColor: "border-yellow-500/30",
    shortTag: "Slides",
  },
  LIVE_DEMO: {
    id: "LIVE_DEMO",
    name: "Live Demo",
    badgeBg: "bg-indigo-500/15",
    badgeText: "text-indigo-300",
    borderColor: "border-indigo-500/30",
    shortTag: "Demo",
  },
  TRELLO: {
    id: "TRELLO",
    name: "Trello / Jira",
    badgeBg: "bg-sky-500/15",
    badgeText: "text-sky-300",
    borderColor: "border-sky-500/30",
    shortTag: "Board",
  },
  MIRO: {
    id: "MIRO",
    name: "Miro",
    badgeBg: "bg-yellow-400/15",
    badgeText: "text-yellow-200",
    borderColor: "border-yellow-400/30",
    shortTag: "Miro",
  },
  KAGGLE: {
    id: "KAGGLE",
    name: "Kaggle",
    badgeBg: "bg-teal-500/15",
    badgeText: "text-teal-300",
    borderColor: "border-teal-500/30",
    shortTag: "Kaggle",
  },
  OTHER: {
    id: "OTHER",
    name: "Tautan Lain",
    badgeBg: "bg-[#D4AF37]/15",
    badgeText: "text-[#F3D98B]",
    borderColor: "border-[#D4AF37]/30",
    shortTag: "Link",
  },
};

export function detectLinkPlatform(rawUrl: string): LinkPlatform {
  const url = rawUrl.trim().toLowerCase();
  if (url.includes("colab.research.google.com")) return "GOOGLE_COLAB";
  if (url.includes("drive.google.com")) return "GOOGLE_DRIVE";
  if (url.includes("docs.google.com/spreadsheets")) return "GOOGLE_SHEETS";
  if (url.includes("docs.google.com/presentation")) return "GOOGLE_SLIDES";
  if (url.includes("docs.google.com")) return "GOOGLE_DOCS";
  if (url.includes("figma.com")) return "FIGMA";
  if (url.includes("github.com") || url.includes("gitlab.com")) return "GITHUB";
  if (url.includes("canva.com")) return "CANVA";
  if (url.includes("notion.so") || url.includes("notion.site")) return "NOTION";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "YOUTUBE";
  if (url.includes("trello.com") || url.includes("atlassian.net")) return "TRELLO";
  if (url.includes("miro.com")) return "MIRO";
  if (url.includes("kaggle.com")) return "KAGGLE";
  if (
    url.includes("vercel.app") ||
    url.includes("netlify.app") ||
    url.includes("railway.app") ||
    url.includes("render.com") ||
    url.includes("pages.dev")
  ) {
    return "LIVE_DEMO";
  }
  return "OTHER";
}

export function getPlatformMeta(platform: string): PlatformMeta {
  return PLATFORM_META[(platform as LinkPlatform) || "OTHER"] ?? PLATFORM_META.OTHER;
}

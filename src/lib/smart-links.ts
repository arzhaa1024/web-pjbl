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
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
    borderColor: "border-emerald-200",
    shortTag: "Drive",
  },
  FIGMA: {
    id: "FIGMA",
    name: "Figma",
    badgeBg: "bg-fuchsia-50",
    badgeText: "text-fuchsia-700",
    borderColor: "border-fuchsia-200",
    shortTag: "Figma",
  },
  GOOGLE_COLAB: {
    id: "GOOGLE_COLAB",
    name: "Google Colab",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
    borderColor: "border-amber-200",
    shortTag: "Colab",
  },
  GITHUB: {
    id: "GITHUB",
    name: "GitHub",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-800",
    borderColor: "border-slate-200",
    shortTag: "GitHub",
  },
  CANVA: {
    id: "CANVA",
    name: "Canva",
    badgeBg: "bg-cyan-50",
    badgeText: "text-cyan-700",
    borderColor: "border-cyan-200",
    shortTag: "Canva",
  },
  NOTION: {
    id: "NOTION",
    name: "Notion",
    badgeBg: "bg-zinc-100",
    badgeText: "text-zinc-800",
    borderColor: "border-zinc-200",
    shortTag: "Notion",
  },
  YOUTUBE: {
    id: "YOUTUBE",
    name: "YouTube",
    badgeBg: "bg-red-50",
    badgeText: "text-red-700",
    borderColor: "border-red-200",
    shortTag: "YouTube",
  },
  GOOGLE_DOCS: {
    id: "GOOGLE_DOCS",
    name: "Google Docs",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
    borderColor: "border-blue-200",
    shortTag: "Docs",
  },
  GOOGLE_SHEETS: {
    id: "GOOGLE_SHEETS",
    name: "Google Sheets",
    badgeBg: "bg-green-50",
    badgeText: "text-green-700",
    borderColor: "border-green-200",
    shortTag: "Sheets",
  },
  GOOGLE_SLIDES: {
    id: "GOOGLE_SLIDES",
    name: "Google Slides",
    badgeBg: "bg-yellow-50",
    badgeText: "text-yellow-700",
    borderColor: "border-yellow-200",
    shortTag: "Slides",
  },
  LIVE_DEMO: {
    id: "LIVE_DEMO",
    name: "Live Demo",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    borderColor: "border-indigo-200",
    shortTag: "Demo",
  },
  TRELLO: {
    id: "TRELLO",
    name: "Trello / Jira",
    badgeBg: "bg-sky-50",
    badgeText: "text-sky-700",
    borderColor: "border-sky-200",
    shortTag: "Board",
  },
  MIRO: {
    id: "MIRO",
    name: "Miro",
    badgeBg: "bg-yellow-50",
    badgeText: "text-yellow-800",
    borderColor: "border-yellow-200",
    shortTag: "Miro",
  },
  KAGGLE: {
    id: "KAGGLE",
    name: "Kaggle",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
    borderColor: "border-teal-200",
    shortTag: "Kaggle",
  },
  OTHER: {
    id: "OTHER",
    name: "Tautan Lain",
    badgeBg: "bg-[#F4F6F9]",
    badgeText: "text-[#0B74DE]",
    borderColor: "border-slate-200",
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

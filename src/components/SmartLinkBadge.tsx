"use client";

import { ExternalLink, FolderKanban, Figma, Code2, FileText, Video, Globe, Palette } from "lucide-react";
import { getPlatformMeta } from "@/lib/smart-links";

interface SmartLinkBadgeProps {
  url: string;
  label: string;
  platform: string;
  subtitle?: string;
}

function PlatformIcon({ platform }: { platform: string }) {
  switch (platform) {
    case "FIGMA":
      return <Figma className="w-3.5 h-3.5" />;
    case "GITHUB":
    case "GOOGLE_COLAB":
    case "KAGGLE":
      return <Code2 className="w-3.5 h-3.5" />;
    case "GOOGLE_DRIVE":
    case "TRELLO":
      return <FolderKanban className="w-3.5 h-3.5" />;
    case "CANVA":
    case "MIRO":
      return <Palette className="w-3.5 h-3.5" />;
    case "YOUTUBE":
      return <Video className="w-3.5 h-3.5" />;
    case "GOOGLE_DOCS":
    case "GOOGLE_SHEETS":
    case "GOOGLE_SLIDES":
    case "NOTION":
      return <FileText className="w-3.5 h-3.5" />;
    default:
      return <Globe className="w-3.5 h-3.5" />;
  }
}

export function SmartLinkBadge({ url, label, platform, subtitle }: SmartLinkBadgeProps) {
  const meta = getPlatformMeta(platform);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all hover:-translate-y-0.5 hover:brightness-110 ${meta.badgeBg} ${meta.badgeText} ${meta.borderColor}`}
    >
      <PlatformIcon platform={meta.id} />
      <div className="flex flex-col text-left">
        <span className="font-semibold text-white/95 line-clamp-1">{label}</span>
        <span className="text-[10px] opacity-80">
          {meta.name}
          {subtitle ? ` • ${subtitle}` : ""}
        </span>
      </div>
      <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-60 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}

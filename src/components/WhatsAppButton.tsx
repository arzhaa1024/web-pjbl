"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone?: string | null;
  label?: string;
  prefill?: string;
  compact?: boolean;
  darkBg?: boolean;
}

export function WhatsAppButton({
  phone,
  label = "WhatsApp",
  prefill,
  compact = false,
  darkBg = false,
}: WhatsAppButtonProps) {
  if (!phone || phone.replace(/\D/g, "").length < 8) return null;

  const href = buildWhatsAppUrl(phone, prefill);

  if (compact) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={`Hubungi via WhatsApp (${phone})`}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold transition-all hover:scale-105 ${
          darkBg
            ? "bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 hover:bg-emerald-500 hover:text-white"
            : "bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white"
        }`}
      >
        <MessageCircle className="w-3 h-3 fill-current" />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`Hubungi via WhatsApp (${phone})`}
      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-600 transition-all"
    >
      <MessageCircle className="w-3.5 h-3.5 fill-current" />
      <span>{label}</span>
    </a>
  );
}

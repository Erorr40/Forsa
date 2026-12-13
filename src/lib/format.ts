import type { AppLanguage } from "../types/index.ts";

function parseCalendarDate(iso: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]) - 1;
    const day = Number(dateOnly[3]);
    return new Date(year, month, day);
  }
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDate(iso: string, lang: AppLanguage = "en"): string {
  const d = parseCalendarDate(iso);
  if (!d) return iso;
  return d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string, lang: AppLanguage = "en"): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(lang === "ar" ? "ar-EG" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function daysUntil(iso: string, now: Date = new Date()): number {
  const target = parseCalendarDate(iso);
  if (!target) return 0;
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = targetDay.getTime() - today.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function deadlineLabel(
  iso: string,
  now?: Date,
  lang: AppLanguage = "en"
): { text: string; urgent: boolean; closed: boolean } {
  const days = daysUntil(iso, now);
  if (lang === "ar") {
    if (days < 0) return { text: "مغلق", urgent: false, closed: true };
    if (days === 0) return { text: "اليوم", urgent: true, closed: false };
    if (days === 1) return { text: "غدًا", urgent: true, closed: false };
    if (days <= 7) return { text: `متبقي ${days} أيام`, urgent: true, closed: false };
    return { text: `متبقي ${days} يوم`, urgent: false, closed: false };
  }
  if (days < 0) return { text: "Closed", urgent: false, closed: true };
  if (days === 0) return { text: "Today", urgent: true, closed: false };
  if (days === 1) return { text: "Tomorrow", urgent: true, closed: false };
  if (days <= 7) return { text: `${days} days left`, urgent: true, closed: false };
  return { text: `${days} days left`, urgent: false, closed: false };
}

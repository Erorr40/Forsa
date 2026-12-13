import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  X,
} from "lucide-react";
import { formatDateTime } from "../lib/format";
import { useApp } from "../context/AppContext";
import type { I18nKey } from "../lib/i18n";
import type { NotificationItem } from "../types/index.ts";

interface TypeTheme {
  label: I18nKey;
  Icon: typeof Bell;
  iconBg: string;
  iconText: string;
  badgeBg: string;
  glow: string;
  bar: string;
}

const TYPE_THEME: Record<NotificationItem["type"], TypeTheme> = {
  "new-opportunity": {
    label: "notif.newOpportunity",
    Icon: Sparkles,
    iconBg: "bg-brand/15 ring-1 ring-brand/40",
    iconText: "text-brand",
    badgeBg: "bg-brand/15 text-brand border-brand/30",
    glow: "from-brand/25 via-brand/5 to-transparent",
    bar: "from-brand via-rose-500 to-amber-500",
  },
  deadline: {
    label: "notif.deadline",
    Icon: CalendarClock,
    iconBg: "bg-amber-500/15 ring-1 ring-amber-500/40",
    iconText: "text-amber-400",
    badgeBg: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    glow: "from-amber-500/20 via-amber-500/5 to-transparent",
    bar: "from-amber-400 via-orange-500 to-brand",
  },
  application: {
    label: "notif.application",
    Icon: FileText,
    iconBg: "bg-emerald-500/15 ring-1 ring-emerald-500/40",
    iconText: "text-emerald-400",
    badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    glow: "from-emerald-500/20 via-emerald-500/5 to-transparent",
    bar: "from-emerald-400 via-teal-400 to-sky-500",
  },
  general: {
    label: "notif.general",
    Icon: Bell,
    iconBg: "bg-violet-500/15 ring-1 ring-violet-500/40",
    iconText: "text-violet-400",
    badgeBg: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    glow: "from-violet-500/20 via-violet-500/5 to-transparent",
    bar: "from-violet-400 via-fuchsia-500 to-brand",
  },
};

export default function NotificationModal({
  notification,
  onClose,
}: {
  notification: NotificationItem | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { t, language, isArabic } = useApp();
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (!notification) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [notification, onClose]);

  if (!notification) return null;

  const theme = TYPE_THEME[notification.type] ?? TYPE_THEME.general;
  const Icon = theme.Icon;

  function handleOpenLink() {
    if (!notification?.link) return;
    const target = notification.link;
    onClose();
    navigate(target);
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-backdropFade"
      />

      {/* Centered Animated Card */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#15151C] shadow-[0_24px_80px_rgba(0,0,0,0.75)] animate-modalPop">
        {/* Top gradient accent bar */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${theme.bar}`} />

        {/* Subtle ambient radial glow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-b ${theme.glow} blur-3xl`}
        />

        <div className="relative p-6 sm:p-8">
          {/* Top row: icon + badge + close */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${theme.iconBg} ${theme.iconText} shadow-lg`}
                >
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeBg}`}
                >
                  {t(theme.label)}
                </span>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-content-muted">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDateTime(notification.date, language)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t("notif.close")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-content-muted hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="mt-6 space-y-3">
            <h2
              id="notif-modal-title"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug"
            >
              {notification.title}
            </h2>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5">
              <p className="text-sm sm:text-[15px] leading-relaxed text-content whitespace-pre-line">
                {notification.message}
              </p>
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400/90 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t("notif.markedRead")}
            </span>

            <div className="flex items-center gap-2.5 ms-auto">
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost px-4 py-2 text-xs sm:text-sm min-h-[40px]"
              >
                {t("common.close")}
              </button>
              {notification.link && (
                <button
                  type="button"
                  onClick={handleOpenLink}
                  className="btn-primary px-5 py-2 text-xs sm:text-sm min-h-[40px]"
                >
                  {t("notif.openDetails")}
                  <ForwardArrow className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

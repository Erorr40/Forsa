import { Link } from "react-router-dom";
import { Bell, CalendarClock, FileText, Sparkles, CheckCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { formatDateTime } from "../lib/format";
import type { NotificationItem } from "../types/index.ts";

const typeIcon: Record<string, typeof Bell> = {
  "new-opportunity": Sparkles,
  deadline: CalendarClock,
  application: FileText,
  general: Bell,
};

export default function NotificationDropdown({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (notification: NotificationItem) => void;
}) {
  const { notifications, markRead, markAllRead, unreadCount, t, language } = useApp();
  const { isAuthenticated } = useAuth();
  const sorted = [...notifications].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <div
      role="dialog"
      aria-label={t("nav.notifications")}
      className="fixed inset-x-3 top-[68px] sm:inset-x-auto sm:top-auto sm:absolute sm:end-0 sm:mt-2 sm:w-96 rounded-2xl border border-white/15 bg-[#16161D] shadow-2xl overflow-hidden origin-top-right z-[60]"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">{t("nav.notifications")}</span>
          {unreadCount > 0 && (
            <span className="badge bg-brand/15 text-brand">{unreadCount} {t("nav.newCount")}</span>
          )}
        </div>
        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-content-muted hover:text-brand disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          {t("nav.markAllRead")}
        </button>
      </div>

      <div className="max-h-80 sm:max-h-96 overflow-y-auto no-scrollbar">
        {sorted.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-content-muted">{t("nav.noNotifications")}</p>
        )}
        {sorted.map((n) => {
          const Icon = typeIcon[n.type] ?? Bell;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markRead(n.id);
                onSelect(n);
                onClose();
              }}
              className={`w-full text-start flex gap-3 border-b border-white/[0.06] px-4 py-3 transition-colors hover:bg-ink-soft ${
                n.read ? "" : "bg-brand/[0.06]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  n.read ? "bg-ink-soft text-content-muted" : "bg-brand/15 text-brand"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-content line-clamp-2">{n.title}</p>
                <p className="text-xs text-content-muted line-clamp-2 mt-0.5">{n.message}</p>
                <p className="text-[11px] text-content-muted/80 mt-1">{formatDateTime(n.date, language)}</p>
              </div>
              {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />}
            </button>
          );
        })}
      </div>

      <Link
        to={isAuthenticated ? "/journey" : "/auth?mode=login&redirect=%2Fjourney"}
        onClick={onClose}
        className="block border-t border-white/[0.08] px-4 py-3 text-center text-xs font-medium text-content-muted hover:text-brand transition-colors"
      >
        {isAuthenticated ? t("nav.viewAllJourney") : t("nav.signInJourney")}
      </Link>
    </div>
  );
}

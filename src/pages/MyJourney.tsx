import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Bookmark,
  School,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCheck,
  Trash2,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { deadlineLabel, formatDate } from "../lib/format";
import { localizeApplicationStatus } from "../lib/i18n";
import NotificationModal from "../components/NotificationModal";
import type { Application, NotificationItem } from "../types/index.ts";

type StatusFilter = "All" | Application["status"];

const statusStyle: Record<Application["status"], string> = {
  Pending: "bg-amber-500/15 text-amber-400",
  Accepted: "bg-emerald-500/15 text-emerald-400",
  Rejected: "bg-brand/15 text-brand",
};

const statusIcon: Record<Application["status"], typeof Clock> = {
  Pending: Clock,
  Accepted: CheckCircle2,
  Rejected: XCircle,
};

export default function MyJourney() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);
  const {
    opportunities,
    applications,
    withdrawApplication,
    savedOpportunities,
    savedSchools,
    savedUniversities,
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    t,
    language,
    isArabic,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  const filteredApps = useMemo(() => {
    if (statusFilter === "All") return applications;
    return applications.filter((a) => a.status === statusFilter);
  }, [applications, statusFilter]);

  const upcomingDeadlines = useMemo(
    () =>
      [...opportunities]
        .filter((o) => !deadlineLabel(o.deadline, undefined, language).closed)
        .sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline))
        .slice(0, 4),
    []
  );

  const stats = [
    { label: t("journey.applications"), value: applications.length, icon: FolderKanban, to: "#applications" },
    { label: t("journey.savedOpportunities"), value: savedOpportunities.length, icon: Bookmark, to: "/saved" },
    { label: t("journey.savedSchools"), value: savedSchools.length, icon: School, to: "/saved" },
    { label: t("journey.savedUniversities"), value: savedUniversities.length, icon: Building2, to: "/saved" },
  ];

  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold">{t("journey.title")}</h1>
        <p className="mt-1 text-content-muted">
          {user
            ? t("journey.welcome", { name: user.fullName.split(" ")[0] })
            : t("journey.subtitle")}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((s) =>
          s.to.startsWith("#") ? (
            <a key={s.label} href={s.to} className="card card-hover p-5 block">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-3xl font-extrabold">{s.value}</span>
              </div>
              <p className="mt-3 text-sm text-content-muted">{s.label}</p>
            </a>
          ) : (
            <Link key={s.label} to={s.to} className="card card-hover p-5 block">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-3xl font-extrabold">{s.value}</span>
              </div>
              <p className="mt-3 text-sm text-content-muted">{s.label}</p>
            </Link>
          )
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Applications */}
        <div id="applications" className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold">{t("journey.myApplications")}</h2>
            <Link to="/explore" className="text-sm text-brand hover:underline flex items-center gap-1">
              {t("journey.findMore")} <ForwardArrow className="h-4 w-4" />
            </Link>
          </div>

          {applications.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={t("journey.filterByStatus")}>
              {(["All", "Pending", "Accepted", "Rejected"] as StatusFilter[]).map((st) => {
                const count =
                  st === "All"
                    ? applications.length
                    : applications.filter((a) => a.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`chip ${statusFilter === st ? "chip-active" : ""}`}
                  >
                    {st === "All" ? t("common.all") : localizeApplicationStatus(st, language)} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {filteredApps.length === 0 ? (
            <div className="card p-8 text-center text-content-muted">
              {applications.length === 0 ? (
                <>
                  {t("journey.noApplications")}{" "}
                  <Link to="/explore" className="text-brand hover:underline font-medium">
                    {t("journey.browseOpportunities")}
                  </Link>{" "}
                  {t("journey.toSubmit")}
                </>
              ) : (
                t("journey.noStatus", {
                  status: localizeApplicationStatus(statusFilter === "All" ? "Pending" : statusFilter, language).toLowerCase(),
                })
              )}
            </div>
          ) : (
            <div className="card divide-y divide-ink-border overflow-hidden">
              {filteredApps.map((a) => {
                const Icon = statusIcon[a.status] ?? Clock;
                return (
                  <div
                    key={a.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 p-4 hover:bg-ink-soft/60 transition-colors"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${statusStyle[a.status]}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/opportunity/${a.opportunityId}`}
                        className="font-medium hover:text-brand transition-colors block truncate"
                      >
                        {a.opportunityTitle}
                      </Link>
                      <p className="text-xs text-content-muted">{t("journey.appliedOn", { date: formatDate(a.appliedDate, language) })}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`badge ${statusStyle[a.status]}`}>{localizeApplicationStatus(a.status, language)}</span>
                      {a.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => {
                            withdrawApplication(a.id);
                            showToast(t("journey.withdrawToast", { title: a.opportunityTitle }), "info");
                          }}
                          aria-label={t("journey.withdrawAria", { title: a.opportunityTitle })}
                          title={t("journey.withdraw")}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:text-red-400 hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upcoming deadlines */}
          <div className="flex items-center gap-2 mt-8 mb-4">
            <CalendarClock className="h-5 w-5 text-brand" />
            <h2 className="text-xl font-bold">{t("journey.upcoming")}</h2>
          </div>
          <div className="card divide-y divide-ink-border overflow-hidden">
            {upcomingDeadlines.map((o) => {
              const dl = deadlineLabel(o.deadline, undefined, language);
              return (
                <Link
                  key={o.id}
                  to={`/opportunity/${o.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-ink-soft transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{o.title}</p>
                    <p className="text-xs text-content-muted">
                      {o.categoryLabel} · {o.location}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-medium shrink-0 ${
                      dl.urgent ? "text-brand" : "text-content-muted"
                    }`}
                  >
                    {dl.text}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar: notifications + quick links */}
        <div className="space-y-6">
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-brand" />
                <h2 className="font-semibold">{t("journey.notifications")}</h2>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-xs text-content-muted hover:text-brand transition-colors"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> {t("journey.readAll")}
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-sm text-content-muted">{t("journey.noNotifications")}</p>
            ) : (
              <ul className="space-y-2">
                {notifications.slice(0, 5).map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        markRead(n.id);
                        setSelectedNotif(n);
                      }}
                      className={`w-full text-left flex gap-3 rounded-xl p-2 transition-colors hover:bg-ink-soft ${
                        n.read ? "" : "bg-brand/[0.06]"
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.read ? "bg-ink-border" : "bg-brand"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{n.title}</p>
                        <p className="text-xs text-content-muted line-clamp-2">{n.message}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <NotificationModal
              notification={selectedNotif}
              onClose={() => setSelectedNotif(null)}
            />
          </div>

          <div className="card p-5">
            <h2 className="font-semibold mb-3">{t("journey.quickLinks")}</h2>
            <div className="space-y-1.5">
              <Link
                to="/opportunities"
                className="flex items-center justify-between rounded-xl p-2.5 min-h-[44px] hover:bg-ink-soft transition-colors"
              >
                <span className="flex items-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-content-muted" /> {t("nav.opportunities")}
                </span>
                <ForwardArrow className="h-4 w-4 text-content-muted" />
              </Link>
              <Link
                to="/saved"
                className="flex items-center justify-between rounded-xl p-2.5 min-h-[44px] hover:bg-ink-soft transition-colors"
              >
                <span className="flex items-center gap-2 text-sm">
                  <Bookmark className="h-4 w-4 text-content-muted" /> {t("journey.savedItems")}
                </span>
                <ForwardArrow className="h-4 w-4 text-content-muted" />
              </Link>
              <Link
                to="/education"
                className="flex items-center justify-between rounded-xl p-2.5 min-h-[44px] hover:bg-ink-soft transition-colors"
              >
                <span className="flex items-center gap-2 text-sm">
                  <School className="h-4 w-4 text-content-muted" /> {t("journey.educationGuide")}
                </span>
                <ForwardArrow className="h-4 w-4 text-content-muted" />
              </Link>
              <Link
                to="/compare"
                className="flex items-center justify-between rounded-xl p-2.5 min-h-[44px] hover:bg-ink-soft transition-colors"
              >
                <span className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-content-muted" /> {t("footer.comparePathways")}
                </span>
                <ForwardArrow className="h-4 w-4 text-content-muted" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

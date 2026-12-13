import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  Plus,
  RefreshCw,
  RotateCcw,
  School as SchoolIcon,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import {
  adminCreateUser,
  adminDeleteUser,
  adminUpdateUserRole,
  adminUpdateUserStatus,
  listAllUsers,
} from "../services/authService";
import {
  clearActivityLogs,
  getActivityLogs,
  getAllUserApplications,
  logActivity,
  sendAdminNotification,
  updateUserApplicationStatus,
  type AdminApplicationRecord,
} from "../services/adminService";
import { categories } from "../data/categories";
import { localizeCategory, localizeOpportunity } from "../data/opportunityTranslations";
import { formatDate, formatDateTime } from "../lib/format";
import {
  localizeApplicationStatus,
  localizeEducationLevel,
  localizeFacultyDomain,
  localizeSchoolType,
  localizeUniversityType,
} from "../lib/i18n";
import type {
  ActivityCategory,
  ActivityLogEntry,
  Application,
  CategoryId,
  EducationLevel,
  FacultyDomain,
  NotificationItem,
  Opportunity,
  School,
  SchoolGroup,
  University,
  UserProfile,
  UserRole,
} from "../types/index.ts";

type AdminTab =
  | "overview"
  | "activity"
  | "applications"
  | "users"
  | "content"
  | "broadcasts";

type ContentKind = "opportunities" | "schools" | "universities";

const CATEGORY_BADGE: Record<ActivityCategory, string> = {
  auth: "bg-sky-500/15 text-sky-300",
  application: "bg-amber-500/15 text-amber-300",
  opportunity: "bg-brand/15 text-brand",
  school: "bg-emerald-500/15 text-emerald-300",
  university: "bg-indigo-500/15 text-indigo-300",
  user: "bg-violet-500/15 text-violet-300",
  notification: "bg-pink-500/15 text-pink-300",
  system: "bg-white/10 text-content-muted",
};

const APP_STATUS_STYLE: Record<Application["status"], string> = {
  Pending: "bg-amber-500/15 text-amber-300",
  Accepted: "bg-emerald-500/15 text-emerald-300",
  Rejected: "bg-brand/15 text-brand",
};

function splitLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function joinLines(items: string[] | undefined): string {
  return (items ?? []).join("\n");
}

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const {
    opportunities,
    schools,
    universities,
    addOpportunity,
    updateOpportunity,
    deleteOpportunity,
    addSchool,
    updateSchool,
    deleteSchool,
    addUniversity,
    updateUniversity,
    deleteUniversity,
    resetCatalog,
    refreshWorkspace,
    language,
    isArabic,
    t,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [applications, setApplications] = useState<AdminApplicationRecord[]>([]);

  const reloadAdminData = useCallback(async () => {
    const allUsers = await listAllUsers();
    setUsers(allUsers);
    setActivityLogs(getActivityLogs());
    setApplications(getAllUserApplications(allUsers));
  }, []);

  useEffect(() => {
    void reloadAdminData();
  }, [reloadAdminData, opportunities.length, schools.length, universities.length]);

  // ── Activity Tab State ──
  const [actCategory, setActCategory] = useState<"all" | ActivityCategory>("all");
  const [actQuery, setActQuery] = useState("");

  const filteredActivity = useMemo(() => {
    return activityLogs.filter((entry) => {
      if (actCategory !== "all" && entry.category !== actCategory) return false;
      if (actQuery.trim()) {
        const q = actQuery.trim().toLowerCase();
        const hay = `${entry.actorName} ${entry.action} ${entry.targetTitle ?? ""} ${entry.details ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activityLogs, actCategory, actQuery]);

  // ── Applications Tab State ──
  const [appStatusFilter, setAppStatusFilter] = useState<"All" | Application["status"]>("All");
  const [appQuery, setAppQuery] = useState("");

  const filteredApplications = useMemo(() => {
    return applications.filter((rec) => {
      if (appStatusFilter !== "All" && rec.application.status !== appStatusFilter) return false;
      if (appQuery.trim()) {
        const q = appQuery.trim().toLowerCase();
        const hay = `${rec.userName} ${rec.userEmail} ${rec.application.opportunityTitle} ${rec.application.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, appStatusFilter, appQuery]);

  // ── Users Tab State ──
  const [userQuery, setUserQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | UserRole>("all");
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student" as UserRole,
    educationLevel: "University Student" as EducationLevel,
    location: "Cairo, Egypt",
  });

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter !== "all" && (u.role ?? "student") !== userRoleFilter) return false;
      if (userQuery.trim()) {
        const q = userQuery.trim().toLowerCase();
        const hay = `${u.fullName} ${u.email} ${u.location} ${u.fieldOfInterest}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, userQuery, userRoleFilter]);

  // ── Content Manager State ──
  const [contentKind, setContentKind] = useState<ContentKind>("opportunities");
  const [contentQuery, setContentQuery] = useState("");
  const [oppModal, setOppModal] = useState<{ open: boolean; editing: Opportunity | null }>({
    open: false,
    editing: null,
  });
  const [schoolModal, setSchoolModal] = useState<{ open: boolean; editing: School | null }>({
    open: false,
    editing: null,
  });
  const [uniModal, setUniModal] = useState<{ open: boolean; editing: University | null }>({
    open: false,
    editing: null,
  });

  // ── Broadcast State ──
  const [broadcastTarget, setBroadcastTarget] = useState<string>("all");
  const [broadcastType, setBroadcastType] = useState<NotificationItem["type"]>("general");
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastLink, setBroadcastLink] = useState("/explore");

  // ── KPIs ──
  const stats = useMemo(() => {
    const pendingApps = applications.filter((a) => a.application.status === "Pending").length;
    const acceptedApps = applications.filter((a) => a.application.status === "Accepted").length;
    const activeUsers = users.filter((u) => (u.status ?? "active") === "active").length;
    const adminCount = users.filter((u) => (u.role ?? "student") === "admin").length;
    return {
      totalUsers: users.length,
      activeUsers,
      adminCount,
      totalOpportunities: opportunities.length,
      totalEducation: schools.length + universities.length,
      totalApplications: applications.length,
      pendingApps,
      acceptedApps,
      totalEvents: activityLogs.length,
    };
  }, [users, opportunities.length, schools.length, universities.length, applications, activityLogs.length]);

  const activityCategoryLabel = (cat: ActivityCategory): string =>
    ({
      auth: t("admin.catAuth"),
      application: t("admin.catApplication"),
      opportunity: t("admin.catOpportunity"),
      school: t("admin.catSchool"),
      university: t("admin.catUniversity"),
      user: t("admin.catUser"),
      notification: t("admin.catNotification"),
      system: t("admin.catSystem"),
    })[cat];

  const roleLabel = (role: UserRole | undefined): string =>
    (role ?? "student") === "admin" ? t("admin.roleAdminOne") : t("admin.roleStudentOne");

  const categoryName = (id: CategoryId): string => {
    const cat = categories.find((c) => c.id === id);
    return cat ? localizeCategory(cat, language).name : id;
  };

  // ── Handlers ──
  async function handleApplicationDecision(
    rec: AdminApplicationRecord,
    status: Application["status"]
  ) {
    if (!currentUser) return;
    const ok = updateUserApplicationStatus(rec.userId, rec.application.id, status, currentUser);
    if (ok) {
      showToast(
        t("admin.toastMarked", {
          title: rec.application.opportunityTitle,
          status: localizeApplicationStatus(status, language),
        }),
        "success"
      );
      refreshWorkspace();
      await reloadAdminData();
    } else {
      showToast(t("admin.toastStatusFailed"), "error");
    }
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    const res = await adminCreateUser(newUserForm);
    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }
    if (currentUser) {
      logActivity({
        actorId: currentUser.id,
        actorName: currentUser.fullName,
        actorRole: "admin",
        category: "user",
        action: "Created User Account",
        targetId: res.data.id,
        targetTitle: res.data.email,
        details: `Role: ${res.data.role ?? "student"}`,
      });
    }
    showToast(t("admin.toastCreatedUser", { name: res.data.fullName }), "success");
    setCreateUserOpen(false);
    setNewUserForm({
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "student",
      educationLevel: "University Student",
      location: "Cairo, Egypt",
    });
    await reloadAdminData();
  }

  async function handleToggleRole(target: UserProfile) {
    if (!currentUser) return;
    const nextRole: UserRole = (target.role ?? "student") === "admin" ? "student" : "admin";
    const res = await adminUpdateUserRole(target.id, nextRole, currentUser.id);
    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }
    logActivity({
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      actorRole: "admin",
      category: "user",
      action: `Changed Role to ${nextRole}`,
      targetId: target.id,
      targetTitle: target.email,
    });
    showToast(
      t("admin.toastRoleChanged", {
        name: target.fullName,
        role: nextRole === "admin" ? t("admin.roleAdmin") : t("admin.roleStudent"),
      }),
      "success"
    );
    await reloadAdminData();
  }

  async function handleToggleStatus(target: UserProfile) {
    if (!currentUser) return;
    const nextStatus = (target.status ?? "active") === "active" ? "suspended" : "active";
    const res = await adminUpdateUserStatus(target.id, nextStatus, currentUser.id);
    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }
    logActivity({
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      actorRole: "admin",
      category: "user",
      action: nextStatus === "suspended" ? "Suspended User" : "Activated User",
      targetId: target.id,
      targetTitle: target.email,
    });
    showToast(
      nextStatus === "suspended"
        ? t("admin.toastSuspended", { name: target.fullName })
        : t("admin.toastReactivated", { name: target.fullName }),
      "info"
    );
    await reloadAdminData();
  }

  async function handleDeleteUser(target: UserProfile) {
    if (!currentUser) return;
    if (!window.confirm(t("admin.confirmDeleteUser", { name: target.fullName, email: target.email }))) {
      return;
    }
    const res = await adminDeleteUser(target.id, currentUser.id);
    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }
    logActivity({
      actorId: currentUser.id,
      actorName: currentUser.fullName,
      actorRole: "admin",
      category: "user",
      action: "Deleted User",
      targetId: target.id,
      targetTitle: target.email,
    });
    showToast(t("admin.toastDeletedUser", { name: target.fullName }), "info");
    await reloadAdminData();
  }

  function handleClearLogs() {
    if (!currentUser) return;
    if (!window.confirm(t("admin.confirmClearLogs"))) return;
    const next = clearActivityLogs(currentUser);
    setActivityLogs(next);
    showToast(t("admin.toastLogsCleared"), "info");
  }

  function handleSendBroadcast(e: FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      showToast(t("admin.toastBroadcastRequired"), "error");
      return;
    }
    const count = sendAdminNotification(
      {
        targetUserId: broadcastTarget,
        title: broadcastTitle,
        message: broadcastMessage,
        type: broadcastType,
        link: broadcastLink,
      },
      users,
      currentUser
    );
    showToast(t("admin.toastBroadcastSent", { count }), "success");
    setBroadcastTitle("");
    setBroadcastMessage("");
    refreshWorkspace();
    void reloadAdminData();
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: "overview", label: t("admin.tabOverview"), icon: LayoutDashboard },
    { id: "activity", label: t("admin.tabActivity"), icon: Activity, badge: stats.totalEvents },
    { id: "applications", label: t("admin.tabApplications"), icon: FileCheck2, badge: stats.pendingApps || undefined },
    { id: "users", label: t("admin.tabUsers"), icon: Users, badge: stats.totalUsers },
    { id: "content", label: t("admin.tabContent"), icon: FolderKanban },
    { id: "broadcasts", label: t("admin.tabBroadcasts"), icon: Bell },
  ];

  return (
    <div className="container-page py-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t("admin.center")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t("admin.title")}
          </h1>
          <p className="mt-1 text-sm text-content-muted">
            {t("admin.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void reloadAdminData()}
          className="btn-outline px-4 py-2 text-xs min-h-[40px]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t("admin.refresh")}
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-white/[0.08]">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-brand text-white shadow-lg shadow-brand/20"
                  : "text-content-muted hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
              {t.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-white/10 text-content-muted"
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════ OVERVIEW TAB ═══════════════════════════ */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5">
              <div className="flex items-center justify-between text-content-muted">
                <span className="text-xs font-medium">{t("admin.registeredUsers")}</span>
                <Users className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">{stats.totalUsers}</p>
              <p className="mt-1 text-xs text-content-muted">
                {t("admin.activeAdmins", { active: stats.activeUsers, admins: stats.adminCount })}
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-content-muted">
                <span className="text-xs font-medium">{t("admin.applicationsStat")}</span>
                <FileCheck2 className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">{stats.totalApplications}</p>
              <p className="mt-1 text-xs text-content-muted">
                {t("admin.pendingAccepted", { pending: stats.pendingApps, accepted: stats.acceptedApps })}
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-content-muted">
                <span className="text-xs font-medium">{t("admin.liveCatalog")}</span>
                <Sparkles className="h-4 w-4 text-brand" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                {stats.totalOpportunities + stats.totalEducation}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                {t("admin.catalogBreakdown", { opps: stats.totalOpportunities, schools: schools.length, unis: universities.length })}
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-content-muted">
                <span className="text-xs font-medium">{t("admin.trackedEvents")}</span>
                <Activity className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">{stats.totalEvents}</p>
              <p className="mt-1 text-xs text-content-muted">
                {t("admin.auditTrail")}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Recent Activity */}
            <div className="card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Activity className="h-4 w-4 text-brand" />
                  {t("admin.latestActivity")}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("activity")}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  {t("admin.viewFullLog")}
                </button>
              </div>
              <div className="space-y-2.5">
                {activityLogs.slice(0, 7).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${CATEGORY_BADGE[item.category]}`}>
                          {activityCategoryLabel(item.category)}
                        </span>
                        <span className="font-semibold text-white">{item.action}</span>
                        {item.targetTitle && (
                          <span className="text-content-muted truncate">· {item.targetTitle}</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-content-muted">
                        {t("admin.by")} <span className="text-content">{item.actorName}</span>
                        {item.details ? ` — ${item.details}` : ""}
                      </p>
                    </div>
                    <span className="text-[11px] text-content-muted shrink-0">
                      {formatDateTime(item.timestamp, language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-5 space-y-3">
              <h2 className="text-base font-bold">{t("admin.quickActions")}</h2>
              <button
                type="button"
                onClick={() => setActiveTab("applications")}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium hover:border-brand/40 hover:bg-white/[0.06] transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-amber-400" />
                  {t("admin.reviewPending")}
                </span>
                <span className="badge bg-amber-500/15 text-amber-300">{stats.pendingApps}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("content");
                  setContentKind("opportunities");
                  setOppModal({ open: true, editing: null });
                }}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium hover:border-brand/40 hover:bg-white/[0.06] transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="h-4 w-4 text-brand" />
                  {t("admin.publishOpportunity")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("users");
                  setCreateUserOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium hover:border-brand/40 hover:bg-white/[0.06] transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <UserPlus className="h-4 w-4 text-violet-400" />
                  {t("admin.addUserAdmin")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("broadcasts")}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium hover:border-brand/40 hover:bg-white/[0.06] transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Send className="h-4 w-4 text-pink-400" />
                  {t("admin.sendAnnouncement")}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════ ACTIVITY LOG TAB ═══════════════════════════ */}
      {activeTab === "activity" && (
        <div className="space-y-4">
          <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 max-w-sm">
                <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted ${isArabic ? "right-3" : "left-3"}`} />
                <input
                  type="text"
                  value={actQuery}
                  onChange={(e) => setActQuery(e.target.value)}
                  placeholder={t("admin.activitySearch")}
                  className={`input py-2 text-sm ${isArabic ? "pr-9 pl-3" : "pl-9 pr-3"}`}
                />
              </div>
              <select
                value={actCategory}
                onChange={(e) => setActCategory(e.target.value as "all" | ActivityCategory)}
                className="input w-auto py-2 text-sm"
              >
                <option value="all">{t("admin.allCategories")}</option>
                <option value="auth">{t("admin.catAuth")}</option>
                <option value="application">{t("admin.catApplication")}</option>
                <option value="opportunity">{t("admin.catOpportunity")}</option>
                <option value="school">{t("admin.catSchool")}</option>
                <option value="university">{t("admin.catUniversity")}</option>
                <option value="user">{t("admin.catUser")}</option>
                <option value="notification">{t("admin.catNotification")}</option>
                <option value="system">{t("admin.catSystem")}</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleClearLogs}
              className="btn-ghost text-xs text-red-400 hover:bg-red-500/10 px-3 py-2"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("admin.clearHistory")}
            </button>
          </div>

          <div className="card divide-y divide-white/[0.06]">
            {filteredActivity.length === 0 ? (
              <div className="p-10 text-center text-sm text-content-muted">
                {t("admin.noActivity")}
              </div>
            ) : (
              filteredActivity.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-start justify-between gap-3 p-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${CATEGORY_BADGE[entry.category]}`}
                      >
                        {activityCategoryLabel(entry.category)}
                      </span>
                      <span className="font-semibold text-white text-sm">{entry.action}</span>
                      {entry.targetTitle && (
                        <span className="text-sm text-content-muted">→ {entry.targetTitle}</span>
                      )}
                    </div>
                    <p className="text-xs text-content-muted">
                      {t("admin.actor")} <span className="text-content font-medium">{entry.actorName}</span> ({roleLabel(entry.actorRole)})
                      {entry.details ? ` · ${entry.details}` : ""}
                    </p>
                  </div>
                  <span className="text-xs text-content-muted shrink-0">
                    {formatDateTime(entry.timestamp, language)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════ APPLICATIONS TAB ═══════════════════════════ */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted ${isArabic ? "right-3" : "left-3"}`} />
              <input
                type="text"
                value={appQuery}
                onChange={(e) => setAppQuery(e.target.value)}
                placeholder={t("admin.appSearch")}
                className={`input py-2 text-sm ${isArabic ? "pr-9 pl-3" : "pl-9 pr-3"}`}
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(["All", "Pending", "Accepted", "Rejected"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setAppStatusFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    appStatusFilter === status
                      ? "bg-brand text-white"
                      : "bg-white/[0.05] text-content-muted hover:text-white"
                  }`}
                >
                  {status === "All" ? t("common.all") : localizeApplicationStatus(status, language)}
                </button>
              ))}
            </div>
          </div>

          <div className="card divide-y divide-white/[0.06]">
            {filteredApplications.length === 0 ? (
              <div className="p-10 text-center text-sm text-content-muted">
                {t("admin.noApplications")}
              </div>
            ) : (
              filteredApplications.map((rec) => (
                <div
                  key={`${rec.userId}-${rec.application.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">
                        {rec.application.opportunityTitle}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${APP_STATUS_STYLE[rec.application.status]}`}
                      >
                        {localizeApplicationStatus(rec.application.status, language)}
                      </span>
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-content-muted capitalize">
                        {categoryName(rec.application.category)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-content-muted">
                      {t("admin.applicant")} <span className="text-content font-medium">{rec.userName}</span> ({rec.userEmail}) · {t("admin.appliedOn", { date: formatDate(rec.application.appliedDate, language) })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleApplicationDecision(rec, "Accepted")}
                      disabled={rec.application.status === "Accepted"}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40 transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t("admin.accept")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleApplicationDecision(rec, "Rejected")}
                      disabled={rec.application.status === "Rejected"}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand/15 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/25 disabled:opacity-40 transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {t("admin.reject")}
                    </button>
                    {rec.application.status !== "Pending" && (
                      <button
                        type="button"
                        onClick={() => void handleApplicationDecision(rec, "Pending")}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-content-muted hover:text-white transition-colors"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {localizeApplicationStatus("Pending", language)}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════ USERS TAB ═══════════════════════════ */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 max-w-sm">
                <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted ${isArabic ? "right-3" : "left-3"}`} />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder={t("admin.userSearch")}
                  className={`input py-2 text-sm ${isArabic ? "pr-9 pl-3" : "pl-9 pr-3"}`}
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value as "all" | UserRole)}
                className="input w-auto py-2 text-sm"
              >
                <option value="all">{t("admin.allRoles")}</option>
                <option value="admin">{t("admin.roleAdmin")}</option>
                <option value="student">{t("admin.roleStudent")}</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setCreateUserOpen(true)}
              className="btn-primary px-4 py-2 text-xs min-h-[40px]"
            >
              <UserPlus className="h-4 w-4" />
              {t("admin.createUser")}
            </button>
          </div>

          <div className="card divide-y divide-white/[0.06]">
            {filteredUsers.map((u) => {
              const role = u.role ?? "student";
              const status = u.status ?? "active";
              const isSelf = currentUser?.id === u.id;
              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                      style={{ backgroundColor: u.avatarColor || "#E51D3B" }}
                    >
                      {u.fullName.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white truncate">{u.fullName}</span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            role === "admin"
                              ? "bg-violet-500/20 text-violet-300"
                              : "bg-sky-500/15 text-sky-300"
                          }`}
                        >
                          {roleLabel(role)}
                        </span>
                        {status === "suspended" && (
                          <span className="rounded-md bg-red-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-300">
                            {t("admin.suspended")}
                          </span>
                        )}
                        {isSelf && (
                          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-content-muted">
                            {t("admin.you")}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-content-muted truncate">
                        {u.email} · {localizeEducationLevel(u.educationLevel, language)} · {u.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => void handleToggleRole(u)}
                      disabled={isSelf}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium hover:bg-white/[0.08] disabled:opacity-40 transition-colors"
                    >
                      <Shield className="h-3.5 w-3.5 text-violet-400" />
                      {role === "admin" ? t("admin.makeStudent") : t("admin.makeAdmin")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(u)}
                      disabled={isSelf}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium hover:bg-white/[0.08] disabled:opacity-40 transition-colors"
                    >
                      {status === "active" ? (
                        <>
                          <UserX className="h-3.5 w-3.5 text-amber-400" />
                          {t("admin.suspend")}
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                          {t("admin.activate")}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteUser(u)}
                      disabled={isSelf}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 disabled:opacity-40 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("admin.delete")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════════════════════ CONTENT MANAGER TAB ═══════════════════════════ */}
      {activeTab === "content" && (
        <div className="space-y-4">
          <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {(
                [
                  { id: "opportunities", label: t("admin.contentOpportunities", { count: opportunities.length }), icon: Sparkles },
                  { id: "schools", label: t("admin.contentSchools", { count: schools.length }), icon: SchoolIcon },
                  { id: "universities", label: t("admin.contentUniversities", { count: universities.length }), icon: Building2 },
                ] as const
              ).map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setContentKind(sub.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      contentKind === sub.id
                        ? "bg-brand text-white"
                        : "bg-white/[0.05] text-content-muted hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {sub.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted ${isArabic ? "right-3" : "left-3"}`} />
                <input
                  type="text"
                  value={contentQuery}
                  onChange={(e) => setContentQuery(e.target.value)}
                  placeholder={t("admin.filterItems")}
                  className={`input py-2 text-xs w-48 ${isArabic ? "pr-9 pl-3" : "pl-9 pr-3"}`}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (contentKind === "opportunities") setOppModal({ open: true, editing: null });
                  else if (contentKind === "schools") setSchoolModal({ open: true, editing: null });
                  else setUniModal({ open: true, editing: null });
                }}
                className="btn-primary px-3.5 py-2 text-xs min-h-[38px]"
              >
                <Plus className="h-3.5 w-3.5" />
                {contentKind === "opportunities" ? t("admin.addOpportunity") : contentKind === "schools" ? t("admin.addSchool") : t("admin.addUniversity")}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t("admin.resetConfirm"))) {
                    resetCatalog();
                    showToast(t("admin.resetToast"), "info");
                    void reloadAdminData();
                  }
                }}
                className="btn-ghost px-3 py-2 text-xs min-h-[38px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("admin.resetDefaults")}
              </button>
            </div>
          </div>

          {contentKind === "opportunities" && (
            <div className="card divide-y divide-white/[0.06]">
              {opportunities
                .filter((o) =>
                  !contentQuery.trim() ||
                  `${o.title} ${o.organizer} ${o.categoryLabel}`.toLowerCase().includes(contentQuery.trim().toLowerCase())
                )
                .map((opp) => {
                  const viewOpp = localizeOpportunity(opp, language);
                  return (
                  <div key={opp.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{viewOpp.title}</span>
                        <span className="rounded-md bg-brand/15 px-2 py-0.5 text-[10px] font-bold text-brand">
                          {viewOpp.categoryLabel}
                        </span>
                        {opp.featured && (
                          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            {t("admin.featured")}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-content-muted">
                        {viewOpp.organizer} · {viewOpp.location} · {t("common.deadline")} {formatDate(opp.deadline, language)} · {opp.price === "Free" ? t("common.free") : t("common.paid")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setOppModal({ open: true, editing: opp })}
                        className="btn-ghost px-3 py-1.5 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t("admin.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t("admin.confirmDeleteOpp", { title: viewOpp.title }))) {
                            deleteOpportunity(opp.id);
                            showToast(t("admin.deletedItem", { name: viewOpp.title }), "info");
                          }
                        }}
                        className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                        {t("admin.delete")}
                      </button>
                    </div>
                  </div>
                  );
                })}
            </div>
          )}

          {contentKind === "schools" && (
            <div className="card divide-y divide-white/[0.06]">
              {schools
                .filter((s) =>
                  !contentQuery.trim() ||
                  `${s.name} ${s.type} ${s.location}`.toLowerCase().includes(contentQuery.trim().toLowerCase())
                )
                .map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{s.name}</span>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {localizeSchoolType(s.type, language)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-content-muted">
                        {s.location} · {t("common.deadline")} {formatDate(s.deadline, language)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSchoolModal({ open: true, editing: s })}
                        className="btn-ghost px-3 py-1.5 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t("admin.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t("admin.confirmDeleteSchool", { name: s.name }))) {
                            deleteSchool(s.id);
                            showToast(t("admin.deletedItem", { name: s.name }), "info");
                          }
                        }}
                        className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                        {t("admin.delete")}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {contentKind === "universities" && (
            <div className="card divide-y divide-white/[0.06]">
              {universities
                .filter((u) =>
                  !contentQuery.trim() ||
                  `${u.name} ${u.type} ${u.location}`.toLowerCase().includes(contentQuery.trim().toLowerCase())
                )
                .map((u) => (
                  <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{u.name}</span>
                        <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                          {localizeUniversityType(u.type, language)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-content-muted">
                        {u.location} · {u.tuitionFees} · {t("common.deadline")} {formatDate(u.deadline, language)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setUniModal({ open: true, editing: u })}
                        className="btn-ghost px-3 py-1.5 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t("admin.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t("admin.confirmDeleteUni", { name: u.name }))) {
                            deleteUniversity(u.id);
                            showToast(t("admin.deletedItem", { name: u.name }), "info");
                          }
                        }}
                        className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                        {t("admin.delete")}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════ BROADCASTS TAB ═══════════════════════════ */}
      {activeTab === "broadcasts" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleSendBroadcast} className="card p-6 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Send className="h-4 w-4 text-brand" />
              {t("admin.broadcastTitle")}
            </h2>
            <div>
              <label className="block text-xs font-medium text-content-muted mb-1.5">
                {t("admin.recipient")}
              </label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value)}
                className="input text-sm"
              >
                <option value="all">{t("admin.allUsers", { count: users.length })}</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-content-muted mb-1.5">
                  {t("admin.notificationType")}
                </label>
                <select
                  value={broadcastType}
                  onChange={(e) => setBroadcastType(e.target.value as NotificationItem["type"])}
                  className="input text-sm"
                >
                  <option value="general">{t("admin.typeGeneral")}</option>
                  <option value="new-opportunity">{t("admin.typeNewOpportunity")}</option>
                  <option value="deadline">{t("admin.typeDeadline")}</option>
                  <option value="application">{t("admin.typeApplication")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-content-muted mb-1.5">
                  {t("admin.targetRoute")}
                </label>
                <input
                  type="text"
                  value={broadcastLink}
                  onChange={(e) => setBroadcastLink(e.target.value)}
                  placeholder="/explore"
                  className="input text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-content-muted mb-1.5">
                {t("admin.titleLabel")}
              </label>
              <input
                type="text"
                required
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder={t("admin.titlePlaceholder")}
                className="input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-content-muted mb-1.5">
                {t("admin.messageLabel")}
              </label>
              <textarea
                rows={4}
                required
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder={t("admin.messagePlaceholder")}
                className="input text-sm"
              />
            </div>
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
              <Send className="h-4 w-4" />
              {t("admin.sendNotification")}
            </button>
          </form>

          <div className="card p-6 space-y-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-violet-400" />
              {t("admin.recentBroadcasts")}
            </h2>
            <div className="space-y-2.5">
              {activityLogs
                .filter((a) => a.category === "notification")
                .slice(0, 8)
                .map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{log.targetTitle}</span>
                      <span className="text-[11px] text-content-muted">
                        {formatDateTime(log.timestamp, language)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-content-muted">
                      {log.action} · {log.details}
                    </p>
                  </div>
                ))}
              {activityLogs.filter((a) => a.category === "notification").length === 0 && (
                <p className="text-sm text-content-muted">{t("admin.noBroadcasts")}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════ CREATE USER MODAL ═══════════════════════════ */}
      {createUserOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{t("admin.createUserTitle")}</h3>
              <button
                type="button"
                onClick={() => setCreateUserOpen(false)}
                className="text-content-muted hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <input
                type="text"
                required
                placeholder={t("admin.fullNamePlaceholder")}
                value={newUserForm.fullName}
                onChange={(e) => setNewUserForm((p) => ({ ...p, fullName: e.target.value }))}
                className="input text-sm"
              />
              <input
                type="email"
                required
                placeholder={t("admin.emailPlaceholder")}
                value={newUserForm.email}
                onChange={(e) => setNewUserForm((p) => ({ ...p, email: e.target.value }))}
                className="input text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newUserForm.role}
                  onChange={(e) =>
                    setNewUserForm((p) => ({ ...p, role: e.target.value as UserRole }))
                  }
                  className="input text-sm"
                >
                  <option value="student">{t("admin.roleStudentOne")}</option>
                  <option value="admin">{t("admin.roleAdminOne")}</option>
                </select>
                <select
                  value={newUserForm.educationLevel}
                  onChange={(e) =>
                    setNewUserForm((p) => ({
                      ...p,
                      educationLevel: e.target.value as EducationLevel,
                    }))
                  }
                  className="input text-sm"
                >
                  <option value="Preparatory School">{localizeEducationLevel("Preparatory School", language)}</option>
                  <option value="High School">{localizeEducationLevel("High School", language)}</option>
                  <option value="University Student">{localizeEducationLevel("University Student", language)}</option>
                  <option value="Graduate">{localizeEducationLevel("Graduate", language)}</option>
                  <option value="Other">{localizeEducationLevel("Other", language)}</option>
                </select>
              </div>
              <input
                type="text"
                placeholder={t("admin.locationPlaceholder")}
                value={newUserForm.location}
                onChange={(e) => setNewUserForm((p) => ({ ...p, location: e.target.value }))}
                className="input text-sm"
              />
              <input
                type="password"
                required
                placeholder={t("admin.passwordPlaceholder")}
                value={newUserForm.password}
                onChange={(e) => setNewUserForm((p) => ({ ...p, password: e.target.value }))}
                className="input text-sm"
              />
              <input
                type="password"
                required
                placeholder={t("admin.confirmPasswordPlaceholder")}
                value={newUserForm.confirmPassword}
                onChange={(e) =>
                  setNewUserForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                className="input text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateUserOpen(false)}
                  className="btn-ghost px-4 py-2 text-xs"
                >
                  {t("common.cancel")}
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-xs">
                  {t("admin.createAccount")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════ OPPORTUNITY MODAL ═══════════════════════════ */}
      {oppModal.open && (
        <OpportunityFormModal
          initial={oppModal.editing}
          onClose={() => setOppModal({ open: false, editing: null })}
          onSave={(payload) => {
            if (oppModal.editing) {
              updateOpportunity(oppModal.editing.id, payload);
              showToast(t("admin.toastUpdated", { name: payload.title }), "success");
            } else {
              addOpportunity(payload);
              showToast(t("admin.toastPublished", { name: payload.title }), "success");
            }
            setOppModal({ open: false, editing: null });
          }}
        />
      )}

      {/* ═══════════════════════════ SCHOOL MODAL ═══════════════════════════ */}
      {schoolModal.open && (
        <SchoolFormModal
          initial={schoolModal.editing}
          onClose={() => setSchoolModal({ open: false, editing: null })}
          onSave={(payload) => {
            if (schoolModal.editing) {
              updateSchool(schoolModal.editing.id, payload);
              showToast(t("admin.toastUpdated", { name: payload.name }), "success");
            } else {
              addSchool(payload);
              showToast(t("admin.toastAdded", { name: payload.name }), "success");
            }
            setSchoolModal({ open: false, editing: null });
          }}
        />
      )}

      {/* ═══════════════════════════ UNIVERSITY MODAL ═══════════════════════════ */}
      {uniModal.open && (
        <UniversityFormModal
          initial={uniModal.editing}
          onClose={() => setUniModal({ open: false, editing: null })}
          onSave={(payload) => {
            if (uniModal.editing) {
              updateUniversity(uniModal.editing.id, payload);
              showToast(t("admin.toastUpdated", { name: payload.name }), "success");
            } else {
              addUniversity(payload);
              showToast(t("admin.toastAdded", { name: payload.name }), "success");
            }
            setUniModal({ open: false, editing: null });
          }}
        />
      )}
    </div>
  );
}

function OpportunityFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Opportunity | null;
  onClose: () => void;
  onSave: (opp: Omit<Opportunity, "id">) => void;
}) {
  const { t, language, isArabic } = useApp();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [organizer, setOrganizer] = useState(initial?.organizer ?? "");
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? "events");
  const [location, setLocation] = useState(initial?.location ?? "Cairo, Egypt");
  const [isOnline, setIsOnline] = useState(initial?.isOnline ?? false);
  const [deadline, setDeadline] = useState(initial?.deadline ?? "2026-12-31");
  const [price, setPrice] = useState<"Free" | "Paid">(initial?.price ?? "Free");
  const [priceAmount, setPriceAmount] = useState(initial?.priceAmount ?? "");
  const [cover, setCover] = useState(initial?.cover ?? "/hero-bg.png");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [longDescription, setLongDescription] = useState(initial?.longDescription ?? "");
  const [eligibility, setEligibility] = useState(joinLines(initial?.eligibility));
  const [benefits, setBenefits] = useState(joinLines(initial?.benefits));
  const [registrationSteps, setRegistrationSteps] = useState(
    joinLines(initial?.registrationSteps)
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const catObj = categories.find((c) => c.id === category);
    onSave({
      title: title.trim(),
      organizer: organizer.trim(),
      category,
      categoryLabel: catObj?.name ?? category,
      location: location.trim(),
      isOnline,
      deadline,
      price,
      priceAmount: price === "Paid" ? priceAmount.trim() || undefined : undefined,
      cover: cover.trim() || "/hero-bg.png",
      featured,
      description: description.trim(),
      longDescription: longDescription.trim() || description.trim(),
      eligibility: splitLines(eligibility),
      benefits: splitLines(benefits),
      registrationSteps: splitLines(registrationSteps),
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="card w-full max-w-2xl p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto" dir={isArabic ? "rtl" : "ltr"}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {initial ? t("admin.editOpportunity") : t("admin.addNewOpportunity")}
          </h3>
          <button type="button" onClick={onClose} className="text-content-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder={t("admin.fieldTitle")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input text-sm"
            />
            <input
              type="text"
              required
              placeholder={t("admin.organizer")}
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="input text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {localizeCategory(c, language).name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder={t("admin.locationPlaceholder")}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input text-sm"
            />
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3 items-center">
            <select
              value={price}
              onChange={(e) => setPrice(e.target.value as "Free" | "Paid")}
              className="input text-sm"
            >
              <option value="Free">{t("common.free")}</option>
              <option value="Paid">{t("common.paid")}</option>
            </select>
            {price === "Paid" && (
              <input
                type="text"
                placeholder={t("admin.priceAmount")}
                value={priceAmount}
                onChange={(e) => setPriceAmount(e.target.value)}
                className="input text-sm"
              />
            )}
            <input
              type="text"
              placeholder={t("admin.coverImage")}
              value={cover}
              onChange={(e) => setCover(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="flex items-center gap-6 text-xs text-content">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isOnline}
                onChange={(e) => setIsOnline(e.target.checked)}
              />
              {t("admin.online")}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              {t("admin.featuredHome")}
            </label>
          </div>
          <input
            type="text"
            required
            placeholder={t("admin.summaryPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input text-sm"
          />
          <textarea
            rows={3}
            placeholder={t("admin.fullDescriptionPlaceholder")}
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            className="input text-sm"
          />
          <div className="grid sm:grid-cols-3 gap-3">
            <textarea
              rows={3}
              placeholder={t("admin.eligibilityPlaceholder")}
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.benefitsPlaceholder")}
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.stepsPlaceholder")}
              value={registrationSteps}
              onChange={(e) => setRegistrationSteps(e.target.value)}
              className="input text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost px-4 py-2 text-xs">
              {t("common.cancel")}
            </button>
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              {initial ? t("admin.saveChanges") : t("admin.publishOpportunityBtn")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SchoolFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: School | null;
  onClose: () => void;
  onSave: (school: Omit<School, "id">) => void;
}) {
  const { t, language, isArabic } = useApp();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<School["type"]>(
    initial?.type ?? "Applied Technology"
  );
  const [group, setGroup] = useState<SchoolGroup>(initial?.group ?? "national");
  const [location, setLocation] = useState(initial?.location ?? "Cairo, Egypt");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "2026-12-31");
  const [tuition, setTuition] = useState(initial?.tuition ?? "Free (Public)");
  const [officialLink, setOfficialLink] = useState(
    initial?.officialLink ?? "https://moe.gov.eg"
  );
  const [image, setImage] = useState(initial?.image ?? "/hero-bg.png");
  const [programs, setPrograms] = useState(joinLines(initial?.programs));
  const [admissionRequirements, setAdmissionRequirements] = useState(
    joinLines(initial?.admissionRequirements)
  );
  const [documents, setDocuments] = useState(joinLines(initial?.documents));
  const [steps, setSteps] = useState(joinLines(initial?.steps));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({
      name: name.trim(),
      type,
      group,
      location: location.trim(),
      deadline,
      tuition: tuition.trim() || undefined,
      officialLink: officialLink.trim(),
      image: image.trim() || "/hero-bg.png",
      programs: splitLines(programs),
      admissionRequirements: splitLines(admissionRequirements),
      documents: splitLines(documents),
      steps: splitLines(steps),
      certifications: initial?.certifications ?? ["Ministry Accredited Diploma"],
      training: initial?.training ?? ["Practical Industry Training"],
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="card w-full max-w-2xl p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto" dir={isArabic ? "rtl" : "ltr"}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{initial ? t("admin.editSchool") : t("admin.addNewSchool")}</h3>
          <button type="button" onClick={onClose} className="text-content-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            placeholder={t("admin.schoolName")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input text-sm"
          />
          <div className="grid sm:grid-cols-3 gap-3">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as School["type"])}
              className="input text-sm"
            >
              <option value="International Applied Tech">{localizeSchoolType("International Applied Tech", language)}</option>
              <option value="American Diploma">{localizeSchoolType("American Diploma", language)}</option>
              <option value="Applied Technology">{localizeSchoolType("Applied Technology", language)}</option>
              <option value="Technical">{localizeSchoolType("Technical", language)}</option>
              <option value="Specialized">{localizeSchoolType("Specialized", language)}</option>
            </select>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value as SchoolGroup)}
              className="input text-sm"
            >
              <option value="iats">{t("admin.groupIats")}</option>
              <option value="american">{t("admin.groupAmerican")}</option>
              <option value="national">{t("admin.groupNational")}</option>
            </select>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder={t("admin.locationPlaceholder")}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input text-sm"
            />
            <input
              type="text"
              placeholder={t("admin.tuition")}
              value={tuition}
              onChange={(e) => setTuition(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder={t("admin.officialWebsite")}
              value={officialLink}
              onChange={(e) => setOfficialLink(e.target.value)}
              className="input text-sm"
            />
            <input
              type="text"
              placeholder={t("admin.imagePath")}
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <textarea
              rows={3}
              placeholder={t("admin.programsPlaceholder")}
              value={programs}
              onChange={(e) => setPrograms(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.admissionRequirementsPlaceholder")}
              value={admissionRequirements}
              onChange={(e) => setAdmissionRequirements(e.target.value)}
              className="input text-xs"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <textarea
              rows={3}
              placeholder={t("admin.documentsPlaceholder")}
              value={documents}
              onChange={(e) => setDocuments(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.applicationStepsPlaceholder")}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              className="input text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost px-4 py-2 text-xs">
              {t("common.cancel")}
            </button>
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              {initial ? t("admin.saveChanges") : t("admin.addSchoolBtn")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UniversityFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: University | null;
  onClose: () => void;
  onSave: (uni: Omit<University, "id">) => void;
}) {
  const { t, language, isArabic } = useApp();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<University["type"]>(initial?.type ?? "National");
  const [location, setLocation] = useState(initial?.location ?? "Cairo, Egypt");
  const [tuitionFees, setTuitionFees] = useState(initial?.tuitionFees ?? "Free - 50,000 EGP");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "2026-12-31");
  const [image, setImage] = useState(initial?.image ?? "/hero-bg.png");
  const [faculties, setFaculties] = useState(joinLines(initial?.faculties));
  const [majors, setMajors] = useState(joinLines(initial?.majors));
  const [admissionRequirements, setAdmissionRequirements] = useState(
    joinLines(initial?.admissionRequirements)
  );
  const [scholarships, setScholarships] = useState(joinLines(initial?.scholarships));
  const [careerPaths, setCareerPaths] = useState(joinLines(initial?.careerPaths));
  const [domain, setDomain] = useState<FacultyDomain>(
    initial?.facultyDomains?.[0] ?? "Engineering"
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({
      name: name.trim(),
      type,
      location: location.trim(),
      tuitionFees: tuitionFees.trim(),
      deadline,
      image: image.trim() || "/hero-bg.png",
      faculties: splitLines(faculties),
      facultyDomains: initial?.facultyDomains?.length ? initial.facultyDomains : [domain],
      majors: splitLines(majors),
      admissionRequirements: splitLines(admissionRequirements),
      scholarships: splitLines(scholarships),
      careerPaths: splitLines(careerPaths),
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="card w-full max-w-2xl p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto" dir={isArabic ? "rtl" : "ltr"}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {initial ? t("admin.editUniversity") : t("admin.addNewUniversity")}
          </h3>
          <button type="button" onClick={onClose} className="text-content-muted hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            placeholder={t("admin.universityName")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input text-sm"
          />
          <div className="grid sm:grid-cols-3 gap-3">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as University["type"])}
              className="input text-sm"
            >
              <option value="Government">{t("admin.uniTypeGovernment")}</option>
              <option value="National">{t("admin.uniTypeNational")}</option>
              <option value="Private">{t("admin.uniTypePrivate")}</option>
              <option value="International">{t("admin.uniTypeInternational")}</option>
            </select>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value as FacultyDomain)}
              className="input text-sm"
            >
              <option value="Engineering">{localizeFacultyDomain("Engineering", language)}</option>
              <option value="Computers & AI">{localizeFacultyDomain("Computers & AI", language)}</option>
              <option value="Medicine & Health">{localizeFacultyDomain("Medicine & Health", language)}</option>
              <option value="Business & Economics">{localizeFacultyDomain("Business & Economics", language)}</option>
              <option value="Sciences & Arts">{localizeFacultyDomain("Sciences & Arts", language)}</option>
            </select>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder={t("admin.locationPlaceholder")}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input text-sm"
            />
            <input
              type="text"
              required
              placeholder={t("admin.tuitionFees")}
              value={tuitionFees}
              onChange={(e) => setTuitionFees(e.target.value)}
              className="input text-sm"
            />
            <input
              type="text"
              placeholder={t("admin.imagePath")}
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="input text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <textarea
              rows={3}
              placeholder={t("admin.facultiesPlaceholder")}
              value={faculties}
              onChange={(e) => setFaculties(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.majorsPlaceholder")}
              value={majors}
              onChange={(e) => setMajors(e.target.value)}
              className="input text-xs"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <textarea
              rows={3}
              placeholder={t("admin.admissionRequirementsPlaceholder")}
              value={admissionRequirements}
              onChange={(e) => setAdmissionRequirements(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.scholarshipsPlaceholder")}
              value={scholarships}
              onChange={(e) => setScholarships(e.target.value)}
              className="input text-xs"
            />
            <textarea
              rows={3}
              placeholder={t("admin.careerPathsPlaceholder")}
              value={careerPaths}
              onChange={(e) => setCareerPaths(e.target.value)}
              className="input text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost px-4 py-2 text-xs">
              {t("common.cancel")}
            </button>
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              {initial ? t("admin.saveChanges") : t("admin.addUniversityBtn")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

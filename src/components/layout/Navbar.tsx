import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  Bookmark,
  User,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Bell,
  FolderKanban,
  LogIn,
  LogOut,
  UserPlus,
  ShieldCheck,
  Languages,
  Sparkles,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import NotificationDropdown from "../NotificationDropdown";
import NotificationModal from "../NotificationModal";
import ForsaLogo from "../ForsaLogo";
import type { NotificationItem } from "../../types/index.ts";
import { HomeFilledIcon, EducationCapFilledIcon } from "../ForsaIcons";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar() {
  const { unreadCount, totalSavedCount, language, toggleLanguage, t, isArabic } = useApp();
  const { user, isAuthenticated, isAdmin, signOut } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { to: "/", label: t("nav.home"), Icon: HomeFilledIcon, end: true },
    { to: "/explore", label: t("nav.explore"), Icon: Compass, end: false },
    ...(isAuthenticated
      ? [{ to: "/opportunities", label: t("nav.opportunities"), Icon: Sparkles, end: false }]
      : []),
    { to: "/education", label: t("nav.education"), Icon: EducationCapFilledIcon, end: false },
    {
      to: "/saved",
      label: t("nav.saved"),
      Icon: Bookmark,
      end: false,
      badge: totalSavedCount > 0 ? totalSavedCount : undefined,
    },
    ...(isAuthenticated
      ? [{ to: "/journey", label: t("nav.journey"), Icon: FolderKanban, end: false }]
      : []),
    ...(isAdmin
      ? [{ to: "/admin", label: t("nav.admin"), Icon: ShieldCheck, end: false }]
      : []),
  ];

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close popovers on outside click or Escape key
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleSignOut() {
    signOut();
    setUserMenuOpen(false);
    setMobileOpen(false);
    showToast(t("profile.signedOut"), "info");
    navigate("/");
  }

  const initials = user ? getInitials(user.fullName) : "";

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#0A0A0D]/95 backdrop-blur-xl"
      />
      <nav aria-label={t("nav.primary")} className="container-page flex h-16 items-center justify-between gap-3">
        {/* ── Logo ── */}
        <Link
          to="/"
          className="shrink-0 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <ForsaLogo size={32} />
        </Link>

        {/* ── Desktop nav ── */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-200 group/nav focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isActive ? "text-brand" : "text-[#A1A1AA] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <l.Icon className="h-[15px] w-[15px] shrink-0" />
                  <span>{l.label}</span>
                  {"badge" in l && l.badge !== undefined && (
                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-content">
                      {l.badge}
                    </span>
                  )}
                  <span
                    className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full transition-all duration-200 ${
                      isActive
                        ? "w-[70%] bg-brand shadow-[0_0_8px_rgba(229,29,59,0.65)]"
                        : "w-0 bg-brand/40 group-hover/nav:w-[70%]"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* ── Right actions ── */}
        <div className="flex items-center gap-2">
          {/* Language Switcher (EN / العربية) */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={language === "en" ? t("nav.switchToArabic") : t("nav.switchToEnglish")}
            title={language === "en" ? "عرض الفرص بالعربية" : "Switch to English"}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 sm:px-3 text-xs font-semibold text-content hover:border-brand/45 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Languages className="h-3.5 w-3.5 text-brand" />
            <span>{language === "en" ? "العربية" : "EN"}</span>
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((p) => !p);
                setUserMenuOpen(false);
              }}
              aria-label={unreadCount > 0 ? t("nav.notificationsUnread", { count: unreadCount }) : t("nav.notifications")}
              aria-expanded={notifOpen}
              className="relative flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-content-muted hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 end-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <NotificationDropdown
                onClose={() => setNotifOpen(false)}
                onSelect={(n) => setSelectedNotif(n)}
              />
            )}
            <NotificationModal
              notification={selectedNotif}
              onClose={() => setSelectedNotif(null)}
            />
          </div>

          {/* Auth Controls (Desktop / Tablet) */}
          {isAuthenticated && user ? (
            <div className="relative hidden sm:block" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((p) => !p);
                  setNotifOpen(false);
                }}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] pl-1.5 pr-3 py-1.5 text-sm font-medium text-white hover:border-brand/40 hover:bg-white/[0.07] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ backgroundColor: user.avatarColor || "#E51D3B" }}
                >
                  {initials}
                </span>
                <span className="max-w-[110px] truncate text-[13px]">
                  {user.fullName.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-content-muted transition-transform ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-60 rounded-2xl border border-white/15 bg-[#16161D] p-1.5 shadow-2xl origin-top-right z-[60]"
                >
                  <div className="border-b border-white/[0.08] px-3 py-2.5 mb-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
                      {isAdmin && (
                        <span className="rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                          {t("nav.admin")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-content-muted truncate">{user.email}</p>
                  </div>
                  {isAdmin && (
                    <Link
                      role="menuitem"
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-violet-300 hover:bg-violet-500/10 transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-violet-400" />
                      {t("nav.adminCenter")}
                    </Link>
                  )}
                  <Link
                    role="menuitem"
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-content hover:bg-white/[0.06] transition-colors"
                  >
                    <User className="h-4 w-4 text-content-muted" />
                    {t("nav.profileSecurity")}
                  </Link>
                  <Link
                    role="menuitem"
                    to="/opportunities"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-content hover:bg-white/[0.06] transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-content-muted" />
                    {t("nav.opportunities")}
                  </Link>
                  <Link
                    role="menuitem"
                    to="/journey"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-content hover:bg-white/[0.06] transition-colors"
                  >
                    <FolderKanban className="h-4 w-4 text-content-muted" />
                    {t("nav.journey")}
                  </Link>
                  <Link
                    role="menuitem"
                    to="/saved"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-content hover:bg-white/[0.06] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bookmark className="h-4 w-4 text-content-muted" />
                      {t("nav.savedItems")}
                    </span>
                    {totalSavedCount > 0 && (
                      <span className="badge bg-brand/15 text-brand text-[11px]">
                        {totalSavedCount}
                      </span>
                    )}
                  </Link>
                  <div className="my-1 h-px bg-white/[0.08]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    {t("nav.signOut")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/auth?mode=login"
                className="btn-ghost px-3.5 py-2 text-[13px] min-h-[40px]"
              >
                {t("nav.signIn")}
              </Link>
              <Link
                to="/auth?mode=signup"
                className="btn-primary px-4 py-2 text-[13px] min-h-[40px]"
              >
                {t("nav.joinNow")}
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen((p) => !p);
              setNotifOpen(false);
            }}
            aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            aria-expanded={mobileOpen}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-xl text-content-muted hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#13131A] animate-fadeIn">
          <div className="container-page py-3 flex flex-col gap-1">
            {isAuthenticated && user && (
              <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: user.avatarColor || "#E51D3B" }}
                >
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
                  <p className="text-xs text-content-muted truncate">{user.email}</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs font-semibold text-brand hover:underline shrink-0"
                >
                  {t("nav.profile")}
                </Link>
              </div>
            )}

            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3 min-h-[44px] text-sm font-medium transition-colors ${
                    isActive
                      ? "text-brand bg-brand/10"
                      : "text-content-muted hover:text-white hover:bg-white/[0.04]"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <l.Icon className="h-4 w-4" />
                  {l.label}
                  {"badge" in l && l.badge !== undefined && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {l.badge}
                    </span>
                  )}
                </span>
                <ChevronRight className={`h-4 w-4 opacity-40 ${isArabic ? "rotate-180" : ""}`} />
              </NavLink>
            ))}

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 min-h-[44px] text-sm font-medium transition-colors ${
                      isActive
                        ? "text-brand bg-brand/10"
                        : "text-content-muted hover:text-white hover:bg-white/[0.04]"
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <User className="h-4 w-4" />
                    {t("nav.profileSecurity")}
                  </span>
                  <ChevronRight className={`h-4 w-4 opacity-40 ${isArabic ? "rotate-180" : ""}`} />
                </NavLink>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 min-h-[44px] text-sm font-semibold text-red-300 hover:bg-red-500/15 transition-colors"
                >
                  <LogOut className="h-4 w-4" /> {t("nav.signOut")}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline min-h-[44px] text-sm"
                >
                  <LogIn className="h-4 w-4" /> {t("nav.signIn")}
                </Link>
                <Link
                  to="/auth?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary min-h-[44px] text-sm"
                >
                  <UserPlus className="h-4 w-4" /> {t("nav.joinNow")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

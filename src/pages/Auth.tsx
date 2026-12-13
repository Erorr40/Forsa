import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import ForsaLogo from "../components/ForsaLogo";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { localizeAuthError, localizeEducationLevel, localizePasswordStrengthLabel } from "../lib/i18n";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  getPasswordStrength,
} from "../services/authService";
import type { AuthField, EducationLevel } from "../types/index.ts";

type AuthMode = "login" | "signup" | "forgot";

interface AuthLocationState {
  from?: string;
  reason?: string;
}

const EDUCATION_LEVELS: EducationLevel[] = [
  "Preparatory School",
  "High School",
  "University Student",
  "Graduate",
  "Other",
];

function sanitizeRedirect(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/auth")) {
    return "/opportunities";
  }
  return raw;
}

export default function Auth({ initialMode }: { initialMode?: AuthMode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, signIn, signUp, signInDemo, signInAdmin, requestReset, confirmReset } =
    useAuth();
  const { showToast } = useToast();
  const { t, language, isArabic } = useApp();
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  const state = (location.state as AuthLocationState | null) ?? null;
  const redirectTarget = sanitizeRedirect(searchParams.get("redirect") ?? state?.from);

  const urlMode = searchParams.get("mode");
  const mode: AuthMode =
    urlMode === "signup" || urlMode === "forgot" || urlMode === "login"
      ? urlMode
      : initialMode ?? "login";

  useEffect(() => {
    setError(null);
    setErrorField(undefined);
  }, [mode]);

  // Shared UI states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<AuthField | undefined>(undefined);

  // Sign-in fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Sign-up fields
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [locationField, setLocationField] = useState("Cairo, Egypt");
  const [educationLevel, setEducationLevel] = useState<EducationLevel>("University Student");
  const [fieldOfInterest, setFieldOfInterest] = useState("Computer Science");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Forgot-password fields
  const [resetEmail, setResetEmail] = useState("");
  const [resetCodeSent, setResetCodeSent] = useState<string | null>(null);
  const [resetCodeInput, setResetCodeInput] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");
  const [resetConfirmPass, setResetConfirmPass] = useState("");
  const [showResetPass, setShowResetPass] = useState(false);

  const signupStrength = useMemo(() => getPasswordStrength(signupPassword), [signupPassword]);
  const resetStrength = useMemo(() => getPasswordStrength(resetNewPass), [resetNewPass]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  function switchMode(next: AuthMode) {
    setError(null);
    setErrorField(undefined);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("mode", next);
    setSearchParams(nextParams, { replace: true });
  }

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await signIn(loginEmail, loginPassword, rememberMe);
      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field);
        return;
      }
      showToast(t("auth.welcomeBackName", { name: res.data.fullName.split(" ")[0] }), "success");
      navigate(redirectTarget, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await signInDemo();
      if (!res.ok) {
        setError(res.error);
        return;
      }
      showToast(t("auth.signedInDemoName", { name: res.data.fullName }), "success");
      navigate(redirectTarget, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdminLogin() {
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await signInAdmin();
      if (!res.ok) {
        setError(res.error);
        return;
      }
      showToast(t("auth.signedInAdminName", { name: res.data.fullName }), "success");
      const target = searchParams.get("redirect") ? redirectTarget : "/admin";
      navigate(target, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await signUp({
        fullName,
        email: signupEmail,
        password: signupPassword,
        confirmPassword,
        location: locationField,
        educationLevel,
        fieldOfInterest,
      });
      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field);
        return;
      }
      showToast(t("auth.accountCreatedName", { name: res.data.fullName.split(" ")[0] }), "success");
      navigate(redirectTarget, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await requestReset(resetEmail);
      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field);
        return;
      }
      setResetCodeSent(res.data.code);
      showToast(t("auth.codeGenerated"), "info");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorField(undefined);
    setSubmitting(true);
    try {
      const res = await confirmReset(resetEmail, resetCodeInput, resetNewPass, resetConfirmPass);
      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field);
        return;
      }
      setResetCodeSent(null);
      showToast(t("auth.passwordResetSuccess"), "success");
      navigate(redirectTarget, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  const strengthBarColors: Record<number, string> = {
    0: "bg-ink-border",
    1: "bg-red-500",
    2: "bg-amber-500",
    3: "bg-blue-400",
    4: "bg-emerald-400",
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-x-clip py-10 sm:py-16">
      {/* Subtle radial background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 75% 15%, rgba(229,29,59,0.14) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 15% 85%, rgba(99,102,241,0.08) 0%, transparent 65%)",
        }}
      />

      <div className="container-page relative z-10">
        <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-12">
          {/* ─── Left brand & value panel ─── */}
          <div className="lg:col-span-5 space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-content-muted hover:text-white transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <BackArrow className="h-4 w-4" /> {t("auth.back")}
            </Link>

            <div>
              <div className="mb-4">
                <ForsaLogo size={36} />
              </div>
              <span className="badge bg-brand/15 text-brand border border-brand/25">
                <Sparkles className="h-3 w-3" /> {t("auth.badge")}
              </span>
              <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance leading-[1.15]">
                {t("auth.title")}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-content-muted leading-relaxed">
                {t("auth.subtitle")}
              </p>
            </div>

            <div className="hidden lg:grid gap-3 pt-2">
              {[
                { Icon: Compass, title: t("auth.feature1Title"), text: t("auth.feature1Text") },
                { Icon: GraduationCap, title: t("auth.feature2Title"), text: t("auth.feature2Text") },
                { Icon: FolderKanban, title: t("auth.feature3Title"), text: t("auth.feature3Text") },
              ].map(({ Icon, title, text }) => (
                <div
                  key={title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{title}</h2>
                    <p className="mt-0.5 text-xs text-content-muted leading-relaxed">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ─── Right Auth Card ─── */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#17171D] p-6 sm:p-8 shadow-2xl ring-1 ring-inset ring-white/[0.06]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-brand/15 blur-3xl"
              />

              <div className="relative z-10">
                {/* Contextual redirect reason */}
                {state?.reason && (
                  <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm text-content">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-brand mt-0.5" />
                    <span>{state.reason}</span>
                  </div>
                )}

                {/* Mode Tabs */}
                {mode !== "forgot" ? (
                  <div
                    key={mode}
                    role="tablist"
                    aria-label={t("auth.tabsLabel")}
                    className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0F1015] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "login"}
                      onClick={() => switchMode("login")}
                      style={{
                        backgroundColor: mode === "login" ? "#E51D3B" : "transparent",
                      }}
                      className={`min-h-[42px] whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                        mode === "login"
                          ? "text-white shadow-md shadow-brand/25"
                          : "text-content-muted hover:text-white"
                      }`}
                    >
                      {t("auth.signIn")}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "signup"}
                      onClick={() => switchMode("signup")}
                      style={{
                        backgroundColor: mode === "signup" ? "#E51D3B" : "transparent",
                      }}
                      className={`min-h-[42px] whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                        mode === "signup"
                          ? "text-white shadow-md shadow-brand/25"
                          : "text-content-muted hover:text-white"
                      }`}
                    >
                      {t("auth.createAccount")}
                    </button>
                  </div>
                ) : (
                  <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
                    <div>
                      <h2 className="text-xl font-bold text-white">{t("auth.resetTitle")}</h2>
                      <p className="mt-1 text-xs text-content-muted">
                        {t("auth.resetSubtitle")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetCodeSent(null);
                        switchMode("login");
                      }}
                      className="btn-ghost px-3 py-2 text-xs"
                    >
                      <BackArrow className="h-3.5 w-3.5" /> {t("auth.backSignIn")}
                    </button>
                  </div>
                )}

                {/* Global Form Error */}
                {error && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                    <span>{localizeAuthError(error, language)}</span>
                  </div>
                )}

                {/* ══════════════ SIGN IN FORM ══════════════ */}
                {mode === "login" && (
                  <>
                    <form onSubmit={handleSignIn} noValidate className="space-y-4">
                      <div>
                        <label htmlFor="login-email" className="block text-sm font-medium text-content">
                          {t("auth.email")}
                        </label>
                        <div className="relative mt-1.5">
                          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                          <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="you@example.com"
                            aria-invalid={errorField === "email" || errorField === "general"}
                            className={`input pl-10 min-h-[44px] ${
                              errorField === "email" ? "border-red-500 focus:border-red-500" : ""
                            }`}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <label htmlFor="login-password" className="block text-sm font-medium text-content">
                            {t("auth.password")}
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setResetEmail(loginEmail);
                              setResetCodeSent(null);
                              switchMode("forgot");
                            }}
                            className="text-xs font-medium text-brand hover:text-brand-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded px-1"
                          >
                            {t("auth.forgot")}
                          </button>
                        </div>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                          <input
                            id="login-password"
                            type={showLoginPass ? "text" : "password"}
                            autoComplete="current-password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder={t("auth.passwordPlaceholder")}
                            aria-invalid={errorField === "password" || errorField === "general"}
                            className={`input pl-10 pr-11 min-h-[44px] ${
                              errorField === "password" ? "border-red-500 focus:border-red-500" : ""
                            }`}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPass((v) => !v)}
                            aria-label={showLoginPass ? t("auth.hidePassword") : t("auth.showPassword")}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <label className="flex items-center gap-2.5 min-h-[40px] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-ink-border bg-ink-soft text-brand accent-[#E51D3B] focus-visible:ring-2 focus-visible:ring-brand"
                        />
                        <span className="text-sm text-content-muted">
                          {t("auth.remember")}
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary w-full min-h-[46px] text-sm"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> {t("auth.signingIn")}
                          </>
                        ) : (
                          <>
                            {t("auth.signInSubmit")} <ForwardArrow className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Divider + Instant Demo Login */}
                    <div className="my-6 flex items-center gap-3">
                      <div className="h-px flex-1 bg-white/10" />
                      <span className="text-xs font-medium text-content-muted">{t("auth.orTry")}</span>
                      <div className="h-px flex-1 bg-white/10" />
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-white">{t("auth.demoAccount")}</p>
                          <p className="mt-0.5 text-xs text-content-muted">
                            <code className="text-content">{DEMO_EMAIL}</code> ·{" "}
                            <code className="text-content">{DEMO_PASSWORD}</code>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLoginEmail(DEMO_EMAIL);
                              setLoginPassword(DEMO_PASSWORD);
                            }}
                            className="btn-ghost px-3 py-2 text-xs min-h-[40px]"
                          >
                            {t("auth.autofill")}
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={handleDemoLogin}
                            className="btn-outline px-4 py-2 text-xs min-h-[40px] border-brand/40 text-white hover:bg-brand/15"
                          >
                            {t("auth.demoStudent")}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/[0.05] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-violet-200 flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5 text-violet-400" />
                            {t("auth.adminAccount")}
                          </p>
                          <p className="mt-0.5 text-xs text-content-muted">
                            <code className="text-content">{ADMIN_EMAIL}</code> ·{" "}
                            <code className="text-content">{ADMIN_PASSWORD}</code>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLoginEmail(ADMIN_EMAIL);
                              setLoginPassword(ADMIN_PASSWORD);
                            }}
                            className="btn-ghost px-3 py-2 text-xs min-h-[40px]"
                          >
                            {t("auth.autofill")}
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={handleAdminLogin}
                            className="btn-outline px-4 py-2 text-xs min-h-[40px] border-violet-500/40 text-violet-200 hover:bg-violet-500/15"
                          >
                            {t("auth.adminContinue")}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* ══════════════ SIGN UP FORM ══════════════ */}
                {mode === "signup" && (
                  <form onSubmit={handleSignUp} noValidate className="space-y-4">
                    <div>
                      <label htmlFor="signup-name" className="block text-sm font-medium text-content">
                        {t("auth.fullName")}
                      </label>
                      <div className="relative mt-1.5">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                        <input
                          id="signup-name"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={t("auth.namePlaceholder")}
                          aria-invalid={errorField === "fullName"}
                          className={`input pl-10 min-h-[44px] ${
                            errorField === "fullName" ? "border-red-500" : ""
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="signup-email" className="block text-sm font-medium text-content">
                        {t("auth.email")}
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                        <input
                          id="signup-email"
                          type="email"
                          autoComplete="email"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder={t("auth.emailPlaceholder")}
                          aria-invalid={errorField === "email"}
                          className={`input pl-10 min-h-[44px] ${
                            errorField === "email" ? "border-red-500" : ""
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="signup-level" className="block text-sm font-medium text-content">
                          {t("auth.educationStage")}
                        </label>
                        <select
                          id="signup-level"
                          value={educationLevel}
                          onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                          className="input mt-1.5 min-h-[44px]"
                        >
                          {EDUCATION_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {localizeEducationLevel(lvl, language)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="signup-location" className="block text-sm font-medium text-content">
                          {t("auth.city")}
                        </label>
                        <div className="relative mt-1.5">
                          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                          <input
                            id="signup-location"
                            type="text"
                            value={locationField}
                            onChange={(e) => setLocationField(e.target.value)}
                            placeholder={t("auth.cityPlaceholder")}
                            className="input pl-10 min-h-[44px]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="signup-interest" className="block text-sm font-medium text-content">
                        {t("auth.fieldInterest")}
                      </label>
                      <div className="relative mt-1.5">
                        <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                        <input
                          id="signup-interest"
                          type="text"
                          value={fieldOfInterest}
                          onChange={(e) => setFieldOfInterest(e.target.value)}
                          placeholder={t("auth.fieldPlaceholder")}
                          className="input pl-10 min-h-[44px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="signup-password" className="block text-sm font-medium text-content">
                        {t("auth.password")}
                      </label>
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                        <input
                          id="signup-password"
                          type={showSignupPass ? "text" : "password"}
                          autoComplete="new-password"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder={t("auth.passwordRules")}
                          aria-invalid={errorField === "password"}
                          className={`input pl-10 pr-11 min-h-[44px] ${
                            errorField === "password" ? "border-red-500" : ""
                          }`}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPass((v) => !v)}
                          aria-label={showSignupPass ? t("auth.hidePassword") : t("auth.showPassword")}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          {showSignupPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      {/* Password strength bar */}
                      <div className="mt-2.5 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={`h-1.5 flex-1 rounded-full transition-colors ${
                                signupStrength.score >= step
                                  ? strengthBarColors[signupStrength.score]
                                  : "bg-white/10"
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-[11px] font-medium text-content-muted">
                            {localizePasswordStrengthLabel(signupStrength.label, language)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-content-muted">
                          <span className={signupStrength.checks.minLength ? "text-emerald-400" : ""}>
                            {signupStrength.checks.minLength ? "✓" : "•"} {t("auth.checkLength")}
                          </span>
                          <span className={signupStrength.checks.hasLetter ? "text-emerald-400" : ""}>
                            {signupStrength.checks.hasLetter ? "✓" : "•"} {t("auth.checkLetter")}
                          </span>
                          <span className={signupStrength.checks.hasNumber ? "text-emerald-400" : ""}>
                            {signupStrength.checks.hasNumber ? "✓" : "•"} {t("auth.checkNumber")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="signup-confirm" className="block text-sm font-medium text-content">
                        {t("auth.confirmPassword")}
                      </label>
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                        <input
                          id="signup-confirm"
                          type={showConfirmPass ? "text" : "password"}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={t("auth.confirmPlaceholder")}
                          aria-invalid={errorField === "confirmPassword"}
                          className={`input pl-10 pr-11 min-h-[44px] ${
                            errorField === "confirmPassword" ? "border-red-500" : ""
                          }`}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPass((v) => !v)}
                          aria-label={showConfirmPass ? t("auth.hideConfirmPassword") : t("auth.showConfirmPassword")}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {confirmPassword.length > 0 && confirmPassword === signupPassword && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
                          <Check className="h-3.5 w-3.5" /> {t("auth.passwordsMatch")}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full min-h-[46px] text-sm"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> {t("auth.creating")}
                        </>
                      ) : (
                        <>
                          {t("auth.createFree")} <ForwardArrow className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* ══════════════ FORGOT PASSWORD FORM ══════════════ */}
                {mode === "forgot" && (
                  <>
                    {!resetCodeSent ? (
                      <form onSubmit={handleRequestReset} noValidate className="space-y-4">
                        <div>
                          <label htmlFor="reset-email" className="block text-sm font-medium text-content">
                            {t("auth.accountEmail")}
                          </label>
                          <div className="relative mt-1.5">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                            <input
                              id="reset-email"
                              type="email"
                              autoComplete="email"
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              placeholder={t("auth.emailPlaceholder2")}
                              className="input pl-10 min-h-[44px]"
                              required
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn-primary w-full min-h-[46px]"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" /> {t("auth.sendingCode")}
                            </>
                          ) : (
                            <>
                              {t("auth.sendCode")} <ForwardArrow className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleConfirmReset} noValidate className="space-y-4">
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                          <p className="font-semibold">{t("auth.localCodeTitle")}</p>
                          <p className="mt-1 text-content-muted">
                            {t("auth.localCodeBefore")}{" "}
                            <button
                              type="button"
                              onClick={() => setResetCodeInput(resetCodeSent)}
                              className="font-mono font-bold text-amber-300 underline hover:text-white"
                            >
                              {resetCodeSent}
                            </button>{" "}
                            {t("auth.localCodeAfter")}
                          </p>
                        </div>

                        <div>
                          <label htmlFor="reset-code" className="block text-sm font-medium text-content">
                            {t("auth.codeLabel")}
                          </label>
                          <div className="relative mt-1.5">
                            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                            <input
                              id="reset-code"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={resetCodeInput}
                              onChange={(e) => setResetCodeInput(e.target.value)}
                              placeholder="000000"
                              className="input pl-10 font-mono tracking-[0.25em] min-h-[44px]"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="reset-new-password" className="block text-sm font-medium text-content">
                            {t("auth.newPassword")}
                          </label>
                          <div className="relative mt-1.5">
                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                            <input
                              id="reset-new-password"
                              type={showResetPass ? "text" : "password"}
                              autoComplete="new-password"
                              value={resetNewPass}
                              onChange={(e) => setResetNewPass(e.target.value)}
                              placeholder={t("auth.passwordRules")}
                              className="input pl-10 pr-11 min-h-[44px]"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetPass((v) => !v)}
                              aria-label={showResetPass ? t("auth.hidePassword") : t("auth.showPassword")}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:text-white transition-colors"
                            >
                              {showResetPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            {[1, 2, 3, 4].map((step) => (
                              <span
                                key={step}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  resetStrength.score >= step
                                    ? strengthBarColors[resetStrength.score]
                                    : "bg-white/10"
                                }`}
                              />
                            ))}
                            <span className="ml-2 text-[11px] text-content-muted">
                              {localizePasswordStrengthLabel(resetStrength.label, language)}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="reset-confirm-password" className="block text-sm font-medium text-content">
                            {t("auth.confirmNewPassword")}
                          </label>
                          <div className="relative mt-1.5">
                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
                            <input
                              id="reset-confirm-password"
                              type="password"
                              autoComplete="new-password"
                              value={resetConfirmPass}
                              onChange={(e) => setResetConfirmPass(e.target.value)}
                              placeholder={t("auth.confirmNewPlaceholder")}
                              className="input pl-10 min-h-[44px]"
                              required
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn-primary w-full min-h-[46px]"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" /> {t("auth.resetting")}
                            </>
                          ) : (
                            t("auth.resetSubmit")
                          )}
                        </button>
                      </form>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

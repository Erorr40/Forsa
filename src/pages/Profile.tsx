import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  MapPin,
  GraduationCap,
  Bookmark,
  FolderKanban,
  Edit3,
  Check,
  X,
  LogOut,
  Shield,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { AVATAR_PALETTE, getPasswordStrength } from "../services/authService";
import { localizeAuthError, localizeEducationLevel, localizePasswordStrengthLabel } from "../lib/i18n";
import type { EducationLevel } from "../types/index.ts";

const EDUCATION_LEVELS: EducationLevel[] = [
  "Preparatory School",
  "High School",
  "University Student",
  "Graduate",
  "Other",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (!parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Profile() {
  const { applications, totalSavedCount, t, language } = useApp();
  const { user, updateProfile, changePassword, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [location, setLocation] = useState(user?.location ?? "");
  const [fieldOfInterest, setFieldOfInterest] = useState(user?.fieldOfInterest ?? "");
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    user?.educationLevel ?? "University Student"
  );
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor ?? "#E51D3B");
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setEmail(user.email);
    setLocation(user.location);
    setFieldOfInterest(user.fieldOfInterest);
    setEducationLevel(user.educationLevel);
    setBio(user.bio);
    setAvatarColor(user.avatarColor);
  }, [user]);

  if (!user) return null;

  function cancelEdit() {
    if (!user) return;
    setFullName(user.fullName);
    setEmail(user.email);
    setLocation(user.location);
    setFieldOfInterest(user.fieldOfInterest);
    setEducationLevel(user.educationLevel);
    setBio(user.bio);
    setAvatarColor(user.avatarColor);
    setProfileError(null);
    setEditing(false);
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setSavingProfile(true);
    try {
      const res = await updateProfile({
        fullName,
        email,
        location,
        fieldOfInterest,
        educationLevel,
        bio,
        avatarColor,
      });
      if (!res.ok) {
        setProfileError(localizeAuthError(res.error, language));
        return;
      }
      setEditing(false);
      showToast(t("profile.updated"), "success");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setSavingPassword(true);
    try {
      const res = await changePassword(currentPassword, newPassword, confirmNewPassword);
      if (!res.ok) {
        setPasswordError(localizeAuthError(res.error, language));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      showToast(t("profile.passwordChanged"), "success");
    } finally {
      setSavingPassword(false);
    }
  }

  function handleSignOut() {
    signOut();
    showToast(t("profile.signedOut"), "info");
    navigate("/");
  }

  const completedFields = [
    user.fullName,
    user.email,
    user.location,
    user.fieldOfInterest,
    user.educationLevel,
    user.bio,
  ].filter((v) => v.trim().length > 0).length;
  const completeness = Math.round((completedFields / 6) * 100);
  const strength = getPasswordStrength(newPassword);

  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* ─── Left Column: Profile Summary ─── */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-6 text-center">
            {user.isDemo && !avatarImgFailed ? (
              <img
                src="https://i.pravatar.cc/160?img=12"
                alt={user.fullName}
                onError={() => setAvatarImgFailed(true)}
                className="mx-auto h-24 w-24 rounded-full object-cover border-2 border-brand/50 shadow-lg"
              />
            ) : (
              <div
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/15 text-2xl font-extrabold text-white shadow-lg"
                style={{ backgroundColor: avatarColor }}
              >
                {getInitials(fullName || user.fullName)}
              </div>
            )}

            {editing && (
              <div className="mt-4 flex items-center justify-center gap-2" aria-label={t("profile.avatarColor")}>
                {AVATAR_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAvatarColor(hex)}
                    aria-label={t("profile.selectAvatarColor", { color: hex })}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      avatarColor === hex ? "scale-110 border-white" : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-center gap-2">
              <h1 className="text-xl font-bold text-white">{user.fullName}</h1>
              {user.isDemo && (
                <span className="badge bg-amber-500/15 text-amber-300 border border-amber-500/25">
                  Demo
                </span>
              )}
            </div>
            <p className="text-sm text-content-muted mt-0.5">{user.email}</p>

            <div className="mt-4 flex flex-col gap-2 text-sm">
              <span className="flex items-center justify-center gap-1.5 text-content-muted">
                <MapPin className="h-4 w-4" /> {user.location || t("profile.addCity")}
              </span>
              <span className="flex items-center justify-center gap-1.5 text-content-muted">
                <GraduationCap className="h-4 w-4" /> {localizeEducationLevel(user.educationLevel, language)}
                {user.fieldOfInterest ? ` · ${user.fieldOfInterest}` : ""}
              </span>
            </div>

            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="btn-outline w-full mt-5 min-h-[44px]"
              >
                <Edit3 className="h-4 w-4" /> {t("profile.editProfile")}
              </button>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Link
                to="/journey"
                className="rounded-xl bg-ink-soft p-3 hover:bg-white/[0.07] transition-colors"
              >
                <p className="text-2xl font-extrabold text-brand">{applications.length}</p>
                <p className="text-xs text-content-muted">{t("profile.applications")}</p>
              </Link>
              <Link
                to="/saved"
                className="rounded-xl bg-ink-soft p-3 hover:bg-white/[0.07] transition-colors"
              >
                <p className="text-2xl font-extrabold text-brand">{totalSavedCount}</p>
                <p className="text-xs text-content-muted">{t("profile.savedItems")}</p>
              </Link>
            </div>
          </div>

          {/* Profile completeness */}
          <div className="card p-5">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-semibold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-brand" /> {t("profile.completeness")}
              </span>
              <span className="font-bold text-brand">{completeness}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-ink-soft">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-content-muted">
              {completeness === 100
                ? t("profile.complete")
                : t("profile.completeHint")}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="btn-outline w-full min-h-[44px] border-red-500/30 text-red-300 hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" /> {t("profile.signOut")}
          </button>
        </div>

        {/* ─── Right Column: Account Details & Security ─── */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <User className="h-5 w-5 text-brand" /> {t("profile.accountDetails")}
              </h2>
              {editing && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-ghost px-3 py-2 text-xs min-h-[40px]"
                  >
                    <X className="h-4 w-4" /> {t("profile.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary px-4 py-2 text-xs min-h-[40px]"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {t("profile.saveChanges")}
                  </button>
                </div>
              )}
            </div>

            {profileError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.fullName")}</span>
                <input
                  value={fullName}
                  disabled={!editing}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input mt-1.5 min-h-[44px] disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.email")}</span>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    disabled={!editing}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input pl-9 min-h-[44px] disabled:opacity-65"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.location")}</span>
                <input
                  value={location}
                  disabled={!editing}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t("profile.locationPlaceholder")}
                  className="input mt-1.5 min-h-[44px] disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.educationStage")}</span>
                <select
                  value={educationLevel}
                  disabled={!editing}
                  onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                  className="input mt-1.5 min-h-[44px] disabled:opacity-65"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {localizeEducationLevel(lvl, language)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm text-content-muted">{t("profile.fieldOfInterest")}</span>
                <input
                  value={fieldOfInterest}
                  disabled={!editing}
                  onChange={(e) => setFieldOfInterest(e.target.value)}
                  placeholder={t("profile.fieldPlaceholder")}
                  className="input mt-1.5 min-h-[44px] disabled:opacity-65"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm text-content-muted">{t("profile.bio")}</span>
                <textarea
                  rows={3}
                  value={bio}
                  disabled={!editing}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t("profile.bioPlaceholder")}
                  className="input mt-1.5 disabled:opacity-65 resize-none"
                />
              </label>
            </div>
          </form>

          {/* Security / Password Change */}
          <form onSubmit={handleChangePassword} className="card p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Shield className="h-5 w-5 text-brand" /> {t("profile.passwordSecurity")}
              </h2>
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-content-muted hover:text-white transition-colors"
              >
                {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showPasswords ? t("profile.hidePasswords") : t("profile.showPasswords")}
              </button>
            </div>

            {passwordError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.currentPassword")}</span>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted" />
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="input pl-9 min-h-[44px]"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.newPassword")}</span>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted" />
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input pl-9 min-h-[44px]"
                    required
                  />
                </div>
                {newPassword.length > 0 && (
                  <p className="mt-1 text-[11px] text-content-muted">{t("profile.strength", { label: localizePasswordStrengthLabel(strength.label, language) })}</p>
                )}
              </label>

              <label className="block">
                <span className="text-sm text-content-muted">{t("profile.confirmNew")}</span>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted" />
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="input pl-9 min-h-[44px]"
                    required
                  />
                </div>
              </label>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn-outline min-h-[44px]"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {t("profile.updating")}
                  </>
                ) : (
                  t("profile.updatePassword")
                )}
              </button>
            </div>
          </form>

          <div className="grid sm:grid-cols-2 gap-4">
            <Link to="/journey" className="card card-hover p-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <FolderKanban className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{t("profile.myJourney")}</p>
                <p className="text-xs text-content-muted">{t("profile.journeyDesc")}</p>
              </div>
            </Link>
            <Link to="/saved" className="card card-hover p-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <Bookmark className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{t("profile.saved")}</p>
                <p className="text-xs text-content-muted">{t("profile.savedDesc", { count: totalSavedCount })}</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

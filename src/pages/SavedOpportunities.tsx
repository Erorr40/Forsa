import { Link } from "react-router-dom";
import { Bookmark, School, Building2, ArrowLeft, ArrowRight, Trash2, LogIn } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import OpportunityCard from "../components/OpportunityCard";
import { EmptyState } from "../components/StateViews";
import ImageWithFallback from "../components/ImageWithFallback";

export default function SavedOpportunities() {
  const {
    opportunities,
    schools,
    universities,
    savedOpportunities,
    savedSchools,
    savedUniversities,
    toggleSavedSchool,
    toggleSavedUniversity,
    clearSaved,
    totalSavedCount,
    t,
    isArabic,
  } = useApp();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  const savedOpps = opportunities.filter((o) => savedOpportunities.includes(o.id));
  const savedS = schools.filter((s) => savedSchools.includes(s.id));
  const savedU = universities.filter((u) => savedUniversities.includes(u.id));

  const empty = totalSavedCount === 0;

  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <Bookmark className="h-7 w-7 text-brand" /> {t("saved.title")}
          </h1>
          <p className="mt-1 text-content-muted">{t("saved.subtitle")}</p>
        </div>
        {!empty && (
          <button
            type="button"
            onClick={() => {
              clearSaved();
              showToast(t("saved.clearToast"), "info");
            }}
            className="btn-ghost text-xs text-content-muted hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" /> {t("common.clearAll")} ({totalSavedCount})
          </button>
        )}
      </div>

      {!isAuthenticated && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/25 bg-brand/[0.07] px-5 py-4">
          <p className="text-sm text-content">
            {empty
              ? t("saved.guestEmpty")
              : t("saved.guestItems")}
          </p>
          <Link
            to="/auth?mode=login&redirect=%2Fsaved"
            className="btn-primary px-4 py-2 text-xs min-h-[40px]"
          >
            <LogIn className="h-3.5 w-3.5" /> {t("saved.signInJoin")}
          </Link>
        </div>
      )}

      {empty ? (
        <EmptyState
          title={t("saved.emptyTitle")}
          hint={t("saved.emptyHint")}
          action={
            <>
              <Link to="/explore" className="btn-primary">
                {t("saved.explore")}
              </Link>
              <Link to="/education" className="btn-outline">
                {t("saved.education")}
              </Link>
            </>
          }
        />
      ) : (
        <div className="space-y-12">
          {savedOpps.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-brand" /> {t("saved.opportunities")}
                <span className="badge bg-ink-soft text-content-muted">{savedOpps.length}</span>
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedOpps.map((o) => (
                  <OpportunityCard key={o.id} opp={o} />
                ))}
              </div>
            </section>
          )}

          {savedS.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <School className="h-5 w-5 text-brand" /> {t("saved.schools")}
                <span className="badge bg-ink-soft text-content-muted">{savedS.length}</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedS.map((s) => (
                  <div
                    key={s.id}
                    className="card card-hover group relative flex items-center gap-3 p-4"
                  >
                    <ImageWithFallback
                      src={s.image}
                      alt={s.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/education/school/${s.id}`}
                        className="font-medium truncate block group-hover:text-brand transition-colors after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline"
                      >
                        {s.name}
                      </Link>
                      <p className="text-xs text-content-muted">{s.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSavedSchool(s.id);
                        showToast(t("saved.removeToast", { name: s.name }), "info");
                      }}
                      aria-label={t("saved.removeAria", { name: s.name })}
                      className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand hover:bg-brand/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <Bookmark className="h-4 w-4 fill-brand" />
                    </button>
                    <ForwardArrow className="h-4 w-4 shrink-0 text-content-muted group-hover:text-brand" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {savedU.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-brand" /> {t("saved.universities")}
                <span className="badge bg-ink-soft text-content-muted">{savedU.length}</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedU.map((u) => (
                  <div
                    key={u.id}
                    className="card card-hover group relative flex items-center gap-3 p-4"
                  >
                    <ImageWithFallback
                      src={u.image}
                      alt={u.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/education/university/${u.id}`}
                        className="font-medium truncate block group-hover:text-brand transition-colors after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline"
                      >
                        {u.name}
                      </Link>
                      <p className="text-xs text-content-muted">{u.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSavedUniversity(u.id);
                        showToast(t("saved.removeToast", { name: u.name }), "info");
                      }}
                      aria-label={t("saved.removeAria", { name: u.name })}
                      className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand hover:bg-brand/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <Bookmark className="h-4 w-4 fill-brand" />
                    </button>
                    <ForwardArrow className="h-4 w-4 shrink-0 text-content-muted group-hover:text-brand" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

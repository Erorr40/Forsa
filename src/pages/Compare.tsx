import { Link, useSearchParams } from "react-router-dom";
import { GitCompare, X, ArrowLeft, ArrowRight, Building2, School as SchoolIcon, Plus, Info } from "lucide-react";
import { useApp } from "../context/AppContext";
import { EmptyState } from "../components/StateViews";
import { formatDate } from "../lib/format";
import { localizeFacultyDomain, localizeSchoolType, localizeUniversityType, type I18nKey } from "../lib/i18n";
import type { AppLanguage, FacultyDomain, School, University } from "../types/index.ts";

type Kind = "school" | "university";

interface CompareRow<T> {
  labelKey: I18nKey;
  get: (item: T, lang: AppLanguage) => string;
}

const schoolRows: CompareRow<School>[] = [
  { labelKey: "compare.row.location", get: (s) => s.location },
  { labelKey: "compare.row.type", get: (s, lang) => localizeSchoolType(s.type, lang) },
  { labelKey: "compare.row.partner", get: (s) => s.partner ?? "—" },
  { labelKey: "compare.row.tuition", get: (s) => s.tuition ?? "—" },
  { labelKey: "compare.row.programs", get: (s) => s.programs.join(", ") },
  { labelKey: "compare.row.requiredGrade", get: (s) => s.requiredGrade ?? "—" },
  { labelKey: "compare.row.deadline", get: (s, lang) => formatDate(s.deadline, lang) },
  { labelKey: "compare.row.documents", get: (s) => s.documents.join(", ") },
  { labelKey: "compare.row.certifications", get: (s) => s.certifications.join(", ") },
  { labelKey: "compare.row.training", get: (s) => s.training.join(", ") },
];

const universityRows: CompareRow<University>[] = [
  { labelKey: "compare.row.location", get: (u) => u.location },
  { labelKey: "compare.row.type", get: (u, lang) => localizeUniversityType(u.type, lang) },
  { labelKey: "compare.row.faculties", get: (u, lang) => u.faculties.map((f) => localizeFacultyDomain(f as FacultyDomain, lang)).join(", ") },
  { labelKey: "compare.row.majors", get: (u) => u.majors.join(", ") },
  { labelKey: "compare.row.tuition", get: (u) => u.tuitionFees },
  { labelKey: "compare.row.scholarships", get: (u) => u.scholarships.join(", ") },
  { labelKey: "compare.row.careerPaths", get: (u) => u.careerPaths.join(", ") },
  { labelKey: "compare.row.deadline", get: (u, lang) => formatDate(u.deadline, lang) },
];

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const kind: Kind = params.get("kind") === "university" ? "university" : "school";

  const {
    schools,
    universities,
    getSchoolById,
    getUniversityById,
    compareSchools,
    compareUniversities,
    toggleCompareSchool,
    toggleCompareUniversity,
    clearCompare,
    t,
    language,
    isArabic,
  } = useApp();
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  function setKind(nextKind: Kind) {
    const next = new URLSearchParams(params);
    next.set("kind", nextKind);
    setParams(next, { replace: true });
  }

  const schoolItems = compareSchools
    .map((id) => getSchoolById(id))
    .filter((s): s is School => Boolean(s));
  const universityItems = compareUniversities
    .map((id) => getUniversityById(id))
    .filter((u): u is University => Boolean(u));

  const ids = kind === "school" ? compareSchools : compareUniversities;
  const allOptions = kind === "school" ? schools : universities;
  const toggle = kind === "school" ? toggleCompareSchool : toggleCompareUniversity;
  const selectedCount = kind === "school" ? schoolItems.length : universityItems.length;
  const kindPlural = kind === "school" ? t("compare.kindSchools") : t("compare.kindUniversities");
  const kindSingular = kind === "school" ? t("compare.kindSchool") : t("compare.kindUniversity");

  return (
    <div className="container-page py-8 animate-fadeIn">
      <Link
        to={`/education?tab=${kind}`}
        className="link-muted inline-flex items-center gap-1 text-sm mb-4"
      >
        <BackArrow className="h-4 w-4" /> {t("compare.back")}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <GitCompare className="h-7 w-7 text-brand" /> {t("compare.title")}
          </h1>
          <p className="mt-1 text-content-muted">
            {t("compare.subtitle", { kind: kindPlural })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setKind("school")}
            className={`btn min-h-[44px] ${kind === "school" ? "btn-primary" : "btn-outline"}`}
          >
            <SchoolIcon className="h-4 w-4" /> {t("compare.schools")} ({schoolItems.length})
          </button>
          <button
            type="button"
            onClick={() => setKind("university")}
            className={`btn min-h-[44px] ${kind === "university" ? "btn-primary" : "btn-outline"}`}
          >
            <Building2 className="h-4 w-4" /> {t("compare.universities")} ({universityItems.length})
          </button>
        </div>
      </div>

      {/* Picker */}
      {allOptions.length > 0 && (
        <div className="card p-4 mb-6">
          <p className="text-sm text-content-muted mb-3">
            {t("compare.selectPrompt", { kind: kindPlural })}
          </p>
          <div className="flex flex-wrap gap-2">
            {allOptions.map((o) => {
              const active = ids.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => toggle(o.id)}
                  aria-pressed={active}
                  className={`chip ${active ? "chip-active" : ""}`}
                >
                  {active ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  {o.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedCount === 1 && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <Info className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            {t("compare.needMore", { kind: kindSingular })}
          </span>
        </div>
      )}

      {selectedCount === 0 ? (
        <EmptyState
          title={t("compare.emptyTitle")}
          hint={t("compare.emptyHint", { kind: kindPlural })}
          action={
            <Link to={`/education?tab=${kind}`} className="btn-primary">
              {t("compare.browse", { kind: kindPlural })}
            </Link>
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-ink-border">
                <th className="p-4 text-start text-content-muted font-medium w-44">{t("compare.attribute")}</th>
                {(kind === "school" ? schoolItems : universityItems).map((it) => (
                  <th key={it.id} className="p-4 text-start align-top">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-content">{it.name}</span>
                      <button
                        type="button"
                        onClick={() => toggle(it.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted hover:text-brand hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        aria-label={t("compare.remove", { name: it.name })}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <Link
                      to={
                        kind === "school"
                          ? `/education/school/${it.id}`
                          : `/education/university/${it.id}`
                      }
                      className="text-xs text-brand hover:underline"
                    >
                      {t("compare.viewDetails")}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kind === "school"
                ? schoolRows.map((row, i) => (
                    <tr key={row.labelKey} className={i % 2 === 0 ? "" : "bg-ink-soft/40"}>
                      <td className="p-4 text-content-muted font-medium">{t(row.labelKey)}</td>
                      {schoolItems.map((it) => (
                        <td key={it.id} className="p-4 text-content">
                          {row.get(it, language)}
                        </td>
                      ))}
                    </tr>
                  ))
                : universityRows.map((row, i) => (
                    <tr key={row.labelKey} className={i % 2 === 0 ? "" : "bg-ink-soft/40"}>
                      <td className="p-4 text-content-muted font-medium">{t(row.labelKey)}</td>
                      {universityItems.map((it) => (
                        <td key={it.id} className="p-4 text-content">
                          {row.get(it, language)}
                        </td>
                      ))}
                    </tr>
                  ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-ink-border">
            <button
              type="button"
              onClick={() => clearCompare(kind)}
              className="btn-ghost text-brand"
            >
              <X className="h-4 w-4" /> {t("common.clearAll")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

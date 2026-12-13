import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  MapPin,
  ArrowLeft,
  ArrowRight,
  GitCompare,
  Bookmark,
  Search,
  X,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import ImageWithFallback, { isPosterAsset } from "../components/ImageWithFallback";
import { EmptyState } from "../components/StateViews";
import {
  SchoolFinderFilledIcon,
  UniversityFinderFilledIcon,
  ScholarshipsFilledIcon,
} from "../components/ForsaIcons";
import OpportunityCard from "../components/OpportunityCard";
import { categoryPrepGuides } from "../data/prepGuides";
import { PrepGuideButton } from "../components/PrepGuideModal";
import type { FacultyDomain, SchoolGroup } from "../types/index.ts";
import { localizeFacultyDomain, localizeSchoolType, localizeUniversityType } from "../lib/i18n";

type Tab = "school" | "university" | "scholarships";
type SchoolGroupFilter = "all" | SchoolGroup;
type ScholarshipModeFilter = "all" | "online" | "offline";

const UNI_TYPES = ["All", "Government", "National", "Private", "International"] as const;
const FACULTY_FILTERS: readonly ("All" | FacultyDomain)[] = [
  "All",
  "Engineering",
  "Computers & AI",
  "Medicine & Health",
  "Business & Economics",
  "Sciences & Arts",
];

function parseSchoolGroup(val: string | null): SchoolGroupFilter {
  return val === "iats" || val === "american" || val === "national" ? val : "all";
}

export default function EducationGuide() {
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: Tab =
    tabParam === "university"
      ? "university"
      : tabParam === "scholarships"
      ? "scholarships"
      : "school";
  const schoolGroup = parseSchoolGroup(params.get("group"));

  const [query, setQuery] = useState("");
  const [uniTypeFilter, setUniTypeFilter] = useState<string>("All");
  const [facultyFilter, setFacultyFilter] = useState<"All" | FacultyDomain>("All");
  const [scholarshipMode, setScholarshipMode] = useState<ScholarshipModeFilter>("all");

  const {
    schools,
    universities,
    opportunities,
    toggleSavedSchool,
    isSavedSchool,
    toggleSavedUniversity,
    isSavedUniversity,
    t,
    language,
    isArabic,
  } = useApp();
  const { showToast } = useToast();
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  function setTab(nextTab: Tab) {
    setQuery("");
    setUniTypeFilter("All");
    setFacultyFilter("All");
    setScholarshipMode("all");
    const next = new URLSearchParams(params);
    next.set("tab", nextTab);
    if (nextTab !== "school") next.delete("group");
    setParams(next, { replace: true });
  }

  function setSchoolGroupFilter(nextGroup: SchoolGroupFilter) {
    const next = new URLSearchParams(params);
    next.set("tab", "school");
    if (nextGroup === "all") next.delete("group");
    else next.set("group", nextGroup);
    setParams(next, { replace: true });
  }

  const iatsCount = useMemo(() => schools.filter((s) => s.group === "iats").length, []);
  const americanCount = useMemo(() => schools.filter((s) => s.group === "american").length, []);
  const nationalCount = useMemo(() => schools.filter((s) => s.group === "national").length, []);

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schools.filter((s) => {
      const matchesGroup = schoolGroup === "all" || s.group === schoolGroup;
      const matchesQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        (s.partner?.toLowerCase().includes(q) ?? false) ||
        s.programs.some((p) => p.toLowerCase().includes(q));
      return matchesGroup && matchesQ;
    });
  }, [query, schoolGroup]);

  const filteredUniversities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return universities.filter((u) => {
      const matchesType = uniTypeFilter === "All" || u.type === uniTypeFilter;
      const matchesFaculty =
        facultyFilter === "All" || u.facultyDomains.includes(facultyFilter);
      const matchesQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q) ||
        u.faculties.some((f) => f.toLowerCase().includes(q)) ||
        u.majors.some((m) => m.toLowerCase().includes(q));
      return matchesType && matchesFaculty && matchesQ;
    });
  }, [query, uniTypeFilter, facultyFilter]);

  const allScholarships = useMemo(
    () => opportunities.filter((o) => o.category === "scholarships"),
    [opportunities]
  );

  const filteredScholarships = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allScholarships.filter((o) => {
      const matchesMode =
        scholarshipMode === "all" ||
        (scholarshipMode === "online" ? o.isOnline : !o.isOnline);
      const matchesQ =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.organizer.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q);
      return matchesMode && matchesQ;
    });
  }, [allScholarships, query, scholarshipMode]);

  return (
    <div className="container-page py-8 animate-fadeIn">
      {/* Hero */}
      <div className="card p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-2xl">
          <span className="badge bg-brand/15 text-brand">{t("edu.badge")}</span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-balance">
            {t("edu.title")}
          </h1>
          <p className="mt-4 text-content-muted text-balance">
            {t("edu.subtitle")}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab("school")}
          className={`btn min-h-[44px] ${tab === "school" ? "btn-primary" : "btn-outline"}`}
        >
          <SchoolFinderFilledIcon className="h-4 w-4" /> {t("edu.schoolFinder")} ({schools.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("university")}
          className={`btn min-h-[44px] ${tab === "university" ? "btn-primary" : "btn-outline"}`}
        >
          <UniversityFinderFilledIcon className="h-4 w-4" /> {t("edu.universityFinder")} ({universities.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("scholarships")}
          className={`btn min-h-[44px] ${tab === "scholarships" ? "btn-primary" : "btn-outline"}`}
        >
          <ScholarshipsFilledIcon className="h-4 w-4" /> {t("edu.scholarships")} ({allScholarships.length})
        </button>
        {tab === "scholarships" ? (
          <Link to="/explore?category=scholarships" className="btn-ghost ml-auto min-h-[44px]">
            {t("edu.openExplore")} <ForwardArrow className="h-4 w-4" />
          </Link>
        ) : (
          <Link to={`/compare?kind=${tab}`} className="btn-ghost ml-auto min-h-[44px]">
            <GitCompare className="h-4 w-4" /> {tab === "school" ? t("edu.compareSchools") : t("edu.compareUniversities")}
          </Link>
        )}
      </div>

      {/* Search + Category Filters */}
      <div className="card p-4 mb-6 space-y-4">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted pointer-events-none"
          />
          <input
            type="search"
            aria-label={
              tab === "school"
                ? t("edu.searchSchools")
                : tab === "university"
                ? t("edu.searchUniversities")
                : t("edu.searchScholarships")
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              tab === "school"
                ? t("edu.searchSchoolsPlaceholder")
                : tab === "university"
                ? t("edu.searchUniversitiesPlaceholder")
                : t("edu.searchScholarshipsPlaceholder")
            }
            className="input pl-10 pr-10 min-h-[44px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("common.clearSearch")}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-content-muted hover:text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {tab === "school" ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("edu.filterSchoolsAria")}>
              <span className="text-xs font-medium text-content-muted">{t("edu.track")}</span>
              <button
                type="button"
                onClick={() => setSchoolGroupFilter("all")}
                className={`chip ${schoolGroup === "all" ? "chip-active" : ""}`}
              >
                {t("edu.allSchools")} ({schools.length})
              </button>
              <button
                type="button"
                onClick={() => setSchoolGroupFilter("iats")}
                className={`chip ${schoolGroup === "iats" ? "chip-active" : ""}`}
              >
                <Sparkles className="h-3.5 w-3.5" /> {t("edu.iats")} ({iatsCount})
              </button>
              <button
                type="button"
                onClick={() => setSchoolGroupFilter("american")}
                className={`chip ${schoolGroup === "american" ? "chip-active" : ""}`}
              >
                <GraduationCap className="h-3.5 w-3.5" /> {t("edu.american")} ({americanCount})
              </button>
              <button
                type="button"
                onClick={() => setSchoolGroupFilter("national")}
                className={`chip ${schoolGroup === "national" ? "chip-active" : ""}`}
              >
                {t("edu.technical")} ({nationalCount})
              </button>
            </div>
          </div>
        ) : tab === "university" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("edu.filterUniversitiesTypeAria")}>
              <span className="text-xs font-medium text-content-muted">{t("edu.type")}</span>
              {UNI_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setUniTypeFilter(type)}
                  className={`chip ${uniTypeFilter === type ? "chip-active" : ""}`}
                >
                  {type === "All" ? t("common.all") : localizeUniversityType(type, language)}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("edu.filterUniversitiesFacultyAria")}>
              <span className="text-xs font-medium text-content-muted">{t("edu.faculty")}</span>
              {FACULTY_FILTERS.map((faculty) => (
                <button
                  key={faculty}
                  type="button"
                  onClick={() => setFacultyFilter(faculty)}
                  className={`chip ${facultyFilter === faculty ? "chip-active" : ""}`}
                >
                  {faculty === "All" ? t("edu.allFaculties") : localizeFacultyDomain(faculty, language)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("edu.filterScholarshipsModeAria")}>
            <span className="text-xs font-medium text-content-muted">{t("edu.mode")}</span>
            {(["all", "online", "offline"] as ScholarshipModeFilter[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setScholarshipMode(m)}
                className={`chip ${scholarshipMode === m ? "chip-active" : ""}`}
              >
                {m === "all" ? t("common.all") : m === "online" ? t("common.online") : t("common.inPerson")}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "school" ? (
        <>
          <div className="card mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-brand/25 bg-gradient-to-r from-[#17171D] via-[#191924] to-[#17171D] p-4 sm:p-5">
            <div>
              <p className="text-sm font-bold text-white">
                {t("edu.schoolBannerTitle")}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                {t("edu.schoolBannerText")}
              </p>
            </div>
            <PrepGuideButton
              guide={categoryPrepGuides.schools}
              label={t("edu.schoolBannerButton")}
              className="shrink-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-sm text-content-muted">
              {schoolGroup === "iats"
                ? t("edu.iatsDescription")
                : schoolGroup === "american"
                ? t("edu.americanDescription")
                : t("edu.allSchoolsDescription")}
            </p>
            <span className="text-xs font-medium text-content-muted shrink-0">
              {t("edu.schoolCount", { count: filteredSchools.length })}
            </span>
          </div>

          {filteredSchools.length === 0 ? (
            <EmptyState
              title={t("edu.noSchools")}
              hint={t("edu.noSchoolsHint")}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSchoolGroupFilter("all");
                  }}
                  className="btn-primary"
                >
                  {t("common.resetFilters")}
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-grid">
              {filteredSchools.map((s) => {
                const saved = isSavedSchool(s.id);
                const poster = isPosterAsset(s.image);
                return (
                  <article
                    key={s.id}
                    className="card card-hover group relative flex flex-col overflow-hidden"
                  >
                    <div className="relative h-44 overflow-hidden border-b border-white/[0.06]">
                      <ImageWithFallback
                        src={s.image}
                        alt={s.name}
                        fallbackLabel={localizeSchoolType(s.type, language)}
                        posterPaddingClass="p-3"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {!poster && (
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-card via-transparent to-black/50" />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const added = toggleSavedSchool(s.id);
                          showToast(
                            added
                              ? t("detail.savedAdd", { name: s.name })
                              : t("detail.savedRemove", { name: s.name }),
                            added ? "success" : "info"
                          );
                        }}
                        aria-pressed={saved}
                        aria-label={saved ? t("saved.removeAria", { name: s.name }) : t("detail.saveAria", { name: s.name })}
                        className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-xl bg-black/55 backdrop-blur-md border border-white/10 text-content-muted hover:text-white hover:border-brand/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? "fill-brand text-brand" : ""}`} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="badge bg-brand/15 text-brand border border-brand/25 w-fit mb-2">
                        {localizeSchoolType(s.type, language)}
                      </span>
                      <h3 className="font-semibold text-white group-hover:text-brand transition-colors leading-snug">
                        <Link
                          to={`/education/school/${s.id}`}
                          className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline"
                        >
                          {s.name}
                        </Link>
                      </h3>
                      <span className="mt-1.5 flex items-center gap-1 text-xs text-content-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" /> {s.location}
                      </span>
                      {s.partner && (
                        <p className="mt-1 text-[11px] text-content-muted/90">{s.partner}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {s.programs.slice(0, 3).map((p) => (
                          <span key={p} className="badge bg-ink-soft text-content-muted">
                            {p}
                          </span>
                        ))}
                      </div>
                      <span className="mt-auto pt-4 text-sm font-medium text-brand flex items-center gap-1 group-hover:gap-2 transition-all">
                        {t("edu.viewDetails")} <ForwardArrow className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : tab === "university" ? (
        <>
          <div className="card mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-brand/25 bg-gradient-to-r from-[#17171D] via-[#191924] to-[#17171D] p-4 sm:p-5">
            <div>
              <p className="text-sm font-bold text-white">
                {t("edu.uniBannerTitle")}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                {t("edu.uniBannerText")}
              </p>
            </div>
            <PrepGuideButton
              guide={categoryPrepGuides.universities}
              label={t("edu.uniBannerButton")}
              className="shrink-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-sm text-content-muted">
              {t("edu.uniDescription")}
            </p>
            <span className="text-xs font-medium text-content-muted shrink-0">
              {t("edu.universityCount", { count: filteredUniversities.length })}
            </span>
          </div>

          {filteredUniversities.length === 0 ? (
            <EmptyState
              title={t("edu.noUniversities")}
              hint={t("edu.noUniversitiesHint")}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setUniTypeFilter("All");
                    setFacultyFilter("All");
                  }}
                  className="btn-primary"
                >
                  {t("common.resetFilters")}
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-grid">
              {filteredUniversities.map((u) => {
                const saved = isSavedUniversity(u.id);
                return (
                  <article
                    key={u.id}
                    className="card card-hover group relative flex flex-col overflow-hidden"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <ImageWithFallback
                        src={u.image}
                        alt={u.name}
                        fallbackLabel={localizeUniversityType(u.type, language)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-card via-transparent to-black/50" />
                      <span className="pointer-events-none absolute top-3 left-3 badge bg-[#0B0B0F]/85 text-white border border-brand/45 backdrop-blur-md">
                        {localizeUniversityType(u.type, language)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const added = toggleSavedUniversity(u.id);
                          showToast(
                            added
                              ? t("detail.savedAdd", { name: u.name })
                              : t("detail.savedRemove", { name: u.name }),
                            added ? "success" : "info"
                          );
                        }}
                        aria-pressed={saved}
                        aria-label={saved ? t("saved.removeAria", { name: u.name }) : t("detail.saveAria", { name: u.name })}
                        className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-black/55 backdrop-blur-md border border-white/10 text-content-muted hover:text-white hover:border-brand/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? "fill-brand text-brand" : ""}`} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-semibold text-white group-hover:text-brand transition-colors leading-snug">
                        <Link
                          to={`/education/university/${u.id}`}
                          className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline"
                        >
                          {u.name}
                        </Link>
                      </h3>
                      <span className="mt-1.5 flex items-center gap-1 text-xs text-content-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" /> {u.location}
                      </span>
                      <p className="mt-2 text-xs text-content-muted line-clamp-2">{u.tuitionFees}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {u.faculties.slice(0, 3).map((f) => (
                          <span key={f} className="badge bg-ink-soft text-content-muted">
                            {localizeFacultyDomain(f as FacultyDomain, language)}
                          </span>
                        ))}
                      </div>
                      <span className="mt-auto pt-4 text-sm font-medium text-brand flex items-center gap-1 group-hover:gap-2 transition-all">
                        {t("edu.viewFaculties")} <ForwardArrow className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="card mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-brand/25 bg-gradient-to-r from-[#17171D] via-[#191924] to-[#17171D] p-4 sm:p-5">
            <div>
              <p className="text-sm font-bold text-white">
                {t("edu.scholarshipBannerTitle")}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                {t("edu.scholarshipBannerText")}
              </p>
            </div>
            <PrepGuideButton
              guide={categoryPrepGuides.scholarships}
              label={t("edu.scholarshipBannerButton")}
              className="shrink-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-sm text-content-muted">
              {t("edu.scholarshipDescription")}
            </p>
            <span className="text-xs font-medium text-content-muted shrink-0">
              {t("edu.scholarshipCount", { count: filteredScholarships.length })}
            </span>
          </div>

          {filteredScholarships.length === 0 ? (
            <EmptyState
              title={t("edu.noScholarships")}
              hint={t("edu.noScholarshipsHint")}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setScholarshipMode("all");
                  }}
                  className="btn-primary"
                >
                  {t("common.resetFilters")}
                </button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-grid">
              {filteredScholarships.map((o) => (
                <OpportunityCard key={o.id} opp={o} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

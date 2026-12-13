import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, X, Sparkles, Award, Bookmark, FolderKanban, ArrowLeft, ArrowRight } from "lucide-react";
import OpportunityCard from "../components/OpportunityCard";
import { EmptyState } from "../components/StateViews";
import { useApp } from "../context/AppContext";
import { categories } from "../data/categories";
import { localizeCategory, localizeOpportunity } from "../data/opportunityTranslations";
import { deadlineLabel } from "../lib/format";
import type { CategoryId } from "../types/index.ts";

type Mode = "all" | "online" | "offline";
type Price = "all" | "free" | "paid";
type Sort = "recommended" | "deadline" | "latest";

function parseMode(val: string): Mode {
  return val === "online" || val === "offline" ? val : "all";
}

function parsePrice(val: string): Price {
  return val === "free" || val === "paid" ? val : "all";
}

function parseSort(val: string): Sort {
  return val === "deadline" || val === "latest" ? val : "recommended";
}

export default function Opportunities() {
  const {
    opportunities,
    applications,
    savedOpportunities,
    language,
    isArabic,
    t,
  } = useApp();

  const [q, setQ] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [mode, setMode] = useState<Mode>("all");
  const [price, setPrice] = useState<Price>("all");
  const [sort, setSort] = useState<Sort>("recommended");
  const [includeClosed, setIncludeClosed] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const openCount = useMemo(
    () => opportunities.filter((o) => !deadlineLabel(o.deadline, undefined, language).closed).length,
    [opportunities, language]
  );
  const scholarshipCount = useMemo(
    () => opportunities.filter((o) => o.category === "scholarships").length,
    [opportunities]
  );

  const filtered = useMemo(() => {
    let list = [...opportunities];

    if (!includeClosed) {
      list = list.filter((o) => !deadlineLabel(o.deadline, undefined, language).closed);
    }
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter((o) => {
        const ar = localizeOpportunity(o, "ar");
        const hay = [
          o.title,
          o.organizer,
          o.description,
          o.location,
          o.categoryLabel,
          ar.title,
          ar.organizer,
          ar.description,
          ar.location,
          ar.categoryLabel,
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(s);
      });
    }
    if (category !== "all") list = list.filter((o) => o.category === category);
    if (mode === "online") list = list.filter((o) => o.isOnline);
    if (mode === "offline") list = list.filter((o) => !o.isOnline);
    if (price === "free") list = list.filter((o) => o.price === "Free");
    if (price === "paid") list = list.filter((o) => o.price === "Paid");

    if (sort === "deadline") {
      list.sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline));
    } else if (sort === "latest") {
      list.sort((a, b) => +new Date(b.deadline) - +new Date(a.deadline));
    } else {
      list.sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
        if (a.category === "scholarships" && b.category !== "scholarships") return -1;
        if (b.category === "scholarships" && a.category !== "scholarships") return 1;
        return +new Date(a.deadline) - +new Date(b.deadline);
      });
    }
    return list;
  }, [opportunities, q, category, mode, price, sort, includeClosed, language]);

  const scholarshipPicks = useMemo(() => {
    if (category === "scholarships") return [];
    return opportunities
      .filter((o) => o.category === "scholarships" && !deadlineLabel(o.deadline, undefined, language).closed)
      .sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline))
      .slice(0, 4);
  }, [opportunities, category, language]);

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (mode !== "all" ? 1 : 0) +
    (price !== "all" ? 1 : 0) +
    (q.trim() ? 1 : 0) +
    (includeClosed ? 1 : 0);

  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

  function clearAll() {
    setQ("");
    setCategory("all");
    setMode("all");
    setPrice("all");
    setSort("recommended");
    setIncludeClosed(false);
  }

  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand">{t("nav.opportunities")}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{t("opps.title")}</h1>
          <p className="mt-1 max-w-2xl text-content-muted">{t("opps.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/journey" className="btn-outline min-h-[42px] px-4 py-2 text-sm">
            <FolderKanban className="h-4 w-4" /> {t("nav.journey")}
          </Link>
          <Link to="/saved" className="btn-outline min-h-[42px] px-4 py-2 text-sm">
            <Bookmark className="h-4 w-4" /> {t("nav.saved")}
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t("opps.totalOpen"), value: openCount, icon: Sparkles },
          { label: t("opps.scholarships"), value: scholarshipCount, icon: Award },
          { label: t("opps.applied"), value: applications.length, icon: FolderKanban },
          { label: t("opps.saved"), value: savedOpportunities.length, icon: Bookmark },
        ].map((s) => (
          <div key={s.label} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-content-muted">{s.label}</p>
              <p className="mt-1 text-2xl font-extrabold">{s.value}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <s.icon className="h-5 w-5" />
            </span>
          </div>
        ))}
      </div>

      {/* Scholarship spotlight */}
      {scholarshipPicks.length > 0 && (
        <section className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{t("opps.scholarshipSpotlight")}</h2>
              <p className="text-sm text-content-muted">{t("opps.scholarshipSpotlightText")}</p>
            </div>
            <button
              type="button"
              onClick={() => setCategory("scholarships")}
              className="text-sm font-semibold text-brand hover:underline"
            >
              {t("opps.viewScholarships")}
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {scholarshipPicks.map((o) => (
              <OpportunityCard key={o.id} opp={o} />
            ))}
          </div>
        </section>
      )}

      {/* Search + filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted ${isArabic ? "right-4" : "left-4"}`}
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("opps.searchPlaceholder")}
            aria-label={t("opps.searchAria")}
            className={`input min-h-[46px] py-3 ${isArabic ? "pr-11 pl-10" : "pl-11 pr-10"}`}
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label={t("opps.clearSearch")}
              className={`absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-content-muted hover:bg-white/10 hover:text-white ${isArabic ? "left-2" : "right-2"}`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((s) => !s)}
          aria-expanded={showFilters}
          className="btn-outline min-h-[46px] sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> {t("common.filters")}
          {activeCount > 0 && <span className="badge bg-brand/20 text-brand">{activeCount}</span>}
        </button>
      </div>

      <div className={`${showFilters ? "block" : "hidden"} sm:block`}>
        <div className="card mb-5 flex flex-wrap items-center gap-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-content-muted">{t("opps.mode")}</span>
            {(["all", "online", "offline"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`chip ${mode === m ? "chip-active" : ""}`}
              >
                {m === "all" ? t("common.all") : m === "online" ? t("common.online") : t("common.inPerson")}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-content-muted">{t("opps.price")}</span>
            {(["all", "free", "paid"] as Price[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPrice(p)}
                className={`chip ${price === p ? "chip-active" : ""}`}
              >
                {p === "all" ? t("common.all") : p === "free" ? t("common.free") : t("common.paid")}
              </button>
            ))}
          </div>
          <div className={`flex items-center gap-2 ${isArabic ? "sm:mr-auto" : "sm:ml-auto"}`}>
            <label htmlFor="opps-sort" className="text-sm text-content-muted">
              {t("opps.sort")}
            </label>
            <select
              id="opps-sort"
              value={sort}
              onChange={(e) => setSort(parseSort(e.target.value))}
              className="input w-auto min-h-[40px] py-2"
            >
              <option value="recommended">{t("opps.sortRecommended")}</option>
              <option value="deadline">{t("opps.sortDeadlineSoon")}</option>
              <option value="latest">{t("opps.sortDeadlineLatest")}</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setIncludeClosed((v) => !v)}
            className={`chip ${includeClosed ? "chip-active" : ""}`}
            aria-pressed={includeClosed}
          >
            {includeClosed ? t("opps.showClosed") : t("opps.openOnly")}
          </button>
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="btn-ghost px-3 py-2 text-brand">
              <X className="h-4 w-4" /> {t("common.clearAll")}
            </button>
          )}
        </div>
      </div>

      {/* Category chips */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t("opps.categoryAria")}>
        <button type="button" onClick={() => setCategory("all")} className={`chip ${category === "all" ? "chip-active" : ""}`}>
          {t("common.all")}
        </button>
        {categories.map((c) => {
          const localized = localizeCategory(c, language);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`chip ${category === c.id ? "chip-active" : ""}`}
            >
              {localized.name}
            </button>
          );
        })}
      </div>

      <p className="mb-4 text-sm text-content-muted">
        {t("opps.resultsCount", { count: filtered.length })}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title={t("opps.noResults")}
          hint={t("opps.noResultsHint")}
          action={
            activeCount > 0 ? (
              <button type="button" onClick={clearAll} className="btn-primary">
                {t("common.resetFilters")}
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-grid">
          {filtered.map((o) => (
            <OpportunityCard key={o.id} opp={o} />
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
        <p className="text-sm text-content-muted">{t("opps.exploreHint")}</p>
        <Link to="/explore" className="btn-outline min-h-[42px] px-4 py-2 text-sm">
          {t("nav.explore")} <ForwardArrow className={`h-4 w-4 ${isArabic ? "rotate-180" : ""}`} />
        </Link>
      </div>
    </div>
  );
}

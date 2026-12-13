import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import OpportunityCard from "../components/OpportunityCard";
import { EmptyState } from "../components/StateViews";
import { useApp } from "../context/AppContext";
import { categories } from "../data/categories";
import { categoryPrepGuides } from "../data/prepGuides";
import { localizeCategory, localizeOpportunity } from "../data/opportunityTranslations";
import { PrepGuideButton } from "../components/PrepGuideModal";
import LanguageToggle from "../components/LanguageToggle";

type Mode = "all" | "online" | "offline";
type Price = "all" | "free" | "paid";
type Sort = "recommended" | "deadline" | "latest";

function parseMode(val: string | null): Mode {
  return val === "online" || val === "offline" ? val : "all";
}

function parsePrice(val: string | null): Price {
  return val === "free" || val === "paid" ? val : "all";
}

function parseSort(val: string | null): Sort {
  return val === "deadline" || val === "latest" ? val : "recommended";
}

export default function Explore() {
  const { opportunities, language, t } = useApp();
  const isAr = language === "ar";
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "all";
  const mode = parseMode(params.get("mode"));
  const price = parsePrice(params.get("price"));
  const sort = parseSort(params.get("sort"));

  function updateParam(key: string, value: string, defaultValue = "all") {
    const next = new URLSearchParams(params);
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  function clearAll() {
    setParams({}, { replace: true });
  }

  const filtered = useMemo(() => {
    let list = [...opportunities];
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter((o) => {
        const ar = localizeOpportunity(o, "ar");
        return (
          o.title.toLowerCase().includes(s) ||
          o.organizer.toLowerCase().includes(s) ||
          o.description.toLowerCase().includes(s) ||
          o.location.toLowerCase().includes(s) ||
          o.categoryLabel.toLowerCase().includes(s) ||
          ar.title.toLowerCase().includes(s) ||
          ar.organizer.toLowerCase().includes(s) ||
          ar.description.toLowerCase().includes(s) ||
          ar.location.toLowerCase().includes(s) ||
          ar.categoryLabel.toLowerCase().includes(s)
        );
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
        return +new Date(a.deadline) - +new Date(b.deadline);
      });
    }
    return list;
  }, [opportunities, q, category, mode, price, sort]);

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (mode !== "all" ? 1 : 0) +
    (price !== "all" ? 1 : 0) +
    (q.trim() ? 1 : 0);

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="container-page py-8 animate-fadeIn">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">
            {isAr ? "استكشف الفرص" : "Explore Opportunities"}
          </h1>
          <p className="mt-1 text-content-muted">
            {isAr
              ? "اكتشف الفعاليات والمسابقات والتدريب والكورسات والتطوع والمنح الدراسية."
              : "Find events, competitions, training, courses, volunteering, and scholarships."}
          </p>
        </div>
        <LanguageToggle />
      </div>

      {/* Search + mobile filter toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted pointer-events-none ${
              isAr ? "right-4" : "left-4"
            }`}
          />
          <input
            type="search"
            aria-label={isAr ? "ابحث في الفرص" : "Search opportunities"}
            value={q}
            onChange={(e) => updateParam("q", e.target.value, "")}
            placeholder={
              isAr
                ? "ابحث بالعنوان أو الجهة المنظمة أو المكان..."
                : "Search by title, organizer, location..."
            }
            className={`input py-3 min-h-[46px] ${isAr ? "pr-11 pl-10" : "pl-11 pr-10"}`}
          />
          {q && (
            <button
              type="button"
              onClick={() => updateParam("q", "", "")}
              aria-label={isAr ? "مسح البحث" : "Clear search"}
              className={`absolute top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-content-muted hover:text-white hover:bg-white/10 transition-colors ${
                isAr ? "left-2" : "right-2"
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((s) => !s)}
          aria-expanded={showFilters}
          className="btn-outline sm:hidden min-h-[46px]"
        >
          <SlidersHorizontal className="h-4 w-4" /> {isAr ? "تصفية" : "Filters"}
          {activeCount > 0 && (
            <span className="badge bg-brand/20 text-brand">{activeCount}</span>
          )}
        </button>
      </div>

      {/* Category chips — all 6 opportunity categories */}
      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={t("explore.filterCategoryAria")}>
        <button
          type="button"
          onClick={() => updateParam("category", "all")}
          className={`chip ${category === "all" ? "chip-active" : ""}`}
        >
          {isAr ? "الكل" : "All"}
        </button>
        {categories.map((c) => {
          const localizedCat = localizeCategory(c, language);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => updateParam("category", c.id)}
              className={`chip ${category === c.id ? "chip-active" : ""}`}
            >
              {localizedCat.name}
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <div className={`${showFilters ? "block" : "hidden"} sm:block`}>
        <div className="card flex flex-wrap items-center gap-4 p-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-content-muted">{isAr ? "النظام:" : "Mode:"}</span>
            {(["all", "online", "offline"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updateParam("mode", m)}
                className={`chip ${mode === m ? "chip-active" : ""}`}
              >
                {isAr
                  ? m === "all"
                    ? "الكل"
                    : m === "online"
                    ? "أونلاين"
                    : "حضوري"
                  : m === "all"
                  ? "All"
                  : m === "online"
                  ? "Online"
                  : "In-Person"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-content-muted">{isAr ? "التكلفة:" : "Price:"}</span>
            {(["all", "free", "paid"] as Price[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateParam("price", p)}
                className={`chip ${price === p ? "chip-active" : ""}`}
              >
                {isAr
                  ? p === "all"
                    ? "الكل"
                    : p === "free"
                    ? "مجاني"
                    : "مدفوع"
                  : p === "all"
                  ? "All"
                  : p === "free"
                  ? "Free"
                  : "Paid"}
              </button>
            ))}
          </div>
          <div className={`flex items-center gap-2 ${isAr ? "sm:mr-auto" : "sm:ml-auto"}`}>
            <label htmlFor="explore-sort" className="text-sm text-content-muted">
              {isAr ? "الترتيب:" : "Sort:"}
            </label>
            <select
              id="explore-sort"
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value, "recommended")}
              className="input w-auto py-2 min-h-[40px]"
            >
              <option value="recommended">{isAr ? "الموصى بها" : "Recommended"}</option>
              <option value="deadline">{isAr ? "الأقرب انتهاءً" : "Deadline (soonest)"}</option>
              <option value="latest">{isAr ? "الأبعد انتهاءً" : "Deadline (latest)"}</option>
            </select>
          </div>
          {activeCount > 0 && (
            <button type="button" onClick={clearAll} className="btn-ghost text-brand px-3 py-2">
              <X className="h-4 w-4" /> {isAr ? "مسح الكل" : "Clear all"}
            </button>
          )}
        </div>
      </div>

      {(category === "scholarships" || category === "competitions") && (
        <div className="card mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-brand/25 bg-gradient-to-r from-[#17171D] via-[#191924] to-[#17171D] p-4 sm:p-5">
          <div>
            <p className="text-sm font-bold text-white">
              {isAr
                ? category === "scholarships"
                  ? "عايز تعرف إزاي تتقبل في المنح الدراسية؟"
                  : "عايز تعرف إزاي تتأهل وتفوز في المسابقات؟"
                : category === "scholarships"
                ? "Want to know how to get accepted into Scholarships?"
                : "Want to win & qualify in Competitions?"}
            </p>
            <p className="mt-1 text-xs text-content-muted">
              {isAr
                ? category === "scholarships"
                  ? "اعرف المواد المطلوب تقويتها، وخطوات القبول، وفيديوهات يوتيوب وكورسات مجانية."
                  : "اعرف معايير التحكيم، والمهارات والمواد الأساسية، وفيديوهات يوتيوب وكورسات مساعدة."
                : category === "scholarships"
                ? "See required subjects to master, acceptance steps, and curated YouTube videos & courses."
                : "See judging criteria, essential skills & subjects, and curated YouTube tutorials & courses."}
            </p>
          </div>
          <PrepGuideButton
            guide={categoryPrepGuides[category]}
            label={
              isAr
                ? category === "scholarships"
                  ? "دليل القبول والمواد للمنح"
                  : "دليل التأهل والفوز بالمسابقات"
                : category === "scholarships"
                ? "Scholarships Prep & Subjects Guide"
                : "Competitions Prep & Winning Guide"
            }
            className="shrink-0"
          />
        </div>
      )}

      <p className="text-sm text-content-muted mb-4">
        {isAr
          ? `${filtered.length} ${filtered.length === 1 ? "فرصة" : "فرص"}`
          : `${filtered.length} ${filtered.length === 1 ? "result" : "results"}`}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title={isAr ? "لا توجد فرص مطابقة" : "No opportunities found"}
          hint={
            isAr
              ? "جرّب كلمة بحث مختلفة أو امسح الفلاتر الحالية."
              : "Try a different search term or clear your active filters."
          }
          action={
            activeCount > 0 ? (
              <button type="button" onClick={clearAll} className="btn-primary">
                {isAr ? "إعادة ضبط الفلاتر" : "Reset all filters"}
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
    </div>
  );
}

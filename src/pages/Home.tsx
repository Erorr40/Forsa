import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ArrowRight, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import OpportunityCard from "../components/OpportunityCard";
import {
  EventsFilledIcon,
  CompetitionsFilledIcon,
  ScholarshipsFilledIcon,
  TrainingFilledIcon,
  VolunteeringFilledIcon,
  EducationCapFilledIcon,
  SchoolFinderFilledIcon,
  UniversityFinderFilledIcon,
} from "../components/ForsaIcons";

const primaryCategories = [
  {
    id: "events",
    Icon: EventsFilledIcon,
    titleKey: "home.events",
    subKey: "home.eventsSub",
    to: "/explore?category=events",
  },
  {
    id: "competitions",
    Icon: CompetitionsFilledIcon,
    titleKey: "home.competitions",
    subKey: "home.competitionsSub",
    to: "/explore?category=competitions",
  },
  {
    id: "scholarships",
    Icon: ScholarshipsFilledIcon,
    titleKey: "home.scholarships",
    subKey: "home.scholarshipsSub",
    to: "/explore?category=scholarships",
  },
  {
    id: "training",
    Icon: TrainingFilledIcon,
    titleKey: "home.training",
    subKey: "home.trainingSub",
    to: "/explore?category=training",
  },
  {
    id: "volunteering",
    Icon: VolunteeringFilledIcon,
    titleKey: "home.volunteering",
    subKey: "home.volunteeringSub",
    to: "/explore?category=volunteering",
  },
] as const;

export default function Home() {
  const { opportunities, t, isArabic } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const recommended = opportunities.filter((o) => o.featured).slice(0, 8);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const cleaned = q.trim();
    navigate(cleaned ? `/explore?q=${encodeURIComponent(cleaned)}` : "/explore");
  }

  return (
    <div className="bg-[#0A0A0D]">
      {/* ═══════════════════════════════ HERO ═══════════════════════════════ */}
      <section className="relative flex min-h-[520px] sm:min-h-[560px] items-center overflow-hidden">
        <div className="absolute inset-0 bg-[#0A0A0D]" />

        {/* University building — right side, masked left */}
        <div className={`absolute top-0 h-full w-[64%] hidden md:block pointer-events-none select-none overflow-hidden ${isArabic ? "left-0" : "right-0"}`}>
          <picture className="block h-full w-full">
            <source srcSet="/hero-bg.webp" type="image/webp" />
            <img
              src="/hero-bg.png"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-center opacity-90"
              style={{
                WebkitMaskImage: isArabic
                  ? "linear-gradient(to right, black 0%, black 55%, transparent 100%)"
                  : "linear-gradient(to left, black 0%, black 55%, transparent 100%)",
                maskImage: isArabic
                  ? "linear-gradient(to right, black 0%, black 55%, transparent 100%)"
                  : "linear-gradient(to left, black 0%, black 55%, transparent 100%)",
              }}
            />
          </picture>
          {/* Subtle crimson diagonal accent bars matching reference */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-1/4 h-72 w-24 -rotate-[28deg] bg-gradient-to-b from-[#E51D3B]/40 via-[#E51D3B]/20 to-transparent blur-[1px] animate-floatSlow"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-24 bottom-8 h-56 w-12 -rotate-[28deg] bg-gradient-to-t from-[#E51D3B]/35 to-transparent animate-floatSlow"
            style={{ animationDelay: "1.8s" }}
          />
        </div>

        {/* Red radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulseGlow"
          style={{
            background:
              "radial-gradient(ellipse 52% 80% at 88% 55%, rgba(229,29,59,0.16) 0%, transparent 70%)",
          }}
        />

        {/* Smooth fade: image area -> left dark canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isArabic
              ? "linear-gradient(to left, #0A0A0D 0%, #0A0A0D 35%, transparent 70%)"
              : "linear-gradient(to right, #0A0A0D 0%, #0A0A0D 35%, transparent 70%)",
          }}
        />

        <div className="container-page relative z-10 py-16 sm:py-24">
          <div className="max-w-[600px]">
            <h1
              className="max-w-[540px] font-extrabold leading-[1.1] tracking-tight text-white animate-slideUpFade"
              style={{ fontSize: "clamp(2.15rem, 4.3vw, 3.4rem)" }}
            >
              {t("home.titleA")}
              <br />
              <span className="text-brand">{t("home.titleB")}</span>
            </h1>

            <p
              className="mt-5 max-w-[460px] text-[15px] leading-relaxed text-content-muted animate-slideUpFade"
              style={{ animationDelay: "90ms" }}
            >
              {t("home.subtitle")}
            </p>

            {/* Pill Search bar matching reference */}
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label={t("home.searchAria")}
              className="mt-8 flex items-center w-full overflow-hidden rounded-full border border-white/25 bg-white/95 shadow-[0_8px_32px_rgba(0,0,0,0.45)] focus-within:ring-2 focus-within:ring-brand animate-slideUpFade"
              style={{ animationDelay: "180ms" }}
            >
              <div className="relative flex-1 flex items-center">
                <Search
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 ${isArabic ? "right-4" : "left-4"}`}
                />
                <input
                  type="search"
                  aria-label={t("home.searchAria")}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("home.searchPlaceholder")}
                  className={`w-full bg-transparent py-3.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none caret-brand ${isArabic ? "pr-11 pl-9" : "pl-11 pr-9"}`}
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    aria-label={t("home.clearQuery")}
                    className={`absolute top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition-colors ${isArabic ? "left-2" : "right-2"}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                aria-label={t("home.submitSearch")}
                className="shrink-0 m-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white shadow-[0_4px_14px_rgba(229,29,59,0.5)] transition-all duration-200 hover:bg-brand-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ CATEGORY TILES ═══════════════════════════════ */}
      <section className="container-page pb-10">
        {/* Primary 5 tiles with Scholarships in the center */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 stagger-grid">
          {primaryCategories.map(({ id, Icon, titleKey, subKey, to }) => (
            <Link
              key={id}
              to={to}
              className={`group flex flex-col justify-between gap-6 rounded-2xl border border-white/[0.08] bg-[#15151B] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_10px_32px_rgba(229,29,59,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                id === "scholarships" ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <div>
                <Icon className="h-10 w-10 text-brand drop-shadow-[0_0_12px_rgba(229,29,59,0.35)] transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-white leading-tight">{t(titleKey)}</p>
                  <p className="mt-1 text-xs text-content-muted">{t(subKey)}</p>
                </div>
                <ArrowRight className={`h-4 w-4 shrink-0 text-content-muted transition-all duration-200 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════ EDUCATION PATHWAYS ═══════════════════════════════ */}
      <section className="container-page py-8">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#13131A] p-6 sm:p-7">
          {/* Graduation cap & red books decorative image on right */}
          <div className={`absolute top-0 h-full w-[38%] hidden lg:block pointer-events-none select-none ${isArabic ? "left-0" : "right-0"}`}>
            <picture className="block h-full w-full">
              <source srcSet="/edu-bg.webp" type="image/webp" />
              <img
                src="/edu-bg.png"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover object-center opacity-80"
                style={{
                  WebkitMaskImage: isArabic
                    ? "linear-gradient(to right, black 50%, transparent 100%)"
                    : "linear-gradient(to left, black 50%, transparent 100%)",
                  maskImage: isArabic
                    ? "linear-gradient(to right, black 50%, transparent 100%)"
                    : "linear-gradient(to left, black 50%, transparent 100%)",
                }}
              />
            </picture>
          </div>

          <div className="relative z-10 lg:max-w-[70%]">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3.5">
                <EducationCapFilledIcon className="h-9 w-9 shrink-0 text-brand drop-shadow-[0_0_12px_rgba(229,29,59,0.35)]" />
                <div>
                  <h2 className="text-xl sm:text-[22px] font-bold text-white leading-tight">
                    {t("home.educationPathways")}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-content-muted">
                    {t("home.findPath")}
                  </p>
                </div>
              </div>
              <Link
                to="/compare"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-content-muted hover:text-brand transition-colors"
              >
                {t("home.compare")} <ArrowRight className={`h-3.5 w-3.5 ${isArabic ? "rotate-180" : ""}`} />
              </Link>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {/* School Finder */}
              <Link
                to="/education?tab=school"
                className="group relative overflow-hidden flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#17171F]/95 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(229,29,59,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100">
                  <img
                    src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80"
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-20"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17171F] via-[#17171F]/65 to-transparent" />
                </div>
                <SchoolFinderFilledIcon className="relative z-10 h-10 w-10 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)] transition-transform duration-300 group-hover:scale-105" />
                <div className="relative z-10 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{t("home.schoolFinder")}</h3>
                    <p className="mt-1 text-xs text-content-muted">
                      {t("home.schoolFinderSub")}
                    </p>
                  </div>
                  <ArrowRight className={`h-4 w-4 shrink-0 mb-0.5 text-content-muted transition-all duration-200 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
                </div>
              </Link>

              {/* University Finder */}
              <Link
                to="/education?tab=university"
                className="group relative overflow-hidden flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#17171F]/95 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(229,29,59,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100">
                  <img
                    src="https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=80"
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-20"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17171F] via-[#17171F]/65 to-transparent" />
                </div>
                <UniversityFinderFilledIcon className="relative z-10 h-10 w-10 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)] transition-transform duration-300 group-hover:scale-105" />
                <div className="relative z-10 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{t("home.universityFinder")}</h3>
                    <p className="mt-1 text-xs text-content-muted">
                      {t("home.universityFinderSub")}
                    </p>
                  </div>
                  <ArrowRight className={`h-4 w-4 shrink-0 mb-0.5 text-content-muted transition-all duration-200 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
                </div>
              </Link>

              {/* Scholarships in Education Guide */}
              <Link
                to="/education?tab=scholarships"
                className="group relative overflow-hidden flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#17171F]/95 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_10px_28px_rgba(229,29,59,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <div className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100">
                  <img
                    src="https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=600&q=80"
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-20"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17171F] via-[#17171F]/65 to-transparent" />
                </div>
                <ScholarshipsFilledIcon className="relative z-10 h-10 w-10 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)] transition-transform duration-300 group-hover:scale-105" />
                <div className="relative z-10 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{t("home.scholarshipsCard")}</h3>
                    <p className="mt-1 text-xs text-content-muted">
                      {t("home.scholarshipsCardSub")}
                    </p>
                  </div>
                  <ArrowRight className={`h-4 w-4 shrink-0 mb-0.5 text-content-muted transition-all duration-200 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ RECOMMENDED ═══════════════════════════════ */}
      <section className="container-page py-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-[22px] font-bold text-white">{t("home.recommended")}</h2>
          <Link
            to="/explore"
            className="flex items-center gap-1 text-[13px] font-medium text-content-muted transition-colors duration-200 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded px-1"
          >
            {t("home.seeAll")} <ArrowRight className={`h-4 w-4 ${isArabic ? "rotate-180" : ""}`} />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-grid">
          {recommended.map((o) => (
            <OpportunityCard key={o.id} opp={o} />
          ))}
        </div>
      </section>
    </div>
  );
}

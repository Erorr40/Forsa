import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  PlayCircle,
  Sparkles,
  Target,
  X,
  Youtube,
} from "lucide-react";
import type { PrepGuide, PrepGuideKind } from "../types/index.ts";
import { useApp } from "../context/AppContext";
import { localizePrepGuide } from "../data/prepGuideTranslations";

type ModalTab = "acceptance" | "subjects" | "resources";
type ResourceFilter = "all" | "youtube" | "course";

const KIND_THEME: Record<
  PrepGuideKind,
  { label: string; labelAr: string; badge: string; bar: string; glow: string }
> = {
  scholarships: {
    label: "Scholarships Guide",
    labelAr: "دليل المنح الدراسية",
    badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    bar: "from-blue-500 via-indigo-500 to-brand",
    glow: "from-blue-500/20 via-blue-500/5 to-transparent",
  },
  universities: {
    label: "Universities Guide",
    labelAr: "دليل الجامعات",
    badge: "bg-brand/15 text-brand border-brand/30",
    bar: "from-brand via-rose-500 to-amber-500",
    glow: "from-brand/20 via-brand/5 to-transparent",
  },
  competitions: {
    label: "Competitions Guide",
    labelAr: "دليل المسابقات",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    bar: "from-amber-400 via-orange-500 to-brand",
    glow: "from-amber-500/20 via-amber-500/5 to-transparent",
  },
  schools: {
    label: "Schools Guide",
    labelAr: "دليل المدارس",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    bar: "from-emerald-400 via-teal-500 to-brand",
    glow: "from-emerald-500/20 via-emerald-500/5 to-transparent",
  },
};

export function PrepGuideModal({
  guide,
  open,
  onClose,
}: {
  guide: PrepGuide;
  open: boolean;
  onClose: () => void;
}) {
  const { language, t } = useApp();
  const isAr = language === "ar";
  const viewGuide = localizePrepGuide(guide, language);
  const [activeTab, setActiveTab] = useState<ModalTab>("acceptance");
  const [resourceFilter, setResourceFilter] = useState<ResourceFilter>("all");

  useEffect(() => {
    if (!open) return;
    setActiveTab("acceptance");
    setResourceFilter("all");
  }, [open, guide.id]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const theme = KIND_THEME[viewGuide.kind];
  const filteredResources =
    resourceFilter === "all"
      ? viewGuide.resources
      : viewGuide.resources.filter((r) => r.type === resourceFilter);
  const youtubeCount = viewGuide.resources.filter((r) => r.type === "youtube").length;
  const courseCount = viewGuide.resources.filter((r) => r.type === "course").length;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prep-guide-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-backdropFade"
      />

      <div
        dir={isAr ? "rtl" : "ltr"}
        className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#15151C] shadow-[0_24px_80px_rgba(0,0,0,0.8)] animate-modalPop"
      >
        <div className={`h-1.5 w-full shrink-0 bg-gradient-to-r ${theme.bar}`} />

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-b ${theme.glow} blur-3xl`}
        />

        {/* Header */}
        <div className="relative shrink-0 border-b border-white/[0.08] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badge}`}
              >
                <Sparkles className="h-3 w-3" />
                {isAr ? theme.labelAr : theme.label}
              </span>
              <h2
                id="prep-guide-modal-title"
                className="mt-2.5 text-lg sm:text-2xl font-extrabold text-white leading-snug"
              >
                {viewGuide.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-content-muted">{viewGuide.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? "إغلاق دليل التحضير" : "Close preparation guide"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-content-muted hover:text-white hover:border-brand/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Section Tabs */}
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label={t("prep.sections")}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "acceptance"}
              onClick={() => setActiveTab("acceptance")}
              className={`chip ${activeTab === "acceptance" ? "chip-active" : ""}`}
            >
              <Target className="h-3.5 w-3.5" />
              {isAr ? "كيف تتقبل" : "How to Get Accepted"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "subjects"}
              onClick={() => setActiveTab("subjects")}
              className={`chip ${activeTab === "subjects" ? "chip-active" : ""}`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              {isAr ? "المواد المطلوبة" : "Required Subjects"} ({viewGuide.requiredSubjects.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "resources"}
              onClick={() => setActiveTab("resources")}
              className={`chip ${activeTab === "resources" ? "chip-active" : ""}`}
            >
              <PlayCircle className="h-3.5 w-3.5" />
              {isAr ? "يوتيوب وكورسات" : "YouTube & Courses"} ({viewGuide.resources.length})
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="relative flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {activeTab === "acceptance" && (
            <>
              <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B24] p-4 sm:p-5">
                <h3 className="text-sm font-bold text-white mb-1.5">
                  {isAr ? "نظرة عامة" : "Overview"}
                </h3>
                <p className="text-sm text-content-muted leading-relaxed">{viewGuide.overview}</p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  {isAr ? "خطوات القبول والتأهل خطوة بخطوة" : "Step-by-Step Acceptance Roadmap"}
                </h3>
                <ol className="space-y-2.5">
                  {viewGuide.acceptanceSteps.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#191922] p-3.5 text-sm text-content"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-xs font-bold text-brand border border-brand/30">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed text-content-muted">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("subjects")}
                  className="btn-outline text-xs py-2 px-4"
                >
                  <GraduationCap className="h-4 w-4 text-brand" />
                  {isAr ? "عرض المواد المطلوبة" : "View Required Subjects"} ({viewGuide.requiredSubjects.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("resources")}
                  className="btn-primary text-xs py-2 px-4"
                >
                  <PlayCircle className="h-4 w-4" />
                  {isAr ? "استكشف فيديوهات يوتيوب والكورسات" : "Explore YouTube Videos & Courses"} ({viewGuide.resources.length})
                </button>
              </div>
            </>
          )}

          {activeTab === "subjects" && (
            <>
              <p className="text-sm text-content-muted">
                {isAr
                  ? "ركّز على تقوية مستواك في هذه المواد والمهارات قبل التقديم:"
                  : "Focus on building strong foundations in these subjects and skills before submitting your application:"}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {viewGuide.requiredSubjects.map((subj) => (
                  <div
                    key={subj.name}
                    className="rounded-2xl border border-white/[0.08] bg-[#191922] p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm text-white leading-snug">{subj.name}</h3>
                    </div>
                    <span className="badge w-fit bg-brand/15 text-brand border border-brand/25 text-[11px]">
                      {subj.level}
                    </span>
                    <p className="text-xs text-content-muted leading-relaxed">{subj.why}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === "resources" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-content-muted">
                  {isAr
                    ? "فيديوهات يوتيوب وكورسات مقترحة تساعدك على التحضير والقبول:"
                    : "Recommended YouTube guides and courses to help you prepare and get accepted:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setResourceFilter("all")}
                    className={`chip text-xs py-1 px-3 min-h-[32px] ${
                      resourceFilter === "all" ? "chip-active" : ""
                    }`}
                  >
                    {isAr ? "الكل" : "All"} ({viewGuide.resources.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResourceFilter("youtube")}
                    className={`chip text-xs py-1 px-3 min-h-[32px] ${
                      resourceFilter === "youtube" ? "chip-active" : ""
                    }`}
                  >
                    <Youtube className="h-3.5 w-3.5" /> {isAr ? "يوتيوب" : "YouTube"} ({youtubeCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResourceFilter("course")}
                    className={`chip text-xs py-1 px-3 min-h-[32px] ${
                      resourceFilter === "course" ? "chip-active" : ""
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" /> {isAr ? "كورسات" : "Courses"} ({courseCount})
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredResources.map((res) => {
                  const isYouTube = res.type === "youtube";
                  return (
                    <a
                      key={res.url + res.title}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#191922] p-4 transition-all hover:border-brand/50 hover:bg-[#1E1E29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`badge text-[11px] font-semibold border ${
                              isYouTube
                                ? "bg-red-500/15 text-red-300 border-red-500/30"
                                : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                            }`}
                          >
                            {isYouTube ? (
                              <Youtube className="h-3 w-3" />
                            ) : (
                              <BookOpen className="h-3 w-3" />
                            )}
                            {isYouTube ? (isAr ? "يوتيوب" : "YouTube") : isAr ? "كورس" : "Course"}
                          </span>
                          <span className="text-xs text-content-muted">{res.provider}</span>
                          <span className="text-[11px] text-content-muted/80">
                            · {res.durationOrFormat}
                          </span>
                        </div>
                        <h4 className="font-semibold text-sm text-white group-hover:text-brand transition-colors">
                          {res.title}
                        </h4>
                        <p className="text-xs text-content-muted leading-relaxed">
                          {res.description}
                        </p>
                      </div>

                      <span className="btn-outline shrink-0 text-xs py-2 px-3.5 self-start sm:self-center group-hover:border-brand/50 group-hover:text-white">
                        {isYouTube
                          ? isAr
                            ? "مشاهدة"
                            : "Watch"
                          : isAr
                          ? "فتح الكورس"
                          : "Open Course"}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                    </a>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PrepGuideButton({
  guide,
  label = "How to Get Accepted & Prep Guide",
  compact = false,
  className = "",
}: {
  guide: PrepGuide;
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${
          compact
            ? "btn-outline text-xs py-2 px-3.5 min-h-[40px]"
            : "btn-primary min-h-[44px]"
        } border-brand/40 ${className}`}
      >
        <Sparkles className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </button>
      <PrepGuideModal guide={guide} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

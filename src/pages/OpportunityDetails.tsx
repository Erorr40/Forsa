import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  Globe,
  CalendarClock,
  CheckCircle2,
  ListChecks,
  Award,
  Lightbulb,
  Bookmark,
  ArrowLeft,
  Star,
  ShieldCheck,
  Share2,
  LogIn,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, deadlineLabel } from "../lib/format";
import OpportunityCard from "../components/OpportunityCard";
import ImageWithFallback, { isPosterAsset } from "../components/ImageWithFallback";
import { getPrepGuideForOpportunity } from "../data/prepGuides";
import { localizeOpportunity } from "../data/opportunityTranslations";
import { PrepGuideButton } from "../components/PrepGuideModal";
import LanguageToggle from "../components/LanguageToggle";

function ListBlock({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof MapPin;
  title: string;
  items: string[];
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-5 w-5 text-brand" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-sm text-content-muted">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand/70" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    opportunities,
    getOpportunityById,
    isSavedOpportunity,
    toggleSavedOpportunity,
    addApplication,
    withdrawApplication,
    applications,
    language,
  } = useApp();
  const isAr = language === "ar";
  const opp = id ? getOpportunityById(id) : undefined;
  const viewOpp = opp ? localizeOpportunity(opp, language) : undefined;
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  if (!opp || !viewOpp) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-bold">
          {isAr ? "الفرصة غير موجودة" : "Opportunity not found"}
        </h1>
        <Link to="/explore" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> {isAr ? "العودة للاستكشاف" : "Back to Explore"}
        </Link>
      </div>
    );
  }

  const saved = isSavedOpportunity(opp.id);
  const application = applications.find((a) => a.opportunityId === opp.id);
  const alreadyApplied = Boolean(application);
  const dl = deadlineLabel(opp.deadline, undefined, language);
  const supportsPrepGuide =
    opp.category === "scholarships" || opp.category === "competitions";
  const prepGuide = supportsPrepGuide ? getPrepGuideForOpportunity(opp) : null;
  const related = (opp.related ?? [])
    .map((rid) => getOpportunityById(rid))
    .filter((o): o is (typeof opportunities)[number] => Boolean(o));

  function handleApply() {
    if (!opp || !viewOpp) return;
    if (dl.closed) return;

    if (!isAuthenticated) {
      navigate(`/auth?mode=login&redirect=${encodeURIComponent(`/opportunity/${opp.id}`)}`, {
        state: {
          from: `/opportunity/${opp.id}`,
          reason: `Sign in or create a free account to apply for "${opp.title}".`,
        },
      });
      return;
    }

    const created = addApplication(opp.id, opp.title, opp.category);
    if (created) {
      showToast(
        isAr ? `تم إرسال طلبك إلى "${viewOpp.title}"!` : `Application submitted for "${viewOpp.title}"!`,
        "success"
      );
    }
  }

  async function handleShare() {
    if (!opp || !viewOpp) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: viewOpp.title, text: viewOpp.description, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast(
          isAr ? "تم نسخ رابط الفرصة." : "Opportunity link copied to clipboard.",
          "success"
        );
        return;
      }
    } catch {
      // Fallback below if user cancels share or clipboard blocked
    }
    showToast(
      isAr ? "انسخ الرابط من شريط المتصفح للمشاركة." : "Copy the URL from your browser bar to share.",
      "info"
    );
  }

  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/explore" className="link-muted inline-flex items-center gap-1 text-sm">
          <ArrowLeft className="h-4 w-4" /> {isAr ? "استكشف الفرص" : "Explore"}
        </Link>
        <LanguageToggle />
      </div>

      {/* Cover */}
      <div className="card overflow-hidden mb-6">
        <div className="relative h-56 sm:h-72 border-b border-white/[0.08]">
          <ImageWithFallback
            src={opp.cover}
            alt={viewOpp.title}
            fallbackLabel={viewOpp.categoryLabel}
            posterPaddingClass="p-4 sm:p-6"
            className="h-full w-full object-cover"
          />
          {!isPosterAsset(opp.cover) && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-card via-ink-card/55 to-transparent" />
          )}
          <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2">
            <span className="badge bg-[#0B0B0F]/85 text-white border border-brand/45 backdrop-blur-md">
              {viewOpp.categoryLabel}
            </span>
            {opp.sponsored && (
              <span className="badge bg-ink/85 text-amber-300 border border-amber-500/35">
                <Star className="h-3 w-3" /> {isAr ? "برعاية" : "Sponsored"}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? "مشاركة الفرصة" : "Share opportunity"}
            className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-xl bg-black/55 backdrop-blur-md border border-white/10 text-content-muted hover:text-white hover:border-brand/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div dir={isAr ? "rtl" : "ltr"} className="p-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold">{viewOpp.title}</h1>
          <p className="mt-1 text-content-muted">{viewOpp.organizer}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-content-muted">
            <span className="flex items-center gap-1.5">
              {opp.isOnline ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
              {viewOpp.location}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4" /> {isAr ? "آخر موعد:" : "Deadline:"}{" "}
              {formatDate(opp.deadline, language)}
            </span>
            {opp.date && (
              <span className="flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4" /> {isAr ? "يبدأ:" : "Starts:"}{" "}
                {formatDate(opp.date, language)}
              </span>
            )}
            <span
              className={`badge ${
                opp.price === "Free"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300 border border-amber-500/25"
              }`}
            >
              {opp.price === "Free"
                ? isAr
                  ? "مجاني"
                  : "Free"
                : viewOpp.priceAmount ?? (isAr ? "مدفوع" : "Paid")}
            </span>
          </div>
          {prepGuide && (
            <div className="mt-4 lg:hidden">
              <PrepGuideButton
                guide={prepGuide}
                compact
                label={
                  isAr
                    ? opp.category === "scholarships"
                      ? "كيف تتقبل والمواد المطلوبة"
                      : "كيف تفوز ومصادر التحضير"
                    : opp.category === "scholarships"
                    ? "How to Get Accepted & Subjects"
                    : "How to Win & Prep Resources"
                }
              />
            </div>
          )}
        </div>
      </div>

      <div dir={isAr ? "rtl" : "ltr"} className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5">
            <h3 className="font-semibold mb-2">
              {isAr ? "عن هذه الفرصة" : "About this opportunity"}
            </h3>
            <p className="text-content-muted leading-relaxed">{viewOpp.longDescription}</p>
          </div>
          <ListBlock
            icon={ShieldCheck}
            title={isAr ? "شروط التقديم" : "Eligibility Requirements"}
            items={viewOpp.eligibility}
          />
          <ListBlock
            icon={CheckCircle2}
            title={isAr ? "المميزات" : "Benefits"}
            items={viewOpp.benefits}
          />
          {viewOpp.prepTips && (
            <ListBlock
              icon={Lightbulb}
              title={isAr ? "نصائح للتحضير" : "Preparation Tips"}
              items={viewOpp.prepTips}
            />
          )}
          <ListBlock
            icon={ListChecks}
            title={isAr ? "خطوات التسجيل" : "Registration Steps"}
            items={viewOpp.registrationSteps}
          />
          {viewOpp.certification && (
            <div className="card p-5 flex items-center gap-3">
              <Award className="h-6 w-6 text-brand shrink-0" />
              <div>
                <h3 className="font-semibold">{isAr ? "الشهادة" : "Certification"}</h3>
                <p className="text-sm text-content-muted">{viewOpp.certification}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sticky apply panel */}
        <div className="lg:col-span-1">
          <div className="card p-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-content-muted">
                {isAr ? "آخر موعد للتقديم" : "Deadline"}
              </span>
              <span
                className={`badge ${
                  dl.closed
                    ? "bg-white/10 text-content-muted"
                    : dl.urgent
                    ? "bg-brand/15 text-brand"
                    : "bg-ink-soft text-content-muted"
                }`}
              >
                {dl.text}
              </span>
            </div>
            <p className="text-2xl font-extrabold mb-1">
              {opp.price === "Free"
                ? isAr
                  ? "مجاني"
                  : "Free"
                : viewOpp.priceAmount ?? (isAr ? "مدفوع" : "Paid")}
            </p>
            <p className="text-sm text-content-muted mb-4">
              {opp.price === "Free"
                ? isAr
                  ? "التقديم مجاني بالكامل"
                  : "No cost to apply"
                : isAr
                ? "يتطلب رسوم اشتراك للبرنامج"
                : "Program fee required"}
            </p>

            {alreadyApplied && application ? (
              <div className="mb-2 space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />{" "}
                    {isAr ? `تم التقديم (${application.status})` : `Applied (${application.status})`}
                  </span>
                  <span className="text-xs font-normal text-content-muted">
                    {application.appliedDate}
                  </span>
                </div>
                {application.status === "Pending" && (
                  <button
                    type="button"
                    onClick={() => {
                      withdrawApplication(application.id);
                      showToast(
                        isAr
                          ? `تم سحب التقديم من "${viewOpp.title}".`
                          : `Withdrew application for "${viewOpp.title}".`,
                        "info"
                      );
                    }}
                    className="btn-ghost w-full text-xs text-content-muted hover:text-red-400 min-h-[40px]"
                  >
                    {isAr ? "سحب الطلب المعلّق" : "Withdraw Pending Application"}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleApply}
                disabled={dl.closed}
                className="btn-primary w-full mb-2 min-h-[46px]"
              >
                {dl.closed ? (
                  isAr ? (
                    "انتهى التقديم"
                  ) : (
                    "Applications Closed"
                  )
                ) : !isAuthenticated ? (
                  <>
                    <LogIn className="h-4 w-4" />{" "}
                    {isAr ? "سجّل الدخول للتقديم" : "Sign in to Apply"}
                  </>
                ) : isAr ? (
                  "قدّم الآن"
                ) : (
                  "Apply Now"
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const added = toggleSavedOpportunity(opp.id);
                showToast(
                  isAr
                    ? added
                      ? `تم حفظ "${viewOpp.title}"`
                      : `تمت إزالة "${viewOpp.title}" من المحفوظات`
                    : added
                    ? `Saved "${viewOpp.title}"`
                    : `Removed "${viewOpp.title}" from saved`,
                  added ? "success" : "info"
                );
              }}
              aria-pressed={saved}
              className={`${saved ? "btn-primary" : "btn-outline"} w-full min-h-[44px]`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
              {saved
                ? isAr
                  ? "محفوظة"
                  : "Saved"
                : isAr
                ? "حفظ الفرصة"
                : "Save Opportunity"}
            </button>

            {prepGuide && (
              <div className="mt-3 pt-3 border-t border-white/[0.08]">
                <PrepGuideButton
                  guide={prepGuide}
                  compact
                  label={
                    isAr
                      ? opp.category === "scholarships"
                        ? "كيف تتقبل والمواد المطلوبة"
                        : "كيف تفوز ومصادر التحضير"
                      : opp.category === "scholarships"
                      ? "How to Get Accepted & Subjects"
                      : "How to Win & Prep Resources"
                  }
                  className="w-full"
                />
                <p className="mt-1.5 text-[11px] text-center text-content-muted">
                  {isAr
                    ? "خطوات القبول، المواد المطلوبة، وفيديوهات يوتيوب وكورسات"
                    : "Acceptance steps, required subjects & YouTube/course links"}
                </p>
              </div>
            )}

            {alreadyApplied && (
              <p className="mt-3 text-xs text-center text-content-muted">
                {isAr ? "تابع طلبك في " : "Track this in "}
                <Link to="/journey" className="text-brand hover:underline font-medium">
                  {isAr ? "رحلتي" : "My Journey"}
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section dir={isAr ? "rtl" : "ltr"} className="mt-12">
          <h2 className="section-title mb-6">
            {isAr ? "فرص مشابهة" : "Related Opportunities"}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((o) => (
              <OpportunityCard key={o.id} opp={o} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

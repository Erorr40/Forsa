import { Link } from "react-router-dom";
import { MapPin, CalendarClock, Bookmark, Globe, ArrowRight, Star } from "lucide-react";
import type { Opportunity } from "../types/index.ts";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { deadlineLabel } from "../lib/format";
import { localizeApplicationStatus } from "../lib/i18n";
import { localizeOpportunity } from "../data/opportunityTranslations";
import ImageWithFallback, { isPosterAsset } from "./ImageWithFallback";

const catColors: Record<string, string> = {
  events: "bg-[#0B0B0F]/85 text-[#FF6B81] border border-[#E51D3B]/40",
  competitions: "bg-[#0B0B0F]/85 text-amber-300 border border-amber-400/40",
  training: "bg-[#0B0B0F]/85 text-violet-300 border border-violet-400/40",
  courses: "bg-[#0B0B0F]/85 text-pink-300 border border-pink-400/40",
  volunteering: "bg-[#0B0B0F]/85 text-emerald-300 border border-emerald-400/40",
  scholarships: "bg-[#0B0B0F]/85 text-blue-300 border border-blue-400/40",
};

export default function OpportunityCard({
  opp,
  large = false,
}: {
  opp: Opportunity;
  large?: boolean;
}) {
  const { isSavedOpportunity, toggleSavedOpportunity, language, applications, t } = useApp();
  const { showToast } = useToast();
  const isAr = language === "ar";
  const viewOpp = localizeOpportunity(opp, language);
  const saved = isSavedOpportunity(opp.id);
  const application = applications.find((a) => a.opportunityId === opp.id);
  const dl = deadlineLabel(opp.deadline, undefined, language);
  const poster = isPosterAsset(opp.cover);

  function handleToggleSave() {
    const added = toggleSavedOpportunity(opp.id);
    showToast(
      added
        ? t("detail.savedAdd", { name: viewOpp.title })
        : t("detail.savedRemove", { name: viewOpp.title }),
      added ? "success" : "info"
    );
  }

  return (
    <article className="card card-hover group relative flex flex-col overflow-hidden">
      {/* Cover */}
      <div className={`relative overflow-hidden rounded-t-2xl ${large ? "h-52" : "h-44"}`}>
        <ImageWithFallback
          src={opp.cover}
          alt={viewOpp.title}
          fallbackLabel={viewOpp.categoryLabel}
          posterPaddingClass="pt-12 pb-2 px-3"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {!poster && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17171D] via-transparent to-black/55" />
        )}

        {/* Badges */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap gap-1.5 pr-12">
          <span
            className={`badge text-xs font-semibold backdrop-blur-md ${
              catColors[opp.category] ?? "bg-[#0B0B0F]/85 text-content border border-white/15"
            }`}
          >
            {viewOpp.categoryLabel}
          </span>
          {opp.price === "Free" ? (
            <span className="badge bg-[#0B0B0F]/85 text-emerald-300 border border-emerald-400/40 text-xs font-semibold backdrop-blur-md">
              {t("common.free")}
            </span>
          ) : (
            <span className="badge bg-[#0B0B0F]/85 text-content text-xs font-semibold backdrop-blur-md border border-white/15">
              {viewOpp.priceAmount ?? t("common.paid")}
            </span>
          )}
          {opp.sponsored && (
            <span className="badge bg-[#0B0B0F]/90 text-amber-300 border border-amber-400/45 text-xs backdrop-blur-md">
              <Star className="h-2.5 w-2.5" /> {t("common.sponsored")}
            </span>
          )}
        </div>

        {/* Bookmark button — sibling z-10 above stretched card link */}
        <button
          type="button"
          onClick={handleToggleSave}
          aria-pressed={saved}
          aria-label={
            saved
              ? t("saved.removeAria", { name: viewOpp.title })
              : t("detail.saveAria", { name: viewOpp.title })
          }
          className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-xl backdrop-blur-md bg-black/55 border border-white/10 text-content-muted hover:text-white hover:border-brand/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-brand text-brand" : ""}`} />
        </button>
      </div>

      {/* Body */}
      <div dir={isAr ? "rtl" : "ltr"} className="flex flex-1 flex-col p-4 gap-2">
        <h3
          className={`font-semibold text-content line-clamp-2 leading-snug ${
            large ? "text-base" : "text-sm"
          }`}
        >
          <Link
            to={`/opportunity/${opp.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline group-hover:text-white transition-colors"
          >
            {viewOpp.title}
          </Link>
        </h3>
        <p className="text-xs text-content-muted">{viewOpp.organizer}</p>

        <div className="flex flex-wrap gap-3 text-[11px] text-content-muted mt-auto pt-1">
          <span className="flex items-center gap-1">
            {opp.isOnline ? <Globe className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
            {opp.isOnline ? t("common.online") : viewOpp.location.split(/[،,]/)[0]}
          </span>
          <span
            className={`flex items-center gap-1 ${
              dl.urgent
                ? "text-amber-300 font-semibold"
                : dl.closed
                ? "text-red-400/80"
                : ""
            }`}
          >
            {dl.urgent && (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
            <CalendarClock className="h-3.5 w-3.5" />
            {dl.text}
          </span>
        </div>

        <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs font-semibold text-brand">
            {t("common.viewDetails")}
            <ArrowRight
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isAr ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"
              }`}
            />
          </span>
          <span className="flex items-center gap-1.5">
            {application && (
              <span className="badge text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                {localizeApplicationStatus(application.status, language)}
              </span>
            )}
            {dl.urgent && (
              <span className="badge text-[10px] bg-brand/15 text-brand border border-brand/30">
                {dl.text}
              </span>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}

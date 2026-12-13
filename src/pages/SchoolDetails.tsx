import { Link, useParams } from "react-router-dom";
import {
  MapPin,
  CalendarClock,
  FileText,
  ListChecks,
  Award,
  Wrench,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ExternalLink,
  GitCompare,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../lib/format";
import { localizeSchoolType } from "../lib/i18n";
import ImageWithFallback, { isPosterAsset } from "../components/ImageWithFallback";
import { getPrepGuideForSchool } from "../data/prepGuides";
import { PrepGuideButton } from "../components/PrepGuideModal";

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
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand/60" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SchoolDetails() {
  const { id } = useParams();
  const { getSchoolById, isSavedSchool, toggleSavedSchool, compareSchools, toggleCompareSchool, t, language, isArabic } = useApp();
  const school = id ? getSchoolById(id) : undefined;
  const { showToast } = useToast();
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  if (!school) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-bold">{t("detail.schoolNotFound")}</h1>
        <Link to="/education?tab=school" className="btn-primary mt-6">
          <BackArrow className="h-4 w-4" /> {t("detail.backEducation")}
        </Link>
      </div>
    );
  }

  const saved = isSavedSchool(school.id);
  const comparing = compareSchools.includes(school.id);
  const prepGuide = getPrepGuideForSchool(school);

  return (
    <div className="container-page py-8 animate-fadeIn">
      <Link to="/education?tab=school" className="link-muted inline-flex items-center gap-1 text-sm mb-4">
        <BackArrow className="h-4 w-4" /> {t("detail.educationGuide")}
      </Link>

      {/* Hero */}
      <div className="card overflow-hidden mb-6">
        <div className="relative h-56 sm:h-72 border-b border-white/[0.08]">
          <ImageWithFallback
            src={school.image}
            alt={school.name}
            fallbackLabel={localizeSchoolType(school.type, language)}
            posterPaddingClass="p-4 sm:p-6"
            className="h-full w-full object-cover"
          />
          {!isPosterAsset(school.image) && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-card via-ink-card/60 to-transparent" />
          )}
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="badge bg-brand/15 text-brand">{localizeSchoolType(school.type, language)}</span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">{school.name}</h1>
              <p className="mt-1 flex items-center gap-1 text-content-muted text-sm">
                <MapPin className="h-4 w-4" /> {school.location}
              </p>
              {school.partner && (
                <p className="mt-1 text-xs text-content-muted">{t("detail.partner")} {school.partner}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = toggleSavedSchool(school.id);
                  showToast(
                    added
                      ? t("detail.savedAdd", { name: school.name })
                      : t("detail.savedRemove", { name: school.name }),
                    added ? "success" : "info"
                  );
                }}
                className={saved ? "btn-primary min-h-[44px]" : "btn-outline min-h-[44px]"}
              >
                <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                {saved ? t("common.saved") : t("common.save")}
              </button>
              <button
                type="button"
                onClick={() => {
                  const added = toggleCompareSchool(school.id);
                  showToast(
                    added
                      ? t("detail.compareAdded", { name: school.name })
                      : t("detail.compareRemoved", { name: school.name }),
                    "info"
                  );
                }}
                className={comparing ? "btn-primary min-h-[44px]" : "btn-outline min-h-[44px]"}
              >
                <GitCompare className="h-4 w-4" />
                {comparing ? t("common.comparing") : t("common.compare")}
              </button>
              <PrepGuideButton
                guide={prepGuide}
                compact
                label={t("detail.acceptanceGuide")}
                className="lg:hidden min-h-[44px]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <ListBlock icon={Wrench} title={t("detail.availablePrograms")} items={school.programs} />
          <ListBlock icon={FileText} title={t("detail.admissionRequirements")} items={school.admissionRequirements} />
          <ListBlock icon={ListChecks} title={t("detail.applicationSteps")} items={school.steps} />
          <ListBlock icon={FileText} title={t("detail.requiredDocuments")} items={school.documents} />
        </div>
        <div className="space-y-5">
          {/* Sticky apply panel */}
          <div className="card p-5 lg:sticky lg:top-20">
            <h3 className="font-semibold">{t("detail.keyInfo")}</h3>
            <dl className="mt-3 space-y-3 text-sm">
              {school.requiredGrade && (
                <div className="flex justify-between gap-2">
                  <dt className="text-content-muted">{t("detail.requiredGrade")}</dt>
                  <dd className="font-medium text-right">{school.requiredGrade}</dd>
                </div>
              )}
              {school.tuition && (
                <div className="flex justify-between gap-2">
                  <dt className="text-content-muted">{t("common.tuition")}</dt>
                  <dd className="font-medium text-right">{school.tuition}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-content-muted">{t("common.deadline")}</dt>
                <dd className="font-medium text-brand flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5" /> {formatDate(school.deadline)}
                </dd>
              </div>
            </dl>
            <div className="mt-5 space-y-2">
              <PrepGuideButton
                guide={prepGuide}
                label={t("detail.acceptanceSubjects")}
                className="w-full"
              />
              <a
                href={school.officialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline w-full min-h-[44px]"
              >
                {t("detail.officialPortal")} <ExternalLink className="h-4 w-4" />
              </a>
              <Link to="/compare?kind=school" className="btn-outline w-full min-h-[44px]">
                <GitCompare className="h-4 w-4" /> {t("detail.compareSchoolsCount", { count: compareSchools.length })}
              </Link>
            </div>
          </div>
          <ListBlock icon={Award} title={t("common.certifications")} items={school.certifications} />
          <ListBlock icon={Wrench} title={t("detail.trainingOpportunities")} items={school.training} />
        </div>
      </div>

      {compareSchools.length > 1 && (
        <Link
          to="/compare?kind=school"
          className="btn-primary fixed bottom-6 end-6 z-40 shadow-glow animate-scaleIn min-h-[44px] lg:hidden"
        >
          <GitCompare className="h-4 w-4" /> {t("detail.compareCount", { count: compareSchools.length })}
        </Link>
      )}
    </div>
  );
}

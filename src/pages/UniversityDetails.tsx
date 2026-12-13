import { Link, useParams } from "react-router-dom";
import {
  MapPin,
  CalendarClock,
  Building2,
  Briefcase,
  Award,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Wallet,
  GitCompare,
  FileText,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../lib/format";
import { localizeUniversityType } from "../lib/i18n";
import ImageWithFallback from "../components/ImageWithFallback";
import { getPrepGuideForUniversity } from "../data/prepGuides";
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

export default function UniversityDetails() {
  const { id } = useParams();
  const {
    getUniversityById,
    isSavedUniversity,
    toggleSavedUniversity,
    compareUniversities,
    toggleCompareUniversity,
    t,
    language,
    isArabic,
  } = useApp();
  const uni = id ? getUniversityById(id) : undefined;
  const { showToast } = useToast();
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  if (!uni) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-bold">{t("detail.universityNotFound")}</h1>
        <Link to="/education?tab=university" className="btn-primary mt-6">
          <BackArrow className="h-4 w-4" /> {t("detail.backEducation")}
        </Link>
      </div>
    );
  }

  const saved = isSavedUniversity(uni.id);
  const comparing = compareUniversities.includes(uni.id);
  const prepGuide = getPrepGuideForUniversity(uni);

  return (
    <div className="container-page py-8 animate-fadeIn">
      <Link
        to="/education?tab=university"
        className="link-muted inline-flex items-center gap-1 text-sm mb-4"
      >
        <BackArrow className="h-4 w-4" /> {t("detail.educationGuide")}
      </Link>

      <div className="card overflow-hidden mb-6">
        <div className="relative h-56 sm:h-64">
          <ImageWithFallback
            src={uni.image}
            alt={uni.name}
            fallbackLabel={`${localizeUniversityType(uni.type, language)} ${t("detail.universitySuffix")}`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-card via-ink-card/60 to-transparent" />
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="badge bg-brand/15 text-brand">{localizeUniversityType(uni.type, language)} {t("detail.universitySuffix")}</span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">{uni.name}</h1>
              <p className="mt-1 flex items-center gap-1 text-content-muted text-sm">
                <MapPin className="h-4 w-4" /> {uni.location}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = toggleSavedUniversity(uni.id);
                  showToast(
                    added
                      ? t("detail.savedAdd", { name: uni.name })
                      : t("detail.savedRemove", { name: uni.name }),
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
                  const added = toggleCompareUniversity(uni.id);
                  showToast(
                    added
                      ? t("detail.compareAdded", { name: uni.name })
                      : t("detail.compareRemoved", { name: uni.name }),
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
          <ListBlock icon={Building2} title={t("detail.faculties")} items={uni.faculties} />
          <ListBlock icon={Building2} title={t("detail.majors")} items={uni.majors} />
          <ListBlock icon={FileText} title={t("detail.admissionRequirements")} items={uni.admissionRequirements} />
          <ListBlock icon={Award} title={t("detail.scholarships")} items={uni.scholarships} />
          <ListBlock icon={Briefcase} title={t("detail.careerPaths")} items={uni.careerPaths} />
        </div>
        <div className="space-y-5">
          <div className="card p-5 lg:sticky lg:top-20">
            <h3 className="font-semibold">{t("detail.keyInfo")}</h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-content-muted flex items-center gap-1 shrink-0">
                  <Wallet className="h-3.5 w-3.5" /> {t("common.tuition")}
                </dt>
                <dd className="font-medium text-right">{uni.tuitionFees}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-content-muted">{t("common.deadline")}</dt>
                <dd className="font-medium text-brand flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5" /> {formatDate(uni.deadline)}
                </dd>
              </div>
            </dl>
            <div className="mt-5 space-y-2">
              <PrepGuideButton
                guide={prepGuide}
                label={t("detail.acceptanceSubjects")}
                className="w-full"
              />
              <Link to="/compare?kind=university" className="btn-outline w-full min-h-[44px]">
                <GitCompare className="h-4 w-4" /> {t("detail.compareUniversitiesCount", { count: compareUniversities.length })}
              </Link>
              <Link to="/explore?category=scholarships" className="btn-outline w-full min-h-[44px]">
                <Award className="h-4 w-4" /> {t("detail.browseScholarships")}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {compareUniversities.length > 1 && (
        <Link
          to="/compare?kind=university"
          className="btn-primary fixed bottom-6 end-6 z-40 shadow-glow animate-scaleIn min-h-[44px] lg:hidden"
        >
          <GitCompare className="h-4 w-4" /> {t("detail.compareCount", { count: compareUniversities.length })}
        </Link>
      )}
    </div>
  );
}

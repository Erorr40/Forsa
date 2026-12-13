import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { categories } from "../data/categories";
import { localizeCategory } from "../data/opportunityTranslations";
import { useApp } from "../context/AppContext";
import {
  EventsFilledIcon,
  CompetitionsFilledIcon,
  TrainingFilledIcon,
  CoursesFilledIcon,
  VolunteeringFilledIcon,
  ScholarshipsFilledIcon,
  SchoolFinderFilledIcon,
  UniversityFinderFilledIcon,
} from "../components/ForsaIcons";

const iconRegistry: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  events: EventsFilledIcon,
  competitions: CompetitionsFilledIcon,
  training: TrainingFilledIcon,
  courses: CoursesFilledIcon,
  volunteering: VolunteeringFilledIcon,
  scholarships: ScholarshipsFilledIcon,
};

export default function Categories() {
  const { opportunities, schools, universities, language, t, isArabic } = useApp();
  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold">{t("categories.title")}</h1>
        <p className="mt-1 text-content-muted">
          {t("categories.subtitle")}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {categories.map((c) => {
          const Icon = iconRegistry[c.id] ?? EventsFilledIcon;
          const localizedCategory = localizeCategory(c, language);
          const count = opportunities.filter((o) => o.category === c.id).length;
          return (
            <Link
              key={c.id}
              to={`/explore?category=${c.id}`}
              className="card card-hover group flex items-center gap-5 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 border border-brand/20">
                <Icon className="h-8 w-8 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-white">{localizedCategory.name}</h2>
                  <span className="badge bg-ink-soft text-content-muted">{count} {t("categories.open")}</span>
                </div>
                <p className="mt-1 text-sm text-content-muted line-clamp-2">{localizedCategory.description}</p>
              </div>
              <ArrowRight className={`h-5 w-5 text-content-muted transition-all shrink-0 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
            </Link>
          );
        })}
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold mb-4">{t("categories.educationPathways")}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            to="/education?tab=school"
            className="card card-hover group flex items-center gap-5 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 border border-brand/20">
              <SchoolFinderFilledIcon className="h-8 w-8 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white">{t("categories.schoolFinder")}</h3>
                <span className="badge bg-ink-soft text-content-muted">{t("categories.schoolCount", { count: schools.length })}</span>
              </div>
              <p className="mt-1 text-sm text-content-muted">
                {t("categories.schoolDesc")}
              </p>
            </div>
            <ArrowRight className={`h-5 w-5 text-content-muted transition-all shrink-0 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
          </Link>

          <Link
            to="/education?tab=university"
            className="card card-hover group flex items-center gap-5 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 border border-brand/20">
              <UniversityFinderFilledIcon className="h-8 w-8 text-brand drop-shadow-[0_0_10px_rgba(229,29,59,0.35)]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white">{t("categories.universityFinder")}</h3>
                <span className="badge bg-ink-soft text-content-muted">
                  {t("categories.universityCount", { count: universities.length })}
                </span>
              </div>
              <p className="mt-1 text-sm text-content-muted">
                {t("categories.universityDesc")}
              </p>
            </div>
            <ArrowRight className={`h-5 w-5 text-content-muted transition-all shrink-0 ${isArabic ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"} group-hover:text-brand`} />
          </Link>
        </div>
      </section>
    </div>
  );
}

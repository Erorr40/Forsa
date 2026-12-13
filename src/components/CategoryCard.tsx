import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Category } from "../types/index.ts";
import type { ComponentType, SVGProps } from "react";
import {
  EventsFilledIcon,
  CompetitionsFilledIcon,
  TrainingFilledIcon,
  CoursesFilledIcon,
  VolunteeringFilledIcon,
  ScholarshipsFilledIcon,
} from "./ForsaIcons";

const iconRegistry: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  events: EventsFilledIcon,
  competitions: CompetitionsFilledIcon,
  training: TrainingFilledIcon,
  courses: CoursesFilledIcon,
  volunteering: VolunteeringFilledIcon,
  scholarships: ScholarshipsFilledIcon,
};

export default function CategoryCard({ category }: { category: Category }) {
  const Icon = iconRegistry[category.id] ?? EventsFilledIcon;
  return (
    <Link
      to={`/explore?category=${category.id}`}
      className="card card-hover group flex flex-col p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-9 w-9 text-brand drop-shadow-[0_0_12px_rgba(229,29,59,0.35)] transition-transform duration-300 group-hover:scale-105" />
        <ArrowRight className="h-4 w-4 text-content-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
      </div>
      <h3 className="mt-5 font-semibold text-content">{category.name}</h3>
      <p className="mt-1 text-sm text-content-muted line-clamp-2">{category.description}</p>
    </Link>
  );
}

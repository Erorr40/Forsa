import type { Category } from "../types/index.ts";

export const categories: Category[] = [
  {
    id: "events",
    name: "Events",
    description: "Conferences, summits, fairs, and meetups near you.",
    icon: "CalendarDays",
    color: "#E51D3B",
  },
  {
    id: "competitions",
    name: "Competitions",
    description: "Hackathons, contests, and challenges to prove your skills.",
    icon: "Trophy",
    color: "#F59E0B",
  },
  {
    id: "training",
    name: "Training",
    description: "Hands-on bootcamps and intensive career training programs.",
    icon: "GraduationCap",
    color: "#8B5CF6",
  },
  {
    id: "courses",
    name: "Courses",
    description: "Self-paced and certificate courses to build practical skills.",
    icon: "BookOpen",
    color: "#EC4899",
  },
  {
    id: "volunteering",
    name: "Volunteering",
    description: "Give back and gain experience with community programs.",
    icon: "HeartHandshake",
    color: "#10B981",
  },
  {
    id: "scholarships",
    name: "Scholarships",
    description: "Funding and scholarships for your education journey.",
    icon: "Award",
    color: "#3B82F6",
  },
];

export const categoryMap: Record<string, Category> = Object.fromEntries(
  categories.map((c) => [c.id, c])
);

import type { NotificationItem, Application } from "../types/index.ts";

export const seedNotifications: NotificationItem[] = [
  {
    id: "n-1",
    type: "new-opportunity",
    title: "New opportunity for you",
    message: "Full-Stack Web Development Bootcamp is now open for applications.",
    date: "2026-11-23T10:00:00",
    read: false,
    link: "/opportunity/opp-3",
  },
  {
    id: "n-2",
    type: "deadline",
    title: "Deadline approaching",
    message: "Forsa Hackathon: Build for Good closes in 5 days.",
    date: "2026-11-22T14:30:00",
    read: false,
    link: "/opportunity/opp-2",
  },
  {
    id: "n-3",
    type: "application",
    title: "Application status update",
    message: "Your application to AI for Everyone is now under review.",
    date: "2026-11-21T09:15:00",
    read: true,
    link: "/journey",
  },
  {
    id: "n-4",
    type: "general",
    title: "Welcome to Forsa",
    message: "Complete your profile to get better recommendations.",
    date: "2026-11-20T08:00:00",
    read: true,
    link: "/profile",
  },
];

export const seedApplications: Application[] = [
  {
    id: "app-1",
    opportunityId: "opp-4",
    opportunityTitle: "AI for Everyone — Free Intro Course",
    status: "Pending",
    appliedDate: "2026-11-19",
    category: "courses",
  },
  {
    id: "app-2",
    opportunityId: "opp-5",
    opportunityTitle: "Community Teaching Volunteer Program",
    status: "Accepted",
    appliedDate: "2026-11-15",
    category: "volunteering",
  },
  {
    id: "app-3",
    opportunityId: "opp-2",
    opportunityTitle: "Forsa Hackathon: Build for Good",
    status: "Pending",
    appliedDate: "2026-11-21",
    category: "competitions",
  },
  {
    id: "app-4",
    opportunityId: "opp-9",
    opportunityTitle: "Green Cities Design Challenge",
    status: "Rejected",
    appliedDate: "2026-11-10",
    category: "competitions",
  },
];

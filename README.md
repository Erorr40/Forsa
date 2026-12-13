# Forsa — Dark Opportunity Discovery Platform

A modern, responsive React prototype for **Forsa**, a centralized platform that helps students
and young people discover opportunities, explore educational paths, and take their next step.

> Prototype only — uses local mock data. No backend, no real auth, no payments.

## Tech stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3 (custom dark theme)
- React Router 6
- Lucide icons

## Getting started

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the build
```

## Design tokens

| Token            | Value       | Use                         |
|------------------|-------------|-----------------------------|
| Main background  | `#0B0B0D`   | Page background             |
| Secondary bg     | `#141416`   | Navbar/footer surfaces       |
| Card background  | `#1A1A1D`   | Cards                        |
| Primary accent   | `#E53945`   | Buttons, active, badges     |
| Hover accent     | `#FF4D5A`   | Button hover                |
| Main text        | `#F5F5F5`   | Headings/body                |
| Secondary text   | `#A1A1AA`   | Captions, hints              |
| Borders          | `#2A2A2E`   | Card/divider borders         |

All theme colors are defined as Tailwind tokens (`ink`, `brand`, `content`) in `tailwind.config.js`.

## Project structure

```
forsa/
├── index.html
├── src/
│   ├── main.tsx            # entry + providers
│   ├── App.tsx             # routes
│   ├── index.css           # Tailwind layers + component classes
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── OpportunityCard.tsx
│   │   ├── CategoryCard.tsx
│   │   ├── NotificationDropdown.tsx
│   │   ├── StateViews.tsx          # Empty / Loading / Error states
│   │   ├── ScrollToTop.tsx
│   │   └── layout/
│   │       ├── Navbar.tsx
│   │       └── Footer.tsx
│   ├── context/
│   │   └── AppContext.tsx          # bookmarks, notifications, applications, compare
│   ├── data/
│   │   ├── categories.ts
│   │   ├── opportunities.ts
│   │   ├── schools.ts
│   │   ├── universities.ts
│   │   └── notifications.ts
│   ├── lib/
│   │   └── format.ts               # date + deadline helpers
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Explore.tsx
│   │   ├── EducationGuide.tsx
│   │   ├── SchoolDetails.tsx
│   │   ├── UniversityDetails.tsx
│   │   ├── Compare.tsx
│   │   ├── OpportunityDetails.tsx
│   │   ├── Categories.tsx
│   │   ├── About.tsx
│   │   ├── MyJourney.tsx
│   │   ├── SavedOpportunities.tsx
│   │   ├── Profile.tsx
│   │   ├── BusinessModel.tsx
│   │   └── NotFound.tsx
│   └── types/
│       └── index.ts
└── tailwind.config.js
```

## Features

- **Home** — hero with search, featured categories, recommended + featured opportunities, upcoming deadlines.
- **Explore** — live search, category/mode/price filters, deadline/newest sort. Filters actually work on mock data.
- **Education Guide** — School Finder & University Finder tabs with detailed cards.
- **School / University details** — programs, requirements, steps, documents, certifications, sticky apply panel.
- **Compare** — add schools or universities and compare attributes side-by-side.
- **Opportunity details** — full description, eligibility, benefits, prep tips, registration steps, sticky Apply + Save, related items. Apply creates a tracked application.
- **My Journey** — applications dashboard with status badges, upcoming deadlines, recent notifications.
- **Saved** — all bookmarked opportunities, schools, and universities (persisted in localStorage).
- **Profile** — editable demo profile with stats.
- **Business Model** — revenue streams with clearly-labeled illustrative pricing.
- **Notifications** — dropdown in navbar with unread badge, mark-read / mark-all-read.
- **Responsive** — works on desktop, tablet, and mobile.

All state (bookmarks, applications, notifications, compare list) persists in `localStorage`.

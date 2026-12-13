import { Link } from "react-router-dom";
import { Compass, GraduationCap, Mail, ShieldCheck } from "lucide-react";
import ForsaLogo from "../ForsaLogo";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { t, isArabic } = useApp();

  const cols = [
    {
      title: t("footer.explore"),
      links: [
        { label: t("footer.opportunities"), to: "/explore" },
        { label: t("footer.categories"), to: "/categories" },
        { label: t("footer.schoolFinder"), to: "/education?tab=school" },
        { label: t("footer.universityFinder"), to: "/education?tab=university" },
        { label: t("footer.comparePathways"), to: "/compare" },
      ],
    },
    {
      title: t("footer.platform"),
      links: [
        { label: t("footer.aboutForsa"), to: "/about" },
        { label: t("footer.businessModel"), to: "/business" },
        { label: t("nav.savedItems"), to: "/saved" },
        ...(isAuthenticated
          ? [
              { label: t("footer.myJourney"), to: "/journey" },
              { label: t("nav.profileSecurity"), to: "/profile" },
              ...(isAdmin ? [{ label: t("nav.adminCenter"), to: "/admin" }] : []),
            ]
          : [
              { label: t("nav.signIn"), to: "/auth?mode=login" },
              { label: t("footer.createAccount"), to: "/auth?mode=signup" },
            ]),
      ],
    },
  ];

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#14141A]">
      <div className="container-page py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <ForsaLogo size={34} />
            </Link>
            <p className="mt-3 max-w-sm text-sm text-content-muted leading-relaxed">
              {t("footer.tagline")}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/explore"
                aria-label={t("footer.exploreAria")}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-border px-3.5 text-xs font-medium text-content-muted hover:text-white hover:border-brand/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Compass className="h-4 w-4 text-brand" /> {t("footer.explore")}
              </Link>
              <Link
                to="/education"
                aria-label={t("footer.educationAria")}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-border px-3.5 text-xs font-medium text-content-muted hover:text-white hover:border-brand/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <GraduationCap className="h-4 w-4 text-brand" /> {t("nav.education")}
              </Link>
              <a
                href="mailto:hello@forsa.edu.eg"
                aria-label={t("footer.contactAria")}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-border px-3.5 text-xs font-medium text-content-muted hover:text-white hover:border-brand/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Mail className="h-4 w-4 text-brand" /> {t("footer.contact")}
              </a>
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-white">{col.title}</h4>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="link-muted text-sm py-0.5 inline-block">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/[0.08] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-content-muted flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-brand" />
            {t("footer.rights", { year: new Date().getFullYear() })}
          </p>
          <p className="text-xs text-content-muted">
            {t("footer.builtFor")}
          </p>
        </div>
      </div>
    </footer>
  );
}

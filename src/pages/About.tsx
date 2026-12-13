import { Link } from "react-router-dom";
import { Target, Heart, Globe, Users, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext";

const values = [
  {
    icon: Target,
    titleKey: "about.discovery",
    textKey: "about.discoveryText",
  },
  {
    icon: Heart,
    titleKey: "about.inclusive",
    textKey: "about.inclusiveText",
  },
  {
    icon: Globe,
    titleKey: "about.onlineLocal",
    textKey: "about.onlineLocalText",
  },
  {
    icon: Users,
    titleKey: "about.guidance",
    textKey: "about.guidanceText",
  },
] as const;

export default function About() {
  const { t, isArabic } = useApp();
  return (
    <div className="container-page py-12 animate-fadeIn">
      <div className="max-w-3xl">
        <span className="badge bg-brand/15 text-brand">{t("about.badge")}</span>
        <h1 className="mt-4 text-4xl font-extrabold text-balance">
          {t("about.title")}
        </h1>
        <p className="mt-5 text-lg text-content-muted text-balance">
          {t("about.intro")}
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v) => (
          <div key={v.titleKey} className="card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <v.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold">{t(v.titleKey)}</h3>
            <p className="mt-1 text-sm text-content-muted">{t(v.textKey)}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 card p-8">
        <h2 className="text-2xl font-bold">{t("about.who")}</h2>
        <p className="mt-3 text-content-muted max-w-2xl">
          {t("about.whoText")}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/explore" className="btn-primary">
            {t("about.explore")} <ArrowRight className={`h-4 w-4 ${isArabic ? "rotate-180" : ""}`} />
          </Link>
          <Link to="/education" className="btn-outline">
            {t("about.education")}
          </Link>
          <Link to="/business" className="btn-ghost">
            {t("about.howWorks")}
          </Link>
        </div>
      </div>
    </div>
  );
}

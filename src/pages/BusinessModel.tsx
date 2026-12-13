import { DollarSign, Star, Ticket, Building, Megaphone, Handshake, Info } from "lucide-react";
import { useApp } from "../context/AppContext";

const streams = [
  {
    icon: DollarSign,
    titleKey: "business.listingsTitle",
    textKey: "business.listingsText",
    priceKey: "business.priceListings",
  },
  {
    icon: Star,
    titleKey: "business.featuredTitle",
    textKey: "business.featuredText",
    priceKey: "business.priceFeatured",
  },
  {
    icon: Ticket,
    titleKey: "business.ticketsTitle",
    textKey: "business.ticketsText",
    priceKey: "business.priceTickets",
  },
  {
    icon: Building,
    titleKey: "business.partnersTitle",
    textKey: "business.partnersText",
    priceKey: "business.pricePartners",
  },
  {
    icon: Megaphone,
    titleKey: "business.sponsorsTitle",
    textKey: "business.sponsorsText",
    priceKey: "business.custom",
  },
  {
    icon: Handshake,
    titleKey: "business.partnershipsTitle",
    textKey: "business.partnershipsText",
    priceKey: "business.programBased",
  },
] as const;

export default function BusinessModel() {
  const { t, isArabic } = useApp();
  return (
    <div className="container-page py-8 animate-fadeIn">
      <div className="card p-8 mb-10 relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="badge bg-brand/15 text-brand">{t("business.badge")}</span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-balance">
            {t("business.title")}
          </h1>
          <p className="mt-4 text-content-muted text-balance">
            {t("business.intro")}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 card p-4 mb-8 border-amber-500/20 bg-amber-500/5">
        <Info className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm text-content-muted">
          <span className="text-amber-400 font-medium">{t("business.noteTitle")}</span>{" "}
          {t("business.noteText")}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {streams.map((s) => (
          <div key={s.titleKey} className="card card-hover p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <s.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold">{t(s.titleKey)}</h3>
            <p className="mt-1 text-sm text-content-muted">{t(s.textKey)}</p>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-ink-soft px-3 py-2">
              <span className="text-xs text-content-muted">{t("business.price")}</span>
              <span className="text-sm font-semibold text-brand">{t(s.priceKey)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 mt-8">
        <h2 className="text-lg font-bold">{t("business.commitment")}</h2>
        <ul className="mt-3 space-y-2 text-sm text-content-muted">
          {["business.commitment1", "business.commitment2", "business.commitment3", "business.commitment4"].map((key) => (
            <li key={key} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand" /> {t(key as "business.commitment1")}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

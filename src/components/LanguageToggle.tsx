import { Languages } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useApp();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={`inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#17171D] p-1 ${className}`}
    >
      <Languages className="me-2 h-3.5 w-3.5 text-brand shrink-0" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={language === "en"}
        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          language === "en"
            ? "bg-brand text-white shadow-sm"
            : "text-content-muted hover:text-white"
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => setLanguage("ar")}
        aria-pressed={language === "ar"}
        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          language === "ar"
            ? "bg-brand text-white shadow-sm"
            : "text-content-muted hover:text-white"
        }`}
      >
        العربية
      </button>
    </div>
  );
}

import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function NotFound() {
  const { t, isArabic } = useApp();
  return (
    <div className="container-page py-24 text-center animate-fadeIn">
      <p className="text-7xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold">{t("state.notFoundTitle")}</h1>
      <p className="mt-2 text-content-muted">{t("state.notFoundText")}</p>
      <Link to="/" className="btn-primary mt-6">
        <Home className="h-4 w-4" /> {t("common.backHome")}
      </Link>
    </div>
  );
}

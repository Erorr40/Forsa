import { Link, Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { ShieldAlert, ArrowLeft, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./StateViews";
import { useApp } from "../context/AppContext";
import type { I18nKey } from "../lib/i18n";

interface ProtectedRouteProps {
  children: ReactNode;
  reason?: string;
  reasonKey?: I18nKey;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({
  children,
  reason,
  reasonKey,
  requireAdmin = false,
}: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const { t, isArabic } = useApp();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="container-page py-16">
        <LoadingState />
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;
    return (
      <Navigate
        to={`/auth?mode=login&redirect=${encodeURIComponent(returnTo)}`}
        replace
        state={{ from: returnTo, reason: reasonKey ? t(reasonKey) : reason }}
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md card p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-brand">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold">{t("protected.adminRequired")}</h1>
          <p className="mt-2 text-sm text-content-muted">
            {t("protected.adminRequiredText")}
          </p>
          <Link to="/" className="btn-primary mt-6 inline-flex">
            {isArabic ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />} {t("common.backHome")}
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

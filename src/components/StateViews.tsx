import type { ReactNode } from "react";
import { Inbox, Loader2, AlertTriangle } from "lucide-react";
import { useApp } from "../context/AppContext";

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-soft text-content-muted">
        <Inbox className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-semibold text-content">{title}</h3>
      {hint && <p className="mt-1.5 text-sm text-content-muted max-w-sm">{hint}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useApp();
  const resolvedLabel = label ?? t("common.loading");
  return (
    <div className="flex items-center justify-center py-20" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-content-muted">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
        <span className="text-sm">{resolvedLabel}</span>
      </div>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  const { t } = useApp();
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-16 text-center border-red-500/30">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/15 text-brand">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-semibold text-content">{t("common.somethingWrong")}</h3>
      <p className="mt-1.5 text-sm text-content-muted max-w-sm">{message}</p>
    </div>
  );
}

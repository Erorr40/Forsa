import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import type { ToastItem } from "../types/index.ts";

interface ToastContextValue {
  showToast: (message: string, type?: ToastItem["type"]) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastItem["type"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      const timer = window.setTimeout(() => dismiss(id), 3600);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-4 sm:w-96 z-[70] flex flex-col gap-2"
      >
        {toasts.map((t) => {
          const Icon =
            t.type === "error" ? AlertCircle : t.type === "info" ? Info : CheckCircle2;
          const accent =
            t.type === "error"
              ? "border-red-500/35"
              : t.type === "info"
              ? "border-sky-500/35"
              : "border-emerald-500/35";
          const iconBadge =
            t.type === "error"
              ? "bg-red-500/15 text-red-400"
              : t.type === "info"
              ? "bg-sky-500/15 text-sky-400"
              : "bg-emerald-500/15 text-emerald-400";

          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border bg-[#16161E]/95 px-3.5 py-3 text-sm text-content shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-modalPop ${accent}`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBadge}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="flex-1 text-content leading-snug font-medium">{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label={document.documentElement.dir === "rtl" ? "إغلاق الإشعار" : "Dismiss notification"}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

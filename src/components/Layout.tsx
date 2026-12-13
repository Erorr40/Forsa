import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import Navbar from "./layout/Navbar";
import Footer from "./layout/Footer";
import { useApp } from "../context/AppContext";

export default function Layout() {
  const { direction, t } = useApp();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 420);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div dir={direction} className="flex min-h-screen flex-col overflow-x-clip bg-ink text-content">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={t("common.scrollTop")}
          className="fixed bottom-5 end-5 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-[#16161E]/90 text-content-muted shadow-card backdrop-blur-xl hover:border-brand/50 hover:text-white hover:-translate-y-0.5 transition-all animate-scaleIn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

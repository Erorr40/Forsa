import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AppLanguage,
  Application,
  NotificationItem,
  Opportunity,
  School,
  University,
} from "../types/index.ts";
import { seedNotifications, seedApplications } from "../data/notifications";
import { opportunities as seedOpportunities } from "../data/opportunities";
import { schools as seedSchools } from "../data/schools";
import { universities as seedUniversities } from "../data/universities";
import { useAuth } from "./AuthContext";
import { DEMO_USER_ID } from "../services/authService";
import { logActivity } from "../services/adminService";
import { isRtl, translate, type I18nKey, type I18nVars } from "../lib/i18n";

interface CatalogData {
  opportunities: Opportunity[];
  schools: School[];
  universities: University[];
}

const CATALOG_KEY = "forsa:catalog:v1";
const LANGUAGE_KEY = "forsa:lang:v1";

function readLanguage(): AppLanguage {
  try {
    const raw = localStorage.getItem(LANGUAGE_KEY);
    if (raw === "ar" || raw === "en") return raw;
  } catch {
    // ignore storage errors
  }
  return "en";
}

function readCatalog(): CatalogData {
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CatalogData>;
      return {
        opportunities: Array.isArray(parsed.opportunities)
          ? parsed.opportunities
          : seedOpportunities,
        schools: Array.isArray(parsed.schools) ? parsed.schools : seedSchools,
        universities: Array.isArray(parsed.universities)
          ? parsed.universities
          : seedUniversities,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    opportunities: seedOpportunities,
    schools: seedSchools,
    universities: seedUniversities,
  };
}

interface UserWorkspaceData {
  savedOpportunities: string[];
  savedSchools: string[];
  savedUniversities: string[];
  compareSchools: string[];
  compareUniversities: string[];
  notifications: NotificationItem[];
  applications: Application[];
}

interface AppState {
  // language
  language: AppLanguage;
  isArabic: boolean;
  direction: "ltr" | "rtl";
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: (key: I18nKey, vars?: I18nVars) => string;
  // bookmarks
  savedOpportunities: string[];
  savedSchools: string[];
  savedUniversities: string[];
  totalSavedCount: number;
  toggleSavedOpportunity: (id: string) => boolean;
  toggleSavedSchool: (id: string) => boolean;
  toggleSavedUniversity: (id: string) => boolean;
  clearSaved: () => void;
  isSavedOpportunity: (id: string) => boolean;
  isSavedSchool: (id: string) => boolean;
  isSavedUniversity: (id: string) => boolean;
  // compare
  compareSchools: string[];
  compareUniversities: string[];
  toggleCompareSchool: (id: string) => boolean;
  toggleCompareUniversity: (id: string) => boolean;
  clearCompare: (kind: "school" | "university") => void;
  // notifications
  notifications: NotificationItem[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  // applications
  applications: Application[];
  addApplication: (oppId: string, title: string, category: Application["category"]) => boolean;
  withdrawApplication: (appId: string) => void;
  refreshWorkspace: () => void;
  // live catalog & admin CRUD
  opportunities: Opportunity[];
  schools: School[];
  universities: University[];
  getOpportunityById: (id: string) => Opportunity | undefined;
  getSchoolById: (id: string) => School | undefined;
  getUniversityById: (id: string) => University | undefined;
  addOpportunity: (opp: Omit<Opportunity, "id"> & { id?: string }) => Opportunity;
  updateOpportunity: (id: string, patch: Partial<Opportunity>) => void;
  deleteOpportunity: (id: string) => void;
  addSchool: (school: Omit<School, "id"> & { id?: string }) => School;
  updateSchool: (id: string, patch: Partial<School>) => void;
  deleteSchool: (id: string) => void;
  addUniversity: (uni: Omit<University, "id"> & { id?: string }) => University;
  updateUniversity: (id: string, patch: Partial<University>) => void;
  deleteUniversity: (id: string) => void;
  resetCatalog: () => void;
}

const AppContext = createContext<AppState | null>(null);

const GUEST_KEY = "forsa:workspace:guest:v1";

function workspaceKey(userId: string | null): string {
  return userId ? `forsa:workspace:${userId}:v1` : GUEST_KEY;
}

function buildInitialData(userId: string | null): UserWorkspaceData {
  if (userId === DEMO_USER_ID) {
    return {
      savedOpportunities: ["opp-1", "opp-6"],
      savedSchools: ["sch-1"],
      savedUniversities: [],
      compareSchools: [],
      compareUniversities: [],
      notifications: seedNotifications,
      applications: seedApplications,
    };
  }
  if (userId) {
    return {
      savedOpportunities: [],
      savedSchools: [],
      savedUniversities: [],
      compareSchools: [],
      compareUniversities: [],
      notifications: [
        {
          id: `welcome-${userId}`,
          type: "general",
          title: "Welcome to Forsa!",
          message: "Complete your profile and explore open scholarships, bootcamps, and events.",
          date: new Date().toISOString(),
          read: false,
          link: "/profile",
        },
      ],
      applications: [],
    };
  }
  return {
    savedOpportunities: [],
    savedSchools: [],
    savedUniversities: [],
    compareSchools: [],
    compareUniversities: [],
    notifications: seedNotifications.filter((n) => n.type !== "application"),
    applications: [],
  };
}

function readWorkspace(userId: string | null): UserWorkspaceData {
  const key = workspaceKey(userId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserWorkspaceData>;
      const base = buildInitialData(userId);
      return {
        savedOpportunities: Array.isArray(parsed.savedOpportunities)
          ? parsed.savedOpportunities
          : base.savedOpportunities,
        savedSchools: Array.isArray(parsed.savedSchools)
          ? parsed.savedSchools
          : base.savedSchools,
        savedUniversities: Array.isArray(parsed.savedUniversities)
          ? parsed.savedUniversities
          : base.savedUniversities,
        compareSchools: Array.isArray(parsed.compareSchools)
          ? parsed.compareSchools
          : base.compareSchools,
        compareUniversities: Array.isArray(parsed.compareUniversities)
          ? parsed.compareUniversities
          : base.compareUniversities,
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : base.notifications,
        applications: Array.isArray(parsed.applications)
          ? parsed.applications
          : base.applications,
      };
    }
  } catch {
    // ignore storage errors
  }
  return buildInitialData(userId);
}

function mergeUnique(a: string[], b: string[]): string[] {
  return Array.from(new Set([...a, ...b]));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [data, setData] = useState<UserWorkspaceData>(() => readWorkspace(userId));
  const [catalog, setCatalog] = useState<CatalogData>(() => readCatalog());
  const [language, setLanguageState] = useState<AppLanguage>(() => readLanguage());

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: AppLanguage = prev === "en" ? "ar" : "en";
      try {
        localStorage.setItem(LANGUAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key: I18nKey, vars?: I18nVars) => translate(key, language, vars),
    [language]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl(language) ? "rtl" : "ltr";
  }, [language]);

  const refreshWorkspace = useCallback(() => {
    setData(readWorkspace(userId));
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
    } catch {
      // ignore quota errors
    }
  }, [catalog]);

  // Switch & merge guest bookmarks/compares when signing in or registering
  useEffect(() => {
    let next = readWorkspace(userId);
    if (userId) {
      try {
        const rawGuest = localStorage.getItem(GUEST_KEY);
        if (rawGuest) {
          const guest = JSON.parse(rawGuest) as Partial<UserWorkspaceData>;
          const hasGuestSelections =
            (guest.savedOpportunities?.length ?? 0) > 0 ||
            (guest.savedSchools?.length ?? 0) > 0 ||
            (guest.savedUniversities?.length ?? 0) > 0 ||
            (guest.compareSchools?.length ?? 0) > 0 ||
            (guest.compareUniversities?.length ?? 0) > 0;

          if (hasGuestSelections) {
            next = {
              ...next,
              savedOpportunities: mergeUnique(next.savedOpportunities, guest.savedOpportunities ?? []),
              savedSchools: mergeUnique(next.savedSchools, guest.savedSchools ?? []),
              savedUniversities: mergeUnique(next.savedUniversities, guest.savedUniversities ?? []),
              compareSchools: mergeUnique(next.compareSchools, guest.compareSchools ?? []),
              compareUniversities: mergeUnique(next.compareUniversities, guest.compareUniversities ?? []),
            };
          }
          localStorage.removeItem(GUEST_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
    setData(next);
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(workspaceKey(userId), JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [userId, data]);

  const toggleIn = (arr: string[], id: string) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];

  const toggleSavedOpportunity = useCallback((id: string) => {
    let added = false;
    setData((prev) => {
      added = !prev.savedOpportunities.includes(id);
      return { ...prev, savedOpportunities: toggleIn(prev.savedOpportunities, id) };
    });
    return added;
  }, []);

  const toggleSavedSchool = useCallback((id: string) => {
    let added = false;
    setData((prev) => {
      added = !prev.savedSchools.includes(id);
      return { ...prev, savedSchools: toggleIn(prev.savedSchools, id) };
    });
    return added;
  }, []);

  const toggleSavedUniversity = useCallback((id: string) => {
    let added = false;
    setData((prev) => {
      added = !prev.savedUniversities.includes(id);
      return { ...prev, savedUniversities: toggleIn(prev.savedUniversities, id) };
    });
    return added;
  }, []);

  const clearSaved = useCallback(() => {
    setData((prev) => ({
      ...prev,
      savedOpportunities: [],
      savedSchools: [],
      savedUniversities: [],
    }));
  }, []);

  const toggleCompareSchool = useCallback((id: string) => {
    let added = false;
    setData((prev) => {
      added = !prev.compareSchools.includes(id);
      return { ...prev, compareSchools: toggleIn(prev.compareSchools, id) };
    });
    return added;
  }, []);

  const toggleCompareUniversity = useCallback((id: string) => {
    let added = false;
    setData((prev) => {
      added = !prev.compareUniversities.includes(id);
      return { ...prev, compareUniversities: toggleIn(prev.compareUniversities, id) };
    });
    return added;
  }, []);

  const clearCompare = useCallback((kind: "school" | "university") => {
    setData((prev) =>
      kind === "school"
        ? { ...prev, compareSchools: [] }
        : { ...prev, compareUniversities: [] }
    );
  }, []);

  const markRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addApplication = useCallback(
    (oppId: string, title: string, category: Application["category"]) => {
      let created = false;
      setData((prev) => {
        if (prev.applications.some((a) => a.opportunityId === oppId)) {
          return prev;
        }
        created = true;
        const now = new Date();
        const newApp: Application = {
          id: `app-${Date.now()}`,
          opportunityId: oppId,
          opportunityTitle: title,
          status: "Pending",
          appliedDate: now.toISOString().slice(0, 10),
          category,
        };
        const newNotif: NotificationItem = {
          id: `notif-app-${Date.now()}`,
          type: "application",
          title: "Application submitted",
          message: `Your application for "${title}" is now Pending review.`,
          date: now.toISOString(),
          read: false,
          link: "/journey",
        };
        if (user) {
          logActivity({
            actorId: user.id,
            actorName: user.fullName,
            actorRole: user.role ?? "student",
            category: "application",
            action: "Submitted Application",
            targetId: oppId,
            targetTitle: title,
            details: `Applied under ${category}.`,
          });
        }
        return {
          ...prev,
          applications: [newApp, ...prev.applications],
          notifications: [newNotif, ...prev.notifications],
        };
      });
      return created;
    },
    [user]
  );

  const withdrawApplication = useCallback(
    (appId: string) => {
      setData((prev) => {
        const target = prev.applications.find((a) => a.id === appId && a.status === "Pending");
        if (target && user) {
          logActivity({
            actorId: user.id,
            actorName: user.fullName,
            actorRole: user.role ?? "student",
            category: "application",
            action: "Withdrew Application",
            targetId: target.opportunityId,
            targetTitle: target.opportunityTitle,
          });
        }
        return {
          ...prev,
          applications: prev.applications.filter(
            (a) => !(a.id === appId && a.status === "Pending")
          ),
        };
      });
    },
    [user]
  );

  const addOpportunity = useCallback(
    (opp: Omit<Opportunity, "id"> & { id?: string }): Opportunity => {
      const created: Opportunity = {
        ...opp,
        id: opp.id?.trim() || `opp-${Date.now()}`,
      };
      setCatalog((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "opportunity",
          action: "Created Opportunity",
          targetId: created.id,
          targetTitle: created.title,
          details: `${created.categoryLabel} · ${created.organizer}`,
        });
      }
      return created;
    },
    [user]
  );

  const updateOpportunity = useCallback(
    (id: string, patch: Partial<Opportunity>) => {
      setCatalog((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) => (o.id === id ? { ...o, ...patch, id } : o)),
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "opportunity",
          action: "Updated Opportunity",
          targetId: id,
          targetTitle: patch.title ?? id,
        });
      }
    },
    [user]
  );

  const deleteOpportunity = useCallback(
    (id: string) => {
      let deletedTitle = id;
      setCatalog((prev) => {
        const target = prev.opportunities.find((o) => o.id === id);
        if (target) deletedTitle = target.title;
        return {
          ...prev,
          opportunities: prev.opportunities.filter((o) => o.id !== id),
        };
      });
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "opportunity",
          action: "Deleted Opportunity",
          targetId: id,
          targetTitle: deletedTitle,
        });
      }
    },
    [user]
  );

  const addSchool = useCallback(
    (school: Omit<School, "id"> & { id?: string }): School => {
      const created: School = {
        ...school,
        id: school.id?.trim() || `sch-${Date.now()}`,
      };
      setCatalog((prev) => ({
        ...prev,
        schools: [created, ...prev.schools],
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "school",
          action: "Created School",
          targetId: created.id,
          targetTitle: created.name,
        });
      }
      return created;
    },
    [user]
  );

  const updateSchool = useCallback(
    (id: string, patch: Partial<School>) => {
      setCatalog((prev) => ({
        ...prev,
        schools: prev.schools.map((s) => (s.id === id ? { ...s, ...patch, id } : s)),
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "school",
          action: "Updated School",
          targetId: id,
          targetTitle: patch.name ?? id,
        });
      }
    },
    [user]
  );

  const deleteSchool = useCallback(
    (id: string) => {
      let deletedName = id;
      setCatalog((prev) => {
        const target = prev.schools.find((s) => s.id === id);
        if (target) deletedName = target.name;
        return {
          ...prev,
          schools: prev.schools.filter((s) => s.id !== id),
        };
      });
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "school",
          action: "Deleted School",
          targetId: id,
          targetTitle: deletedName,
        });
      }
    },
    [user]
  );

  const addUniversity = useCallback(
    (uni: Omit<University, "id"> & { id?: string }): University => {
      const created: University = {
        ...uni,
        id: uni.id?.trim() || `uni-${Date.now()}`,
      };
      setCatalog((prev) => ({
        ...prev,
        universities: [created, ...prev.universities],
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "university",
          action: "Created University",
          targetId: created.id,
          targetTitle: created.name,
        });
      }
      return created;
    },
    [user]
  );

  const updateUniversity = useCallback(
    (id: string, patch: Partial<University>) => {
      setCatalog((prev) => ({
        ...prev,
        universities: prev.universities.map((u) => (u.id === id ? { ...u, ...patch, id } : u)),
      }));
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "university",
          action: "Updated University",
          targetId: id,
          targetTitle: patch.name ?? id,
        });
      }
    },
    [user]
  );

  const deleteUniversity = useCallback(
    (id: string) => {
      let deletedName = id;
      setCatalog((prev) => {
        const target = prev.universities.find((u) => u.id === id);
        if (target) deletedName = target.name;
        return {
          ...prev,
          universities: prev.universities.filter((u) => u.id !== id),
        };
      });
      if (user) {
        logActivity({
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role ?? "admin",
          category: "university",
          action: "Deleted University",
          targetId: id,
          targetTitle: deletedName,
        });
      }
    },
    [user]
  );

  const resetCatalog = useCallback(() => {
    setCatalog({
      opportunities: seedOpportunities,
      schools: seedSchools,
      universities: seedUniversities,
    });
    if (user) {
      logActivity({
        actorId: user.id,
        actorName: user.fullName,
        actorRole: user.role ?? "admin",
        category: "system",
        action: "Reset Catalog to Defaults",
        details: "Restored default opportunities, schools, and universities.",
      });
    }
  }, [user]);

  const value = useMemo<AppState>(() => {
    const unreadCount = data.notifications.filter((n) => !n.read).length;
    const totalSavedCount =
      data.savedOpportunities.length + data.savedSchools.length + data.savedUniversities.length;

    return {
      language,
      isArabic: isRtl(language),
      direction: isRtl(language) ? "rtl" : "ltr",
      setLanguage,
      toggleLanguage,
      t,
      savedOpportunities: data.savedOpportunities,
      savedSchools: data.savedSchools,
      savedUniversities: data.savedUniversities,
      totalSavedCount,
      toggleSavedOpportunity,
      toggleSavedSchool,
      toggleSavedUniversity,
      clearSaved,
      isSavedOpportunity: (id) => data.savedOpportunities.includes(id),
      isSavedSchool: (id) => data.savedSchools.includes(id),
      isSavedUniversity: (id) => data.savedUniversities.includes(id),
      compareSchools: data.compareSchools,
      compareUniversities: data.compareUniversities,
      toggleCompareSchool,
      toggleCompareUniversity,
      clearCompare,
      notifications: data.notifications,
      unreadCount,
      markRead,
      markAllRead,
      applications: data.applications,
      addApplication,
      withdrawApplication,
      refreshWorkspace,
      opportunities: catalog.opportunities,
      schools: catalog.schools,
      universities: catalog.universities,
      getOpportunityById: (id) => catalog.opportunities.find((o) => o.id === id),
      getSchoolById: (id) => catalog.schools.find((s) => s.id === id),
      getUniversityById: (id) => catalog.universities.find((u) => u.id === id),
      addOpportunity,
      updateOpportunity,
      deleteOpportunity,
      addSchool,
      updateSchool,
      deleteSchool,
      addUniversity,
      updateUniversity,
      deleteUniversity,
      resetCatalog,
    };
  }, [
    language,
    setLanguage,
    toggleLanguage,
    t,
    data,
    catalog,
    toggleSavedOpportunity,
    toggleSavedSchool,
    toggleSavedUniversity,
    clearSaved,
    toggleCompareSchool,
    toggleCompareUniversity,
    clearCompare,
    markRead,
    markAllRead,
    addApplication,
    withdrawApplication,
    refreshWorkspace,
    addOpportunity,
    updateOpportunity,
    deleteOpportunity,
    addSchool,
    updateSchool,
    deleteSchool,
    addUniversity,
    updateUniversity,
    deleteUniversity,
    resetCatalog,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

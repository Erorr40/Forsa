import type {
  ActivityCategory,
  ActivityLogEntry,
  Application,
  NotificationItem,
  UserProfile,
  UserRole,
} from "../types/index.ts";
import { seedApplications, seedNotifications } from "../data/notifications.ts";
import { DEMO_USER_ID, type StorageLike } from "./authService.ts";

const ACTIVITY_KEY = "forsa:admin:activity:v1";
const MAX_ACTIVITY_ENTRIES = 500;

export interface AdminApplicationRecord {
  userId: string;
  userName: string;
  userEmail: string;
  application: Application;
}

interface StoredWorkspaceSubset {
  savedOpportunities?: string[];
  savedSchools?: string[];
  savedUniversities?: string[];
  compareSchools?: string[];
  compareUniversities?: string[];
  notifications?: NotificationItem[];
  applications?: Application[];
}

function getStorage(override?: StorageLike): StorageLike | null {
  if (override) return override;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore storage access errors
  }
  return null;
}

function readJson<T>(storage: StorageLike | null, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(storage: StorageLike | null, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function makeSeedActivity(): ActivityLogEntry[] {
  return [
    {
      id: "act-seed-1",
      timestamp: "2026-11-23T10:00:00.000Z",
      actorId: "system",
      actorName: "Forsa Platform",
      actorRole: "admin",
      category: "system",
      action: "Platform Initialized",
      details: "Seeded opportunities, Egyptian schools & universities catalog, demo student, and admin account.",
    },
    {
      id: "act-seed-2",
      timestamp: "2026-11-21T09:15:00.000Z",
      actorId: DEMO_USER_ID,
      actorName: "Eyad Hassan",
      actorRole: "student",
      category: "application",
      action: "Submitted Application",
      targetId: "opp-4",
      targetTitle: "AI for Everyone",
      details: "Applied under Courses category.",
    },
    {
      id: "act-seed-3",
      timestamp: "2026-11-20T08:00:00.000Z",
      actorId: DEMO_USER_ID,
      actorName: "Eyad Hassan",
      actorRole: "student",
      category: "auth",
      action: "Account Created",
      targetId: DEMO_USER_ID,
      targetTitle: "eyad@forsa.edu.eg",
      details: "Demo student account registered.",
    },
  ];
}

export function getActivityLogs(override?: StorageLike): ActivityLogEntry[] {
  const storage = getStorage(override);
  const existing = readJson<ActivityLogEntry[] | null>(storage, ACTIVITY_KEY, null);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = makeSeedActivity();
  writeJson(storage, ACTIVITY_KEY, seeded);
  return seeded;
}

export function logActivity(
  entry: {
    actorId: string;
    actorName: string;
    actorRole?: UserRole;
    category: ActivityCategory;
    action: string;
    targetId?: string;
    targetTitle?: string;
    details?: string;
  },
  override?: StorageLike
): ActivityLogEntry {
  const storage = getStorage(override);
  const current = getActivityLogs(storage ?? undefined);
  const created: ActivityLogEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actorId: entry.actorId,
    actorName: entry.actorName,
    actorRole: entry.actorRole ?? "student",
    category: entry.category,
    action: entry.action,
    targetId: entry.targetId,
    targetTitle: entry.targetTitle,
    details: entry.details,
  };
  const next = [created, ...current].slice(0, MAX_ACTIVITY_ENTRIES);
  writeJson(storage, ACTIVITY_KEY, next);
  return created;
}

export function clearActivityLogs(actor: UserProfile, override?: StorageLike): ActivityLogEntry[] {
  const storage = getStorage(override);
  const clearedEntry: ActivityLogEntry = {
    id: `act-${Date.now()}-clear`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role ?? "admin",
    category: "system",
    action: "Cleared Activity Log",
    details: "Administrator cleared historical audit log entries.",
  };
  const next = [clearedEntry];
  writeJson(storage, ACTIVITY_KEY, next);
  return next;
}

function readUserWorkspace(
  userId: string,
  storage: StorageLike | null
): StoredWorkspaceSubset {
  const key = `forsa:workspace:${userId}:v1`;
  const parsed = readJson<StoredWorkspaceSubset | null>(storage, key, null);
  if (parsed) return parsed;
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
  return {
    savedOpportunities: [],
    savedSchools: [],
    savedUniversities: [],
    compareSchools: [],
    compareUniversities: [],
    notifications: [],
    applications: [],
  };
}

export function getAllUserApplications(
  users: UserProfile[],
  override?: StorageLike
): AdminApplicationRecord[] {
  const storage = getStorage(override);
  const records: AdminApplicationRecord[] = [];

  for (const user of users) {
    const ws = readUserWorkspace(user.id, storage);
    const apps = Array.isArray(ws.applications) ? ws.applications : [];
    for (const app of apps) {
      records.push({
        userId: user.id,
        userName: user.fullName,
        userEmail: user.email,
        application: app,
      });
    }
  }

  return records.sort((a, b) =>
    b.application.appliedDate.localeCompare(a.application.appliedDate)
  );
}

export function updateUserApplicationStatus(
  targetUserId: string,
  applicationId: string,
  status: Application["status"],
  adminActor: UserProfile,
  override?: StorageLike
): boolean {
  const storage = getStorage(override);
  const ws = readUserWorkspace(targetUserId, storage);
  const apps = Array.isArray(ws.applications) ? ws.applications : [];
  const targetApp = apps.find((a) => a.id === applicationId);
  if (!targetApp) return false;

  const nextApps = apps.map((a) =>
    a.id === applicationId ? { ...a, status } : a
  );

  const existingNotifs = Array.isArray(ws.notifications) ? ws.notifications : [];
  const statusNotif: NotificationItem = {
    id: `notif-app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: "application",
    title: `Application ${status}`,
    message: `Your application for "${targetApp.opportunityTitle}" was marked as ${status}.`,
    date: new Date().toISOString(),
    read: false,
    link: "/journey",
  };

  writeJson(storage, `forsa:workspace:${targetUserId}:v1`, {
    ...ws,
    applications: nextApps,
    notifications: [statusNotif, ...existingNotifs],
  });

  logActivity(
    {
      actorId: adminActor.id,
      actorName: adminActor.fullName,
      actorRole: adminActor.role ?? "admin",
      category: "application",
      action: `Marked Application ${status}`,
      targetId: applicationId,
      targetTitle: targetApp.opportunityTitle,
      details: `Updated status for user ${targetUserId} from ${targetApp.status} to ${status}.`,
    },
    storage ?? undefined
  );

  return true;
}

export function sendAdminNotification(
  input: {
    targetUserId: string | "all";
    title: string;
    message: string;
    type: NotificationItem["type"];
    link?: string;
  },
  users: UserProfile[],
  adminActor: UserProfile,
  override?: StorageLike
): number {
  const storage = getStorage(override);
  const recipients =
    input.targetUserId === "all"
      ? users
      : users.filter((u) => u.id === input.targetUserId);

  let delivered = 0;
  for (const recipient of recipients) {
    const ws = readUserWorkspace(recipient.id, storage);
    const existingNotifs = Array.isArray(ws.notifications) ? ws.notifications : [];
    const notif: NotificationItem = {
      id: `notif-admin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: input.type,
      title: input.title.trim(),
      message: input.message.trim(),
      date: new Date().toISOString(),
      read: false,
      link: input.link?.trim() || undefined,
    };
    writeJson(storage, `forsa:workspace:${recipient.id}:v1`, {
      ...ws,
      notifications: [notif, ...existingNotifs],
    });
    delivered += 1;
  }

  logActivity(
    {
      actorId: adminActor.id,
      actorName: adminActor.fullName,
      actorRole: adminActor.role ?? "admin",
      category: "notification",
      action: input.targetUserId === "all" ? "Sent Broadcast Notification" : "Sent Direct Notification",
      targetId: input.targetUserId,
      targetTitle: input.title.trim(),
      details: `Delivered to ${delivered} user(s).`,
    },
    storage ?? undefined
  );

  return delivered;
}

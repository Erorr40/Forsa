import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ADMIN_USER_ID,
  adminCreateUser,
  adminDeleteUser,
  adminUpdateUserRole,
  adminUpdateUserStatus,
  DEMO_USER_ID,
  getCurrentUser,
  listAllUsers,
  signIn,
  signInAdmin,
  type AuthStoragePair,
  type StorageLike,
} from "../src/services/authService.ts";
import {
  clearActivityLogs,
  getActivityLogs,
  getAllUserApplications,
  logActivity,
  sendAdminNotification,
  updateUserApplicationStatus,
} from "../src/services/adminService.ts";

function memoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

function makePair(): AuthStoragePair {
  return {
    local: memoryStorage(),
    session: memoryStorage(),
  };
}

test("admin user is seeded and can sign in via credentials or signInAdmin", async () => {
  const pair = makePair();
  const res = await signIn(ADMIN_EMAIL, ADMIN_PASSWORD, true, pair);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.id, ADMIN_USER_ID);
    assert.equal(res.data.role, "admin");
    assert.equal(res.data.status, "active");
  }

  const quick = await signInAdmin(pair);
  assert.equal(quick.ok, true);
  const current = await getCurrentUser(pair);
  assert.equal(current?.role, "admin");
});

test("admin can create users, change roles, suspend/activate, and delete non-self users", async () => {
  const pair = makePair();
  const adminRes = await signInAdmin(pair);
  assert.equal(adminRes.ok, true);
  if (!adminRes.ok) return;

  const created = await adminCreateUser(
    {
      fullName: "Nourhan Tarek",
      email: "nourhan@forsa.edu.eg",
      password: "Password#2026",
      confirmPassword: "Password#2026",
      role: "student",
    },
    pair
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  // Admin session must remain intact after creating another user
  const stillAdmin = await getCurrentUser(pair);
  assert.equal(stillAdmin?.id, ADMIN_USER_ID);

  // Promote to admin
  const promoted = await adminUpdateUserRole(created.data.id, "admin", ADMIN_USER_ID, pair);
  assert.equal(promoted.ok, true);
  if (promoted.ok) assert.equal(promoted.data.role, "admin");

  // Cannot demote self
  const selfDemote = await adminUpdateUserRole(ADMIN_USER_ID, "student", ADMIN_USER_ID, pair);
  assert.equal(selfDemote.ok, false);

  // Suspend user and verify login is blocked
  const suspended = await adminUpdateUserStatus(created.data.id, "suspended", ADMIN_USER_ID, pair);
  assert.equal(suspended.ok, true);
  const blockedLogin = await signIn("nourhan@forsa.edu.eg", "Password#2026", true, pair);
  assert.equal(blockedLogin.ok, false);

  // Delete user (and verify self-delete is blocked)
  const selfDelete = await adminDeleteUser(ADMIN_USER_ID, ADMIN_USER_ID, pair);
  assert.equal(selfDelete.ok, false);

  const deleted = await adminDeleteUser(created.data.id, ADMIN_USER_ID, pair);
  assert.equal(deleted.ok, true);
  const all = await listAllUsers(pair);
  assert.equal(all.some((u) => u.id === created.data.id), false);
});

test("adminService tracks activity logs, updates student applications, and sends broadcasts", async () => {
  const pair = makePair();
  const adminRes = await signInAdmin(pair);
  assert.equal(adminRes.ok, true);
  if (!adminRes.ok) return;

  const initialLogs = getActivityLogs(pair.local);
  assert.ok(initialLogs.length >= 1);

  logActivity(
    {
      actorId: ADMIN_USER_ID,
      actorName: "Forsa Admin",
      actorRole: "admin",
      category: "opportunity",
      action: "Created Opportunity",
      targetTitle: "Test Hackathon",
    },
    pair.local
  );
  assert.equal(getActivityLogs(pair.local)[0].action, "Created Opportunity");

  const users = await listAllUsers(pair);
  const apps = getAllUserApplications(users, pair.local);
  assert.ok(apps.length >= 1);

  const demoApp = apps.find((a) => a.userId === DEMO_USER_ID);
  assert.ok(demoApp);
  if (demoApp) {
    const updated = updateUserApplicationStatus(
      demoApp.userId,
      demoApp.application.id,
      "Accepted",
      adminRes.data,
      pair.local
    );
    assert.equal(updated, true);
    const reloaded = getAllUserApplications(users, pair.local).find(
      (a) => a.application.id === demoApp.application.id
    );
    assert.equal(reloaded?.application.status, "Accepted");
  }

  const delivered = sendAdminNotification(
    {
      targetUserId: "all",
      title: "Platform Update",
      message: "New scholarships added.",
      type: "general",
    },
    users,
    adminRes.data,
    pair.local
  );
  assert.equal(delivered, users.length);

  const afterClear = clearActivityLogs(adminRes.data, pair.local);
  assert.equal(afterClear.length, 1);
  assert.equal(afterClear[0].action, "Cleared Activity Log");
});

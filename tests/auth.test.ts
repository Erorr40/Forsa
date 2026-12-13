import test from "node:test";
import assert from "node:assert/strict";
import {
  changeUserPassword,
  clearSession,
  confirmPasswordReset,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  getCurrentUser,
  getPasswordStrength,
  requestPasswordReset,
  signIn,
  signInDemo,
  signUp,
  updateUserProfile,
  type AuthStoragePair,
  type StorageLike,
} from "../src/services/authService.ts";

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

test("signUp validates inputs, rejects duplicate emails, and creates session", async () => {
  const storage = makePair();

  const badEmail = await signUp(
    {
      fullName: "Salma",
      email: "invalid-email",
      password: "Password1",
      confirmPassword: "Password1",
    },
    storage
  );
  assert.equal(badEmail.ok, false);
  if (!badEmail.ok) assert.equal(badEmail.field, "email");

  const mismatch = await signUp(
    {
      fullName: "Salma",
      email: "salma@example.com",
      password: "Password1",
      confirmPassword: "Password2",
    },
    storage
  );
  assert.equal(mismatch.ok, false);
  if (!mismatch.ok) assert.equal(mismatch.field, "confirmPassword");

  const created = await signUp(
    {
      fullName: "Salma El-Sayed",
      email: "  SALMA@Example.COM ",
      password: "Password123",
      confirmPassword: "Password123",
      location: "Alexandria, Egypt",
      educationLevel: "High School",
      fieldOfInterest: "Robotics",
    },
    storage
  );
  assert.equal(created.ok, true);
  if (created.ok) {
    assert.equal(created.data.email, "salma@example.com");
    assert.equal(created.data.location, "Alexandria, Egypt");
  }

  const current = await getCurrentUser(storage);
  assert.equal(current?.email, "salma@example.com");

  const duplicate = await signUp(
    {
      fullName: "Another User",
      email: "salma@example.com",
      password: "Password123",
      confirmPassword: "Password123",
    },
    storage
  );
  assert.equal(duplicate.ok, false);
  if (!duplicate.ok) assert.equal(duplicate.field, "email");
});

test("signIn verifies password, handles rememberMe storage, and signOut clears session", async () => {
  const storage = makePair();

  const demo = await signInDemo(storage);
  assert.equal(demo.ok, true);
  if (demo.ok) assert.equal(demo.data.email, DEMO_EMAIL);

  clearSession(storage);
  assert.equal(await getCurrentUser(storage), null);

  const wrongPass = await signIn(DEMO_EMAIL, "WrongPass123", true, storage);
  assert.equal(wrongPass.ok, false);

  const okSessionOnly = await signIn(DEMO_EMAIL, DEMO_PASSWORD, false, storage);
  assert.equal(okSessionOnly.ok, true);
  assert.ok(storage.session.getItem("forsa:auth:session:v1"));
  assert.equal(storage.local.getItem("forsa:auth:session:v1"), null);

  clearSession(storage);
  assert.equal(await getCurrentUser(storage), null);
});

test("updateProfile and changePassword persist changes and require current password", async () => {
  const storage = makePair();
  const created = await signUp(
    {
      fullName: "Omar Ali",
      email: "omar@example.com",
      password: "OldPassword1",
      confirmPassword: "OldPassword1",
    },
    storage
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const updated = await updateUserProfile(
    created.data.id,
    {
      fullName: "Omar M. Ali",
      email: "omar@example.com",
      location: "Giza, Egypt",
      fieldOfInterest: "Data Science",
      educationLevel: "Graduate",
      bio: "Interested in ML.",
      avatarColor: "#3B82F6",
    },
    storage
  );
  assert.equal(updated.ok, true);
  const reloaded = await getCurrentUser(storage);
  assert.equal(reloaded?.fullName, "Omar M. Ali");
  assert.equal(reloaded?.bio, "Interested in ML.");

  const badChange = await changeUserPassword(
    created.data.id,
    "WrongCurrent1",
    "NewPassword1!",
    "NewPassword1!",
    storage
  );
  assert.equal(badChange.ok, false);

  const goodChange = await changeUserPassword(
    created.data.id,
    "OldPassword1",
    "NewPassword1!",
    "NewPassword1!",
    storage
  );
  assert.equal(goodChange.ok, true);

  clearSession(storage);
  assert.equal((await signIn("omar@example.com", "OldPassword1", true, storage)).ok, false);
  assert.equal((await signIn("omar@example.com", "NewPassword1!", true, storage)).ok, true);
});

test("password reset code flow validates code and updates password", async () => {
  const storage = makePair();
  await signUp(
    {
      fullName: "Nour Tarek",
      email: "nour@example.com",
      password: "InitialPass1",
      confirmPassword: "InitialPass1",
    },
    storage
  );
  clearSession(storage);

  const req = await requestPasswordReset("nour@example.com", storage);
  assert.equal(req.ok, true);
  if (!req.ok) return;
  assert.match(req.data.code, /^\d{6}$/);

  const badCode = await confirmPasswordReset(
    "nour@example.com",
    "000000",
    "ResetPass99",
    "ResetPass99",
    storage
  );
  if (req.data.code !== "000000") {
    assert.equal(badCode.ok, false);
  }

  const confirmed = await confirmPasswordReset(
    "nour@example.com",
    req.data.code,
    "ResetPass99!",
    "ResetPass99!",
    storage
  );
  assert.equal(confirmed.ok, true);
  assert.equal((await getCurrentUser(storage))?.email, "nour@example.com");
});

test("getPasswordStrength scores weak vs strong passwords", () => {
  assert.equal(getPasswordStrength("").score, 0);
  assert.equal(getPasswordStrength("abc").score, 1);
  assert.ok(getPasswordStrength("ForsaDemo#2026").score >= 3);
});

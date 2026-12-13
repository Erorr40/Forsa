import type {
  AuthResult,
  AuthSession,
  EducationLevel,
  UserProfile,
  UserRole,
  UserStatus,
} from "../types/index.ts";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface AuthStoragePair {
  local: StorageLike;
  session: StorageLike;
}

interface StoredUser extends UserProfile {
  passwordSalt: string;
  passwordHash: string;
}

interface PendingReset {
  email: string;
  code: string;
  expiresAt: string;
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  location?: string;
  fieldOfInterest?: string;
  educationLevel?: EducationLevel;
}

export interface ProfilePatch {
  fullName: string;
  email: string;
  location: string;
  fieldOfInterest: string;
  educationLevel: EducationLevel;
  bio: string;
  avatarColor?: string;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  checks: {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasSymbolOrUpper: boolean;
  };
}

export const DEMO_EMAIL = "eyad@forsa.edu.eg";
export const DEMO_PASSWORD = "ForsaDemo#2026";
export const DEMO_USER_ID = "user-demo-eyad";

export const ADMIN_EMAIL = "admin@forsa.edu.eg";
export const ADMIN_PASSWORD = "ForsaAdmin#2026";
export const ADMIN_USER_ID = "user-admin-forsa";

const USERS_KEY = "forsa:auth:users:v1";
const SESSION_KEY = "forsa:auth:session:v1";
const RESET_KEY = "forsa:auth:reset:v1";

const REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 10 * 60 * 1000;

export const AVATAR_PALETTE = [
  "#E51D3B",
  "#8B5CF6",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
];

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

const fallbackPair: AuthStoragePair = {
  local: createMemoryStorage(),
  session: createMemoryStorage(),
};

function getBrowserStorage(override?: AuthStoragePair): AuthStoragePair {
  if (override) return override;
  try {
    if (typeof window !== "undefined" && window.localStorage && window.sessionStorage) {
      return {
        local: window.localStorage,
        session: window.sessionStorage,
      };
    }
  } catch {
    // Storage access blocked (e.g. strict privacy mode)
  }
  return fallbackPair;
}

function readJson<T>(storage: StorageLike, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(storage: StorageLike, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors safely
  }
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return toHex(bytes);
}

// Pure TypeScript SHA-256 fallback for non-secure HTTP LAN contexts where crypto.subtle is unavailable
function sha256Fallback(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((word) => word.toString(16).padStart(8, "0"))
    .join("");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}:forsa-v1`;
  if (typeof globalThis.crypto?.subtle?.digest === "function") {
    const encoded = new TextEncoder().encode(payload);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return toHex(new Uint8Array(digest));
  }
  return sha256Fallback(payload);
}

function stripSecrets(user: StoredUser): UserProfile {
  const { passwordHash: _ph, passwordSalt: _ps, ...profile } = user;
  return {
    ...profile,
    role: profile.role ?? "student",
    status: profile.status ?? "active",
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const cleaned = normalizeEmail(email);
  if (!cleaned) return "Email address is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return "Enter a valid email address (e.g. name@example.com).";
  }
  return null;
}

export function validateFullName(name: string): string | null {
  const cleaned = name.trim();
  if (!cleaned) return "Full name is required.";
  if (cleaned.length < 2) return "Full name must be at least 2 characters.";
  if (cleaned.length > 80) return "Full name must be 80 characters or fewer.";
  return null;
}

export function getPasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbolOrUpper: /[^A-Za-z0-9]/.test(password) || (/[A-Z]/.test(password) && /[a-z]/.test(password)),
  };

  if (password.length === 0) {
    return { score: 0, label: "Too short", checks };
  }
  if (!checks.minLength) {
    return { score: 1, label: "Weak", checks };
  }

  let points = 1;
  if (checks.hasLetter && checks.hasNumber) points += 1;
  if (checks.hasSymbolOrUpper) points += 1;
  if (password.length >= 12) points += 1;

  const score = Math.min(4, points) as PasswordStrength["score"];
  const labels: Record<PasswordStrength["score"], PasswordStrength["label"]> = {
    0: "Too short",
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Strong",
  };
  return { score, label: labels[score], checks };
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

async function ensureSeedDemoUser(storage: StorageLike): Promise<StoredUser[]> {
  const users = readJson<StoredUser[]>(storage, USERS_KEY, []);
  const hasDemo = users.some((u) => u.id === DEMO_USER_ID || normalizeEmail(u.email) === DEMO_EMAIL);
  const hasAdmin = users.some((u) => u.id === ADMIN_USER_ID || normalizeEmail(u.email) === ADMIN_EMAIL);

  if (hasDemo && hasAdmin) return users;

  const updated = [...users];
  const now = new Date().toISOString();

  if (!hasDemo) {
    const salt = "forsa-demo-salt-2026";
    const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
    const demoUser: StoredUser = {
      id: DEMO_USER_ID,
      fullName: "Eyad Hassan",
      email: DEMO_EMAIL,
      location: "Cairo, Egypt",
      fieldOfInterest: "Computer Science",
      educationLevel: "University Student",
      bio: "CS undergraduate exploring hackathons, tech bootcamps, and STEM scholarships.",
      avatarColor: "#E51D3B",
      role: "student",
      status: "active",
      isDemo: true,
      createdAt: "2026-11-20T08:00:00.000Z",
      updatedAt: now,
      passwordSalt: salt,
      passwordHash,
    };
    updated.unshift(demoUser);
  }

  if (!hasAdmin) {
    const adminSalt = "forsa-admin-salt-2026";
    const adminPasswordHash = await hashPassword(ADMIN_PASSWORD, adminSalt);
    const adminUser: StoredUser = {
      id: ADMIN_USER_ID,
      fullName: "Forsa Admin",
      email: ADMIN_EMAIL,
      location: "Cairo, Egypt",
      fieldOfInterest: "Platform Administration",
      educationLevel: "Graduate",
      bio: "System administrator overseeing opportunities, education guides, student applications, and user accounts.",
      avatarColor: "#8B5CF6",
      role: "admin",
      status: "active",
      isDemo: true,
      createdAt: "2026-11-18T08:00:00.000Z",
      updatedAt: now,
      passwordSalt: adminSalt,
      passwordHash: adminPasswordHash,
    };
    updated.unshift(adminUser);
  }

  writeJson(storage, USERS_KEY, updated);
  return updated;
}

function saveSession(pair: AuthStoragePair, userId: string, rememberMe: boolean): AuthSession {
  const ttl = rememberMe ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  const session: AuthSession = {
    token: randomHex(24),
    userId,
    expiresAt: new Date(Date.now() + ttl).toISOString(),
    rememberMe,
  };
  pair.session.removeItem(SESSION_KEY);
  pair.local.removeItem(SESSION_KEY);
  writeJson(rememberMe ? pair.local : pair.session, SESSION_KEY, session);
  return session;
}

export function clearSession(override?: AuthStoragePair): void {
  const pair = getBrowserStorage(override);
  pair.local.removeItem(SESSION_KEY);
  pair.session.removeItem(SESSION_KEY);
}

export async function getCurrentUser(override?: AuthStoragePair): Promise<UserProfile | null> {
  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const session =
    readJson<AuthSession | null>(pair.session, SESSION_KEY, null) ??
    readJson<AuthSession | null>(pair.local, SESSION_KEY, null);

  if (!session) return null;
  const expiresMs = Date.parse(session.expiresAt);
  if (Number.isNaN(expiresMs) || Date.now() > expiresMs) {
    clearSession(pair);
    return null;
  }

  const found = users.find((u) => u.id === session.userId);
  if (!found || found.status === "suspended") {
    clearSession(pair);
    return null;
  }
  return stripSecrets(found);
}

export async function signIn(
  email: string,
  password: string,
  rememberMe = true,
  override?: AuthStoragePair
): Promise<AuthResult> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };
  if (!password) return { ok: false, error: "Password is required.", field: "password" };

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const normalized = normalizeEmail(email);
  const user = users.find((u) => normalizeEmail(u.email) === normalized);
  if (!user) {
    return { ok: false, error: "Incorrect email or password.", field: "general" };
  }

  const candidateHash = await hashPassword(password, user.passwordSalt);
  if (candidateHash !== user.passwordHash) {
    return { ok: false, error: "Incorrect email or password.", field: "general" };
  }
  if (user.status === "suspended") {
    return { ok: false, error: "This account has been suspended by an administrator.", field: "general" };
  }

  saveSession(pair, user.id, rememberMe);
  return { ok: true, data: stripSecrets(user) };
}

export async function signInDemo(override?: AuthStoragePair): Promise<AuthResult> {
  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const demo = users.find((u) => u.id === DEMO_USER_ID);
  if (!demo) {
    return { ok: false, error: "Demo account is unavailable.", field: "general" };
  }
  saveSession(pair, demo.id, true);
  return { ok: true, data: stripSecrets(demo) };
}

export async function signInAdmin(override?: AuthStoragePair): Promise<AuthResult> {
  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const admin = users.find((u) => u.id === ADMIN_USER_ID);
  if (!admin) {
    return { ok: false, error: "Admin account is unavailable.", field: "general" };
  }
  if (admin.status === "suspended") {
    return { ok: false, error: "Admin account is suspended.", field: "general" };
  }
  saveSession(pair, admin.id, true);
  return { ok: true, data: stripSecrets(admin) };
}

export async function signUp(
  input: SignUpInput,
  override?: AuthStoragePair
): Promise<AuthResult> {
  const nameErr = validateFullName(input.fullName);
  if (nameErr) return { ok: false, error: nameErr, field: "fullName" };

  const emailErr = validateEmail(input.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const passErr = validatePassword(input.password);
  if (passErr) return { ok: false, error: passErr, field: "password" };

  if (input.password !== input.confirmPassword) {
    return { ok: false, error: "Passwords do not match.", field: "confirmPassword" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const normalized = normalizeEmail(input.email);

  if (users.some((u) => normalizeEmail(u.email) === normalized)) {
    return {
      ok: false,
      error: "An account with this email already exists. Try signing in instead.",
      field: "email",
    };
  }

  const salt = randomHex(16);
  const passwordHash = await hashPassword(input.password, salt);
  const now = new Date().toISOString();
  const color = AVATAR_PALETTE[users.length % AVATAR_PALETTE.length];

  const newUser: StoredUser = {
    id: `user-${randomHex(8)}`,
    fullName: input.fullName.trim(),
    email: normalized,
    location: input.location?.trim() || "Cairo, Egypt",
    fieldOfInterest: input.fieldOfInterest?.trim() || "Technology & Innovation",
    educationLevel: input.educationLevel ?? "University Student",
    bio: "",
    avatarColor: color,
    role: "student",
    status: "active",
    createdAt: now,
    updatedAt: now,
    passwordSalt: salt,
    passwordHash,
  };

  writeJson(pair.local, USERS_KEY, [newUser, ...users]);
  saveSession(pair, newUser.id, true);
  return { ok: true, data: stripSecrets(newUser) };
}

export async function requestPasswordReset(
  email: string,
  override?: AuthStoragePair
): Promise<AuthResult<{ email: string; code: string }>> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const normalized = normalizeEmail(email);
  const exists = users.some((u) => normalizeEmail(u.email) === normalized);
  if (!exists) {
    return { ok: false, error: "No Forsa account matches that email address.", field: "email" };
  }

  const code = String(100000 + (parseInt(randomHex(3), 16) % 900000));
  const pending: PendingReset = {
    email: normalized,
    code,
    expiresAt: new Date(Date.now() + RESET_TTL_MS).toISOString(),
  };
  writeJson(pair.session, RESET_KEY, pending);
  return { ok: true, data: { email: normalized, code } };
}

export async function confirmPasswordReset(
  email: string,
  code: string,
  newPassword: string,
  confirmPassword: string,
  override?: AuthStoragePair
): Promise<AuthResult> {
  const emailErr = validateEmail(email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const pair = getBrowserStorage(override);
  const pending = readJson<PendingReset | null>(pair.session, RESET_KEY, null);
  const normalized = normalizeEmail(email);

  if (!pending || pending.email !== normalized) {
    return { ok: false, error: "Request a verification code first.", field: "resetCode" };
  }
  if (Date.now() > Date.parse(pending.expiresAt)) {
    pair.session.removeItem(RESET_KEY);
    return { ok: false, error: "Verification code expired. Request a new one.", field: "resetCode" };
  }
  if (code.trim() !== pending.code) {
    return { ok: false, error: "Invalid 6-digit verification code.", field: "resetCode" };
  }

  const passErr = validatePassword(newPassword);
  if (passErr) return { ok: false, error: passErr, field: "password" };
  if (newPassword !== confirmPassword) {
    return { ok: false, error: "Passwords do not match.", field: "confirmPassword" };
  }

  const users = await ensureSeedDemoUser(pair.local);
  const idx = users.findIndex((u) => normalizeEmail(u.email) === normalized);
  if (idx === -1) {
    return { ok: false, error: "Account not found.", field: "general" };
  }

  const salt = randomHex(16);
  const passwordHash = await hashPassword(newPassword, salt);
  const updatedUser: StoredUser = {
    ...users[idx],
    passwordSalt: salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson(pair.local, USERS_KEY, nextUsers);
  pair.session.removeItem(RESET_KEY);
  saveSession(pair, updatedUser.id, true);
  return { ok: true, data: stripSecrets(updatedUser) };
}

export async function updateUserProfile(
  userId: string,
  patch: ProfilePatch,
  override?: AuthStoragePair
): Promise<AuthResult> {
  const nameErr = validateFullName(patch.fullName);
  if (nameErr) return { ok: false, error: nameErr, field: "fullName" };

  const emailErr = validateEmail(patch.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, error: "Session expired. Please sign in again.", field: "general" };
  }

  const normalized = normalizeEmail(patch.email);
  const conflict = users.some((u) => u.id !== userId && normalizeEmail(u.email) === normalized);
  if (conflict) {
    return { ok: false, error: "Another account already uses this email address.", field: "email" };
  }

  const updatedUser: StoredUser = {
    ...users[idx],
    fullName: patch.fullName.trim(),
    email: normalized,
    location: patch.location.trim(),
    fieldOfInterest: patch.fieldOfInterest.trim(),
    educationLevel: patch.educationLevel,
    bio: patch.bio.trim(),
    avatarColor: patch.avatarColor ?? users[idx].avatarColor,
    updatedAt: new Date().toISOString(),
  };

  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson(pair.local, USERS_KEY, nextUsers);
  return { ok: true, data: stripSecrets(updatedUser) };
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
  override?: AuthStoragePair
): Promise<AuthResult> {
  if (!currentPassword) {
    return { ok: false, error: "Current password is required.", field: "currentPassword" };
  }

  const passErr = validatePassword(newPassword);
  if (passErr) return { ok: false, error: passErr, field: "password" };

  if (newPassword !== confirmPassword) {
    return { ok: false, error: "New passwords do not match.", field: "confirmPassword" };
  }
  if (currentPassword === newPassword) {
    return { ok: false, error: "Choose a password different from your current one.", field: "password" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, error: "Session expired. Please sign in again.", field: "general" };
  }

  const currentHash = await hashPassword(currentPassword, users[idx].passwordSalt);
  if (currentHash !== users[idx].passwordHash) {
    return { ok: false, error: "Current password is incorrect.", field: "currentPassword" };
  }

  const salt = randomHex(16);
  const passwordHash = await hashPassword(newPassword, salt);
  const updatedUser: StoredUser = {
    ...users[idx],
    passwordSalt: salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };

  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson(pair.local, USERS_KEY, nextUsers);
  return { ok: true, data: stripSecrets(updatedUser) };
}

export async function listAllUsers(override?: AuthStoragePair): Promise<UserProfile[]> {
  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  return users.map(stripSecrets);
}

export async function adminCreateUser(
  input: SignUpInput & { role?: UserRole },
  override?: AuthStoragePair
): Promise<AuthResult> {
  const nameErr = validateFullName(input.fullName);
  if (nameErr) return { ok: false, error: nameErr, field: "fullName" };

  const emailErr = validateEmail(input.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const passErr = validatePassword(input.password);
  if (passErr) return { ok: false, error: passErr, field: "password" };

  if (input.password !== input.confirmPassword) {
    return { ok: false, error: "Passwords do not match.", field: "confirmPassword" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const normalized = normalizeEmail(input.email);

  if (users.some((u) => normalizeEmail(u.email) === normalized)) {
    return {
      ok: false,
      error: "An account with this email already exists.",
      field: "email",
    };
  }

  const salt = randomHex(16);
  const passwordHash = await hashPassword(input.password, salt);
  const now = new Date().toISOString();
  const color = AVATAR_PALETTE[users.length % AVATAR_PALETTE.length];

  const newUser: StoredUser = {
    id: `user-${randomHex(8)}`,
    fullName: input.fullName.trim(),
    email: normalized,
    location: input.location?.trim() || "Cairo, Egypt",
    fieldOfInterest: input.fieldOfInterest?.trim() || "Technology & Innovation",
    educationLevel: input.educationLevel ?? "University Student",
    bio: "",
    avatarColor: color,
    role: input.role ?? "student",
    status: "active",
    createdAt: now,
    updatedAt: now,
    passwordSalt: salt,
    passwordHash,
  };

  writeJson(pair.local, USERS_KEY, [newUser, ...users]);
  return { ok: true, data: stripSecrets(newUser) };
}

export async function adminUpdateUserRole(
  targetUserId: string,
  role: UserRole,
  actorUserId?: string,
  override?: AuthStoragePair
): Promise<AuthResult> {
  if (actorUserId && targetUserId === actorUserId && role !== "admin") {
    return { ok: false, error: "You cannot demote your own admin account.", field: "general" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const idx = users.findIndex((u) => u.id === targetUserId);
  if (idx === -1) {
    return { ok: false, error: "User not found.", field: "general" };
  }

  const updatedUser: StoredUser = {
    ...users[idx],
    role,
    updatedAt: new Date().toISOString(),
  };
  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson(pair.local, USERS_KEY, nextUsers);
  return { ok: true, data: stripSecrets(updatedUser) };
}

export async function adminUpdateUserStatus(
  targetUserId: string,
  status: UserStatus,
  actorUserId?: string,
  override?: AuthStoragePair
): Promise<AuthResult> {
  if (actorUserId && targetUserId === actorUserId && status === "suspended") {
    return { ok: false, error: "You cannot suspend your own account.", field: "general" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const idx = users.findIndex((u) => u.id === targetUserId);
  if (idx === -1) {
    return { ok: false, error: "User not found.", field: "general" };
  }

  const updatedUser: StoredUser = {
    ...users[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson(pair.local, USERS_KEY, nextUsers);
  return { ok: true, data: stripSecrets(updatedUser) };
}

export async function adminDeleteUser(
  targetUserId: string,
  actorUserId: string,
  override?: AuthStoragePair
): Promise<AuthResult<{ deletedId: string }>> {
  if (targetUserId === actorUserId) {
    return { ok: false, error: "You cannot delete your own active admin account.", field: "general" };
  }

  const pair = getBrowserStorage(override);
  const users = await ensureSeedDemoUser(pair.local);
  const exists = users.some((u) => u.id === targetUserId);
  if (!exists) {
    return { ok: false, error: "User not found.", field: "general" };
  }

  const nextUsers = users.filter((u) => u.id !== targetUserId);
  writeJson(pair.local, USERS_KEY, nextUsers);
  pair.local.removeItem(`forsa:workspace:${targetUserId}:v1`);
  return { ok: true, data: { deletedId: targetUserId } };
}

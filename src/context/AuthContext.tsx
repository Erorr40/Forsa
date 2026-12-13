import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthResult, UserProfile } from "../types/index.ts";
import {
  changeUserPassword,
  clearSession,
  confirmPasswordReset,
  getCurrentUser,
  requestPasswordReset,
  signIn as serviceSignIn,
  signInAdmin as serviceSignInAdmin,
  signInDemo as serviceSignInDemo,
  signUp as serviceSignUp,
  updateUserProfile,
  type ProfilePatch,
  type SignUpInput,
} from "../services/authService";
import { logActivity } from "../services/adminService";

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signInDemo: () => Promise<AuthResult>;
  signInAdmin: () => Promise<AuthResult>;
  requestReset: (email: string) => Promise<AuthResult<{ email: string; code: string }>>;
  confirmReset: (
    email: string,
    code: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<AuthResult>;
  updateProfile: (patch: ProfilePatch) => Promise<AuthResult>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<AuthResult>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrate = useCallback(async () => {
    try {
      const current = await getCurrentUser();
      setUser(current);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (!e.key || e.key.startsWith("forsa:auth:")) {
        void hydrate();
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [hydrate]);

  const signIn = useCallback(async (email: string, password: string, rememberMe = true) => {
    const res = await serviceSignIn(email, password, rememberMe);
    if (res.ok) {
      setUser(res.data);
      logActivity({
        actorId: res.data.id,
        actorName: res.data.fullName,
        actorRole: res.data.role ?? "student",
        category: "auth",
        action: "Signed In",
        targetId: res.data.id,
        targetTitle: res.data.email,
      });
    }
    return res;
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    const res = await serviceSignUp(input);
    if (res.ok) {
      setUser(res.data);
      logActivity({
        actorId: res.data.id,
        actorName: res.data.fullName,
        actorRole: res.data.role ?? "student",
        category: "auth",
        action: "Registered Account",
        targetId: res.data.id,
        targetTitle: res.data.email,
      });
    }
    return res;
  }, []);

  const signInDemo = useCallback(async () => {
    const res = await serviceSignInDemo();
    if (res.ok) {
      setUser(res.data);
      logActivity({
        actorId: res.data.id,
        actorName: res.data.fullName,
        actorRole: res.data.role ?? "student",
        category: "auth",
        action: "Demo Student Sign-In",
        targetId: res.data.id,
        targetTitle: res.data.email,
      });
    }
    return res;
  }, []);

  const signInAdmin = useCallback(async () => {
    const res = await serviceSignInAdmin();
    if (res.ok) {
      setUser(res.data);
      logActivity({
        actorId: res.data.id,
        actorName: res.data.fullName,
        actorRole: res.data.role ?? "admin",
        category: "auth",
        action: "Admin Sign-In",
        targetId: res.data.id,
        targetTitle: res.data.email,
      });
    }
    return res;
  }, []);

  const requestReset = useCallback(async (email: string) => {
    return requestPasswordReset(email);
  }, []);

  const confirmReset = useCallback(
    async (email: string, code: string, newPassword: string, confirmPassword: string) => {
      const res = await confirmPasswordReset(email, code, newPassword, confirmPassword);
      if (res.ok) setUser(res.data);
      return res;
    },
    []
  );

  const updateProfile = useCallback(
    async (patch: ProfilePatch): Promise<AuthResult> => {
      if (!user) {
        return { ok: false, error: "You must be signed in to update your profile.", field: "general" };
      }
      const res = await updateUserProfile(user.id, patch);
      if (res.ok) setUser(res.data);
      return res;
    },
    [user]
  );

  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string,
      confirmPassword: string
    ): Promise<AuthResult> => {
      if (!user) {
        return { ok: false, error: "You must be signed in to change your password.", field: "general" };
      }
      const res = await changeUserPassword(user.id, currentPassword, newPassword, confirmPassword);
      if (res.ok) setUser(res.data);
      return res;
    },
    [user]
  );

  const signOut = useCallback(() => {
    if (user) {
      logActivity({
        actorId: user.id,
        actorName: user.fullName,
        actorRole: user.role ?? "student",
        category: "auth",
        action: "Signed Out",
        targetId: user.id,
        targetTitle: user.email,
      });
    }
    clearSession();
    setUser(null);
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: (user?.role ?? "student") === "admin",
      isLoading,
      signIn,
      signUp,
      signInDemo,
      signInAdmin,
      requestReset,
      confirmReset,
      updateProfile,
      changePassword,
      signOut,
    }),
    [
      user,
      isLoading,
      signIn,
      signUp,
      signInDemo,
      signInAdmin,
      requestReset,
      confirmReset,
      updateProfile,
      changePassword,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

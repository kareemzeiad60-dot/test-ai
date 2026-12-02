import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

function toUser(session: Session | null): AuthUser | null {
  const u = session?.user;
  if (!u) return null;
  const meta = (u.user_metadata ?? {}) as Record<string, string | undefined>;
  const full = (meta.full_name ?? meta.name ?? "").trim();
  const [first, ...rest] = full.split(/\s+/).filter(Boolean);
  return {
    id: u.id,
    email: u.email ?? null,
    firstName: first ?? (u.email ? u.email.split("@")[0] : null),
    lastName: rest.length ? rest.join(" ") : null,
    profileImageUrl: meta.avatar_url ?? meta.picture ?? null,
  };
}

/** Drop-in replacement for the old Replit `useAuth()` hook (Supabase Auth, Google sign-in). */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setUser(toUser(data.session));
      setIsLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(toUser(session));
      setIsLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(() => {
    void supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + import.meta.env.BASE_URL },
    });
  }, []);

  const logout = useCallback(() => {
    void supabase.auth.signOut().then(() => {
      window.location.href = import.meta.env.BASE_URL;
    });
  }, []);

  return { user, isLoading, isAuthenticated: !!user, login, logout };
}

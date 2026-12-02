import { createClient } from "@supabase/supabase-js";

// `||` (not `??`): the deploy workflow passes empty strings when the GitHub variables are unset.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "";
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || "";

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  console.error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. " +
      "Set them in .env.local (local) or as GitHub repository variables SUPABASE_URL / SUPABASE_ANON_KEY (deploy).",
  );
}

export const supabase = createClient(url || "http://localhost", anonKey || "missing", {
  auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true },
});

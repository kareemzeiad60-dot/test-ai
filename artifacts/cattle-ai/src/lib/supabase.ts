import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  console.error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. " +
      "Set them in .env.local (local) or as GitHub repository variables (deploy).",
  );
}

export const supabase = createClient(url ?? "http://localhost", anonKey ?? "missing", {
  auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true },
});

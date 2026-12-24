import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const client = createSupabaseClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

export function createClient() {
  return client;
}

import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client. Bypasses row-level security, so it must only ever be
 * imported from server code (API routes). The key has no NEXT_PUBLIC_ prefix,
 * so Next.js won't include it in browser bundles.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

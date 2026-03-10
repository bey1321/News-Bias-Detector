/**
 * Supabase Client — News Bias Detector
 *
 * Exports two clients:
 *  - `supabaseClient`  → public (anon key) for browser/Edge usage
 *  - `supabaseAdmin`   → service-role key for server-side operations
 *
 * skills create-component --name SupabaseProvider --framework react
 */

import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables."
  );
}

// Public client — safe for browser / server components
export const supabaseClient: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: { persistSession: false },
  }
);

// Admin client — NEVER expose to browser; server-side only
export const supabaseAdmin: SupabaseClient = createClient(
  supabaseUrl,
  supabaseServiceKey ?? supabaseAnonKey,
  {
    auth: { persistSession: false },
  }
);

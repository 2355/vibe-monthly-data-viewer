import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// service_role key を使う管理用クライアント（RLS バイパス）
// Server Action / Route Handler でのみ使用すること
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export async function getMonthlyDataByUser(
  client: SupabaseClient<Database>,
  userId: string
) {
  const { data, error } = await client
    .from("monthly_data")
    .select("id, name, target, actual, date")
    .eq("user_id", userId)
    .order("date", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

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

export async function getMonthlyDataByDepartment(
  client: SupabaseClient<Database>,
  departmentId: string
) {
  const { data, error } = await client.rpc(
    "get_monthly_data_by_department",
    { dept_id: departmentId }
  );

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function upsertMonthlyData(
  client: SupabaseClient<Database>,
  rows: {
    company_id: string;
    user_id: string;
    name: string;
    target: number;
    actual: number;
    date: string;
  }[]
) {
  const { error } = await client.from("monthly_data").upsert(rows, {
    onConflict: "company_id,user_id,name,date",
  });

  if (error) throw new Error(error.message);
}

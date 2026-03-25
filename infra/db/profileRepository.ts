import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export async function getProfile(
  client: SupabaseClient<Database>,
  userId: string
) {
  const { data, error } = await client
    .from("profiles")
    .select("id, name, company_id, department_id")
    .eq("id", userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getProfilesByCompany(
  client: SupabaseClient<Database>,
  companyId: string
) {
  const { data, error } = await client
    .from("profiles")
    .select("id, name")
    .eq("company_id", companyId);

  if (error) throw new Error(error.message);
  return data ?? [];
}

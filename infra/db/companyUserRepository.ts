import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export async function getCompanyUser(
  client: SupabaseClient<Database>,
  userId: string
) {
  const { data, error } = await client
    .from("company_users")
    .select("company_id, role")
    .eq("user_id", userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createCompanyUser(
  client: SupabaseClient<Database>,
  params: {
    userId: string;
    companyId: string;
    role: "admin" | "member";
  }
) {
  const { error } = await client.from("company_users").insert({
    user_id: params.userId,
    company_id: params.companyId,
    role: params.role,
  });

  if (error) throw new Error(error.message);
}

export async function updateCompanyUserRole(
  client: SupabaseClient<Database>,
  userId: string,
  companyId: string,
  role: "admin" | "member"
) {
  const { error } = await client
    .from("company_users")
    .update({ role })
    .eq("user_id", userId)
    .eq("company_id", companyId);

  if (error) throw new Error(error.message);
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export async function getDepartmentsByCompany(
  client: SupabaseClient<Database>,
  companyId: string
) {
  const { data, error } = await client
    .from("departments")
    .select("id, name")
    .eq("company_id", companyId);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createDepartment(
  client: SupabaseClient<Database>,
  companyId: string,
  name: string
) {
  const { data, error } = await client
    .from("departments")
    .insert({ company_id: companyId, name })
    .select("id, name")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteDepartment(
  client: SupabaseClient<Database>,
  departmentId: string
) {
  const { error } = await client
    .from("departments")
    .delete()
    .eq("id", departmentId);

  if (error) throw new Error(error.message);
}

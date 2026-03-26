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

export async function createProfile(
  client: SupabaseClient<Database>,
  params: {
    id: string;
    companyId: string;
    departmentId: string | null;
    name: string;
  }
) {
  const { error } = await client.from("profiles").insert({
    id: params.id,
    company_id: params.companyId,
    department_id: params.departmentId,
    name: params.name,
  });

  if (error) throw new Error(error.message);
}

export async function updateProfileDepartment(
  client: SupabaseClient<Database>,
  userId: string,
  departmentId: string | null
) {
  const { error } = await client
    .from("profiles")
    .update({ department_id: departmentId })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function getProfilesWithRoleByCompany(
  client: SupabaseClient<Database>,
  companyId: string
) {
  const { data: profiles, error: profilesError } = await client
    .from("profiles")
    .select("id, name, department_id, departments(name)")
    .eq("company_id", companyId)
    .order("id", { ascending: true });

  if (profilesError) throw new Error(profilesError.message);

  const { data: companyUsers, error: cuError } = await client
    .from("company_users")
    .select("user_id, role")
    .eq("company_id", companyId);

  if (cuError) throw new Error(cuError.message);

  const roleMap = new Map(
    (companyUsers ?? []).map((cu) => [cu.user_id, cu.role])
  );

  return (profiles ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    role: roleMap.get(row.id) ?? "unknown",
    department_id: row.department_id,
    department_name:
      (row.departments as unknown as { name: string })?.name ?? null,
  }));
}

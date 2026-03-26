import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export async function getAllCompanies(client: SupabaseClient<Database>) {
  const { data, error } = await client.from("companies").select("id, name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createCompany(
  client: SupabaseClient<Database>,
  name: string
) {
  const { data, error } = await client
    .from("companies")
    .insert({ name })
    .select("id, name")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getCompanyByName(
  client: SupabaseClient<Database>,
  name: string
) {
  const { data, error } = await client
    .from("companies")
    .select("id, name")
    .eq("name", name)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

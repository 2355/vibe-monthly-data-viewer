"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCompany } from "@/infra/db/companyRepository";

export async function createCompanyAction(
  _prevState: { error: string },
  formData: FormData
) {
  const name = formData.get("name") as string;

  if (!name?.trim()) {
    return { error: "企業名を入力してください" };
  }

  const client = createAdminClient();
  await createCompany(client, name.trim());

  revalidatePath("/admin/companies");
  return { error: "" };
}

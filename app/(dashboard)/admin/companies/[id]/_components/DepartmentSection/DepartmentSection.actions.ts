"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createDepartment,
  deleteDepartment,
} from "@/infra/db/departmentRepository";

export async function createDepartmentAction(
  _prevState: { error: string },
  formData: FormData
) {
  const companyId = formData.get("companyId") as string;
  const name = formData.get("name") as string;

  if (!name?.trim()) {
    return { error: "部署名を入力してください" };
  }

  const client = createAdminClient();
  await createDepartment(client, companyId, name.trim());

  revalidatePath(`/admin/companies/${companyId}`);
  return { error: "" };
}

export async function deleteDepartmentAction(formData: FormData) {
  const departmentId = formData.get("departmentId") as string;
  const companyId = formData.get("companyId") as string;

  const client = createAdminClient();
  await deleteDepartment(client, departmentId);

  revalidatePath(`/admin/companies/${companyId}`);
}

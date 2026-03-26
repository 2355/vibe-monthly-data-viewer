"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createProfile } from "@/infra/db/profileRepository";
import { createCompanyUser } from "@/infra/db/companyUserRepository";

export async function createUserAction(
  _prevState: { error: string; success: boolean },
  formData: FormData
) {
  const companyId = formData.get("companyId") as string;
  const email = formData.get("email") as string;
  const name = formData.get("name") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as "admin" | "member";
  const departmentId = (formData.get("departmentId") as string) || null;

  if (!email?.trim() || !name?.trim() || !password) {
    return {
      error: "メールアドレス、名前、パスワードを入力してください",
      success: false,
    };
  }

  const client = createAdminClient();

  const { data: authData, error: authError } =
    await client.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
    });

  if (authError) {
    return { error: authError.message, success: false };
  }

  const userId = authData.user.id;

  await createProfile(client, {
    id: userId,
    companyId,
    departmentId,
    name: name.trim(),
  });

  await createCompanyUser(client, {
    userId,
    companyId,
    role,
  });

  revalidatePath(`/admin/companies/${companyId}`);
  return { error: "", success: true };
}

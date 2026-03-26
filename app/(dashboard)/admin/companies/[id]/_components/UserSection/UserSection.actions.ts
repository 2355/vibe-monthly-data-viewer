"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createProfile } from "@/infra/db/profileRepository";
import { createCompanyUser } from "@/infra/db/companyUserRepository";

function generatePassword(length = 16): string {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => chars[b % chars.length]).join("");
}

export async function createUserAction(
  _prevState: { error: string; password: string },
  formData: FormData
) {
  const companyId = formData.get("companyId") as string;
  const email = formData.get("email") as string;
  const name = formData.get("name") as string;
  const role = formData.get("role") as "admin" | "member";
  const departmentId = (formData.get("departmentId") as string) || null;

  if (!email?.trim() || !name?.trim()) {
    return { error: "メールアドレスと名前を入力してください", password: "" };
  }

  const password = generatePassword();
  const client = createAdminClient();

  // Supabase Auth でユーザ作成
  const { data: authData, error: authError } =
    await client.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
    });

  if (authError) {
    return { error: authError.message, password: "" };
  }

  const userId = authData.user.id;

  // profiles と company_users に INSERT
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
  return { error: "", password };
}

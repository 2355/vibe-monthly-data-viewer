import Link from "next/link";
import { redirect, forbidden } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { getDepartmentsByCompany } from "@/infra/db/departmentRepository";
import { getProfilesWithRoleByCompany } from "@/infra/db/profileRepository";
import { DepartmentSection } from "./_components/DepartmentSection/DepartmentSection";
import { UserSection } from "./_components/UserSection/UserSection";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: companyId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const companyUser = await getCompanyUser(supabase, user.id);
  if (companyUser.role !== "system_admin") {
    forbidden();
  }

  // admin クライアントで RLS バイパスして他 company のデータを取得
  const adminClient = createAdminClient();
  const { data: company } = await adminClient
    .from("companies")
    .select("name")
    .eq("id", companyId)
    .single();
  const departments = await getDepartmentsByCompany(adminClient, companyId);
  const users = await getProfilesWithRoleByCompany(adminClient, companyId);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <nav className="mb-4 text-sm text-muted-foreground">
        <Link href="/admin/companies" className="hover:underline">
          テナント管理
        </Link>
        <span className="mx-1">/</span>
        <span className="text-foreground">{company?.name}</span>
      </nav>
      <h1 className="mb-6 text-2xl font-bold">{company?.name ?? "テナント詳細"}</h1>
      <div className="flex flex-col gap-8">
        <DepartmentSection companyId={companyId} departments={departments} />
        <UserSection
          companyId={companyId}
          users={users}
          departments={departments}
        />
      </div>
    </div>
  );
}

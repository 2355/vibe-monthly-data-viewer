import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile, getProfilesByCompany } from "@/infra/db/profileRepository";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { getAllCompanies } from "@/infra/db/companyRepository";
import { getMonthlyDataByUser } from "@/infra/db/monthlyDataRepository";
import { PerformanceDashboard } from "./_components/PerformanceDashboard/PerformanceDashboard";
import { UserSelector } from "./_components/UserSelector/UserSelector";

export default async function PerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string; company?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const companyUser = await getCompanyUser(supabase, user.id);
  const isMember = companyUser.role === "member";
  const isSystemAdmin = companyUser.role === "system_admin";

  let targetUserId = user.id;
  let companies: { id: string; name: string }[] | undefined;
  let selectedCompanyId: string | undefined;
  let users: { id: string; name: string }[] = [];

  if (!isMember) {
    const params = await searchParams;

    if (isSystemAdmin) {
      companies = await getAllCompanies(supabase);

      if (params.user && !params.company) {
        // user だけ指定された場合、user の company を自動判定
        const targetProfile = await getProfile(supabase, params.user);
        selectedCompanyId = targetProfile.company_id;
      } else {
        selectedCompanyId = params.company ?? companies[0]?.id ?? "";
      }
    } else {
      selectedCompanyId = companyUser.company_id;
    }

    users = await getProfilesByCompany(supabase, selectedCompanyId!);

    if (params.user) {
      targetUserId = params.user;
    } else if (params.company) {
      // company だけ指定された場合、その company の最初のユーザを選択
      targetUserId = users[0]?.id ?? user.id;
    }
  }

  const targetProfile = await getProfile(supabase, targetUserId);
  const monthlyData = await getMonthlyDataByUser(supabase, targetUserId);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {targetProfile.name} さんの個人成果
        </h1>
        {!isMember && (
          <UserSelector
            users={users}
            selectedUserId={targetUserId}
            companies={isSystemAdmin ? companies : undefined}
            selectedCompanyId={isSystemAdmin ? selectedCompanyId : undefined}
          />
        )}
      </div>
      <PerformanceDashboard data={monthlyData} />
    </div>
  );
}

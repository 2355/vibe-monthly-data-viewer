import { redirect, forbidden } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { getDepartmentsByCompany } from "@/infra/db/departmentRepository";
import { getAllCompanies } from "@/infra/db/companyRepository";
import { getMonthlyDataByDepartment } from "@/infra/db/monthlyDataRepository";
import { StoreDashboard } from "./_components/StoreDashboard/StoreDashboard";
import { CompanySelector } from "./_components/CompanySelector/CompanySelector";

export default async function StorePerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const companyUser = await getCompanyUser(supabase, user.id);

  if (companyUser.role === "member") {
    forbidden();
  }

  const isSystemAdmin = companyUser.role === "system_admin";
  let companies: { id: string; name: string }[] = [];
  let selectedCompanyId: string;

  if (isSystemAdmin) {
    companies = await getAllCompanies(supabase);
    const { company } = await searchParams;
    selectedCompanyId = company ?? companies[0]?.id ?? "";
  } else {
    selectedCompanyId = companyUser.company_id;
  }

  const departments = await getDepartmentsByCompany(
    supabase,
    selectedCompanyId
  );

  const departmentsWithData = await Promise.all(
    departments.map(async (dept) => ({
      id: dept.id,
      name: dept.name,
      data: await getMonthlyDataByDepartment(supabase, dept.id),
    }))
  );

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">店舗成果</h1>
        {isSystemAdmin && (
          <CompanySelector
            companies={companies}
            selectedCompanyId={selectedCompanyId}
          />
        )}
      </div>
      <StoreDashboard departments={departmentsWithData} />
    </div>
  );
}

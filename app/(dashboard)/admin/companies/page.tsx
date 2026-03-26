import { redirect, forbidden } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { getAllCompanies } from "@/infra/db/companyRepository";
import { CompanyList } from "./_components/CompanyList/CompanyList";
import { CreateCompanyForm } from "./_components/CreateCompanyForm/CreateCompanyForm";

export default async function CompaniesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const companyUser = await getCompanyUser(supabase, user.id);
  if (companyUser.role !== "system_admin") {
    forbidden();
  }

  const companies = await getAllCompanies(supabase);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">テナント管理</h1>
      <div className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">テナント作成</h2>
        <CreateCompanyForm />
      </div>
      <div>
        <h2 className="mb-3 text-lg font-semibold">テナント一覧</h2>
        <CompanyList companies={companies} />
      </div>
    </div>
  );
}

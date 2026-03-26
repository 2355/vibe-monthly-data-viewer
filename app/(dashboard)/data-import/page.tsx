import { redirect, forbidden } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { CsvUploadForm } from "./_components/CsvUploadForm/CsvUploadForm";

export default async function DataImportPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const companyUser = await getCompanyUser(supabase, user.id);
  if (companyUser.role === "member") {
    forbidden();
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">データ入稿</h1>
      <div className="mb-4">
        <h2 className="mb-2 text-lg font-semibold">CSV フォーマット</h2>
        <pre className="rounded-md bg-muted p-3 text-xs">
          {`date,user_id,name,target,actual
2026-01-01,xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx,売上,5000,4200
2026-01-01,xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx,客単価,100,85`}
        </pre>
      </div>
      <CsvUploadForm />
    </div>
  );
}

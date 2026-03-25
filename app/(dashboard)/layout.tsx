import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/infra/db/profileRepository";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { Header } from "@/components/modules/Header/Header";
import { Sidebar } from "@/components/modules/Sidebar/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getProfile(supabase, user.id);
  const companyUser = await getCompanyUser(supabase, user.id);

  return (
    <div className="flex h-screen flex-col">
      <Header userName={profile.name} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar role={companyUser.role} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

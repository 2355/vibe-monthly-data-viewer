import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/infra/db/profileRepository";
import { getMonthlyDataByUser } from "@/infra/db/monthlyDataRepository";
import { PerformanceDashboard } from "./_components/PerformanceDashboard/PerformanceDashboard";
import { LogoutButton } from "./_components/LogoutButton/LogoutButton";

export default async function PerformancePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getProfile(supabase, user.id);
  const monthlyData = await getMonthlyDataByUser(supabase, user.id);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{profile.name} さんの個人成果</h1>
        <LogoutButton />
      </div>
      <PerformanceDashboard data={monthlyData} />
    </div>
  );
}

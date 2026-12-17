import { requireUser } from "@/lib/data";
import LinkedinClient from "./linkedin-client";

export default async function LinkedinPage() {
  const { supabase, user } = await requireUser();

  const [{ data: dailyRows }, { data: trackingRows }] = await Promise.all([
    supabase
      .from("linkedin_daily_stats")
      .select("date, total, accepted")
      .eq("owner_id", user.id)
      .order("date", { ascending: false }),
    supabase
      .from("linkedin_tracking")
      .select("id, company_name, person_name, person_profile_url, status")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const dailyStats: Record<string, { total: number; accepted: number }> = {};
  for (const row of dailyRows ?? []) {
    dailyStats[row.date] = { total: row.total, accepted: row.accepted };
  }

  const totalCount = Object.values(dailyStats).reduce((sum, s) => sum + s.total, 0);
  const acceptedCount = Object.values(dailyStats).reduce((sum, s) => sum + s.accepted, 0);

  return (
    <LinkedinClient
      dailyStats={dailyStats}
      totalCount={totalCount}
      acceptedCount={acceptedCount}
      trackingRows={trackingRows ?? []}
    />
  );
}

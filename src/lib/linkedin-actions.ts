"use server";

import { requireUser } from "@/lib/data";
import { revalidatePath } from "next/cache";

export async function addDailyCount(total: number, accepted: number) {
  const { supabase, user } = await requireUser();
  const date = new Date().toISOString().slice(0, 10);

  const { data: existing } = await supabase
    .from("linkedin_daily_stats")
    .select("total, accepted")
    .eq("owner_id", user.id)
    .eq("date", date)
    .maybeSingle();

  const { error } = await supabase.from("linkedin_daily_stats").upsert({
    owner_id: user.id,
    date,
    total: (existing?.total ?? 0) + total,
    accepted: (existing?.accepted ?? 0) + accepted,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/linkedin");
}

export async function editDailyCount(date: string, total: number, accepted: number) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("linkedin_daily_stats").upsert({
    owner_id: user.id,
    date,
    total,
    accepted,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/linkedin");
}

export async function deleteDailyCount(date: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("linkedin_daily_stats")
    .delete()
    .eq("owner_id", user.id)
    .eq("date", date);
  if (error) throw new Error(error.message);
  revalidatePath("/linkedin");
}

export type DraftTrackingRow = {
  company_name: string;
  person_name: string;
  person_profile_url: string;
  status: "response" | "no_response";
};

export async function addTrackingRows(rows: DraftTrackingRow[]) {
  const { supabase, user } = await requireUser();
  const payload = rows
    .filter((row) => row.company_name.trim() || row.person_name.trim())
    .map((row) => ({
      owner_id: user.id,
      company_name: row.company_name.trim() || null,
      person_name: row.person_name.trim() || null,
      person_profile_url: row.person_profile_url.trim() || null,
      status: row.status,
    }));
  if (payload.length === 0) return;
  const { error } = await supabase.from("linkedin_tracking").insert(payload);
  if (error) throw new Error(error.message);
  revalidatePath("/linkedin");
}

export async function removeTrackingRow(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("linkedin_tracking").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/linkedin");
}

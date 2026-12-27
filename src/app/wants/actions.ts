"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isOwnerEmail } from "@/lib/site";

export type StatutWant = "nouveau" | "vu" | "ignore" | "contacte";

// Change le statut d'une want depuis le telephone. Proprietaire uniquement.
export async function changerStatut(id: number, statut: StatutWant) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!isOwnerEmail(data.user?.email)) return { ok: false as const };
  if (!["nouveau", "vu", "ignore", "contacte"].includes(statut)) return { ok: false as const };

  const { error } = await createAdminClient()
    .schema("cardmarket")
    .from("wants_photos")
    .update({ statut, statut_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/wants");
  return { ok: !error as boolean };
}

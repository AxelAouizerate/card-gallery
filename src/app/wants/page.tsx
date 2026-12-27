import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isOwnerEmail } from "@/lib/site";
import ListeWants, { type Want } from "./ListeWants";

// /wants — wants CardMarket dont l'annonce a des photos, consultable depuis le
// telephone (page installable sur l'ecran d'accueil). Proprietaire uniquement.

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wants avec photos",
  robots: { index: false, follow: false },
  manifest: "/wants/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Wants", statusBarStyle: "black-translucent" },
  icons: { apple: "/wants-icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#0b0b0d" };

export default async function WantsPage() {
  let email: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    email = data.user?.email?.toLowerCase() ?? null;
  } catch { /* Supabase non configure */ }

  if (!email) redirect("/login?next=/wants");
  if (!isOwnerEmail(email)) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center text-amber-100">
        <h1 className="text-xl font-semibold">Accès refusé</h1>
        <p className="mt-2 text-sm text-amber-100/60">Page réservée au propriétaire.</p>
      </main>
    );
  }

  const { data, error } = await createAdminClient()
    .schema("cardmarket")
    .from("wants_photos")
    .select("id, vendeur, carte, prix, lien_annonce, lien_boutique_vendeur, lien_message_vendeur, message, prioritaire, deja_vue, statut, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <main className="mx-auto max-w-2xl px-3 pb-24 pt-5 text-amber-100">
      <h1 className="text-2xl font-semibold">Wants avec photos</h1>
      {error ? (
        <p className="mt-4 rounded-md border border-red-500/40 p-3 text-sm text-red-300">Erreur : {error.message}</p>
      ) : (
        <ListeWants wants={(data ?? []) as Want[]} />
      )}
    </main>
  );
}

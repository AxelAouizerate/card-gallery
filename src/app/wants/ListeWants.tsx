"use client";

import { useMemo, useState, useTransition } from "react";
import { changerStatut, type StatutWant } from "./actions";

export type Want = {
  id: number;
  vendeur: string;
  carte: string;
  prix: number | null;
  lien_annonce: string | null;
  lien_boutique_vendeur: string | null;
  lien_message_vendeur: string | null;
  message: string | null;
  prioritaire: boolean;
  deja_vue: boolean;
  statut: StatutWant;
  created_at: string;
};

const ONGLETS: { id: "nouveau" | "vu" | "ignore" | "tous"; label: string }[] = [
  { id: "nouveau", label: "Nouveaux" },
  { id: "vu", label: "Vus" },
  { id: "ignore", label: "Ignorés" },
  { id: "tous", label: "Tous" },
];

export default function ListeWants({ wants }: { wants: Want[] }) {
  const [liste, setListe] = useState(wants);
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]["id"]>("nouveau");
  const [soloPrio, setSoloPrio] = useState(false);
  const [copie, setCopie] = useState<number | null>(null);
  const [, start] = useTransition();

  const compte = (id: string) => liste.filter((w) => id === "tous" || w.statut === id).length;

  const affichees = useMemo(() => {
    return liste
      .filter((w) => (onglet === "tous" ? true : w.statut === onglet))
      .filter((w) => !soloPrio || w.prioritaire)
      .sort(
        (a, b) =>
          Number(b.prioritaire) - Number(a.prioritaire) ||
          Number(a.deja_vue) - Number(b.deja_vue) ||
          (b.prix ?? 0) - (a.prix ?? 0),
      );
  }, [liste, onglet, soloPrio]);

  function marquer(id: number, statut: StatutWant) {
    setListe((l) => l.map((w) => (w.id === id ? { ...w, statut } : w)));
    start(() => { void changerStatut(id, statut); });
  }

  async function copier(w: Want) {
    if (!w.message) return;
    try { await navigator.clipboard.writeText(w.message); setCopie(w.id); setTimeout(() => setCopie(null), 1800); } catch { /* ignore */ }
  }

  return (
    <div className="mt-4">
      <div className="flex gap-1 overflow-x-auto pb-1">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${onglet === o.id ? "border-amber-300 bg-amber-300 font-semibold text-black" : "border-amber-100/20 text-amber-100/80"}`}
          >
            {o.label} <span className="opacity-70">{compte(o.id)}</span>
          </button>
        ))}
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm text-amber-100/80">
        <input type="checkbox" checked={soloPrio} onChange={(e) => setSoloPrio(e.target.checked)} className="h-4 w-4" />
        Prioritaires seulement
      </label>

      <ul className="mt-4 space-y-3">
        {affichees.length === 0 && <li className="py-10 text-center text-sm text-amber-100/50">Rien ici.</li>}
        {affichees.map((w) => (
          <li key={w.id} className={`rounded-lg border p-3 ${w.prioritaire && !w.deja_vue ? "border-amber-300/60 bg-amber-300/5" : "border-amber-100/15 bg-white/[0.02]"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{w.carte}</p>
                <p className="mt-0.5 text-sm text-amber-100/70">{w.vendeur}</p>
              </div>
              <p className="shrink-0 font-mono text-lg font-bold text-amber-300">{w.prix != null ? `${w.prix.toLocaleString("fr-FR")} €` : "—"}</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] uppercase tracking-wide">
              {w.prioritaire && <span className="rounded bg-amber-300 px-1.5 py-0.5 font-semibold text-black">Prioritaire</span>}
              {w.deja_vue && <span className="rounded border border-amber-100/30 px-1.5 py-0.5 text-amber-100/70">Vendeur déjà contacté</span>}
              {w.statut !== "nouveau" && <span className="rounded border border-amber-100/30 px-1.5 py-0.5 text-amber-100/70">{w.statut}</span>}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {w.lien_annonce && (
                <a href={w.lien_annonce} target="_blank" rel="noopener noreferrer" className="rounded-md bg-amber-300 px-3 py-2.5 text-center font-semibold text-black">
                  Voir l&apos;annonce
                </a>
              )}
              {w.lien_message_vendeur && (
                <a href={w.lien_message_vendeur} target="_blank" rel="noopener noreferrer" className="rounded-md border border-amber-100/30 px-3 py-2.5 text-center">
                  Écrire au vendeur
                </a>
              )}
              {w.message && (
                <button onClick={() => copier(w)} className="rounded-md border border-amber-100/30 px-3 py-2.5">
                  {copie === w.id ? "Copié ✓" : "Copier le message"}
                </button>
              )}
              {w.lien_boutique_vendeur && (
                <a href={w.lien_boutique_vendeur} target="_blank" rel="noopener noreferrer" className="rounded-md border border-amber-100/30 px-3 py-2.5 text-center">
                  Boutique du vendeur
                </a>
              )}
            </div>
            <div className="mt-2 flex gap-2 text-xs">
              {w.statut !== "vu" && <button onClick={() => marquer(w.id, "vu")} className="rounded border border-amber-100/20 px-2.5 py-1.5 text-amber-100/70">Vu</button>}
              {w.statut !== "contacte" && <button onClick={() => marquer(w.id, "contacte")} className="rounded border border-amber-100/20 px-2.5 py-1.5 text-amber-100/70">Contacté</button>}
              {w.statut !== "ignore" && <button onClick={() => marquer(w.id, "ignore")} className="rounded border border-amber-100/20 px-2.5 py-1.5 text-amber-100/70">Ignorer</button>}
              {w.statut !== "nouveau" && <button onClick={() => marquer(w.id, "nouveau")} className="rounded border border-amber-100/20 px-2.5 py-1.5 text-amber-100/70">Remettre en nouveau</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

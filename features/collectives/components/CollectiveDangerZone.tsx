"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input } from "@/components/forms/fields";
import { getErrorMessage } from "@/lib/api/errors";

import { deleteCollective, setCollectiveArchived } from "../services/collectives-service";
import type { Collective } from "../types";

/** Archiver, rouvrir ou supprimer (créateur uniquement). */
export function CollectiveDangerZone({ collective, onChange }: { collective: Collective; onChange: (next: Collective) => void }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [typed, setTyped] = useState("");
    const { slug, name, is_archived, can_delete } = collective;

    const run = async (action: () => Promise<void>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="collective-danger" className="rounded-xl border border-red-200 bg-white p-5 shadow-card">
            <h3 id="collective-danger" className="font-display text-sm font-semibold text-red-700">Zone sensible</h3>
            {error && <div className="mt-3"><ErrorBanner>{error}</ErrorBanner></div>}
            <p className="mt-2 text-xs text-slate-600">
                {is_archived
                    ? "Rouvrir le collectif permet de nouveau d'y écrire et de le rejoindre."
                    : "Archiver le collectif : discussions et salons restent lisibles, mais plus personne n'y écrit ni ne le rejoint. Vous pourrez le rouvrir."}
            </p>
            <ConfirmButton pending={busy} confirmLabel={is_archived ? "Confirmer la réouverture" : "Confirmer l'archivage"}
                armedClassName={is_archived ? "bg-blue-700 text-white hover:bg-blue-800" : ""}
                onConfirm={() => void run(async () => onChange(await setCollectiveArchived(slug, !is_archived)))}
                className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                {is_archived ? "Rouvrir le collectif" : "Archiver le collectif"}
            </ConfirmButton>
            <div className="mt-4 border-t border-slate-100 pt-4">
                {can_delete ? (
                    <form className="space-y-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (typed.trim() === name) void run(async () => { await deleteCollective(slug); router.replace("/community"); });
                        }}>
                        <p className="text-xs text-slate-600">
                            Supprimer le collectif efface sa fiche, ses discussions, ses ressources et ses salons. Action définitive.
                        </p>
                        <Input id="delete-collective" label={`Tapez « ${name} » pour confirmer`} autoComplete="off" value={typed}
                            onChange={(event) => setTyped(event.target.value)} />
                        <button type="submit" disabled={busy || typed.trim() !== name}
                            className="h-9 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                            Supprimer définitivement
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-slate-500">
                        D&apos;autres membres ont écrit ici : ce collectif ne peut plus être supprimé, pour que leurs messages restent.
                    </p>
                )}
            </div>
        </section>
    );
}

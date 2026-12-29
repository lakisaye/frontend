"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input } from "@/components/forms/fields";
import { getErrorMessage } from "@/lib/api/errors";

import { deleteOrganization, setOrganizationClosed } from "../services/organizations-service";
import type { Organization } from "../types";

/** Fermer, rouvrir ou supprimer (propriétaires uniquement). */
export function DangerZone({ organization, onChanged }: { organization: Organization; onChanged: () => void }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [typed, setTyped] = useState("");
    const { slug, name, is_closed, viewer } = organization;

    const run = async (action: () => Promise<unknown>, done: () => void) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            done();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="danger-title" className="rounded-xl border border-red-200 bg-white p-5 shadow-card">
            <h2 id="danger-title" className="font-display text-base font-semibold text-red-700">Zone sensible</h2>
            {error && <div className="mt-3"><ErrorBanner>{error}</ErrorBanner></div>}
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-600">
                    {is_closed
                        ? "Rouvrir l'organisation la remet dans l'annuaire et permet de publier à nouveau."
                        : "Fermer l'organisation : plus de publication ni de nouveau membre. Rien n'est effacé, et vous pourrez la rouvrir."}
                </p>
                <ConfirmButton pending={busy} confirmLabel={is_closed ? "Confirmer la réouverture" : "Confirmer la fermeture"}
                    armedClassName={is_closed ? "bg-blue-700 text-white hover:bg-blue-800" : ""}
                    onConfirm={() => void run(() => setOrganizationClosed(slug, !is_closed), onChanged)}
                    className="shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    {is_closed ? "Rouvrir l'organisation" : "Fermer l'organisation"}
                </ConfirmButton>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
                {viewer.can_delete ? (
                    <form className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (typed.trim() === name) void run(() => deleteOrganization(slug), () => router.replace("/organizations"));
                        }}>
                        <div className="min-w-0 flex-1">
                            <p className="mb-2 text-xs text-slate-600">
                                Supprimer l&apos;organisation efface sa page, ses membres, ses offres, ses missions et ses API. Action définitive.
                            </p>
                            <Input id="delete-name" label={`Tapez « ${name} » pour confirmer`} autoComplete="off" value={typed}
                                onChange={(event) => setTyped(event.target.value)} />
                        </div>
                        <button type="submit" disabled={busy || typed.trim() !== name}
                            className="h-10 shrink-0 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                            Supprimer définitivement
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-slate-500">
                        Des membres ont répondu à vos offres ou à vos missions : l&apos;organisation ne peut plus être supprimée, pour qu&apos;ils gardent leurs preuves.
                    </p>
                )}
            </div>
        </section>
    );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input } from "@/components/forms/fields";
import { getErrorMessage } from "@/lib/api/errors";

import { deleteApi, setApiArchived } from "../services/apis-service";
import type { Api } from "../types";

/** Archiver, rouvrir ou supprimer (gestionnaires uniquement). */
export function ApiDangerZone({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [typed, setTyped] = useState("");
    const { slug, name, can_delete } = api;
    const is_archived = api.status === "archived";
    const is_draft = api.status === "draft";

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
        <section aria-labelledby="api-danger" className="rounded-xl border border-red-200 bg-white p-5 shadow-card">
            <h2 id="api-danger" className="font-display text-sm font-semibold text-red-700">Zone sensible</h2>
            {error && <div className="mt-3"><ErrorBanner>{error}</ErrorBanner></div>}
            {!is_draft && <p className="mt-2 text-xs text-slate-600">
                {is_archived
                    ? "Rouvrir l'API la remet dans le catalogue et permet de la faire évoluer."
                    : "Archiver l'API : elle quitte le catalogue et n'évolue plus. Rien n'est effacé, et vous pourrez la rouvrir."}
            </p>}
            {!is_draft && <ConfirmButton pending={busy} confirmLabel={is_archived ? "Confirmer la réouverture" : "Confirmer l'archivage"}
                armedClassName={is_archived ? "bg-blue-700 text-white hover:bg-blue-800" : ""}
                onConfirm={() => void run(() => setApiArchived(slug, !is_archived), onChanged)}
                className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                {is_archived ? "Rouvrir l'API" : "Archiver l'API"}
            </ConfirmButton>}
            <div className={is_draft ? "mt-2" : "mt-4 border-t border-slate-100 pt-4"}>
                {can_delete ? (
                    <form className="space-y-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (typed.trim() === name) void run(() => deleteApi(slug), () => router.replace("/activites/api"));
                        }}>
                        <p className="text-xs text-slate-600">
                            Supprimer l&apos;API efface sa fiche, sa documentation, ses tarifs et ses annonces dans le fil. Action définitive.
                        </p>
                        <Input id="delete-api" label={`Tapez « ${name} » pour confirmer`} autoComplete="off" value={typed}
                            onChange={(event) => setTyped(event.target.value)} />
                        <button type="submit" disabled={busy || typed.trim() !== name}
                            className="h-9 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                            Supprimer définitivement
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-slate-500">
                        D&apos;autres membres y ont participé (avis, discussion, projet lié ou commentaire) : elle ne peut plus être supprimée, pour que leurs écrits restent.
                    </p>
                )}
            </div>
        </section>
    );
}

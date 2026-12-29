"use client";

import { useState } from "react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";

import { acceptTransfer, endTransfer } from "../services/collectives-service";
import type { Collective } from "../types";

/** Transmission en attente : la personne répond ; le créateur peut retirer sa proposition. */
export function TransferBanner({ collective, onChanged }: { collective: Collective; onChanged: () => void }) {
    const { user } = useSession();
    const [error, setError] = useState<string | null>(null);
    const heir = collective.transfer_to;
    const mine = heir?.username === user?.username;
    if (!heir || (!mine && collective.viewer.role !== "creator")) return null;

    const answer = async (accept: boolean) => {
        try {
            await (accept ? acceptTransfer(collective.slug) : endTransfer(collective.slug));
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };
    const quiet = "rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50";

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
            <p className="text-blue-900">
                {mine
                    ? <>On vous propose de reprendre <strong>{collective.name}</strong> : vous nommerez ses administrateurs et déciderez de son avenir.</>
                    : <>Vous avez proposé ce collectif à <strong>{heir.display_name}</strong>. Rien ne change avant sa réponse.</>}
            </p>
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => void answer(false)} className={quiet}>{mine ? "Refuser" : "Annuler la proposition"}</button>
                {mine && (
                    <button type="button" onClick={() => void answer(true)} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                        Reprendre le collectif
                    </button>
                )}
            </div>
            {error && <p role="alert" className="w-full text-xs text-red-600">{error}</p>}
        </div>
    );
}

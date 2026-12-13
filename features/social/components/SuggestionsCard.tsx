"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { isAbortError } from "@/lib/api/query";

import { listSuggestions } from "../services/social-service";
import type { Member } from "../types";
import { MemberRow } from "./MemberRow";

/** « Développeurs à suivre » (colonne gauche du fil, style de la maquette). */
export function SuggestionsCard({ onFollowChange }: { onFollowChange?: () => void }) {
    const [items, setItems] = useState<Member[] | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listSuggestions(controller.signal)
            .then(setItems)
            .catch((err: unknown) => { if (!isAbortError(err)) setItems([]); });
        return () => controller.abort();
    }, []);

    if (items !== null && items.length === 0) return null;
    return (
        <section aria-labelledby="suggestions-title" className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
                <h2 id="suggestions-title" className="font-display text-sm font-semibold text-slate-900">Développeurs à suivre</h2>
                <Link href="/members" className="text-[11px] font-medium text-blue-700 hover:underline">Tout voir</Link>
            </div>
            {items === null ? (
                <div className="mt-4 h-32 animate-pulse rounded-lg bg-slate-100" />
            ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                    {items.map((member) => <MemberRow key={member.id} member={member} onFollowChange={onFollowChange} />)}
                </ul>
            )}
        </section>
    );
}

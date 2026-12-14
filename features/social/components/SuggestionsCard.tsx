"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";

import { QuerySuspense } from "@/components/shared/QuerySuspense";
import { Skeleton } from "@/components/shared/skeletons";

import { suggestionsQuery } from "../queries";
import { MemberRow } from "./MemberRow";

/** « Développeurs à suivre » (colonne gauche du fil, style de la maquette). */
export function SuggestionsCard({ onFollowChange }: { onFollowChange?: () => void }) {
    // Bloc secondaire : chargé à part (squelette local), masqué s'il échoue.
    return (
        <QuerySuspense fallback={<SuggestionsFrame><Skeleton className="mt-4 h-32" /></SuggestionsFrame>}>
            <Suggestions onFollowChange={onFollowChange} />
        </QuerySuspense>
    );
}

function Suggestions({ onFollowChange }: { onFollowChange?: () => void }) {
    const { data: items } = useSuspenseQuery(suggestionsQuery());
    if (items.length === 0) return null;
    return (
        <SuggestionsFrame>
            <ul className="mt-4 divide-y divide-slate-100">
                {items.map((member) => <MemberRow key={member.id} member={member} onFollowChange={onFollowChange} />)}
            </ul>
        </SuggestionsFrame>
    );
}

function SuggestionsFrame({ children }: { children: React.ReactNode }) {
    return (
        <section aria-labelledby="suggestions-title" className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
                <h2 id="suggestions-title" className="font-display text-sm font-semibold text-slate-900">Développeurs à suivre</h2>
                <Link href="/members" className="text-[11px] font-medium text-blue-700 hover:underline">Tout voir</Link>
            </div>
            {children}
        </section>
    );
}

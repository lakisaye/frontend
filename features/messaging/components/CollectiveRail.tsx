"use client";

import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";

import { COVER_TONES, monogram } from "@/features/collectives/constants";
import { badgeLabel } from "@/features/notifications/constants";

import { unreadQuery } from "../queries";
import type { CollectiveChannels } from "../types";

export const unreadOf = (entry: CollectiveChannels) => entry.channels.reduce((sum, channel) => sum + channel.unread_count, 0);

/** Barre de gauche : messages privés, puis mes collectifs. */
export function CollectiveRail({ entries, activeSlug, onHome, onSelect }: {
    entries: CollectiveChannels[];
    /** `null` : messages privés. */
    activeSlug: string | null;
    onHome: () => void;
    onSelect: (entry: CollectiveChannels) => void;
}) {
    const unread = useQuery(unreadQuery()).data?.messages ?? 0;
    const tile = "relative flex size-12 shrink-0 items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
    return (
        <nav aria-label="Navigation des échanges"
            className="flex h-full w-[72px] shrink-0 flex-col items-center gap-2.5 no-scrollbar overflow-y-auto border-r border-slate-200 bg-slate-100 py-3">
            <button type="button" onClick={onHome} title="Messages privés" aria-label="Messages privés" aria-current={activeSlug === null ? "true" : undefined}
                className={`${tile} ${activeSlug === null ? "bg-blue-700 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-700"}`}>
                <MessageCircle className="size-5" aria-hidden="true" />
                <Badge count={unread} />
            </button>
            {entries.length > 0 && <span aria-hidden="true" className="h-px w-8 shrink-0 bg-slate-300" />}
            {entries.map((entry) => {
                const { slug, name, cover_tone: tone } = entry.collective;
                const active = slug === activeSlug;
                return (
                    <button key={slug} type="button" onClick={() => onSelect(entry)} title={name} aria-label={name} aria-current={active ? "true" : undefined}
                        className={`${tile} bg-gradient-to-br font-display text-sm font-bold text-white ${COVER_TONES[tone ?? "blue"].badge} ${active ? "ring-2 ring-blue-700 ring-offset-2 ring-offset-slate-100" : "opacity-85 hover:opacity-100"}`}>
                        {monogram(name)}
                        <Badge count={unreadOf(entry)} />
                    </button>
                );
            })}
        </nav>
    );
}

function Badge({ count }: { count: number }) {
    if (count === 0) return null;
    return (
        <span className="absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 font-sans text-[10px] font-bold text-white tabular-nums ring-2 ring-slate-100">
            {badgeLabel(count)}
        </span>
    );
}

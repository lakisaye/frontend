"use client";

import { Archive, ExternalLink, Plus } from "lucide-react";
import Link from "next/link";

import { ROLES } from "@/features/collectives/constants";
import { CollectiveBadge } from "@/features/collectives/components/shared";
import { badgeLabel } from "@/features/notifications/constants";

import type { CollectiveChannels } from "../types";
import { ChannelIcon } from "./ChannelIcon";

/** Colonne de gauche d'un collectif : son nom, mon rôle et ses salons. */
export function ChannelList({ entry, activeId, onSelect, onNew }: {
    entry: CollectiveChannels;
    activeId: string | null;
    onSelect: (id: string) => void;
    onNew: () => void;
}) {
    const { collective, channels, can_manage: manages } = entry;
    return (
        <aside aria-label={`Salons de ${collective.name}`} className="flex min-h-0 w-full flex-1 flex-col border-r border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2.5 border-b border-slate-200 p-3">
                <CollectiveBadge name={collective.name} tone={collective.cover_tone} size="sm" />
                <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-sm font-bold text-slate-900">{collective.name}</h2>
                    <p className="truncate text-[11px] text-slate-500">{ROLES[entry.role ?? "member"].label}</p>
                </div>
                <Link href={`/community/${collective.slug}`} title="Page du collectif" aria-label="Page du collectif" className="touch-target rounded-md p-1.5 text-slate-700 hover:bg-slate-200/70">
                    <ExternalLink className="size-4" aria-hidden="true" />
                </Link>
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-3">
                {collective.is_archived && (
                    <p className="mx-2 mb-3 flex items-center gap-1.5 text-xs text-slate-600"><Archive className="size-3.5 shrink-0" aria-hidden="true" /> Collectif archivé, en lecture seule</p>
                )}
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Salons</h3>
                    {manages && (
                        <button type="button" onClick={onNew} title="Créer un salon" aria-label="Créer un salon" className="touch-target rounded p-1 text-slate-700 hover:bg-slate-200/70">
                            <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                    )}
                </div>
                <ul className="mt-1 space-y-0.5">
                    {channels.map((channel) => {
                        const active = channel.id === activeId;
                        const unread = channel.unread_count;
                        return (
                            <li key={channel.id}>
                                <button type="button" onClick={() => onSelect(channel.id)} aria-current={active ? "true" : undefined} title={channel.topic || undefined}
                                    className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 pointer-coarse:min-h-11 ${active ? "bg-blue-50 font-semibold text-blue-800" : `hover:bg-slate-100 ${unread ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}`}>
                                    <ChannelIcon announcement={channel.is_announcement} className={`size-4 shrink-0 ${active ? "text-blue-700" : "text-slate-500"}`} />
                                    <span className="min-w-0 flex-1 truncate">{channel.name}</span>
                                    {unread > 0 && (
                                        <span className="shrink-0 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] leading-none font-bold text-white tabular-nums">
                                            {badgeLabel(unread)}<span className="sr-only"> non lu{unread > 1 ? "s" : ""}</span>
                                        </span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </aside>
    );
}

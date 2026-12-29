"use client";

import { Archive, ChevronDown, ExternalLink, ListTree, Plus } from "lucide-react";
import Link from "next/link";

import { ROLES } from "@/features/collectives/constants";
import { CollectiveBadge } from "@/features/collectives/components/shared";
import { badgeLabel } from "@/features/notifications/constants";

import { sectionsOf } from "../organize";
import type { Channel, CollectiveChannels } from "../types";
import { useFolded } from "../use-folded";
import { ChannelIcon } from "./ChannelIcon";

/** Colonne de gauche d'un collectif : son nom, mon rôle et ses salons, rangés par catégorie. */
export function ChannelList({ entry, activeId, onSelect, onNew, onOrganize }: {
    entry: CollectiveChannels;
    activeId: string | null;
    onSelect: (id: string) => void;
    /** Dans une catégorie, ou en haut (`null`). */
    onNew: (category: string | null) => void;
    onOrganize: () => void;
}) {
    const { collective, can_manage: manages } = entry;
    const { folded, toggle } = useFolded();
    const archived = entry.channels.filter((channel) => channel.is_archived);
    const row = (channel: Channel) => {
        const active = channel.id === activeId;
        const unread = channel.is_archived ? 0 : channel.unread_count;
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
    };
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
                <div className="space-y-3">
                    {sectionsOf(entry).filter((section) => section.id === null || section.channels.length > 0 || manages).map(({ id, name, channels }) => {
                        const isFolded = id !== null && folded.includes(id);
                        // Repliée, une catégorie montre encore le salon ouvert et ceux qui ont du nouveau.
                        const shown = isFolded ? channels.filter((channel) => channel.id === activeId || channel.unread_count > 0) : channels;
                        return (
                            <section key={id ?? "top"} aria-label={name}>
                                <div className="flex items-center justify-between gap-1 px-2">
                                    <h3 className="min-w-0 flex-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                                        {id === null ? name : (
                                            <button type="button" onClick={() => toggle(id)} aria-expanded={!isFolded}
                                                className="-ml-1 flex w-full items-center gap-1 rounded py-1 text-left tracking-wide uppercase hover:text-slate-900 pointer-coarse:py-2.5">
                                                <ChevronDown className={`size-3 shrink-0 transition-transform motion-reduce:transition-none ${isFolded ? "-rotate-90" : ""}`} aria-hidden="true" />
                                                <span className="truncate">{name}</span>
                                            </button>
                                        )}
                                    </h3>
                                    {manages && (
                                        <span className="flex shrink-0 items-center gap-1 pointer-coarse:gap-4">
                                            {id === null && (
                                                <button type="button" onClick={onOrganize} title="Organiser les salons" aria-label="Organiser les salons" className="touch-target rounded p-1 text-slate-700 hover:bg-slate-200/70">
                                                    <ListTree className="size-3.5" aria-hidden="true" />
                                                </button>
                                            )}
                                            <button type="button" onClick={() => onNew(id)} title="Créer un salon" aria-label={id === null ? "Créer un salon" : `Créer un salon dans ${name}`} className="touch-target rounded p-1 text-slate-700 hover:bg-slate-200/70">
                                                <Plus className="size-3.5" aria-hidden="true" />
                                            </button>
                                        </span>
                                    )}
                                </div>
                                {shown.length > 0 && <ul className="mt-1 space-y-0.5">{shown.map(row)}</ul>}
                            </section>
                        );
                    })}
                    {archived.length > 0 && (
                        <details open={archived.some((channel) => channel.id === activeId) || undefined}>
                            <summary className="cursor-pointer rounded px-2 py-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase hover:text-slate-900 pointer-coarse:py-2.5">Salons archivés ({archived.length})</summary>
                            <ul className="mt-1 space-y-0.5">{archived.map(row)}</ul>
                        </details>
                    )}
                </div>
            </div>
        </aside>
    );
}

"use client";

import { useState } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { Pin, Plus, Search, Users, X } from "lucide-react";

import { Skeleton } from "@/components/shared/skeletons";
import { badgeLabel } from "@/features/notifications/constants";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { conversationsQuery } from "../queries";
import { shortDate } from "../thread";
import type { Conversation, MessagePreview } from "../types";
import { ConversationAvatar, titleOf } from "./ConversationAvatar";
import { useSettled } from "./NewConversationDialog";

const NOTES = { deleted: "Message supprimé", hidden: "Message masqué par la modération", blocked: "Message d'un membre bloqué", removed: "Message retiré par l'équipe du collectif" } as const;

/** Texte d'un aperçu, y compris quand le message n'est plus lisible. */
export function previewText(message: MessagePreview): string {
    return message.status === "active" ? message.excerpt : NOTES[message.status];
}

/** Dernière ligne d'une conversation : qui parle, puis l'aperçu. */
function lastLine({ kind, last_message: last }: Conversation): string {
    if (!last) return "";
    if (last.kind === "event") return `${last.author_name} ${last.excerpt}`;
    const speaker = last.is_mine ? "Vous : " : kind !== "direct" ? `${last.author_name.split(" ")[0]} : ` : "";
    return speaker + previewText(last);
}

export interface ConversationActions {
    onPin: (conversation: Conversation) => void;
    onHide: (conversation: Conversation) => void;
}

/** Colonne de gauche : mes conversations, épinglées puis récentes. */
export function ConversationList({ activeId, onSelect, onNew, onNewGroup, onPin, onHide }: ConversationActions & {
    activeId: string | null;
    onSelect: (id: string) => void;
    onNew: () => void;
    onNewGroup: () => void;
}) {
    const [search, setSearch] = useState("");
    const settled = useSettled(search.trim());
    const query = useInfiniteQuery({ ...conversationsQuery(settled), placeholderData: keepPreviousData });
    const conversations = flattenPages(query.data?.pages);
    const pinned = conversations.filter((c) => c.is_pinned);
    const recent = conversations.filter((c) => !c.is_pinned);

    const section = (title: string, items: Conversation[]) => items.length > 0 && (
        <section aria-label={title}>
            <h3 className="px-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
            <ul className="mt-1 space-y-0.5">
                {items.map((c) => (
                    <Row key={c.id} conversation={c} active={c.id === activeId} onSelect={onSelect} onPin={onPin} onHide={onHide} />
                ))}
            </ul>
        </section>
    );

    return (
        <aside aria-label="Conversations privées" className="flex min-h-0 w-full flex-1 flex-col border-r border-slate-200 bg-slate-50">
            <div className="border-b border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-900">Messages privés</h2>
                    <span className="flex items-center gap-1 pointer-coarse:gap-3">
                        <button type="button" onClick={onNew} title="Nouveau message" aria-label="Nouveau message"
                            className="touch-target rounded-md p-1.5 text-slate-700 hover:bg-slate-200/70">
                            <Plus className="size-4" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={onNewGroup} title="Créer un groupe" aria-label="Créer un groupe"
                            className="touch-target rounded-md p-1.5 text-slate-700 hover:bg-slate-200/70">
                            <Users className="size-4" aria-hidden="true" />
                        </button>
                    </span>
                </div>
                <div className="relative mt-2.5">
                    <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} maxLength={80}
                        placeholder="Rechercher…" aria-label="Rechercher une conversation"
                        className="w-full rounded-lg border border-slate-200 bg-slate-100 py-1.5 pr-2.5 pl-8 text-xs placeholder:text-slate-500 focus:border-blue-500 focus:outline-none max-md:py-2 max-md:text-base" />
                </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
                {query.isPending ? (
                    <div className="space-y-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
                ) : query.isError && conversations.length === 0 ? (
                    <p role="alert" className="px-2 py-6 text-center text-xs text-slate-600">{getErrorMessage(query.error)}</p>
                ) : conversations.length === 0 ? (
                    <div className="px-3 py-8 text-center">
                        <p className="text-xs text-slate-500">{settled ? "Aucune conversation trouvée." : "Vous n'avez pas encore de conversation."}</p>
                        {!settled && (
                            <button type="button" onClick={onNew} className="mt-3 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                Écrire à un membre
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {section("Épinglées", pinned)}
                        {section("Conversations récentes", recent)}
                        {query.hasNextPage && (
                            <button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
                                className="w-full rounded-lg py-2 text-xs font-semibold text-blue-700 hover:bg-slate-100">Afficher plus</button>
                        )}
                    </>
                )}
            </div>
        </aside>
    );
}

function Row({ conversation, active, onSelect, onPin, onHide }: ConversationActions & {
    conversation: Conversation; active: boolean; onSelect: (id: string) => void;
}) {
    const { unread_count: unread, is_pinned: pinned } = conversation;
    const name = titleOf(conversation);
    return (
        <li className={`group relative rounded-lg transition-colors ${active ? "bg-blue-50" : "hover:bg-slate-100"}`}>
            <button type="button" onClick={() => onSelect(conversation.id)} aria-current={active ? "true" : undefined}
                className="flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
                <ConversationAvatar conversation={conversation} />
                <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm ${unread ? "font-bold" : "font-semibold"} ${active ? "text-blue-800" : "text-slate-900"}`}>{name}</span>
                        {conversation.last_message_at && (
                            <time dateTime={conversation.last_message_at} className="shrink-0 text-[11px] text-slate-500">{shortDate(conversation.last_message_at)}</time>
                        )}
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className={`truncate text-xs ${unread ? "font-semibold text-slate-900" : "text-slate-500"}`}>
                            {lastLine(conversation)}
                        </span>
                        {unread > 0 && (
                            <span className="shrink-0 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] leading-none font-bold text-white tabular-nums">
                                {badgeLabel(unread)}<span className="sr-only"> non lu{unread > 1 ? "s" : ""}</span>
                            </span>
                        )}
                    </span>
                </span>
            </button>
            {/* Sur écran tactile, ces actions sont dans le menu « … » de la conversation. */}
            <span className="absolute top-1.5 right-1.5 flex rounded-md bg-white opacity-0 shadow-sm ring-1 ring-slate-200 transition-opacity group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:hidden">
                <button type="button" onClick={() => onPin(conversation)} title={pinned ? "Désépingler" : "Épingler"}
                    aria-label={`${pinned ? "Désépingler" : "Épingler"} la conversation avec ${name}`}
                    className={`rounded p-1 hover:bg-slate-100 ${pinned ? "text-amber-600" : "text-slate-500"}`}>
                    <Pin className="size-3" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => onHide(conversation)} title="Retirer de la liste"
                    aria-label={`Retirer de la liste la conversation avec ${name}`} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
                    <X className="size-3" aria-hidden="true" />
                </button>
            </span>
        </li>
    );
}

"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Archive, ArchiveRestore, ArrowDown, Ban, Edit2, ExternalLink, EyeOff, Flag, Loader2, Menu, MoreVertical, Pin, PinOff, Trash2, UserRound, Users } from "lucide-react";

import { Skeleton } from "@/components/shared/skeletons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { useSafety } from "@/features/moderation";
import { getErrorMessage } from "@/lib/api/errors";

import { dayLabel, followsPrevious, sameDay } from "../thread";
import type { ConversationDetail, Message } from "../types";
import { useThread } from "../use-thread";
import type { ConversationActions } from "./ConversationList";
import { ChannelMembers } from "./ChannelMembers";
import { Composer } from "./Composer";
import { AskQuestionDrawer } from "./AskQuestionDrawer";
import { ConversationAvatar, LINKED, titleOf } from "./ConversationAvatar";
import { GroupDialog } from "./GroupDialogs";
import { MessageRow } from "./MessageRow";
import { MessageText } from "./MessageText";
import { PinnedMessages } from "./PinnedMessages";

const NEAR_BOTTOM = 80;

/** Conversation ouverte : en-tête, fil et zone de rédaction. */
export function Thread({ conversation, draft, onDraft, onMenu, onLeave, onPin, onHide, onEditChannel, onArchiveChannel, onDeleteChannel }: ConversationActions & {
    conversation: ConversationDetail;
    draft: string;
    onDraft: (text: string) => void;
    /** Ouvre le tiroir des conversations (petit écran). */
    onMenu: () => void;
    /** La conversation n'est plus à lire : bloquée ou quittée. */
    onLeave: () => void;
    onEditChannel: () => void;
    onArchiveChannel: () => void;
    onDeleteChannel: () => void;
}) {
    const { other, channel, linked, writing_block: blocked, is_pinned: pinned } = conversation;
    const isGroup = conversation.kind === "group";
    const about = linked && LINKED[linked.kind];
    const name = titleOf(conversation);
    const { report, block } = useSafety();
    const { history, messages, pending, send, retry, discard, edit, remove, react, ask, pin, markRead } = useThread(conversation);
    const [replyTo, setReplyTo] = useState<Message | null>(null);
    const [asking, setAsking] = useState<Message | null>(null);
    const [files, setFiles] = useState<File[]>([]);
    const [panel, setPanel] = useState<"pins" | "group" | "members" | null>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const [atBottom, setAtBottom] = useState(true);
    const [visible, setVisible] = useState(true);
    const newest = messages[0];
    const latestReceived = messages.find((message) => !message.is_mine && message.kind === "text");

    useEffect(() => {
        const update = () => setVisible(document.visibilityState === "visible");
        update();
        document.addEventListener("visibilitychange", update);
        return () => document.removeEventListener("visibilitychange", update);
    }, []);

    // Lu seulement si le bas du fil est réellement à l'écran.
    useEffect(() => {
        if (newest && !newest.is_mine && atBottom && visible) markRead(newest);
    }, [newest, atBottom, visible, markRead]);

    // Le fil est posé à l'envers (flex-col-reverse) : 0 est le bas, et il y reste quand un message arrive.
    const toBottom = () => scroller.current?.scrollTo({ top: 0 });
    // Repère du dernier message reçu quand on quitte le bas : au-delà, il y a du nouveau.
    const [seen, setSeen] = useState<string | undefined>(undefined);
    const onScroll = () => {
        const bottom = Math.abs(scroller.current?.scrollTop ?? 0) < NEAR_BOTTOM;
        if (atBottom && !bottom) setSeen(latestReceived?.id);
        setAtBottom(bottom);
    };

    const ordered = [...messages].reverse();

    const readOnly = Boolean(channel?.is_archived || channel?.collective.is_archived);
    const members = `${conversation.members_count} ${channel ? "membre" : "personne"}${conversation.members_count > 1 ? "s" : ""}`;
    const [heading, readers] = channel
        ? [`Bienvenue dans « ${name} »`, `Tous les membres de ${channel.collective.name} peuvent lire ce salon.`]
        : about ? [name, about.readers]
        : isGroup ? [name, "Seules les personnes du groupe peuvent lire cette conversation."]
        : [`Votre échange avec ${name}`, "Seuls vous deux pouvez lire cette conversation."];

    return (
        <>
        <section aria-label={channel ? `Salon ${name}` : linked ? `Discussion ${name}` : isGroup ? `Groupe ${name}` : `Conversation avec ${name}`} className="flex h-full min-w-0 flex-1 flex-col bg-white">
            <ThreadHeader onMenu={onMenu}>
                <ConversationAvatar conversation={conversation} size="sm" />
                <div className="min-w-0 flex-1">
                    <h1 className="truncate font-display text-sm font-bold text-slate-900">
                        {other ? <Link href={`/profile/${other.username}`} className="hover:text-blue-700">{name}</Link> : name}
                    </h1>
                    {(isGroup || about) && (
                        <button type="button" onClick={() => setPanel("group")} className="block max-w-full truncate text-xs text-slate-500 hover:text-blue-700 hover:underline">
                            {about && `${about.label} · `}{members}
                        </button>
                    )}
                    {channel && <p className="truncate text-xs text-slate-500">{channel.is_archived && "Archivé · "}{channel.topic || channel.collective.name}</p>}
                    {other && <p className="truncate text-xs text-slate-500">{other.headline || `@${other.username}`}</p>}
                </div>
                <button type="button" onClick={() => setPanel(panel === "pins" ? null : "pins")} aria-expanded={panel === "pins"} title="Messages épinglés" aria-label="Messages épinglés"
                    className={`touch-target rounded-lg p-1.5 hover:bg-slate-100 pointer-coarse:mr-1 ${panel === "pins" ? "bg-blue-50 text-blue-800" : "text-slate-700"}`}>
                    <Pin className="size-4" aria-hidden="true" />
                </button>
                {channel && (
                    <button type="button" onClick={() => setPanel(panel === "members" ? null : "members")} aria-expanded={panel === "members"} title={members} aria-label={`Membres du collectif (${conversation.members_count})`}
                        className={`touch-target rounded-lg p-1.5 hover:bg-slate-100 pointer-coarse:mr-1 ${panel === "members" ? "bg-blue-50 text-blue-800" : "text-slate-700"}`}>
                        <Users className="size-4" aria-hidden="true" />
                    </button>
                )}
                <DropdownMenu>
                    <DropdownMenuTrigger aria-label="Options de la conversation"
                        className="touch-target rounded-lg p-1.5 text-slate-700 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500/40">
                        <MoreVertical className="size-4" aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {other && <DropdownMenuItem render={<Link href={`/profile/${other.username}`} />}><UserRound /> Voir le profil</DropdownMenuItem>}
                        {linked && about && <DropdownMenuItem render={<Link href={linked.url} />}><ExternalLink /> {about.page}</DropdownMenuItem>}
                        {linked && <DropdownMenuItem onClick={() => setPanel("group")}><Users /> Participants</DropdownMenuItem>}
                        {isGroup && <DropdownMenuItem onClick={() => setPanel("group")}><Users /> {conversation.is_admin ? "Gérer le groupe" : "Membres du groupe"}</DropdownMenuItem>}
                        {channel && (
                            <>
                                <DropdownMenuItem render={<Link href={`/community/${channel.collective.slug}`} />}><ExternalLink /> Page du collectif</DropdownMenuItem>
                                {conversation.can_manage && !channel.is_archived && <DropdownMenuItem onClick={onEditChannel}><Edit2 /> Modifier le salon</DropdownMenuItem>}
                                {conversation.can_manage && !channel.is_default && <DropdownMenuItem onClick={onArchiveChannel}>{channel.is_archived ? <ArchiveRestore /> : <Archive />} {channel.is_archived ? "Rouvrir" : "Archiver"} le salon</DropdownMenuItem>}
                                {conversation.can_delete && <DropdownMenuItem variant="destructive" onClick={onDeleteChannel}><Trash2 /> Supprimer le salon</DropdownMenuItem>}
                            </>
                        )}
                        {!channel && <DropdownMenuItem onClick={() => onPin(conversation)}>{pinned ? <PinOff /> : <Pin />} {pinned ? "Désépingler" : "Épingler"} la conversation</DropdownMenuItem>}
                        {!channel && <DropdownMenuItem onClick={() => onHide(conversation)}><EyeOff /> Retirer de la liste</DropdownMenuItem>}
                        {other && (
                            <>
                                <DropdownMenuItem onClick={() => report({ type: "member", id: other.id, author: other })}><Flag /> Signaler ce profil</DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onClick={() => void block(other).then((done) => { if (done) onLeave(); })}>
                                    <Ban /> Bloquer {name}
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </ThreadHeader>
            {panel === "pins" && (
                <PinnedMessages conversationId={conversation.id} onClose={() => setPanel(null)}
                    onUnpin={conversation.can_pin ? (message) => void pin(message, false).catch((error) => toast.add({ title: "Action impossible", description: getErrorMessage(error), type: "error" })) : undefined} />
            )}
            {panel === "group" && <GroupDialog key={`${conversation.name}-${conversation.tone}`} group={conversation} onClose={() => setPanel(null)} onLeft={onLeave} />}

            <div className="relative min-h-0 flex-1">
                <div ref={scroller} onScroll={onScroll} tabIndex={0} role="region" aria-label="Messages"
                    className="flex h-full flex-col-reverse overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
                    <div className="px-4 py-4 max-sm:px-3">
                        {history.isPending ? <ThreadSkeleton /> : history.isError && messages.length === 0 ? (
                            <div role="alert" className="py-12 text-center">
                                <p className="text-sm text-slate-600">{getErrorMessage(history.error)}</p>
                                <button type="button" onClick={() => void history.refetch()} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">Réessayer</button>
                            </div>
                        ) : (
                            <>
                                {history.hasNextPage ? (
                                    <div className="pb-3 text-center">
                                        <button type="button" onClick={() => void history.fetchNextPage()} disabled={history.isFetchingNextPage}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-slate-50 disabled:opacity-60">
                                            {history.isFetchingNextPage && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />} Messages précédents
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mb-3 border-b border-slate-200 pb-4">
                                        <ConversationAvatar conversation={conversation} size="lg" />
                                        <h2 className="mt-3 font-display text-lg font-bold text-slate-900">{heading}</h2>
                                        {channel?.topic && <p className="mt-1 text-sm text-slate-700">{channel.topic}</p>}
                                        <p className="mt-1 text-xs text-slate-500">{readers} Si un message est signalé, l&apos;équipe de modération voit ce message uniquement.</p>
                                    </div>
                                )}
                                {ordered.map((message, i) => {
                                    const previous = ordered[i - 1];
                                    return (
                                        <Fragment key={message.id}>
                                            {(!previous || !sameDay(previous.created_at, message.created_at)) && <DaySeparator iso={message.created_at} />}
                                            <MessageRow message={message} compact={followsPrevious(message, previous)} canReply={!blocked}
                                                canAsk={!readOnly && (message.is_mine || channel?.collective.has_public_questions === false)} onAsk={() => setAsking(message)}
                                                canPin={conversation.can_pin} canModerate={conversation.can_moderate} readOnly={readOnly}
                                                onReply={() => setReplyTo(message)} onReact={(emoji) => react(message, emoji)} onPin={(on) => pin(message, on)} onEdit={(content) => edit(message, content)}
                                                onRemove={async () => { await remove(message); if (replyTo?.id === message.id) setReplyTo(null); }} />
                                        </Fragment>
                                    );
                                })}
                                {pending.map((item) => (
                                    <div key={item.key} className="mt-2 pl-13 max-sm:pr-1 sm:pl-16">
                                        <div className={item.error ? "" : "opacity-60"}>{item.content && <MessageText text={item.content} />}
                                            {item.files.length > 0 && <p className="text-xs wrap-anywhere text-slate-600">{item.files.map((file) => file.name).join(", ")}</p>}</div>
                                        {item.error ? (
                                            <p role="alert" className="mt-1 flex flex-wrap gap-x-3 text-xs text-rose-700">
                                                <span>Non envoyé : {item.error}</span>
                                                <button type="button" onClick={() => retry(item)} className="font-semibold underline">Réessayer</button>
                                                <button type="button" onClick={() => discard(item.key)} className="font-semibold underline">Abandonner</button>
                                            </p>
                                        ) : <p className="text-[11px] text-slate-500">Envoi…</p>}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
                {!atBottom && (
                    <button type="button" onClick={toBottom}
                        className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-md hover:bg-slate-50">
                        <ArrowDown className="size-3.5" aria-hidden="true" /> {latestReceived?.id !== seen ? "Nouveau message" : "Derniers messages"}
                    </button>
                )}
                {/* Annonce les messages reçus aux lecteurs d'écran, sans relire tout le fil. */}
                <p className="sr-only" aria-live="polite">{newest && !newest.is_mine && newest.kind === "text" && newest.status === "active" ? `${newest.author.display_name} : ${newest.content.slice(0, 200) || "fichier joint"}` : ""}</p>
            </div>

            {blocked ? (
                <p className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm text-slate-600">{blocked}</p>
            ) : (
                <Composer key={replyTo?.id ?? "new"} conversationId={conversation.id} canMention={conversation.kind !== "direct"} name={name} draft={draft} onDraft={onDraft} replyTo={replyTo} onCancelReply={() => setReplyTo(null)}
                    files={files} onFiles={setFiles} canAttach={conversation.can_attach}
                    onSend={(content) => { send(content, replyTo, files); onDraft(""); setFiles([]); setReplyTo(null); toBottom(); }} />
            )}
        </section>
        {asking && <AskQuestionDrawer message={asking} channel={channel} onAsk={(data) => ask(asking, data)} onClose={() => setAsking(null)} />}
        {channel && panel === "members" && <ChannelMembers slug={channel.collective.slug} onClose={() => setPanel(null)} />}
        </>
    );
}

export function ThreadHeader({ onMenu, children }: { onMenu: () => void; children?: ReactNode }) {
    return (
        <header className="flex min-h-14 shrink-0 items-center gap-3 border-b border-slate-200 px-4 py-2.5 max-sm:px-3">
            <button type="button" onClick={onMenu} aria-label="Ouvrir les conversations et les salons" className="touch-target -ml-1 rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 lg:hidden">
                <Menu className="size-5" aria-hidden="true" />
            </button>
            {children}
        </header>
    );
}

function DaySeparator({ iso }: { iso: string }) {
    return (
        <div className="my-3 flex items-center gap-3 text-[11px] font-semibold text-slate-500">
            <span className="h-px flex-1 bg-slate-200" /><span className="first-letter:uppercase">{dayLabel(iso)}</span><span className="h-px flex-1 bg-slate-200" />
        </div>
    );
}

export function ThreadSkeleton() {
    return (
        <div role="status" aria-label="Chargement des messages" className="space-y-5 p-1">
            {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-32" /><Skeleton className={i % 2 ? "h-3 w-2/3" : "h-3 w-11/12"} /></div>
                </div>
            ))}
        </div>
    );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Edit2, CircleHelp, Flag, MoreHorizontal, Pin, PinOff, Reply, Smile, Trash2 } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { useSafety } from "@/features/moderation";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { clock } from "../thread";
import type { Message } from "../types";
import { Attachments } from "./Attachments";
import { previewText } from "./ConversationList";
import { MessageText } from "./MessageText";

/** Réactions acceptées par le serveur, comme pour les commentaires du site. */
const REACTIONS = ["👍", "❤️", "🎉", "😄", "👀", "🚀"];

const NOTICES = { deleted: "Message supprimé", hidden: "Message masqué par la modération", blocked: "Message d'un membre que vous avez bloqué", removed: "Message retiré par l'équipe du collectif" } as const;

/** Un message du fil. `compact` : suite du message précédent, sans photo ni nom. */
export function MessageRow({ message, compact, canReply, canPin, canModerate, canAsk, readOnly, onReply, onAsk, onEdit, onRemove, onReact, onPin }: {
    message: Message;
    compact: boolean;
    canReply: boolean;
    /** Ce message peut devenir une question. */
    canAsk: boolean;
    onAsk: () => void;
    onReply: () => void;
    onEdit: (content: string) => Promise<void>;
    /** Épingler pour tout le monde. */
    canPin: boolean;
    /** Retirer les messages des autres (équipe d'un collectif). */
    canModerate: boolean;
    /** Collectif archivé : ni réaction ni modification. */
    readOnly: boolean;
    onRemove: () => Promise<void>;
    onReact: (emoji: string) => Promise<void>;
    onPin: (pinned: boolean) => Promise<void>;
}) {
    const confirm = useConfirm();
    const { report } = useSafety();
    const [draft, setDraft] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [picking, setPicking] = useState(false);
    const { author, is_mine: mine, reply_to: quoted } = message;
    const active = message.status === "active";

    const run = async (action: () => Promise<void>, title: string) => {
        setBusy(true);
        try {
            await action();
            return true;
        } catch (error) {
            toast.add({ title, description: getErrorMessage(error), type: "error" });
            return false;
        } finally {
            setBusy(false);
        }
    };
    const save = async () => {
        const content = draft?.trim();
        if (content === undefined || busy || (!content && message.attachments.length === 0)) return;
        if (content === message.content || await run(() => onEdit(content), "Modification impossible")) setDraft(null);
    };
    const remove = async () => {
        const ok = await confirm({
            title: mine ? "Supprimer ce message ?" : `Retirer le message de ${author.display_name} ?`,
            description: "Son contenu sera effacé pour toute la conversation.",
            confirmLabel: mine ? "Supprimer" : "Retirer", destructive: true,
        });
        if (ok) await run(onRemove, "Suppression impossible");
    };
    const react = (emoji: string) => { setPicking(false); void run(() => onReact(emoji), "Réaction impossible"); };
    const togglePin = () => void run(() => onPin(!message.is_pinned), "Action impossible");
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            toast.add({ title: "Message copié", type: "success" });
        } catch {
            toast.add({ title: "Copie impossible", type: "error" });
        }
    };
    const action = "rounded-md p-1.5 text-slate-700 hover:bg-slate-100 pointer-coarse:hidden";

    if (message.kind === "event") {
        return <p className="my-2 text-center text-xs wrap-anywhere text-slate-500"><strong className="font-semibold text-slate-700">{author.display_name}</strong> {message.content} · {clock(message.created_at)}</p>;
    }

    return (
        <article aria-label={`Message de ${mine ? "vous" : author.display_name}, ${clock(message.created_at)}`}
            className={`group relative rounded-xl px-3 transition-colors hover:bg-slate-50 max-sm:px-1 ${compact ? "py-0.5" : "mt-2 py-1.5"}`}>
            {quoted && active && (
                <div className="mb-1 flex items-center gap-2 pl-13 text-xs text-slate-500">
                    <Reply className="size-3 shrink-0 rotate-180 text-blue-700" aria-hidden="true" />
                    <span className="shrink-0 font-semibold text-blue-700">{quoted.is_mine ? "Vous" : quoted.author_name}</span>
                    <span className={`truncate ${quoted.status === "active" ? "" : "italic"}`}>{previewText(quoted)}</span>
                </div>
            )}
            <div className="flex items-start gap-3">
                <div className="w-10 shrink-0">
                    {!compact && (
                        <Link href={mine ? "/profile" : `/profile/${author.username}`} tabIndex={-1} aria-hidden="true">
                            <ProfileAvatar name={author.display_name} src={author.avatar} />
                        </Link>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    {!compact && (
                        <p className="flex flex-wrap items-baseline gap-x-2 pr-8 pointer-coarse:pr-20">
                            <Link href={mine ? "/profile" : `/profile/${author.username}`} className="font-display text-sm font-semibold text-slate-900 hover:text-blue-700">{author.display_name}</Link>
                            <time dateTime={message.created_at} className="text-[11px] text-slate-500">{clock(message.created_at)}</time>
                        </p>
                    )}
                    {!active ? (
                        <p className="mt-0.5 text-sm text-slate-500 italic">
                            {message.status === "deleted" && mine ? "Vous avez supprimé ce message" : NOTICES[message.status as keyof typeof NOTICES]}
                        </p>
                    ) : draft === null ? (
                        <>
                            {message.content && <MessageText text={message.content} mentions={message.mentions} />}
                            {message.attachments.length > 0 && <Attachments items={message.attachments} />}
                            {message.question && (
                                <Link href={`/community/questions/${message.question.id}`}
                                    className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                                    <CircleHelp className="size-3.5 shrink-0" aria-hidden="true" /> <span className="truncate">Question : {message.question.title}</span>
                                </Link>
                            )}
                            {(message.edited_at || message.is_pinned) && (
                                <p className="flex items-center gap-2 text-[11px] text-slate-500">
                                    {message.edited_at && <span>(modifié)</span>}
                                    {message.is_pinned && <span className="inline-flex items-center gap-1 font-semibold text-amber-700"><Pin className="size-2.5" aria-hidden="true" /> Épinglé</span>}
                                </p>
                            )}
                            {message.reactions.length > 0 && (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    {message.reactions.map((reaction) => (
                                        <button key={reaction.emoji} type="button" onClick={() => react(reaction.emoji)} disabled={busy || readOnly} aria-pressed={reaction.reacted}
                                            aria-label={`${reaction.emoji} : ${reaction.count} réaction${reaction.count > 1 ? "s" : ""}`}
                                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs tabular-nums ${reaction.reacted ? "border-blue-300 bg-blue-50 text-blue-800" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"}`}>
                                            <span aria-hidden="true">{reaction.emoji}</span> {reaction.count}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="mt-1 space-y-2">
                            <textarea autoFocus value={draft} maxLength={4000} onChange={(e) => setDraft(e.target.value)} aria-label="Modifier le message"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void save(); }
                                    if (e.key === "Escape") setDraft(null);
                                }}
                                className="field-sizing-content max-h-48 w-full resize-none rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none max-md:text-base" />
                            <div className="flex items-center gap-3 text-xs">
                                <button type="submit" disabled={busy || (!draft.trim() && message.attachments.length === 0)} className="rounded-md bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Enregistrer</button>
                                <button type="button" onClick={() => setDraft(null)} className="text-slate-600 hover:text-slate-900">Annuler</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {active && draft === null && (
                <div className="absolute -top-2 right-3 z-10 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5 opacity-0 shadow-md transition-opacity group-hover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:top-0 pointer-coarse:right-0 pointer-coarse:border-transparent pointer-coarse:bg-transparent pointer-coarse:opacity-100 pointer-coarse:shadow-none">
                    {!readOnly && <Popover open={picking} onOpenChange={setPicking}>
                        <PopoverTrigger aria-label="Réagir à ce message" title="Réagir" disabled={busy}
                            className="touch-target rounded-md p-1.5 text-slate-700 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500/40 pointer-coarse:mr-3">
                            <Smile className="size-3.5" aria-hidden="true" />
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-auto flex-row gap-1 p-1.5">
                            {REACTIONS.map((emoji) => (
                                <button key={emoji} type="button" onClick={() => react(emoji)} aria-label={`Réagir avec ${emoji}`} className="rounded-md p-1.5 text-lg leading-none hover:bg-slate-100">{emoji}</button>
                            ))}
                        </PopoverContent>
                    </Popover>}
                    {canReply && (
                        <button type="button" onClick={onReply} title="Répondre" aria-label="Répondre à ce message" className={action}>
                            <Reply className="size-3.5" aria-hidden="true" />
                        </button>
                    )}
                    {mine && !readOnly && (
                        <button type="button" onClick={() => setDraft(message.content)} title="Modifier" aria-label="Modifier ce message" className={action}>
                            <Edit2 className="size-3.5" aria-hidden="true" />
                        </button>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger aria-label="Plus d'actions sur ce message" disabled={busy}
                            className="touch-target rounded-md p-1.5 text-slate-600 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500/40">
                            <MoreHorizontal className="size-3.5" aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {canReply && <DropdownMenuItem onClick={onReply}><Reply /> Répondre</DropdownMenuItem>}
                            {canPin && <DropdownMenuItem onClick={togglePin}>{message.is_pinned ? <PinOff /> : <Pin />} {message.is_pinned ? "Désépingler" : "Épingler"}</DropdownMenuItem>}
                            {canAsk && message.content && !message.question && <DropdownMenuItem onClick={onAsk}><CircleHelp /> Transformer en question</DropdownMenuItem>}
                            {message.content && <DropdownMenuItem onClick={() => void copy()}><Copy /> Copier le texte</DropdownMenuItem>}
                            {mine ? (
                                <>
                                    {!readOnly && <DropdownMenuItem onClick={() => setDraft(message.content)}><Edit2 /> Modifier</DropdownMenuItem>}
                                    <DropdownMenuItem variant="destructive" onClick={() => void remove()}><Trash2 /> Supprimer</DropdownMenuItem>
                                </>
                            ) : (
                                <>
                                    <DropdownMenuItem onClick={() => report({ type: "message", id: message.id, author })}><Flag /> Signaler ce message</DropdownMenuItem>
                                    {canModerate && <DropdownMenuItem variant="destructive" onClick={() => void remove()}><Trash2 /> Retirer ce message</DropdownMenuItem>}
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}
        </article>
    );
}

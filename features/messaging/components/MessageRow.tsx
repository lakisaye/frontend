"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Edit2, Flag, MoreHorizontal, Reply, Trash2 } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { useSafety } from "@/features/moderation";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { clock, splitLinks } from "../thread";
import type { Message } from "../types";
import { previewText } from "./ConversationList";

/** Texte d'un message : retours à la ligne gardés, adresses http(s) cliquables. */
export function MessageText({ text }: { text: string }) {
    return (
        <p className="mt-0.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-slate-700">
            {splitLinks(text).map((part, i) => part.href
                ? <a key={i} href={part.href} target="_blank" rel="noopener noreferrer nofollow" className="text-blue-700 underline underline-offset-2 hover:text-blue-800">{part.text}</a>
                : part.text)}
        </p>
    );
}

/** Un message du fil. `compact` : suite du message précédent, sans photo ni nom. */
export function MessageRow({ message, compact, canReply, onReply, onEdit, onRemove }: {
    message: Message;
    compact: boolean;
    canReply: boolean;
    onReply: () => void;
    onEdit: (content: string) => Promise<void>;
    onRemove: () => Promise<void>;
}) {
    const confirm = useConfirm();
    const { report } = useSafety();
    const [draft, setDraft] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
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
        if (!content || busy) return;
        if (content === message.content || await run(() => onEdit(content), "Modification impossible")) setDraft(null);
    };
    const remove = async () => {
        const ok = await confirm({
            title: "Supprimer ce message ?", description: "Son texte sera effacé pour vous et pour votre correspondant.",
            confirmLabel: "Supprimer", destructive: true,
        });
        if (ok) await run(onRemove, "Suppression impossible");
    };
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            toast.add({ title: "Message copié", type: "success" });
        } catch {
            toast.add({ title: "Copie impossible", type: "error" });
        }
    };
    const action = "rounded-md p-1.5 text-slate-700 hover:bg-slate-100 pointer-coarse:hidden";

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
                        <p className="flex flex-wrap items-baseline gap-x-2 pr-8">
                            <Link href={mine ? "/profile" : `/profile/${author.username}`} className="font-display text-sm font-semibold text-slate-900 hover:text-blue-700">{author.display_name}</Link>
                            <time dateTime={message.created_at} className="text-[11px] text-slate-500">{clock(message.created_at)}</time>
                        </p>
                    )}
                    {!active ? (
                        <p className="mt-0.5 text-sm text-slate-500 italic">
                            {message.status === "deleted" ? (mine ? "Vous avez supprimé ce message" : "Message supprimé") : "Message masqué par la modération"}
                        </p>
                    ) : draft === null ? (
                        <>
                            <MessageText text={message.content} />
                            {message.edited_at && <span className="text-[11px] text-slate-500">(modifié)</span>}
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
                                <button type="submit" disabled={busy || !draft.trim()} className="rounded-md bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Enregistrer</button>
                                <button type="button" onClick={() => setDraft(null)} className="text-slate-600 hover:text-slate-900">Annuler</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {active && draft === null && (
                <div className="absolute -top-2 right-3 z-10 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5 opacity-0 shadow-md transition-opacity group-hover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:top-0 pointer-coarse:right-0 pointer-coarse:border-transparent pointer-coarse:bg-transparent pointer-coarse:opacity-100 pointer-coarse:shadow-none">
                    {canReply && (
                        <button type="button" onClick={onReply} title="Répondre" aria-label="Répondre à ce message" className={action}>
                            <Reply className="size-3.5" aria-hidden="true" />
                        </button>
                    )}
                    {mine && (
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
                            <DropdownMenuItem onClick={() => void copy()}><Copy /> Copier le texte</DropdownMenuItem>
                            {mine ? (
                                <>
                                    <DropdownMenuItem onClick={() => setDraft(message.content)}><Edit2 /> Modifier</DropdownMenuItem>
                                    <DropdownMenuItem variant="destructive" onClick={() => void remove()}><Trash2 /> Supprimer</DropdownMenuItem>
                                </>
                            ) : (
                                <DropdownMenuItem onClick={() => report({ type: "message", id: message.id, author })}><Flag /> Signaler ce message</DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}
        </article>
    );
}

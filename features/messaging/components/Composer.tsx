"use client";

import { useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Paperclip, Send, Smile, X } from "lucide-react";

import { useDismissMenus } from "@/components/echanges/useDismissMenus";

import { ACCEPT, MAX_FILE_MB, MAX_FILES, selectFiles } from "../files";
import { peopleQuery } from "../queries";
import { mentionAt } from "../thread";
import type { Correspondent, Message } from "../types";
import { MentionList, mentionOption } from "./MentionList";
import { useSettled } from "./NewConversationDialog";

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🙏", "👏", "🔥", "🚀", "💡", "✅", "👀", "🤔"];
const MAX_LENGTH = 4000;

/** Zone de rédaction. Entrée envoie, Maj + Entrée passe à la ligne, « @ » propose les membres. */
export function Composer({ conversationId, canMention, name, draft, onDraft, replyTo, onCancelReply, files, onFiles, canAttach, onSend }: {
    conversationId: string;
    /** Ailleurs qu'à deux. */
    canMention: boolean;
    name: string;
    draft: string;
    onDraft: (text: string) => void;
    replyTo: Message | null;
    onCancelReply: () => void;
    files: File[];
    onFiles: (files: File[]) => void;
    /** Pas de fichier tant qu'un inconnu n'a pas répondu. */
    canAttach: boolean;
    onSend: (content: string) => void;
}) {
    const input = useRef<HTMLTextAreaElement>(null);
    const [emojis, setEmojis] = useState(false);
    useDismissMenus(emojis, () => setEmojis(false));
    const picker = useRef<HTMLInputElement>(null);
    const [problem, setProblem] = useState<string | null>(null);
    const add = (added: File[]) => {
        const next = selectFiles(files, added);
        onFiles(next.files);
        setProblem(next.problem);
    };
    const ready = Boolean(draft.trim()) || files.length > 0;
    const left = MAX_LENGTH - draft.length;

    const [caret, setCaret] = useState(0);
    const [active, setActive] = useState(0);
    const [dismissed, setDismissed] = useState<number | null>(null);
    const mention = canMention ? mentionAt(draft, caret) : null;
    const wanted = mention && mention.start !== dismissed ? mention.search : "";
    const settled = useSettled(wanted, 200);
    const { data } = useQuery({ ...peopleQuery(conversationId, settled), placeholderData: keepPreviousData });
    // Pas d'anciens résultats : Entrée choisirait la mauvaise personne.
    const people = wanted && settled === wanted && data ? data : [];
    const current = Math.min(active, people.length - 1);
    const choose = (person: Correspondent) => {
        if (!mention) return;
        const start = `${draft.slice(0, mention.start)}@${person.username} `;
        const next = start + draft.slice(caret).replace(/^ /, "");
        if (next.length > MAX_LENGTH) return;
        onDraft(next);
        setCaret(start.length);
        requestAnimationFrame(() => { input.current?.focus(); input.current?.setSelectionRange(start.length, start.length); });
    };

    const submit = () => {
        if (!ready) return;
        setProblem(null);
        onSend(draft.trim());
        input.current?.focus();
    };
    const insert = (emoji: string) => {
        const at = input.current?.selectionStart ?? draft.length;
        onDraft((draft.slice(0, at) + emoji + draft.slice(input.current?.selectionEnd ?? at)).slice(0, MAX_LENGTH));
        setEmojis(false);
        input.current?.focus();
    };

    return (
        <div className="shrink-0 border-t border-slate-200 px-4 pt-3 pb-4 max-sm:px-3 max-sm:pb-3">
            {replyTo && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                    <span className="truncate text-slate-700">
                        Réponse à <strong className="text-slate-900">{replyTo.is_mine ? "vous-même" : replyTo.author.display_name}</strong> : {replyTo.content || replyTo.attachments[0]?.name}
                    </span>
                    <button type="button" onClick={onCancelReply} aria-label="Annuler la réponse" className="touch-target text-slate-500 hover:text-slate-800">
                        <X className="size-3.5" aria-hidden="true" />
                    </button>
                </div>
            )}
            {files.length > 0 && (
                <ul aria-label="Fichiers à envoyer" className="mb-2 flex flex-wrap gap-2">
                    {files.map((file, i) => (
                        <li key={`${file.name}-${i}`} className="flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
                            <Paperclip className="size-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                            <span className="truncate text-slate-900">{file.name}</span>
                            <button type="button" onClick={() => { onFiles(files.filter((_, at) => at !== i)); setProblem(null); }} aria-label={`Retirer ${file.name}`} className="touch-target text-slate-500 hover:text-slate-800">
                                <X className="size-3" aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {problem && <p role="alert" className="mb-2 text-xs wrap-anywhere text-rose-700">{problem}</p>}
            <form onSubmit={(e) => { e.preventDefault(); submit(); }}
                className="relative flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-100 p-2 focus-within:border-blue-500">
                {people.length > 0 && <MentionList id="mentions" people={people} active={current} onChoose={choose} />}
                {canAttach && (
                    <>
                        <button type="button" onClick={() => picker.current?.click()} title={`Joindre des fichiers (${MAX_FILES} au plus, ${MAX_FILE_MB} Mo chacun)`} aria-label="Joindre des fichiers"
                            className="rounded-lg p-2.5 text-slate-500 hover:bg-slate-200/70">
                            <Paperclip className="size-4" aria-hidden="true" />
                        </button>
                        <input ref={picker} type="file" multiple accept={ACCEPT} hidden aria-label="Fichiers à joindre"
                            onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
                    </>
                )}
                <textarea ref={input} rows={1} value={draft} maxLength={MAX_LENGTH} autoFocus={Boolean(replyTo)}
                    onChange={(e) => { onDraft(e.target.value); setCaret(e.target.selectionStart); setActive(0); setDismissed(null); }}
                    onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
                    onBlur={() => setDismissed(mention?.start ?? null)}
                    onPaste={(e) => {
                        // Capture d'écran collée : jointe comme un fichier.
                        const pasted = [...e.clipboardData.files];
                        if (canAttach && pasted.length > 0) { e.preventDefault(); add(pasted); }
                    }}
                    onKeyDown={(e) => {
                        if (people.length > 0 && !e.nativeEvent.isComposing) {
                            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                                e.preventDefault();
                                setActive((current + (e.key === "ArrowDown" ? 1 : people.length - 1)) % people.length);
                                return;
                            }
                            if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") { e.preventDefault(); choose(people[current]); return; }
                            if (e.key === "Escape") { setDismissed(mention?.start ?? null); return; }
                        }
                        // `isComposing` : Entrée valide un accent ou un mot suggéré, elle n'envoie pas.
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
                        if (e.key === "Escape" && replyTo) onCancelReply();
                    }}
                    aria-autocomplete={canMention ? "list" : undefined} aria-controls={people.length > 0 ? "mentions" : undefined}
                    aria-activedescendant={people.length > 0 ? mentionOption(current) : undefined}
                    aria-label={`Message à ${name}`} placeholder="Votre message…"
                    className="field-sizing-content max-h-32 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none max-md:text-base" />
                {left < 300 && <span className="pb-2 text-[11px] text-slate-500 tabular-nums" aria-live="polite">{left}</span>}
                <div className="relative" data-menu>
                    <button type="button" onClick={() => setEmojis((open) => !open)} aria-expanded={emojis} title="Insérer un émoji" aria-label="Insérer un émoji"
                        className="rounded-lg p-2.5 text-slate-500 hover:bg-slate-200/70">
                        <Smile className="size-4" aria-hidden="true" />
                    </button>
                    {emojis && (
                        <div className="absolute right-0 bottom-12 z-30 grid w-56 grid-cols-6 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                            {EMOJIS.map((emoji) => (
                                <button key={emoji} type="button" onClick={() => insert(emoji)} aria-label={`Insérer ${emoji}`}
                                    className="rounded-md p-1.5 text-base hover:bg-slate-100">{emoji}</button>
                            ))}
                        </div>
                    )}
                </div>
                <button type="submit" disabled={!ready} aria-label="Envoyer le message"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-800 disabled:cursor-default disabled:opacity-50">
                    <Send className="size-3.5" aria-hidden="true" /><span className="hidden sm:inline">Envoyer</span>
                </button>
            </form>
        </div>
    );
}

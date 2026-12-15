"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Pencil, Terminal, Trash2 } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { deleteAnswer, updateAnswer, voteAnswer } from "../services/qa-service";
import type { Answer } from "../types";
import { ReputationBadge } from "./Reputation";
import { VoteControl } from "./VoteControl";

/** Réponse : vote à gauche, badge « Solution acceptée », acceptation par l'auteur de la question. */
export function AnswerCard({ answer, canParticipate, canAccept, onAccept, onChange, onDelete }: {
    answer: Answer;
    canParticipate: boolean;
    canAccept: boolean;
    onAccept: (answer: Answer) => Promise<void>;
    onChange: (answer: Answer) => void;
    onDelete: (id: string) => void;
}) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(answer.body);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = async (fn: () => Promise<void>) => {
        setPending(true);
        setError(null);
        try { await fn(); } catch (err) { setError(getErrorMessage(err)); } finally { setPending(false); }
    };

    return (
        <article id={`reponse-${answer.id}`} aria-label={`Réponse de ${answer.author.display_name}`}
            className={`flex gap-4 rounded-xl border bg-white shadow-card p-5 ${answer.is_accepted ? "border-emerald-300 ring-1 ring-emerald-100" : "border-slate-200"}`}>
            <div className="flex flex-col items-center gap-2">
                <VoteControl label={`la réponse de ${answer.author.display_name}`} score={answer.score} myVote={answer.my_vote}
                    blockedReason={answer.is_author ? "Vous ne pouvez pas voter pour votre propre réponse." : canParticipate ? null : "Rejoignez le collectif pour voter."}
                    onVote={(value) => voteAnswer(answer.id, value)}
                    onChange={(result) => onChange({ ...answer, score: result.score, my_vote: result.my_vote })} />
                {answer.is_accepted && <CheckCircle2 className="size-6 text-emerald-600" aria-label="Solution acceptée" />}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/profile/${answer.author.username}`} className="group flex items-center gap-2.5">
                        <ProfileAvatar name={answer.author.display_name} src={answer.author.avatar} size="sm" />
                        <span className="text-xs">
                            <span className="font-semibold text-slate-900 group-hover:text-blue-700">{answer.author.display_name}</span>
                            {" "}<ReputationBadge reputation={answer.author.reputation} />
                            <span className="text-slate-400"> @{answer.author.username}</span>
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span className="text-slate-500">{timeAgo(answer.created_at)}{answer.edited_at ? " · modifiée" : ""}</span>
                        </span>
                    </Link>
                    {answer.is_accepted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="size-3.5" aria-hidden="true" /> Solution acceptée
                        </span>
                    )}
                </div>

                {editing ? (
                    <div className="mt-3 space-y-2">
                        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={5} aria-label="Modifier la réponse"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => { setEditing(false); setDraft(answer.body); }} className="rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100">Annuler</button>
                            <button type="button" disabled={pending}
                                onClick={() => void run(async () => { onChange(await updateAnswer(answer.id, { body: draft })); setEditing(false); })}
                                className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">Enregistrer</button>
                        </div>
                    </div>
                ) : (
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-800">{answer.body}</p>
                )}

                {answer.code && (
                    <div className="mt-3 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-1.5 font-mono text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1.5"><Terminal className="size-3 text-orange-400" aria-hidden="true" /> {answer.code_filename || "solution"}</span>
                            <span>{answer.code_language}</span>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200"><code>{answer.code}</code></pre>
                    </div>
                )}

                {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs">
                    {canAccept && (
                        <button type="button" disabled={pending} onClick={() => void run(() => onAccept(answer))}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition-colors disabled:opacity-50 ${
                                answer.is_accepted ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            {answer.is_accepted ? "Retirer l'acceptation" : "Accepter cette réponse"}
                        </button>
                    )}
                    {answer.is_author && !editing && (
                        <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900">
                            <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                        </button>
                    )}
                    {answer.can_delete && (
                        <ConfirmButton pending={pending} confirmLabel="Confirmer la suppression"
                            onConfirm={() => void run(async () => { await deleteAnswer(answer.id); onDelete(answer.id); })}
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600" armedClassName="font-semibold text-red-600">
                            <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                        </ConfirmButton>
                    )}
                </div>
            </div>
        </article>
    );
}

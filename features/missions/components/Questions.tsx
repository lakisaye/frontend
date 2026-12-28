"use client";

import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircleQuestion, Trash2 } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { useLoginGuard } from "@/features/apis/components/shared";
import { formatDate } from "@/features/opportunities/constants";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { getErrorMessage } from "@/lib/api/errors";

import { missionKeys, questionsQuery } from "../queries";
import { answerQuestion, askQuestion, deleteQuestion } from "../services/missions-service";
import type { Mission, MissionQuestion } from "../types";
import { firstError } from "./Competition";

/** Questions publiques sur une mission ; le publieur y répond. */
export function Questions({ mission }: { mission: Mission }) {
    const queryClient = useQueryClient();
    const requireLogin = useLoginGuard();
    const list = useQuery(questionsQuery(mission.id));
    const [body, setBody] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const questions = list.data ?? [];
    const refresh = () => queryClient.invalidateQueries({ queryKey: missionKeys.questions(mission.id) });
    const canAsk = mission.status !== "draft" && !mission.can_manage;

    const ask = async (e: FormEvent) => {
        e.preventDefault();
        if (requireLogin()) return;
        if (body.trim().length < 10) { setError("Votre question est trop courte."); return; }
        setBusy(true);
        setError(null);
        try {
            await askQuestion(mission.id, body.trim());
            setBody("");
            await refresh();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section id="questions" className="surface scroll-mt-24 p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <MessageCircleQuestion className="size-4 text-blue-700" aria-hidden="true" /> Questions & réponses ({questions.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">Questions publiques : évitez d’y mettre des informations personnelles.</p>

            {canAsk && (
                <form onSubmit={ask} className="mt-4 space-y-2">
                    <textarea rows={2} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000}
                        aria-label="Votre question" placeholder="Une précision sur le besoin, les accès, le calendrier…"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-blue-600 focus:bg-white focus:outline-none" />
                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                    <div className="flex justify-end">
                        <button type="submit" disabled={busy || !body.trim()}
                            className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            {busy ? "Envoi…" : "Poser la question"}
                        </button>
                    </div>
                </form>
            )}

            {list.isLoading ? <div className="mt-4 h-20 skeleton rounded-xl" /> : questions.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Aucune question pour le moment.</p>
            ) : (
                <ul className="mt-4 space-y-4">
                    {questions.map((q) => <QuestionItem key={q.id} question={q} canAnswer={mission.can_manage} onChanged={refresh} />)}
                </ul>
            )}
        </section>
    );
}

function QuestionItem({ question, canAnswer, onChanged }: {
    question: MissionQuestion;
    canAnswer: boolean;
    onChanged: () => Promise<unknown>;
}) {
    const confirm = useConfirm();
    const [answer, setAnswer] = useState(question.answer ?? "");
    const [editing, setEditing] = useState(false);
    // La réponse affichée quand j'ai commencé : un autre gestionnaire a pu la changer depuis.
    const current = question.answer ?? "";
    const [seen, setSeen] = useState(current);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            setEditing(false);
            await onChanged();
        } catch (err) {
            setError(firstError(err));
            await onChanged();
        } finally {
            setBusy(false);
        }
    };

    return (
        <li className="border-t border-slate-100 pt-4 first:border-0 first:pt-0">
            <div className="flex items-start gap-3">
                <ProfileAvatar name={question.author.name} src={question.author.logo} size="sm" />
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-xs text-slate-500">
                            <span className="font-semibold text-slate-800">{question.author.name}</span> · {formatDate(question.created_at)}
                        </p>
                        {question.can_delete && (
                            <button type="button" disabled={busy} aria-label="Supprimer la question"
                                onClick={async () => { if (await confirm({ title: "Supprimer cette question ?", confirmLabel: "Supprimer", destructive: true })) void run(() => deleteQuestion(question.id)); }}
                                className="text-slate-400 hover:text-red-700"><Trash2 className="size-3.5" /></button>
                        )}
                    </div>
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-800">{question.body}</p>
                    {question.answer && !editing && (
                        <div className="mt-2 rounded-xl border-l-2 border-blue-600 bg-blue-50/60 px-3.5 py-2.5">
                            <p className="text-[11px] font-semibold text-blue-800">Réponse du publieur · {formatDate(question.answered_at)}
                                {question.answer_edited_at && ` · modifiée le ${formatDate(question.answer_edited_at)}`}</p>
                            <p className="mt-0.5 whitespace-pre-line text-sm text-slate-800">{question.answer}</p>
                        </div>
                    )}
                    {error && !(canAnswer && editing) && <p role="alert" className="mt-1.5 text-xs text-red-600">{error}</p>}
                    {canAnswer && (editing || !question.answer ? (
                        <div className="mt-2 space-y-1.5">
                            {editing && current !== seen && (
                                <p className="whitespace-pre-line rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                                    Entre-temps, cette réponse a été publiée : {current}
                                </p>
                            )}
                            <textarea rows={2} value={answer} onChange={(e) => { setAnswer(e.target.value); setEditing(true); }} maxLength={2000}
                                aria-label="Votre réponse" placeholder="Votre réponse, visible par tous"
                                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-blue-600 focus:outline-none" />
                            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                            <button type="button" disabled={busy || !answer.trim()} onClick={() => run(() => answerQuestion(question.id, answer.trim(), current))}
                                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
                                {busy ? "Envoi…" : "Répondre"}
                            </button>
                        </div>
                    ) : (
                        <button type="button" onClick={() => { setAnswer(current); setSeen(current); setError(null); setEditing(true); }} className="mt-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900">
                            Modifier la réponse
                        </button>
                    ))}
                </div>
            </div>
        </li>
    );
}

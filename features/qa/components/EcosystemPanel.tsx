"use client";

import { useState } from "react";
import Link from "next/link";
import { Bug, CheckCircle2, Lightbulb, RotateCcw, Trash2 } from "lucide-react";

import { timeAgo } from "@/features/posts";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { ECOSYSTEM_KINDS, ECOSYSTEM_LEVELS } from "../constants";
import { addEcosystemItem, deleteEcosystemItem, updateEcosystemItem } from "../services/qa-service";
import type { EcosystemItem, EcosystemKind, EcosystemLevel, Question } from "../types";
import { ReputationBadge } from "./Reputation";

/** Onglet « Améliorations & bugs » (maquette) : liste et formulaire de contribution. */
export function EcosystemPanel({ question, items, kind, onKind, onChange }: {
    question: Question;
    items: EcosystemItem[];
    kind: EcosystemKind;
    onKind: (kind: EcosystemKind) => void;
    onChange: (items: EcosystemItem[]) => void;
}) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [level, setLevel] = useState<EcosystemLevel>("medium");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const run = async (fn: () => Promise<void>) => {
        setPending(true);
        setError(null);
        try { await fn(); } catch (err) {
            const fields = getFieldErrors(err);
            setError(fields.title ?? getErrorMessage(err));
        } finally { setPending(false); }
    };
    const replace = (item: EcosystemItem) => onChange(items.map((i) => (i.id === item.id ? item : i)));

    return (
        <div className="space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-sm font-semibold text-slate-900">Améliorations proposées &amp; bugs signalés</h3>
                {items.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">Aucun signalement de bug ni proposition d&apos;amélioration pour le moment.</p>
                ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                        {items.map((item) => {
                            const meta = ECOSYSTEM_KINDS[item.kind];
                            const Icon = item.kind === "bug" ? Bug : Lightbulb;
                            const done = item.status === "done";
                            return (
                                <li key={item.id} aria-label={item.title} className="py-3.5 first:pt-0 last:pb-0">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <span className={`inline-flex items-center gap-1.5 font-semibold ${meta.tone}`}>
                                            <Icon className="size-3.5" aria-hidden="true" /> {meta.label}
                                            <span className="font-normal text-slate-500">· {item.level_label}</span>
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                            done ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                            {done && <CheckCircle2 className="size-3" aria-hidden="true" />} {item.status_label}
                                        </span>
                                    </div>
                                    <h4 className={`mt-1 font-display text-sm font-semibold ${done ? "text-slate-500 line-through" : "text-slate-900"}`}>{item.title}</h4>
                                    {item.description && <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-slate-600">{item.description}</p>}
                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                        <Link href={`/profile/${item.author.username}`} className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-blue-700">
                                            Par {item.author.display_name} <ReputationBadge reputation={item.author.reputation} /> · {timeAgo(item.created_at)}
                                        </Link>
                                        <span className="flex items-center gap-2 text-[11px]">
                                            {item.can_set_status && (
                                                <button type="button" disabled={pending}
                                                    onClick={() => void run(async () => replace(await updateEcosystemItem(item.id, { status: done ? "open" : "done" })))}
                                                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                                                    {done ? <RotateCcw className="size-3" aria-hidden="true" /> : <CheckCircle2 className="size-3" aria-hidden="true" />}
                                                    {done ? "Rouvrir" : item.kind === "bug" ? "Marquer corrigé" : "Marquer intégrée"}
                                                </button>
                                            )}
                                            {item.can_delete && (
                                                <button type="button" disabled={pending} aria-label={`Supprimer « ${item.title} »`}
                                                    onClick={() => void run(async () => { await deleteEcosystemItem(item.id); onChange(items.filter((i) => i.id !== item.id)); })}
                                                    className="text-slate-400 hover:text-red-600"><Trash2 className="size-3.5" /></button>
                                            )}
                                        </span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {question.can_participate && (
                <form aria-label="Contribuer à l'écosystème" className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void run(async () => {
                            const item = await addEcosystemItem(question.id, { kind, title: title.trim(), description: description.trim(), level });
                            onChange([item, ...items]);
                            setTitle(""); setDescription(""); setLevel("medium");
                        });
                    }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-slate-900">Contribuer à l&apos;écosystème de cette question</h3>
                        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                            {(["improvement", "bug"] as const).map((k) => (
                                <button key={k} type="button" onClick={() => onKind(k)} aria-pressed={kind === k}
                                    className={`rounded-md px-2.5 py-1 ${kind === k ? `bg-white font-semibold shadow-xs ${k === "bug" ? "text-rose-700" : "text-slate-900"}` : "text-slate-600"}`}>
                                    {k === "bug" ? "Signaler un bug" : "Amélioration"}
                                </button>
                            ))}
                        </div>
                    </div>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required aria-label="Titre"
                        placeholder={ECOSYSTEM_KINDS[kind].placeholder}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none" />
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={3000} aria-label="Description"
                        placeholder="Étapes de reproduction, impact ou solution envisagée…"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none" />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <fieldset className="flex items-center gap-1.5 text-xs">
                            <legend className="sr-only">{kind === "bug" ? "Gravité" : "Impact"}</legend>
                            {(["low", "medium", "high"] as const).map((l) => (
                                <button key={l} type="button" onClick={() => setLevel(l)} aria-pressed={level === l}
                                    className={`rounded-full border px-2.5 py-1 ${level === l ? "border-blue-600 bg-blue-50 font-semibold text-blue-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                                    {ECOSYSTEM_LEVELS[kind][l]}
                                </button>
                            ))}
                        </fieldset>
                        <button type="submit" disabled={pending}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${kind === "bug" ? "bg-rose-600 hover:bg-rose-700" : "bg-blue-700 hover:bg-blue-800"}`}>
                            {ECOSYSTEM_KINDS[kind].action}
                        </button>
                    </div>
                    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                </form>
            )}
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, HelpCircle } from "lucide-react";

import { plural, QUESTION_KINDS, questionHref } from "../constants";
import { getQaStats } from "../services/qa-service";
import type { QaStats, QuestionKind } from "../types";
import { QaBoard } from "./QaBoard";

/** Espace « Questions & Réponses publiques » de /community : filtres à gauche, fil à droite (maquette). */
export function PublicQaSpace() {
    const [kind, setKind] = useState<QuestionKind | "">("");
    const [technology, setTechnology] = useState("");
    const [stats, setStats] = useState<QaStats | null>(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        getQaStats(undefined, controller.signal).then(setStats).catch(() => undefined);
        return () => controller.abort();
    }, [version]);

    const item = (value: QuestionKind | "", label: string, Icon: typeof HelpCircle, count?: number) => (
        <li key={value || "all"}>
            <button type="button" onClick={() => setKind(value)} aria-pressed={kind === value}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    kind === value ? "bg-blue-700 font-semibold text-white" : "text-slate-700 hover:bg-slate-100"}`}>
                <span className="inline-flex items-center gap-2"><Icon className="size-4" aria-hidden="true" /> {label}</span>
                <span className="tabular-nums">{count ?? 0}</span>
            </button>
        </li>
    );

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <aside aria-label="Filtres Questions & Réponses" className="space-y-6 lg:col-span-3">
                <nav className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="px-3 pb-2 text-xs font-semibold text-slate-500">Catégories Q&amp;R publiques</p>
                    <ul className="space-y-1">
                        {item("", "Toutes les questions", HelpCircle, stats?.total)}
                        {(Object.keys(QUESTION_KINDS) as QuestionKind[]).map((k) =>
                            item(k, QUESTION_KINDS[k].short, QUESTION_KINDS[k].icon, stats?.by_kind[k]))}
                    </ul>
                    {stats && stats.total > 0 && (
                        <p className="mt-3 border-t border-slate-100 px-3 pt-3 text-[11px] text-slate-500">
                            <CheckCircle2 className="mr-1 inline size-3 text-emerald-600" aria-hidden="true" />
                            {plural(stats.resolved, "résolue")} · {stats.unanswered} sans réponse
                        </p>
                    )}
                </nav>

                {stats && stats.technologies.length > 0 && (
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-xs font-semibold text-slate-900">Technologies publiques</h2>
                            {technology && <button type="button" onClick={() => setTechnology("")} className="text-xs font-medium text-blue-700 hover:underline">Réinitialiser</button>}
                        </div>
                        <ul className="mt-3 space-y-1 text-xs tabular-nums">
                            {stats.technologies.map((t) => (
                                <li key={t.id}>
                                    <button type="button" onClick={() => setTechnology(t.slug)} aria-pressed={technology === t.slug}
                                        className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 ${technology === t.slug ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>
                                        <span>#{t.name}</span><span className="text-slate-400">{t.count}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {stats && stats.popular.length > 0 && (
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <h2 className="font-display text-xs font-semibold text-slate-900">Questions populaires</h2>
                        <ul className="mt-3 space-y-3">
                            {stats.popular.map((q) => (
                                <li key={q.id} className="flex gap-2.5">
                                    <span className={`mt-0.5 flex h-6 min-w-8 items-center justify-center rounded-md text-[11px] font-bold tabular-nums ${
                                        q.is_resolved ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>{q.score}</span>
                                    <span className="min-w-0">
                                        <Link href={questionHref(q.id)} className="line-clamp-2 text-xs font-semibold text-slate-900 hover:text-blue-700">{q.title}</Link>
                                        <span className="text-[11px] text-slate-500">{plural(q.answers_count, "réponse")}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </aside>

            <div className="lg:col-span-9">
                <QaBoard kind={kind} onKind={setKind} technology={technology} onTechnology={setTechnology}
                    onCreated={() => setVersion((v) => v + 1)} />
            </div>
        </div>
    );
}

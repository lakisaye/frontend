"use client";

import { useState } from "react";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { AlertTriangle, Flag, Search, ShieldAlert } from "lucide-react";

import { OptionSelect } from "@/components/shared/OptionSelect";
import { Card, PageHeaderCard } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/skeletons";
import { meQuery } from "@/features/accounts/queries";
import { timeAgo } from "@/features/posts/constants";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { QUEUES, REASON_LABELS, REASONS, TARGET_NAMES, mainReason } from "../constants";
import { casesQuery, summaryQuery } from "../queries";
import type { ModerationCase, Queue } from "../types";
import { CasePanel } from "./CasePanel";

const TYPES: [string, string][] = [
    ["member", "Profils"], ["post", "Publications"], ["comment", "Commentaires"], ["collective_post", "Discussions de collectif"],
    ["collective_comment", "Commentaires de collectif"], ["question", "Questions"], ["answer", "Réponses"], ["project", "Projets"],
    ["api", "API"], ["api_review", "Avis d'API"], ["api_discussion", "Discussions d'API"], ["api_reply", "Réponses d'API"],
    ["job", "Offres d'emploi"], ["mission", "Missions"], ["message", "Messages privés"],
];

/** /moderation : file des signalements, réservée à l'équipe (le serveur refuse aussi tout autre membre). */
export function ModerationDesk() {
    const me = useQuery(meQuery());
    if (me.isPending) return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><Skeleton className="h-64 rounded-xl" /></div>;
    if (!me.data?.is_staff) {
        return (
            <div className="mx-auto max-w-lg px-4 py-16">
                <Card className="p-8 text-center">
                    <ShieldAlert className="mx-auto size-8 text-slate-400" aria-hidden="true" />
                    <h1 className="mt-3 font-display text-lg font-bold text-slate-900">Page réservée à l&apos;équipe</h1>
                    <p className="mt-1 text-sm text-slate-600">{me.error ? getErrorMessage(me.error) : "Vous n'avez pas accès à la modération."}</p>
                </Card>
            </div>
        );
    }
    return <Desk />;
}

function Desk() {
    const [queue, setQueue] = useState<Queue>("open");
    const [reason, setReason] = useState("");
    const [type, setType] = useState("");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<string | null>(null);
    const summary = useQuery(summaryQuery());
    const list = useInfiniteQuery({
        ...casesQuery({ queue, reason, target_type: type, search: search.trim() }), placeholderData: keepPreviousData,
    });
    const cases = flattenPages(list.data?.pages);
    const counts: Partial<Record<Queue, number>> = { open: summary.data?.open, appeals: summary.data?.appeals };

    return (
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
            <PageHeaderCard eyebrow="Équipe" title="Modération" description="Examinez les contenus signalés. Les cas urgents passent en premier.">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="File">
                        {QUEUES.map((q) => (
                            <button key={q.id} type="button" aria-pressed={queue === q.id} onClick={() => { setQueue(q.id); setSelected(null); }}
                                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${queue === q.id ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                                {q.label}{counts[q.id] ? ` (${counts[q.id]})` : ""}
                            </button>
                        ))}
                    </div>
                    <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 lg:ml-auto lg:w-auto">
                        <label className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher un dossier" placeholder="Texte ou auteur"
                                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none" />
                        </label>
                        <OptionSelect aria-label="Type de contenu" value={type} onValueChange={setType} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                            <option value="">Tous les contenus</option>
                            {TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                        </OptionSelect>
                        <OptionSelect aria-label="Motif" value={reason} onValueChange={setReason} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                            <option value="">Tous les motifs</option>
                            {REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                        </OptionSelect>
                    </div>
                </div>
            </PageHeaderCard>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                {/* Petit écran : la liste cède la place au dossier ouvert. */}
                <section aria-label="Dossiers" aria-busy={list.isFetching} className={`space-y-3 lg:col-span-5 ${selected ? "max-lg:hidden" : ""}`}>
                    {list.isPending ? <Skeleton className="h-40 rounded-xl" />
                        : list.isError ? <Card className="p-5"><p role="alert" className="text-sm text-red-700">{getErrorMessage(list.error)}</p></Card>
                        : cases.length === 0 ? <Card className="p-8 text-center text-sm text-slate-500">{QUEUES.find((q) => q.id === queue)!.empty}</Card>
                        : cases.map((item) => <CaseRow key={item.id} item={item} active={item.id === selected} onSelect={() => setSelected(item.id)} />)}
                    {list.hasNextPage && (
                        <button type="button" onClick={() => void list.fetchNextPage()}
                            className="w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Plus de dossiers</button>
                    )}
                </section>
                <div className={`rounded-xl lg:sticky lg:top-20 lg:col-span-7 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto ${selected ? "" : "max-lg:hidden"}`}>
                    {selected ? <CasePanel key={selected} id={selected} onBack={() => setSelected(null)} />
                        : <Card className="p-10 text-center text-sm text-slate-500">Choisissez un dossier pour l&apos;examiner.</Card>}
                </div>
            </div>
        </div>
    );
}

function CaseRow({ item, active, onSelect }: { item: ModerationCase; active: boolean; onSelect: () => void }) {
    const main = mainReason(item.reports);
    return (
        <button type="button" onClick={onSelect} aria-pressed={active} aria-label={`Examiner ${TARGET_NAMES[item.target_type]} : ${item.title}`}
            className={`surface surface-hover block w-full p-4 text-left ${active ? "ring-2 ring-blue-700" : ""}`}>
            <span className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">{item.target_label}</span>
                {item.is_urgent && item.status === "open" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-red-700"><AlertTriangle className="size-3" aria-hidden="true" /> Urgent</span>
                )}
                {item.status === "closed" && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">{item.reversed_at ? "Décision annulée" : item.decision_label}</span>}
                <span className="ml-auto font-normal text-slate-500">{timeAgo(item.created_at)}</span>
            </span>
            <span className="mt-2 line-clamp-2 text-sm font-medium break-words text-slate-900">{item.title || "Sans texte"}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Flag className="size-3" aria-hidden="true" /> {item.reports_count}</span>
                {main && <span>{REASON_LABELS[main]}</span>}
                {item.owner && <span>· @{item.owner.username}</span>}
            </span>
        </button>
    );
}

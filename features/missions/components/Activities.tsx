"use client";

import { useState } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Bookmark, FolderKanban, Rocket, Send, Trophy } from "lucide-react";

import { formatDate } from "@/features/opportunities/constants";

import { MISSION_STATUS, PROPOSAL_BADGE, formatAmount } from "../constants";
import { useToggleMissionSave } from "../hooks";
import { missionsQuery, myProposalsQuery } from "../queries";
import type { MissionStatus } from "../types";
import { MissionCard } from "./MissionCard";

const count = (data: { pages: { count: number }[] } | undefined) => data?.pages[0]?.count ?? 0;

/** Compteurs des onglets de « Mes activités » pour les missions. */
export function useMissionActivityCounts() {
    const proposals = useQuery(myProposalsQuery()).data?.length ?? 0;
    const assigned = count(useInfiniteQuery(missionsQuery({ assigned: true })).data);
    const mine = count(useInfiniteQuery(missionsQuery({ mine: true })).data);
    const saved = count(useInfiniteQuery(missionsQuery({ saved: true })).data);
    const competitions = count(useInfiniteQuery(missionsQuery({ participating: true })).data);
    return { participations: proposals + assigned + competitions, publications: mine, saved };
}

/** Missions qui me sont attribuées et propositions envoyées (onglet Mes participations). */
export function MyMissionWork() {
    const assigned = useInfiniteQuery(missionsQuery({ assigned: true }));
    const proposals = useQuery(myProposalsQuery());
    const missions = assigned.data?.pages.flatMap((p) => p.results) ?? [];
    const sent = proposals.data ?? [];
    const competitions = useInfiniteQuery(missionsQuery({ participating: true }));
    const entered = competitions.data?.pages.flatMap((p) => p.results) ?? [];

    return (
        <div className="space-y-6">
            <section className="surface p-6">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Rocket className="size-4 text-blue-700" aria-hidden="true" /> Missions qui me sont attribuées ({count(assigned.data)})
                </h2>
                {assigned.isLoading ? <div className="mt-4 h-20 skeleton rounded-xl" /> : missions.length === 0 ? (
                    <p className="surface mt-3 p-5 text-sm text-slate-600">
                        Aucune mission attribuée pour le moment. <Link href="/opportunites/missions" className="font-semibold text-blue-700 hover:underline">Parcourir les missions</Link>
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                        {missions.map((m) => (
                            <div key={m.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500">
                                        <span className={`mr-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${MISSION_STATUS[m.status].badge}`}>{m.status_label}</span>
                                        {m.publisher.name}{m.delivery_deadline ? ` · Livraison le ${formatDate(m.delivery_deadline)}` : ""}
                                    </p>
                                    <Link href={`/opportunites/missions/${m.id}`} className="mt-1 block text-sm font-bold text-slate-900 hover:text-blue-700">{m.title}</Link>
                                </div>
                                <Link href={`/opportunites/missions/${m.id}`} className="self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:self-center">
                                    {m.status === "in_progress" ? "Livrer →" : "Ouvrir →"}
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="surface p-6">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Trophy className="size-4 text-amber-500" aria-hidden="true" /> Mes compétitions ({count(competitions.data)})
                </h2>
                {competitions.isLoading ? <div className="mt-4 h-20 skeleton rounded-xl" /> : entered.length === 0 ? (
                    <p className="surface mt-3 p-5 text-sm text-slate-600">
                        Vous ne participez à aucune compétition. <Link href="/opportunites/missions?mode=competition" className="font-semibold text-blue-700 hover:underline">Voir les compétitions</Link>
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                        {entered.map((m) => (
                            <div key={m.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500">
                                        <span className={`mr-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${MISSION_STATUS[m.status].badge}`}>{m.status_label}</span>
                                        {m.publisher.name}{m.delivery_deadline ? ` · Remise le ${formatDate(m.delivery_deadline)}` : ""}
                                    </p>
                                    <Link href={`/opportunites/missions/${m.id}`} className="mt-1 block text-sm font-bold text-slate-900 hover:text-blue-700">{m.title}</Link>
                                </div>
                                <Link href={`/opportunites/missions/${m.id}${m.status === "completed" ? "#resultats" : ""}`}
                                    className="self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:self-center">
                                    {m.status === "open" ? "Soumettre →" : m.status === "completed" ? "Résultats →" : "Ouvrir →"}
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="surface p-6">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Send className="size-4 text-blue-700" aria-hidden="true" /> Mes propositions ({sent.length})
                </h2>
                {proposals.isLoading ? <div className="mt-4 h-20 skeleton rounded-xl" /> : sent.length === 0 ? (
                    <p className="surface mt-3 p-5 text-sm text-slate-600">Vous n’avez encore envoyé aucune proposition.</p>
                ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                        {sent.map((p) => (
                            <div key={p.id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <Link href={`/opportunites/missions/${p.mission.id}`} className="text-sm font-bold text-slate-900 hover:text-blue-700">{p.mission.title}</Link>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {p.mission.publisher.name} · Envoyée le {formatDate(p.created_at)} · Délai {p.delay}
                                        {p.amount != null ? ` · ${formatAmount(p.amount, p.mission.currency)}` : ""}
                                    </p>
                                    {p.decision_message && <p className="mt-1 text-xs italic text-slate-600">« {p.decision_message} »</p>}
                                </div>
                                <span className={`self-start rounded-md border px-2 py-0.5 text-[11px] font-semibold sm:self-center ${PROPOSAL_BADGE[p.status]}`}>{p.status_label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

const FILTERS: ("all" | MissionStatus)[] = ["all", "draft", "open", "in_progress", "in_review", "completed", "cancelled"];

/** Missions que je publie, en mon nom ou pour mes organisations (onglet Mes publications). */
export function MyPublishedMissions() {
    const list = useInfiniteQuery(missionsQuery({ mine: true }));
    const [filter, setFilter] = useState<"all" | MissionStatus>("all");
    const missions = list.data?.pages.flatMap((p) => p.results) ?? [];
    const shown = filter === "all" ? missions : missions.filter((m) => m.status === filter);

    return (
        <section className="surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Rocket className="size-4 text-blue-700" aria-hidden="true" /> Mes missions ({count(list.data)})
                </h2>
                <div className="flex flex-wrap gap-1">
                    {FILTERS.map((f) => (
                        <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${filter === f ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            {f === "all" ? "Toutes" : MISSION_STATUS[f].label}
                        </button>
                    ))}
                </div>
            </div>
            {list.isLoading ? <div className="mt-4 h-24 skeleton rounded-xl" /> : shown.length === 0 ? (
                <p className="surface mt-4 p-5 text-sm text-slate-600">
                    {missions.length === 0 ? <>Aucune mission publiée. <Link href="/opportunites/missions/nouvelle" className="font-semibold text-blue-700 hover:underline">Publier une mission</Link></> : "Aucune mission dans ce statut."}
                </p>
            ) : (
                <div className="mt-4 divide-y divide-slate-100">
                    {shown.map((m) => (
                        <div key={m.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                                <p className="text-xs text-slate-500">
                                    <span className={`mr-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${MISSION_STATUS[m.status].badge}`}>{m.status_label}</span>
                                    {m.publisher.name} · {m.category_label}
                                </p>
                                <Link href={`/opportunites/missions/${m.id}`} className="mt-1 block text-sm font-bold text-slate-900 hover:text-blue-700">{m.title}</Link>
                                <p className="font-mono text-xs text-slate-500 tabular-nums">{m.proposals_count} proposition{m.proposals_count > 1 ? "s" : ""}</p>
                            </div>
                            <Link href={`/opportunites/missions/${m.id}/gestion`} className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:self-center">
                                <FolderKanban className="size-3.5" aria-hidden="true" /> Gérer
                            </Link>
                        </div>
                    ))}
                </div>
            )}
            {list.hasNextPage && (
                <button type="button" onClick={() => list.fetchNextPage()} disabled={list.isFetchingNextPage} className="mt-3 text-xs font-semibold text-blue-700 hover:underline">
                    {list.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                </button>
            )}
        </section>
    );
}

/** Missions enregistrées (onglet Mes favoris). */
export function SavedMissions() {
    const list = useInfiniteQuery(missionsQuery({ saved: true }));
    const { toggle } = useToggleMissionSave();
    const missions = list.data?.pages.flatMap((p) => p.results) ?? [];
    return (
        <section>
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Bookmark className="size-4 text-blue-700" aria-hidden="true" /> Missions enregistrées ({count(list.data)})
            </h2>
            {missions.length === 0 ? (
                <p className="surface mt-3 p-5 text-sm text-slate-600">Utilisez le signet d’une mission pour la retrouver ici.</p>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {missions.map((m) => <MissionCard key={m.id} mission={m} onToggleSave={toggle} />)}
                </div>
            )}
        </section>
    );
}

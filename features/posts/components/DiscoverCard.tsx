"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Briefcase, Plug, Rocket } from "lucide-react";
import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { apiHref } from "@/features/apis/constants";
import { listApis } from "@/features/apis/services/apis-service";
import { listMissions } from "@/features/missions/services/missions-service";
import { listJobs } from "@/features/opportunities/services/jobs-service";

const SHOWN = 3;

interface Item { id: string; href: string; title: string; meta: string; icon: ReactNode }

/** Dernières missions et derniers emplois publiés, mêlés par date de publication. */
async function latestOpportunities(signal: AbortSignal): Promise<Item[]> {
    const [missions, jobs] = await Promise.all([listMissions({}, signal), listJobs({}, signal)]);
    const rows = [
        ...missions.results.slice(0, SHOWN).map((m) => ({
            at: m.published_at ?? "", id: `m-${m.id}`, href: `/opportunites/missions/${m.id}`, title: m.title,
            meta: ["Mission", m.publisher.name].filter(Boolean).join(" · "),
            icon: <Rocket className="size-3.5 text-violet-600" aria-hidden="true" />,
        })),
        ...jobs.results.slice(0, SHOWN).map((j) => ({
            at: j.published_at ?? "", id: `j-${j.id}`, href: `/opportunites/emplois/${j.id}`, title: j.title,
            meta: [j.contract_label || "Emploi", j.organization.name].filter(Boolean).join(" · "),
            icon: <Briefcase className="size-3.5 text-emerald-600" aria-hidden="true" />,
        })),
    ];
    return rows.sort((a, b) => b.at.localeCompare(a.at)).slice(0, SHOWN);
}

async function latestApis(signal: AbortSignal): Promise<Item[]> {
    const page = await listApis({ sort: "recent" }, signal);
    return page.results.slice(0, SHOWN).map((a) => ({
        id: a.id, href: apiHref(a.slug), title: a.name, meta: a.tagline || a.category_label,
        icon: <Plug className="size-3.5 text-blue-600" aria-hidden="true" />,
    }));
}

function Section({ title, more, items, loading, empty }: {
    title: string; more: { href: string; label: string }; items?: Item[]; loading: boolean; empty: string;
}) {
    return (
        <div>
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
                <Link href={more.href} className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-700 hover:underline">
                    {more.label} <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
            </div>
            {loading ? (
                <div className="mt-2 space-y-2" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-9 rounded-lg" />)}</div>
            ) : !items?.length ? (
                <p className="mt-2 text-xs text-slate-500">{empty}</p>
            ) : (
                <ul className="mt-1.5 space-y-0.5">
                    {items.map((item) => (
                        <li key={item.id}>
                            <Link href={item.href} className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 -mx-2 hover:bg-slate-50">
                                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-slate-100">{item.icon}</span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium text-slate-900">{item.title}</span>
                                    <span className="block truncate text-xs text-slate-500">{item.meta}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** Carte d'informations utiles de l'accueil (sans filtre) : dernières opportunités et dernières API. */
export function DiscoverCard() {
    const opportunities = useQuery({ queryKey: ["home", "latest-opportunities"], queryFn: ({ signal }) => latestOpportunities(signal), staleTime: 5 * 60_000 });
    const apis = useQuery({ queryKey: ["home", "latest-apis"], queryFn: ({ signal }) => latestApis(signal), staleTime: 5 * 60_000 });

    return (
        <section aria-labelledby="discover-title" className="surface space-y-5 p-5">
            <h2 id="discover-title" className="font-display text-base font-bold text-slate-900">À découvrir</h2>
            <Section title="Opportunités récentes" more={{ href: "/opportunites", label: "Tout voir" }}
                items={opportunities.data} loading={opportunities.isLoading} empty="Aucune opportunité ouverte pour le moment." />
            <Section title="Nouvelles API" more={{ href: "/explore", label: "Catalogue" }}
                items={apis.data} loading={apis.isLoading} empty="Aucune API publiée pour le moment." />
        </section>
    );
}

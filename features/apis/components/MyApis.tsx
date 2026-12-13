"use client";

import { Code2, Heart, MessageSquare, Pencil, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { Paginated } from "@/features/collectives/types";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { API_STATUSES, formatRating } from "../constants";
import { getMyApiStats, listApis } from "../services/apis-service";
import type { ApiStatus, ApiSummary, MyApiStats } from "../types";
import { ApiCard } from "./ApiCard";
import { ApisShell, EmptyState } from "./shared";

type View = "mine" | "favorites";

/** Mes API (publiées en mon nom ou pour mes organisations) et mes favoris. */
export function MyApis() {
    const [view, setView] = useState<View>("mine");
    const [status, setStatus] = useState<ApiStatus | "">("");
    const [stats, setStats] = useState<MyApiStats | null>(null);
    const [data, setData] = useState<Paginated<ApiSummary> | null>(null);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const key = `${view}:${status}`;

    useEffect(() => {
        const controller = new AbortController();
        getMyApiStats(controller.signal).then(setStats).catch(() => undefined);
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        listApis(view === "mine" ? { mine: true, status } : { favorites: true }, controller.signal)
            .then((d) => { setData(d); setError(null); setLoadedKey(key); })
            .catch((err) => { if (!isAbortError(err)) { setError(getErrorMessage(err)); setLoadedKey(key); } });
        return () => controller.abort();
    }, [view, status, key]);

    const replace = (next: ApiSummary) => setData((d) => (d ? { ...d, results: d.results.map((a) => (a.id === next.id ? next : a)) } : d));
    const tiles = stats ? [
        { label: "API gérées", value: stats.total, hint: `${stats.active} publiées · ${stats.drafts} brouillons`, Icon: Code2 },
        { label: "Favoris reçus", value: stats.favorites, hint: "Membres qui suivent vos API", Icon: Heart },
        { label: "Note moyenne", value: formatRating(stats.rating), hint: `${stats.reviews} avis`, Icon: Star },
        { label: "Discussions", value: stats.discussions, hint: "Questions de la communauté", Icon: MessageSquare },
    ] : [];

    return (
        <ApisShell active="mine">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mes API</h1>
                    <p className="mt-1 text-sm text-slate-600">Les API que vous publiez en votre nom ou pour vos organisations, et celles que vous suivez.</p>
                </div>
                <Link href="/explore/publish" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                    <Plus className="size-3.5" aria-hidden="true" /> Publier une API
                </Link>
            </header>

            <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {tiles.map(({ label, value, hint, Icon }) => (
                    <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
                        <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Icon className="size-3.5" aria-hidden="true" />{label}</dt>
                        <dd className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">{value}</dd>
                        <dd className="text-[11px] text-slate-500">{hint}</dd>
                    </div>
                ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                    {(["mine", "favorites"] as const).map((v) => (
                        <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
                            className={`rounded-md px-3 py-1.5 ${view === v ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                            {v === "mine" ? "Publiées par moi" : "Mes favoris"}
                        </button>
                    ))}
                </div>
                {view === "mine" && (
                    <div className="flex gap-1.5 text-xs">
                        {[{ id: "" as const, label: "Toutes" }, ...API_STATUSES].map((s) => (
                            <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => setStatus(s.id)}
                                className={`rounded-full border px-2.5 py-1 font-medium ${status === s.id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700"}`}>
                                {s.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <section className="mt-5" aria-busy={loadedKey !== key}>
                {error ? <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
                    : data && data.results.length === 0 && loadedKey === key ? (
                        <EmptyState icon={view === "mine" ? <Code2 className="size-6" /> : <Heart className="size-6" />}
                            title={view === "mine" ? "Aucune API pour l'instant" : "Aucun favori"}>
                            {view === "mine" ? <Link href="/explore/publish" className="font-semibold text-blue-700 hover:underline">Publiez votre première API</Link>
                                : <>Ajoutez des API en favori depuis le <Link href="/explore" className="font-semibold text-blue-700 hover:underline">catalogue</Link> pour être averti de leurs nouvelles versions.</>}
                        </EmptyState>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {data?.results.map((api) => (
                                <div key={api.id} className="relative">
                                    <ApiCard api={api} onChange={replace} showStatus />
                                    {view === "mine" && api.can_manage && (
                                        <Link href={`/explore/publish?edit=${api.slug}`} aria-label={`Modifier ${api.name}`}
                                            className="absolute bottom-[3.6rem] right-5 inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-700">
                                            <Pencil className="size-3" aria-hidden="true" /> Modifier
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
            </section>
        </ApisShell>
    );
}

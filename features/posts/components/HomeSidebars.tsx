"use client";

import { useEffect } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Hash } from "lucide-react";

import { QuerySuspense } from "@/components/shared/QuerySuspense";
import { Skeleton } from "@/components/shared/skeletons";
import { BANNER_TONES, ProfileAvatar, profileCompletion, type Profile } from "@/features/profiles";
import { postKeys, trendingQuery } from "../queries";

/** Colonne gauche : résumé de mon profil (données réelles), au style de la maquette. */
export function MyProfileCard({ profile }: { profile: Profile | null }) {
    if (!profile) return <div className="h-64 animate-pulse rounded-xl bg-slate-100" aria-label="Chargement du profil" />;
    const name = profile.user.display_name;
    const { percent } = profileCompletion(profile);
    const meta = [profile.company, profile.location].filter(Boolean).join(" · ");
    return (
        <section aria-label="Mon profil" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div aria-hidden="true" className={`h-20 w-full bg-gradient-to-r ${BANNER_TONES[profile.banner_tone ?? "blue"].banner}`} />
            <div className="px-5 pb-5 text-center">
                <div className="-mt-9 flex justify-center">
                    <div className="rounded-full bg-white p-1"><ProfileAvatar name={name} src={profile.avatar} size="lg" /></div>
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-slate-900">{name}</h2>
                <p className="text-xs font-medium text-slate-600">{profile.headline || `@${profile.user.username}`}</p>
                {meta && <p className="mt-0.5 text-xs text-slate-400">{meta}</p>}

                {percent < 100 && (
                    <Link href="/profile" className="mt-4 block rounded-lg bg-slate-50 px-3 py-2 text-left hover:bg-blue-50/60">
                        <span className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                            Profil complété <span className="tabular-nums text-blue-700">{percent} %</span>
                        </span>
                        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-200">
                            <span className="block h-full rounded-full bg-blue-600" style={{ width: `${percent}%` }} />
                        </span>
                    </Link>
                )}

                <Link href="/profile"
                    className="mt-4 block w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50">
                    Mon profil développeur
                </Link>
            </div>
        </section>
    );
}

/** Colonne droite : hashtags tendance (7 derniers jours), cliquables pour filtrer le fil. */
export function TrendingHashtags({ active, onSelect, refreshKey }: {
    active: string;
    onSelect: (tag: string) => void;
    refreshKey?: number;
}) {
    const queryClient = useQueryClient();

    // Une publication avec hashtags vient de paraître : les tendances ont pu changer.
    useEffect(() => {
        if (refreshKey) void queryClient.invalidateQueries({ queryKey: postKeys.trending() });
    }, [refreshKey, queryClient]);

    return (
        <section aria-labelledby="trending-title" className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
                <h2 id="trending-title" className="font-display text-sm font-semibold text-slate-900">Tendances</h2>
                {active && (
                    <button type="button" onClick={() => onSelect("")} className="text-[11px] font-medium text-slate-500 hover:text-slate-900">
                        Effacer
                    </button>
                )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Cliquez sur un sujet pour filtrer le fil d&apos;actualité</p>
            <QuerySuspense fallback={<Skeleton className="mt-4 h-24" />} errorFallback={<NoHashtags />}>
                <TrendingList active={active} onSelect={onSelect} />
            </QuerySuspense>
        </section>
    );
}

function NoHashtags() {
    return (
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <Hash className="size-3.5" aria-hidden="true" /> Aucun hashtag pour le moment.
        </p>
    );
}

/** Liste des tendances : suspendue (squelette local) le temps du chargement. */
function TrendingList({ active, onSelect }: { active: string; onSelect: (tag: string) => void }) {
    const { data: items } = useSuspenseQuery(trendingQuery());
    return (
        <>
            {items.length === 0 ? (
                <NoHashtags />
            ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                    {items.map((item) => {
                        const selected = active === item.name;
                        return (
                            <li key={item.name} className="py-2.5 first:pt-0 last:pb-0">
                                <button type="button" onClick={() => onSelect(selected ? "" : item.name)} aria-pressed={selected}
                                    className={`group flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-left transition-colors ${selected ? "bg-blue-50" : "hover:bg-slate-50"}`}>
                                    <span className={`text-sm font-semibold ${selected ? "text-blue-800 underline" : "text-blue-700 group-hover:underline"}`}>#{item.name}</span>
                                    <span className="text-xs text-slate-500 tabular-nums">
                                        {item.posts_count} publication{item.posts_count > 1 ? "s" : ""}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}

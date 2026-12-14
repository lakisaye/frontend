"use client";

import { ArrowUpRight, Code2, Heart, Lock, Star } from "lucide-react";
import Link from "next/link";

import { usePrefetchOnIntent } from "@/lib/api/use-prefetch";

import { apiHref, formatRating, pricingClass, statusMeta } from "../constants";
import { apiQuery } from "../queries";
import type { ApiSummary } from "../types";
import { CollectionButton } from "./CollectionPicker";
import { FavoriteButton } from "./FavoriteButton";
import { ApiMonogram } from "./shared";

/** Carte d'une API dans le catalogue (mise en page de la maquette). */
export function ApiCard({ api, onChange, onCollect, showStatus = false }: {
    api: ApiSummary;
    onChange: (next: ApiSummary) => void;
    onCollect?: (api: ApiSummary) => void;
    showStatus?: boolean;
}) {
    const status = statusMeta(api.status);
    const prefetch = usePrefetchOnIntent(apiQuery(api.slug));
    return (
        <article {...prefetch} className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300"
            aria-label={api.name}>
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3.5">
                        <ApiMonogram name={api.name} tone={api.tone} />
                        <div className="min-w-0">
                            <h3 className="truncate font-display text-base font-semibold text-slate-900 group-hover:text-blue-700">
                                <Link href={apiHref(api.slug)}>{api.name}</Link>
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                <Link href={api.publisher.url} className="font-medium text-slate-700 hover:text-blue-700">
                                    {api.publisher.name}
                                </Link>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span>{api.category_label}</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                        {onCollect && <CollectionButton name={api.name} onClick={() => onCollect(api)} />}
                        <FavoriteButton api={api} onChange={(next) => onChange({ ...api, ...next })} />
                    </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{api.tagline}</p>

                <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700">{api.protocol_label}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${pricingClass(api.pricing)}`}>{api.pricing_label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{api.version}</span>
                    {api.visibility === "private" && (
                        <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                                <Lock className="size-3" aria-hidden="true" /> Privée
                            </span>
                        </>
                    )}
                    {showStatus && api.status !== "active" && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${status.className}`}>{status.label}</span>
                    )}
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums">
                <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800" title={`${api.reviews_count} avis`}>
                        <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {formatRating(api.rating)}
                        <span className="font-normal text-slate-400">({api.reviews_count})</span>
                    </span>
                    <span className="inline-flex items-center gap-1" title="Favoris">
                        <Heart className="size-3.5 text-slate-400" aria-hidden="true" /> {api.favorites_count}
                    </span>
                    <span className="hidden items-center gap-1 sm:inline-flex" title="Endpoints documentés">
                        <Code2 className="size-3.5 text-slate-400" aria-hidden="true" /> {api.endpoints_count}
                    </span>
                </div>
                <Link href={apiHref(api.slug)} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-blue-700 hover:underline">
                    Voir la fiche <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
            </div>
        </article>
    );
}

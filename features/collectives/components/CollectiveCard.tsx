"use client";

import Link from "next/link";
import { Archive, MessageSquare } from "lucide-react";

import { timeAgo } from "@/features/posts";
import { usePrefetchOnIntent } from "@/lib/api/use-prefetch";

import { CATEGORIES, JOIN_MODES, plural } from "../constants";
import { collectiveQuery } from "../queries";
import type { Collective, CollectiveSummary } from "../types";
import { CollectiveBadge, FacePile, JoinButton } from "./shared";

/** Carte d'un collectif (catalogue) : identité, accroche, visages des membres, activité. */
export function CollectiveCard({ collective, onChange }: {
    collective: CollectiveSummary;
    onChange: (collective: Collective) => void;
}) {
    const mode = JOIN_MODES[collective.join_mode ?? "open"];
    const href = `/community/${collective.slug}`;
    const prefetch = usePrefetchOnIntent(collectiveQuery(collective.slug));
    const techs = collective.technologies.slice(0, 2).map((t) => t.name).join(", ");
    return (
        <article {...prefetch} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3.5">
                        <CollectiveBadge name={collective.name} tone={collective.cover_tone} />
                        <div className="min-w-0">
                            <h3 className="truncate font-display text-base font-bold text-slate-900">
                                <Link href={href} className="hover:text-blue-700">{collective.name}</Link>
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                                {CATEGORIES[collective.category ?? "other"]}{techs && ` · ${techs}`}
                            </p>
                        </div>
                    </div>
                    {collective.is_archived ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                            <Archive className="size-3" aria-hidden="true" /> Archivé
                        </span>
                    ) : (
                        <JoinButton collective={collective} onChange={onChange} />
                    )}
                </div>
                <p className="mt-3.5 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-600">
                    {collective.tagline || <span className="text-slate-400">Pas encore d&apos;accroche.</span>}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                    <FacePile users={collective.faces} total={collective.members_count} label={plural(collective.members_count, "membre")} />
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                        <MessageSquare className="size-3.5 text-slate-400" aria-hidden="true" />
                        {collective.posts_count}
                    </span>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                <span className="flex flex-wrap items-center gap-x-2">
                    <span>{mode.visibility}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${mode.tone}`}>{mode.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>Actif {timeAgo(collective.last_activity_at)}</span>
                </span>
                <Link href={href} className="font-semibold whitespace-nowrap text-blue-700 hover:underline">Ouvrir →</Link>
            </div>
        </article>
    );
}

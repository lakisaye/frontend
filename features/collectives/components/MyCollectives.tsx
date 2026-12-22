"use client";

import { useState } from "react";
import { type InfiniteData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Mail, MessageSquare, Users } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonCard } from "@/components/shared/skeletons";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";
import { flattenPages, type NumberedPage } from "@/lib/api/query-pages";

import { collectiveKeys, collectivesQuery, myCollectiveInvitationsQuery, myCollectivesFeedQuery } from "../queries";
import { answerRequest } from "../services/collectives-service";
import type { CollectiveRequest, CollectiveSummary, CoverTone } from "../types";
import { CollectiveCard } from "./CollectiveCard";
import { CollectiveBadge } from "./shared";

/** Mes activités › Collectifs : invitations, dernières discussions, puis mes collectifs. */
export function MyCollectives() {
    const queryClient = useQueryClient();
    const list = useInfiniteQuery(collectivesQuery({ search: "", scope: "mine", category: "" }));
    const items = flattenPages(list.data?.pages);
    const count = list.data?.pages[0]?.count ?? 0;
    const error = list.error ? getErrorMessage(list.error) : null;
    const replace = (updated: CollectiveSummary) =>
        updateCachedLists<InfiniteData<NumberedPage<CollectiveSummary>>>(queryClient, collectiveKeys.lists(), (data) => ({
            ...data,
            pages: data.pages.map((page) => ({ ...page, results: page.results.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)) })),
        }));

    return (
        <div className="space-y-5">
            <MyInvitations />
            <MyActivity />

            <section aria-labelledby="my-collectives-title" className="space-y-3">
                <h2 id="my-collectives-title" className="px-1 font-display text-sm font-semibold text-slate-900">
                    Mes collectifs {!list.isLoading && <span className="font-normal text-slate-500 tabular-nums">({count})</span>}
                </h2>
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                {list.isLoading ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-busy="true">
                        {[0, 1].map((i) => <SkeletonCard key={i} />)}
                    </div>
                ) : items.length === 0 ? (
                    <div className="surface p-8 text-center">
                        <Users className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                        <p className="mt-3 font-display text-sm font-semibold text-slate-900">Vous n&apos;êtes membre d&apos;aucun collectif</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Rejoignez un groupe par technologie, métier ou ville depuis la <Link href="/community" className="font-semibold text-blue-700 hover:underline">Communauté</Link>.
                        </p>
                    </div>
                ) : (
                    <>
                        <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {items.map((c) => (
                                <StaggerItem key={c.id} className="flex *:min-w-0 *:flex-1"><CollectiveCard collective={c} onChange={replace} /></StaggerItem>
                            ))}
                        </Stagger>
                        {items.length < count && (
                            <div className="text-center">
                                <button type="button" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}
                                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                    {list.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}

/** Activité récente de mes collectifs : le côté « réseau » de la page. */
function MyActivity() {
    const posts = useQuery(myCollectivesFeedQuery()).data?.results.slice(0, 3) ?? null;
    if (!posts || posts.length === 0) return null;
    return (
        <section aria-labelledby="activity-title" className="surface p-5">
            <h2 id="activity-title" className="font-display text-sm font-semibold text-slate-900">Dernières discussions de vos collectifs</h2>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                {posts.map((post) => (
                    <Link key={post.id} href={`/community/${post.collective.slug}#post-${post.id}`}
                        className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-blue-300 hover:bg-white">
                        <div>
                            <span className="flex items-center gap-2 text-[11px] text-slate-500">
                                <CollectiveBadge name={post.collective.name} tone={post.collective.cover_tone as CoverTone} size="sm" />
                                <span className="truncate font-semibold text-slate-700">{post.collective.name}</span>
                            </span>
                            <p className="mt-3 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-blue-700">{post.title}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="flex min-w-0 items-center gap-1.5">
                                <ProfileAvatar name={post.author.display_name} src={post.author.avatar} size="sm" />
                                <span className="truncate">{post.author.display_name} · {timeAgo(post.created_at)}</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-2 tabular-nums">
                                <span className="inline-flex items-center gap-0.5"><Heart className="size-3" aria-hidden="true" />{post.likes_count}</span>
                                <span className="inline-flex items-center gap-0.5"><MessageSquare className="size-3" aria-hidden="true" />{post.comments_count}</span>
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** Invitations en attente. */
function MyInvitations() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const options = myCollectiveInvitationsQuery();
    const items = useQuery(options).data ?? [];
    const setItems = (change: (list: CollectiveRequest[]) => CollectiveRequest[]) =>
        queryClient.setQueryData(options.queryKey, (list) => change(list ?? []));
    const [busy, setBusy] = useState<string | null>(null);
    if (items.length === 0) return null;
    const answer = async (invitation: CollectiveRequest, action: "accept" | "decline") => {
        setBusy(invitation.id);
        try {
            await answerRequest(invitation.id, action);
            setItems((list) => list.filter((i) => i.id !== invitation.id));
            if (action === "accept") router.push(`/community/${invitation.collective.slug}`);
        } finally {
            setBusy(null);
        }
    };
    return (
        <section aria-labelledby="invitations-title" className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 shadow-card">
            <h3 id="invitations-title" className="flex items-center gap-1.5 font-display text-xs font-semibold text-slate-900">
                <Mail className="size-3.5 text-blue-700" aria-hidden="true" /> Invitations ({items.length})
            </h3>
            <ul className="mt-3 space-y-3">
                {items.map((invitation) => (
                    <li key={invitation.id} className="text-xs">
                        <p className="text-slate-700">
                            <strong className="font-semibold text-slate-900">{invitation.created_by?.display_name ?? "Un administrateur"}</strong>{" "}
                            vous invite dans <strong className="font-semibold text-slate-900">{invitation.collective.name}</strong>
                        </p>
                        <div className="mt-2 flex gap-2">
                            <button type="button" disabled={busy === invitation.id} onClick={() => void answer(invitation, "accept")}
                                className="rounded-md bg-blue-700 px-2.5 py-1 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Accepter</button>
                            <button type="button" disabled={busy === invitation.id} onClick={() => void answer(invitation, "decline")}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Refuser</button>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

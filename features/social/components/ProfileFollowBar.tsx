"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useRouter } from "next/navigation";

import { useSession } from "@/features/auth/components/SessionProvider";
import { MessageButton } from "@/features/messaging/components/MessageButton";
import { SafetyMenu } from "@/features/moderation";
import { Skeleton } from "@/components/shared/skeletons";

import { socialStatsQuery } from "../queries";
import type { SocialStats } from "../types";
import { FollowButton } from "./FollowButton";
import { FollowListDialog, type FollowListKind } from "./FollowListDialog";

/**
 * Sous la carte d'identité du profil (comme GitHub) : abonnés · abonnements,
 * bouton Suivre et mention « vous suit ». Sans `username` : mon propre profil.
 */
export function ProfileFollowBar({ username }: { username?: string }) {
    const { user } = useSession();
    const target = username ?? user?.username ?? "";
    const self = Boolean(user && user.username.toLowerCase() === target.toLowerCase());
    const queryClient = useQueryClient();
    const router = useRouter();
    const options = socialStatsQuery(target);
    const stats = useQuery({ ...options, enabled: Boolean(target) }).data ?? null;
    const setStats = (next: SocialStats) => queryClient.setQueryData(options.queryKey, next);
    const [list, setList] = useState<FollowListKind | null>(null);

    if (!stats) return <Skeleton className="h-12 rounded-xl" />;

    const counter = (kind: FollowListKind, n: number, singular: string, plural: string) => (
        <button type="button" onClick={() => setList(kind)} className="group text-slate-600 hover:text-blue-700">
            <strong className="font-semibold text-slate-900 tabular-nums group-hover:text-blue-700">{n}</strong>{" "}
            {n > 1 ? plural : singular}
        </button>
    );

    return (
        <section aria-label="Abonnements" className="surface px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <Users className="size-4 text-slate-400" aria-hidden="true" />
                    {counter("followers", stats.followers_count, "abonné", "abonnés")}
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    {counter("following", stats.following_count, "abonnement", "abonnements")}
                </p>
                {!self && (
                    <span className="flex items-center gap-1.5">
                        {stats.follows_you && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">Vous suit</span>}
                        <SafetyMenu muted={stats.is_muted} onBlocked={() => router.replace("/home")}
                            target={{ type: "member", id: stats.id, author: { username: stats.username, display_name: stats.display_name } }} />
                    </span>
                )}
            </div>
            {!self && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <FollowButton username={stats.username} following={stats.is_following} onChange={setStats} size="md" />
                    <MessageButton username={stats.username} />
                </div>
            )}
            <FollowListDialog key={list ?? "none"} username={stats.username} kind={list} onClose={() => setList(null)}
                onFollowChange={() => void queryClient.invalidateQueries({ queryKey: options.queryKey })} />
        </section>
    );
}

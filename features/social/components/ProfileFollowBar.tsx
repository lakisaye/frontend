"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { isAbortError } from "@/lib/api/query";

import { getSocialStats } from "../services/social-service";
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
    const [stats, setStats] = useState<SocialStats | null>(null);
    const [list, setList] = useState<FollowListKind | null>(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        if (!target) return;
        const controller = new AbortController();
        getSocialStats(target, controller.signal)
            .then(setStats)
            .catch((err: unknown) => { if (!isAbortError(err)) setStats(null); });
        return () => controller.abort();
    }, [target, version]);

    if (!stats) return <div className="h-12 animate-pulse rounded-xl bg-slate-100" aria-label="Chargement des abonnements" />;

    const counter = (kind: FollowListKind, n: number, singular: string, plural: string) => (
        <button type="button" onClick={() => setList(kind)} className="group text-slate-600 hover:text-blue-700">
            <strong className="font-semibold text-slate-900 tabular-nums group-hover:text-blue-700">{n}</strong>{" "}
            {n > 1 ? plural : singular}
        </button>
    );

    return (
        <section aria-label="Abonnements" className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <Users className="size-4 text-slate-400" aria-hidden="true" />
                    {counter("followers", stats.followers_count, "abonné", "abonnés")}
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    {counter("following", stats.following_count, "abonnement", "abonnements")}
                </p>
                {stats.follows_you && !self && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">Vous suit</span>
                )}
            </div>
            {!self && (
                <FollowButton username={stats.username} following={stats.is_following} onChange={setStats} size="md" className="mt-3 w-full" />
            )}
            <FollowListDialog key={list ?? "none"} username={stats.username} kind={list} onClose={() => setList(null)}
                onFollowChange={() => setVersion((v) => v + 1)} />
        </section>
    );
}

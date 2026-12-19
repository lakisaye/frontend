"use client";

import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/auth/components/SessionProvider";

import { useFeed } from "../hooks/use-feed";
import { PostCard } from "./PostCard";

/** Publications d'un membre (onglet « Publications » du profil). Sans `username` : les miennes. */
export function AuthorPosts({ username }: { username?: string }) {
    const { user } = useSession();
    const author = username ?? user?.username ?? "";
    const feed = useFeed({ author });
    const mine = !username || username === user?.username;

    if (!author || feed.loading) return <div role="status" aria-label="Chargement des publications"><Skeleton className="h-40 rounded-xl" /></div>;
    if (feed.posts.length === 0) {
        return (
            <div className="surface p-8 text-center">
                <p className="text-sm text-slate-500">{mine ? "Vous n'avez encore rien publié." : "Aucune publication pour le moment."}</p>
                {mine && <Link href="/home#composer" className="mt-2 inline-block text-xs font-semibold text-blue-700 hover:underline">Rédiger une publication →</Link>}
            </div>
        );
    }
    return (
        <div className="space-y-4">
            {feed.posts.map((post) => <PostCard key={post.id} post={post} onChange={feed.replace} onDelete={feed.remove} />)}
            {feed.hasMore && (
                <div className="text-center">
                    <button type="button" disabled={feed.loadingMore} onClick={() => void feed.loadMore()}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                        {feed.loadingMore ? "Chargement…" : "Afficher plus"}
                    </button>
                </div>
            )}
        </div>
    );
}

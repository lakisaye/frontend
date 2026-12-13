"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listPosts, listPostsPage } from "../services/posts-service";
import type { FeedFilters, Post } from "../types";

/**
 * Fil paginé par curseur. Les éditions locales (publication, j'aime, suppression)
 * passent par `prepend`, `replace` et `remove`, sans recharger le fil.
 */
export function useFeed(filters: FeedFilters, version = 0) {
    // `version` force un rechargement (ex. après un nouvel abonnement) sans changer les filtres.
    const key = JSON.stringify({ filters, version });
    const [posts, setPosts] = useState<Post[]>([]);
    const [next, setNext] = useState<string | null>(null);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listPosts((JSON.parse(key) as { filters: FeedFilters }).filters, controller.signal)
            .then((page) => {
                setPosts(page.results);
                setNext(page.next ?? null);
                setError(null);
                setLoadedKey(key);
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedKey(key);
            });
        return () => controller.abort();
    }, [key]);

    const loadMore = useCallback(async () => {
        if (!next) return;
        setLoadingMore(true);
        try {
            const page = await listPostsPage(next);
            setPosts((previous) => [...previous, ...page.results.filter((p) => !previous.some((q) => q.id === p.id))]);
            setNext(page.next ?? null);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoadingMore(false);
        }
    }, [next]);

    const prepend = useCallback((post: Post) => setPosts((previous) => [post, ...previous]), []);
    const replace = useCallback((post: Post) => setPosts((previous) => previous.map((p) => (p.id === post.id ? post : p))), []);
    const remove = useCallback((id: string) => setPosts((previous) => previous.filter((p) => p.id !== id)), []);

    return { posts, hasMore: Boolean(next), loading: loadedKey !== key, loadingMore, error, loadMore, prepend, replace, remove };
}

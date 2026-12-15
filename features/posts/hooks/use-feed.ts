"use client";

import { useCallback, useMemo } from "react";
import { type InfiniteData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";

import { feedQuery, postKeys } from "../queries";
import type { FeedFilters, Post } from "../types";

/**
 * Fil paginé par curseur, mis en cache : revenir sur /home réaffiche le fil aussitôt.
 * Les éditions locales (publication, j'aime, suppression) passent par `prepend`,
 * `replace` et `remove`, qui modifient le cache sans recharger le fil.
 */
export function useFeed(filters: FeedFilters, version = 0) {
    // `version` force un rechargement (ex. après un nouvel abonnement) sans changer les filtres.
    // Options stables tant que les filtres ne changent pas (comparés par valeur).
    const keyString = JSON.stringify([filters, version]);
    const options = useMemo(() => {
        const [f, v] = JSON.parse(keyString) as [FeedFilters, number];
        return feedQuery(f, v);
    }, [keyString]);
    const queryKey = options.queryKey;
    const queryClient = useQueryClient();
    const query = useInfiniteQuery(options);

    const posts = useMemo(() => {
        const seen = new Set<string>();
        return (query.data?.pages ?? []).flatMap((page) => page.results).filter((post) => {
            if (seen.has(post.id)) return false;
            seen.add(post.id);
            return true;
        });
    }, [query.data]);

    const update = useCallback(
        (change: (posts: Post[], index: number) => Post[]) =>
            queryClient.setQueryData(queryKey, (data) =>
                data && { ...data, pages: data.pages.map((page, index) => ({ ...page, results: change(page.results, index) })) }),
        [queryClient, queryKey],
    );

    // Un j'aime, un enregistrement ou une suppression vaut pour tous les fils (accueil, abonnements,
    // auteur) ; une lecture partie avant le clic est relancée. Une publication ne va qu'au fil affiché.
    const updateAll = useCallback(
        (change: (posts: Post[]) => Post[]) =>
            updateCachedLists<InfiniteData<{ results: Post[] }>>(queryClient, postKeys.feeds(), (data) =>
                ({ ...data, pages: data.pages.map((page) => ({ ...page, results: change(page.results) })) })),
        [queryClient],
    );

    const prepend = useCallback((post: Post) => update((list, index) => (index === 0 ? [post, ...list] : list)), [update]);
    const replace = useCallback((post: Post) => updateAll((list) => list.map((p) => (p.id === post.id ? post : p))), [updateAll]);
    const remove = useCallback((id: string) => updateAll((list) => list.filter((p) => p.id !== id)), [updateAll]);
    const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
    const loadMore = useCallback(async () => {
        if (hasNextPage && !isFetchingNextPage) await fetchNextPage();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    return {
        posts,
        hasMore: Boolean(query.hasNextPage),
        loading: query.isLoading,
        loadingMore: query.isFetchingNextPage,
        error: query.error ? getErrorMessage(query.error) : null,
        loadMore,
        prepend,
        replace,
        remove,
    };
}

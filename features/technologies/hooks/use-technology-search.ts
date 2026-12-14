"use client";

import { useCallback, useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { technologySearchQuery } from "../queries";
import type { TechnologyFilters } from "../types";

interface Options extends TechnologyFilters {
    pageSize?: number;
    /** Délai avant d'interroger le serveur pendant la saisie (ms). */
    debounceMs?: number;
    /** Ne rien charger tant que false (ex. liste déroulante fermée). */
    enabled?: boolean;
}

/**
 * Recherche paginée dans le catalogue, avec anti-rebond de la saisie,
 * cache des recherches déjà faites et chargement « voir plus ».
 */
export function useTechnologySearch({
    search = "",
    category = "",
    kind = "",
    pageSize = 24,
    debounceMs = 250,
    enabled = true,
}: Options = {}) {
    const debouncedSearch = useDebouncedValue(search.trim(), debounceMs);
    const query = useInfiniteQuery({
        ...technologySearchQuery({ search: debouncedSearch, category, kind, pageSize }),
        enabled,
    });
    const items = flattenPages(query.data?.pages);
    const count = query.data?.pages[0]?.count ?? 0;
    const { fetchNextPage, refetch } = query;

    const loadMore = useCallback(() => void fetchNextPage(), [fetchNextPage]);
    const retry = useCallback(() => void refetch(), [refetch]);
    const isLoading = enabled && query.isLoading;

    return {
        items,
        count,
        isLoading,
        isLoadingMore: query.isFetchingNextPage,
        error: isLoading || !query.error ? null : getErrorMessage(query.error),
        hasMore: items.length < count,
        loadMore,
        retry,
    };
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return debounced;
}

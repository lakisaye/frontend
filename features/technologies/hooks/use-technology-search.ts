"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listTechnologies } from "../services/technologies-service";
import type { Technology, TechnologyFilters } from "../types";

interface Options extends TechnologyFilters {
    pageSize?: number;
    /** Délai avant d'interroger le serveur pendant la saisie (ms). */
    debounceMs?: number;
    /** Ne rien charger tant que false (ex. liste déroulante fermée). */
    enabled?: boolean;
}

interface SearchResult {
    /** Requête à laquelle ce résultat correspond. */
    key: string;
    items: Technology[];
    count: number;
    page: number;
    error: string | null;
}

const EMPTY: SearchResult = { key: "", items: [], count: 0, page: 1, error: null };

/**
 * Recherche paginée dans le catalogue, avec anti-rebond de la saisie,
 * annulation des requêtes obsolètes et chargement « voir plus ».
 */
export function useTechnologySearch({
    search = "",
    category = "",
    kind = "",
    pageSize = 24,
    debounceMs = 250,
    enabled = true,
}: Options = {}) {
    const [result, setResult] = useState<SearchResult>(EMPTY);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const controllerRef = useRef<AbortController | null>(null);

    const debouncedSearch = useDebouncedValue(search.trim(), debounceMs);
    const key = JSON.stringify([debouncedSearch, category, kind, pageSize, attempt]);

    // Nouvelle recherche : on repart de la page 1.
    useEffect(() => {
        if (!enabled) return;

        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;

        listTechnologies({ search: debouncedSearch, category, kind, pageSize, page: 1 }, controller.signal)
            .then((data) => setResult({ key, items: data.results, count: data.count, page: 1, error: null }))
            .catch((err: unknown) => {
                if (!isAbortError(err)) {
                    setResult({ ...EMPTY, key, error: getErrorMessage(err) });
                }
            });

        return () => controller.abort();
    }, [key, debouncedSearch, category, kind, pageSize, enabled]);

    const loadMore = useCallback(() => {
        const nextPage = result.page + 1;
        const controller = new AbortController();
        controllerRef.current = controller;
        setIsLoadingMore(true);

        listTechnologies({ search: debouncedSearch, category, kind, pageSize, page: nextPage }, controller.signal)
            .then((data) =>
                setResult((current) => ({
                    ...current,
                    items: [...current.items, ...data.results],
                    count: data.count,
                    page: nextPage,
                })),
            )
            .catch((err: unknown) => {
                if (!isAbortError(err)) {
                    setResult((current) => ({ ...current, error: getErrorMessage(err) }));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoadingMore(false);
            });
    }, [result.page, debouncedSearch, category, kind, pageSize]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);

    // Tant que le résultat ne correspond pas aux filtres courants, on est en chargement.
    const isLoading = enabled && result.key !== key;

    return {
        items: result.items,
        count: result.count,
        isLoading,
        isLoadingMore,
        error: isLoading ? null : result.error,
        hasMore: result.items.length < result.count,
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

import { infiniteQueryOptions, keepPreviousData, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import {
    getApi, getCollection, getMyApiStats, getPlaygroundStats, listApiCategories, listApiHistory, listApis, listCollections,
    listPlaygroundHistory, listProjectApis, listProviders,
} from "./services/apis-service";
import type { ApiFilters } from "./types";

export const apiKeys = {
    all: ["apis"] as const,
    lists: () => [...apiKeys.all, "list"] as const,
    list: (filters: ApiFilters) => [...apiKeys.lists(), filters] as const,
    categories: () => [...apiKeys.all, "categories"] as const,
    detail: (slug: string) => [...apiKeys.all, "detail", slug] as const,
    history: (slug: string) => [...apiKeys.all, "history", slug] as const,
    providerLists: () => [...apiKeys.all, "providers"] as const,
    providers: (search: string) => [...apiKeys.providerLists(), search] as const,
    collections: () => [...apiKeys.all, "collections"] as const,
    collection: (id: string) => [...apiKeys.all, "collection", id] as const,
    myStats: () => [...apiKeys.all, "my-stats"] as const,
    playgroundHistory: () => [...apiKeys.all, "playground", "history"] as const,
    playgroundStats: (slug: string, days: number) => [...apiKeys.all, "playground", "stats", slug, days] as const,
};

/**
 * Liste paginée du catalogue. Pendant le chargement d'une autre page ou d'un autre filtre,
 * la liste précédente reste affichée (estompée) au lieu de disparaître.
 */
export function apisQuery(filters: ApiFilters) {
    return queryOptions({
        queryKey: apiKeys.list(filters),
        queryFn: ({ signal }) => listApis(filters, signal),
        placeholderData: keepPreviousData,
    });
}

export function apiCategoriesQuery() {
    return queryOptions({
        queryKey: apiKeys.categories(),
        queryFn: ({ signal }) => listApiCategories(signal),
        staleTime: 5 * 60_000,
    });
}

export function apiQuery(slug: string) {
    return queryOptions({
        queryKey: apiKeys.detail(slug),
        queryFn: ({ signal }) => getApi(slug, signal),
    });
}

/** Qui a changé quoi (gestionnaires de l'API). */
export function apiHistoryQuery(slug: string) {
    return infiniteQueryOptions({
        queryKey: apiKeys.history(slug),
        queryFn: ({ pageParam, signal }) => listApiHistory(slug, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function providersQuery(search: string) {
    return queryOptions({
        queryKey: apiKeys.providers(search),
        queryFn: ({ signal }) => listProviders(search, signal),
        placeholderData: keepPreviousData,
    });
}

export function collectionsQuery() {
    return queryOptions({
        queryKey: apiKeys.collections(),
        queryFn: ({ signal }) => listCollections(signal),
    });
}

export function collectionQuery(id: string) {
    return queryOptions({
        queryKey: apiKeys.collection(id),
        queryFn: ({ signal }) => getCollection(id, signal),
    });
}

export function myApiStatsQuery() {
    return queryOptions({
        queryKey: apiKeys.myStats(),
        queryFn: ({ signal }) => getMyApiStats(signal),
    });
}

/** API utilisées ou exposées par un projet (onglet « API » de la fiche projet). */
export function projectApisQuery(projectSlug: string) {
    return queryOptions({
        queryKey: [...apiKeys.all, "project", projectSlug] as const,
        queryFn: ({ signal }) => listProjectApis(projectSlug, signal),
    });
}

/** Mon historique du Playground (toutes API confondues, 100 appels au plus). */
export function playgroundHistoryQuery() {
    return queryOptions({
        queryKey: apiKeys.playgroundHistory(),
        queryFn: ({ signal }) => listPlaygroundHistory("", signal),
    });
}

/** Statistiques anonymes d'usage du Playground (gestionnaires de l'API). */
export function playgroundStatsQuery(slug: string, days: 7 | 30) {
    return queryOptions({
        queryKey: apiKeys.playgroundStats(slug, days),
        queryFn: ({ signal }) => getPlaygroundStats(slug, days, signal),
        placeholderData: keepPreviousData,
    });
}

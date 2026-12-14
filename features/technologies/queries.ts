import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import { listTechnologies, listTechnologyCategories } from "./services/technologies-service";
import type { TechnologyFilters } from "./types";

export const technologyKeys = {
    all: ["technologies"] as const,
    categories: () => [...technologyKeys.all, "categories"] as const,
    search: (filters: TechnologyFilters & { pageSize: number }) => [...technologyKeys.all, "search", filters] as const,
};

/** Catégories du catalogue : quasi statiques. */
export function technologyCategoriesQuery() {
    return queryOptions({
        queryKey: technologyKeys.categories(),
        queryFn: ({ signal }) => listTechnologyCategories(signal),
        staleTime: 10 * 60_000,
    });
}

export function technologySearchQuery(filters: TechnologyFilters & { pageSize: number }) {
    return infiniteQueryOptions({
        queryKey: technologyKeys.search(filters),
        queryFn: ({ pageParam, signal }) => listTechnologies({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
        staleTime: 5 * 60_000,
    });
}

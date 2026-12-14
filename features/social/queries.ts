import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import { getSocialStats, listFollowers, listFollowing, listMembers, listSuggestions } from "./services/social-service";
import type { DirectoryFilters } from "./types";

export const socialKeys = {
    all: ["social"] as const,
    members: (filters: DirectoryFilters) => [...socialKeys.all, "members", filters] as const,
    suggestions: () => [...socialKeys.all, "suggestions"] as const,
    stats: (username: string) => [...socialKeys.all, "stats", username.toLowerCase()] as const,
    follows: (username: string, kind: string) => [...socialKeys.all, kind, username.toLowerCase()] as const,
};

/** Annuaire des développeurs, paginé (« Afficher plus »). */
export function membersQuery(filters: DirectoryFilters) {
    return infiniteQueryOptions({
        queryKey: socialKeys.members(filters),
        queryFn: ({ pageParam, signal }) => listMembers({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function suggestionsQuery() {
    return queryOptions({
        queryKey: socialKeys.suggestions(),
        queryFn: ({ signal }) => listSuggestions(signal),
        staleTime: 2 * 60_000,
    });
}

/** Abonnés / abonnements d'un membre, et mon lien avec lui. */
export function socialStatsQuery(username: string) {
    return queryOptions({
        queryKey: socialKeys.stats(username),
        queryFn: ({ signal }) => getSocialStats(username, signal),
    });
}

/** Abonnés ou abonnements d'un membre, paginés. */
export function followListQuery(username: string, kind: "followers" | "following") {
    return infiniteQueryOptions({
        queryKey: socialKeys.follows(username, kind),
        queryFn: ({ pageParam, signal }) => (kind === "followers" ? listFollowers : listFollowing)(username, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

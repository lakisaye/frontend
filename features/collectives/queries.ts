import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import {
    getCollective, listCollectiveHistory, listCollectives, listContributors, listMembers, listPendingRequests, listPosts, listResources,
    myCollectivesFeed, myInvitations,
} from "./services/collectives-service";
import type { CollectivePostKind, CollectiveScope, ResourceKind } from "./types";

type CollectiveFilters = { search?: string; category?: string; scope?: CollectiveScope };

export const collectiveKeys = {
    all: ["collectives"] as const,
    lists: () => [...collectiveKeys.all, "list"] as const,
    list: (filters: CollectiveFilters) => [...collectiveKeys.lists(), filters] as const,
    detail: (slug: string) => [...collectiveKeys.all, "detail", slug] as const,
    myFeed: () => [...collectiveKeys.all, "my-feed"] as const,
    myInvitations: () => [...collectiveKeys.all, "my-invitations"] as const,
    /** Tout ce qui appartient à un collectif (discussions, membres…), invalidable d'un coup. */
    scope: (slug: string) => [...collectiveKeys.all, "of", slug] as const,
    posts: (slug: string, kind: string) => [...collectiveKeys.scope(slug), "posts", kind] as const,
    members: (slug: string) => [...collectiveKeys.scope(slug), "members"] as const,
    history: (slug: string) => [...collectiveKeys.scope(slug), "history"] as const,
    requests: (slug: string) => [...collectiveKeys.scope(slug), "requests"] as const,
    resources: (slug: string, kind: string) => [...collectiveKeys.scope(slug), "resources", kind] as const,
    contributors: (slug: string) => [...collectiveKeys.scope(slug), "contributors"] as const,
};

/** Catalogue paginé (« Afficher plus »). */
export function collectivesQuery(filters: CollectiveFilters) {
    return infiniteQueryOptions({
        queryKey: collectiveKeys.list(filters),
        queryFn: ({ pageParam, signal }) => listCollectives({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function collectiveQuery(slug: string) {
    return queryOptions({
        queryKey: collectiveKeys.detail(slug),
        queryFn: ({ signal }) => getCollective(slug, signal),
    });
}

export function myCollectivesFeedQuery() {
    return queryOptions({
        queryKey: collectiveKeys.myFeed(),
        queryFn: ({ signal }) => myCollectivesFeed(signal),
    });
}

export function myCollectiveInvitationsQuery() {
    return queryOptions({
        queryKey: collectiveKeys.myInvitations(),
        queryFn: ({ signal }) => myInvitations(signal),
    });
}

/** Discussions d'un collectif, paginées (« Afficher plus »). */
export function collectivePostsQuery(slug: string, kind: CollectivePostKind | "") {
    return infiniteQueryOptions({
        queryKey: collectiveKeys.posts(slug, kind),
        queryFn: ({ pageParam, signal }) => listPosts(slug, { kind, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function collectiveMembersQuery(slug: string) {
    return infiniteQueryOptions({
        queryKey: collectiveKeys.members(slug),
        queryFn: ({ pageParam, signal }) => listMembers(slug, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function collectiveHistoryQuery(slug: string) {
    return infiniteQueryOptions({
        queryKey: collectiveKeys.history(slug),
        queryFn: ({ pageParam, signal }) => listCollectiveHistory(slug, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function collectiveRequestsQuery(slug: string) {
    return queryOptions({
        queryKey: collectiveKeys.requests(slug),
        queryFn: ({ signal }) => listPendingRequests(slug, signal),
    });
}

export function collectiveResourcesQuery(slug: string, kind: ResourceKind | "") {
    return queryOptions({
        queryKey: collectiveKeys.resources(slug, kind),
        queryFn: ({ signal }) => listResources(slug, kind, signal),
    });
}

export function collectiveContributorsQuery(slug: string) {
    return queryOptions({
        queryKey: collectiveKeys.contributors(slug),
        queryFn: ({ signal }) => listContributors(slug, signal),
    });
}

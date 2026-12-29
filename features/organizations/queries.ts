import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import {
    getOrganization,
    listMembers,
    listHistory,
    listMyInvitations,
    listMyMemberships,
    listPendingRequests,
    listOrganizations,
} from "./services/organizations-service";
import type { OrganizationFilters } from "./types";

export const organizationKeys = {
    all: ["organizations"] as const,
    lists: () => [...organizationKeys.all, "list"] as const,
    list: (filters: OrganizationFilters) => [...organizationKeys.lists(), filters] as const,
    detail: (slug: string) => [...organizationKeys.all, "detail", slug] as const,
    members: (slug: string) => [...organizationKeys.all, "members", slug] as const,
    mine: () => [...organizationKeys.all, "mine"] as const,
    history: (slug: string) => [...organizationKeys.all, "history", slug] as const,
    requests: (slug: string) => [...organizationKeys.all, "requests", slug] as const,
};

/** Annuaire paginé (« Afficher plus »). */
export function organizationsQuery(filters: Omit<OrganizationFilters, "page">) {
    return infiniteQueryOptions({
        queryKey: organizationKeys.list(filters),
        queryFn: ({ pageParam, signal }) => listOrganizations({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

/** Organisations d'un membre (carte du profil) : première page suffit. */
export function memberOrganizationsQuery(member: string) {
    return queryOptions({
        queryKey: organizationKeys.list({ member }),
        queryFn: ({ signal }) => listOrganizations({ member }, signal),
    });
}

export function organizationQuery(slug: string) {
    return queryOptions({
        queryKey: organizationKeys.detail(slug),
        queryFn: ({ signal }) => getOrganization(slug, signal),
    });
}

export function organizationMembersQuery(slug: string) {
    return queryOptions({
        queryKey: organizationKeys.members(slug),
        queryFn: ({ signal }) => listMembers(slug, signal),
    });
}

/** Mes adhésions et les invitations reçues (panneau « Mes organisations »). */
export function myOrganizationsQuery() {
    return queryOptions({
        queryKey: organizationKeys.mine(),
        queryFn: async ({ signal }) => {
            const [memberships, invitations] = await Promise.all([listMyMemberships(signal), listMyInvitations(signal)]);
            return { memberships, invitations };
        },
    });
}

/** Demandes et invitations en attente d'une organisation (administration). */
export function organizationRequestsQuery(slug: string) {
    return queryOptions({
        queryKey: organizationKeys.requests(slug),
        queryFn: ({ signal }) => listPendingRequests(slug, signal),
    });
}

/** Historique signé de l'organisation (gestionnaires), du plus récent au plus ancien. */
export function organizationHistoryQuery(slug: string) {
    return infiniteQueryOptions({
        queryKey: organizationKeys.history(slug),
        queryFn: ({ pageParam, signal }) => listHistory(slug, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

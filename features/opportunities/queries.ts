import { infiniteQueryOptions, keepPreviousData, queryOptions } from "@tanstack/react-query";

import { getJob, listJobs, listPublishableOrganizations, listSimilarJobs } from "./services/jobs-service";
import { listCvs, listMyApplications, listReceivedApplications } from "./services/applications-service";
import type { ApplicationFilters, JobFilters } from "./types";

export const jobKeys = {
    all: ["jobs"] as const,
    lists: () => [...jobKeys.all, "list"] as const,
    list: (filters: JobFilters) => [...jobKeys.lists(), filters] as const,
    detail: (id: string) => [...jobKeys.all, "detail", id] as const,
    similar: (id: string) => [...jobKeys.all, "similar", id] as const,
    publishable: () => [...jobKeys.all, "publishable-organizations"] as const,
};

export const applicationKeys = {
    all: ["job-applications"] as const,
    mine: () => [...applicationKeys.all, "mine"] as const,
    receivedLists: () => [...applicationKeys.all, "received"] as const,
    received: (filters: ApplicationFilters) => [...applicationKeys.receivedLists(), filters] as const,
    cvs: () => [...applicationKeys.all, "cvs"] as const,
};

/**
 * Liste des offres, page par page (« Afficher plus d'offres »). La liste précédente reste
 * affichée pendant le chargement d'un autre filtre.
 */
export function jobsQuery(filters: Omit<JobFilters, "page">) {
    return infiniteQueryOptions({
        queryKey: jobKeys.list(filters),
        queryFn: ({ signal, pageParam }) => listJobs({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (last.next ? pages.length + 1 : undefined),
        placeholderData: keepPreviousData,
    });
}

export function jobQuery(id: string) {
    return queryOptions({ queryKey: jobKeys.detail(id), queryFn: ({ signal }) => getJob(id, signal) });
}

export function similarJobsQuery(id: string) {
    return queryOptions({ queryKey: jobKeys.similar(id), queryFn: ({ signal }) => listSimilarJobs(id, signal) });
}

export function publishableOrganizationsQuery() {
    return queryOptions({
        queryKey: jobKeys.publishable(),
        queryFn: ({ signal }) => listPublishableOrganizations(signal),
        staleTime: 60_000,
    });
}

export function cvsQuery() {
    return queryOptions({ queryKey: applicationKeys.cvs(), queryFn: ({ signal }) => listCvs(signal) });
}

export function myApplicationsQuery() {
    return queryOptions({ queryKey: applicationKeys.mine(), queryFn: ({ signal }) => listMyApplications(signal) });
}

export function receivedApplicationsQuery(filters: ApplicationFilters) {
    return queryOptions({
        queryKey: applicationKeys.received(filters),
        queryFn: ({ signal }) => listReceivedApplications(filters, signal),
        placeholderData: keepPreviousData,
    });
}

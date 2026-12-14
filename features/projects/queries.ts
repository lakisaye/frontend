import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { getProject, listJournal, listJournalPage, listProjects, listProjectTechnologies } from "./services/projects-service";
import type { EntryKind, ProjectFilters } from "./types";

export const projectKeys = {
    all: ["projects"] as const,
    lists: () => [...projectKeys.all, "list"] as const,
    list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,
    technologies: () => [...projectKeys.all, "technologies"] as const,
    detail: (slug: string) => [...projectKeys.all, "detail", slug] as const,
    journal: (slug: string, kind: string) => [...projectKeys.all, "journal", slug, kind] as const,
};

export function projectsQuery(filters: ProjectFilters) {
    return queryOptions({
        queryKey: projectKeys.list(filters),
        queryFn: ({ signal }) => listProjects(filters, signal),
    });
}

export function projectTechnologiesQuery() {
    return queryOptions({
        queryKey: projectKeys.technologies(),
        queryFn: ({ signal }) => listProjectTechnologies(signal),
        staleTime: 5 * 60_000,
    });
}

export function projectQuery(slug: string) {
    return queryOptions({
        queryKey: projectKeys.detail(slug),
        queryFn: ({ signal }) => getProject(slug, signal),
    });
}

/** Journal d'un projet, paginé par curseur (« Afficher plus »). */
export function projectJournalQuery(slug: string, kind: EntryKind | "") {
    return infiniteQueryOptions({
        queryKey: projectKeys.journal(slug, kind),
        queryFn: ({ pageParam, signal }) => (pageParam ? listJournalPage(pageParam, signal) : listJournal(slug, kind, signal)),
        initialPageParam: null as string | null,
        getNextPageParam: (page) => page.next ?? null,
    });
}

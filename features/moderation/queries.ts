import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import {
    getCase, getSummary, listCases, listMyDecisions, listMyReports, listRestricted, type Restriction,
} from "./services/moderation-service";
import type { Queue } from "./types";

export interface CaseFilters { queue: Queue; reason: string; target_type: string; search: string }

export const moderationKeys = {
    all: ["moderation"] as const,
    cases: (filters: CaseFilters) => [...moderationKeys.all, "cases", filters] as const,
    case: (id: string) => [...moderationKeys.all, "case", id] as const,
};

export const myReportsQuery = () => infiniteQueryOptions({
    queryKey: [...moderationKeys.all, "my-reports"],
    queryFn: ({ pageParam, signal }) => listMyReports(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageNumber,
});

export const myDecisionsQuery = () => infiniteQueryOptions({
    queryKey: [...moderationKeys.all, "my-decisions"],
    queryFn: ({ pageParam, signal }) => listMyDecisions(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageNumber,
});

export const restrictedQuery = (kind: Restriction) => infiniteQueryOptions({
    queryKey: [...moderationKeys.all, "restricted", kind],
    queryFn: ({ pageParam, signal }) => listRestricted(kind, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageNumber,
});

export const summaryQuery = () => queryOptions({
    queryKey: [...moderationKeys.all, "summary"],
    queryFn: ({ signal }) => getSummary(signal),
});

export const casesQuery = (filters: CaseFilters) => infiniteQueryOptions({
    queryKey: moderationKeys.cases(filters),
    queryFn: ({ pageParam, signal }) => listCases(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageNumber,
});

export const caseQuery = (id: string) => queryOptions({
    queryKey: moderationKeys.case(id),
    queryFn: ({ signal }) => getCase(id, signal),
});

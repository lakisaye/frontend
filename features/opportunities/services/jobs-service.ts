import { api as http } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";

import type { Job, JobFilters, JobInput, JobSummary, PublishableOrganization } from "../types";

const BASE = "/api/v1/opportunities/jobs";
const one = (id: string) => `${BASE}/${id}`;

export function listJobs(filters: JobFilters = {}, signal?: AbortSignal) {
    const { search, sort, mine, saved, page, ...rest } = filters;
    return http.get<Paginated<JobSummary>>(
        withQuery(`${BASE}/`, {
            ...rest, search: search?.trim() || undefined, sort: sort === "recent" ? undefined : sort,
            mine: mine || undefined, saved: saved || undefined, page,
        }),
        { signal },
    );
}

export const getJob = (id: string, signal?: AbortSignal) => http.get<Job>(`${one(id)}/`, { signal });
export const listSimilarJobs = (id: string, signal?: AbortSignal) => http.get<JobSummary[]>(`${one(id)}/similar/`, { signal });
export const listPublishableOrganizations = (signal?: AbortSignal) =>
    http.get<PublishableOrganization[]>(`${BASE}/organizations/`, { signal });

export const createJob = (data: JobInput) => http.post<Job>(`${BASE}/`, data);
export const updateJob = (id: string, data: Partial<JobInput>) => http.patch<Job>(`${one(id)}/`, data);
export const deleteJob = (id: string) => http.delete(`${one(id)}/`);

export function setJobSaved(id: string, on: boolean) {
    return on ? http.post<{ is_saved: boolean }>(`${one(id)}/save/`) : http.delete<{ is_saved: boolean }>(`${one(id)}/save/`);
}

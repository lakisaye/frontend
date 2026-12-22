import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";
import type { Paginated } from "@/lib/api/types";

import type {
    DecideInput, ModerationCase, ModerationCaseDetail, ModerationSummary, MyDecision, MyReport, Queue, ReportInput, ReportResult,
    RestrictedMember,
} from "../types";

const BASE = "/api/v1/moderation";
const SOCIAL = "/api/v1/social";
const member = (username: string) => `${SOCIAL}/users/${encodeURIComponent(username)}`;

export type Restriction = "block" | "mute";

export const sendReport = (input: ReportInput) => api.post<ReportResult>(`${BASE}/reports/`, input);

export const listMyReports = (page = 1, signal?: AbortSignal) =>
    api.get<Paginated<MyReport>>(withQuery(`${BASE}/reports/mine/`, { page }), { signal });

export const listMyDecisions = (page = 1, signal?: AbortSignal) =>
    api.get<Paginated<MyDecision>>(withQuery(`${BASE}/decisions/mine/`, { page }), { signal });

export const appealDecision = (id: string, message: string) =>
    api.post<MyDecision>(`${BASE}/decisions/${id}/appeal/`, { message });

/** Bloquer ou masquer un membre (`on`), ou lever la restriction. */
export const setRestriction = (kind: Restriction, username: string, on: boolean) =>
    on ? api.put<null>(`${member(username)}/${kind}/`) : api.delete(`${member(username)}/${kind}/`);

export const listRestricted = (kind: Restriction, page = 1, signal?: AbortSignal) =>
    api.get<Paginated<RestrictedMember>>(withQuery(`${SOCIAL}/${kind}s/`, { page }), { signal });

/* Équipe de modération */

export const getSummary = (signal?: AbortSignal) => api.get<ModerationSummary>(`${BASE}/summary/`, { signal });

export const listCases = (filters: { queue: Queue; reason?: string; target_type?: string; search?: string }, page = 1, signal?: AbortSignal) =>
    api.get<Paginated<ModerationCase>>(withQuery(`${BASE}/cases/`, { ...filters, page }), { signal });

export const getCase = (id: string, signal?: AbortSignal) => api.get<ModerationCaseDetail>(`${BASE}/cases/${id}/`, { signal });

export const decideCase = (id: string, input: DecideInput) => api.post<ModerationCaseDetail>(`${BASE}/cases/${id}/decide/`, input);

export const reverseCase = (id: string, note = "") => api.post<ModerationCaseDetail>(`${BASE}/cases/${id}/reverse/`, { note });

export const rejectAppeal = (id: string, note = "") => api.post<ModerationCaseDetail>(`${BASE}/cases/${id}/reject-appeal/`, { note });

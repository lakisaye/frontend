import { api as http } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";

import type {
    Delivery, DeliveryDecision, DeliveryInput, Mission, MissionEvent, MissionFilters, MissionInput, MissionQuestion,
    MissionSummary, Proposal, ProposalInput,
} from "../types";

const BASE = "/api/v1/missions";
const one = (id: string) => `${BASE}/${id}`;

export function listMissions(filters: MissionFilters = {}, signal?: AbortSignal) {
    const { search, sort, mine, saved, assigned, page, ...rest } = filters;
    return http.get<Paginated<MissionSummary>>(
        withQuery(`${BASE}/`, {
            ...rest, search: search?.trim() || undefined, sort: sort === "recent" ? undefined : sort,
            mine: mine || undefined, saved: saved || undefined, assigned: assigned || undefined, page,
        }),
        { signal },
    );
}

export const getMission = (id: string, signal?: AbortSignal) => http.get<Mission>(`${one(id)}/`, { signal });
export const listSimilarMissions = (id: string, signal?: AbortSignal) =>
    http.get<MissionSummary[]>(`${one(id)}/similar/`, { signal });
export const createMission = (data: MissionInput) => http.post<Mission>(`${BASE}/`, data);
export const updateMission = (id: string, data: Partial<MissionInput>) => http.patch<Mission>(`${one(id)}/`, data);
export const deleteMission = (id: string) => http.delete(`${one(id)}/`);
export const cancelMission = (id: string, reason: string) => http.post<Mission>(`${one(id)}/cancel/`, { reason });
export const getMissionHistory = (id: string, signal?: AbortSignal) =>
    http.get<MissionEvent[]>(`${one(id)}/history/`, { signal });

export function setMissionSaved(id: string, on: boolean) {
    return on ? http.post<{ is_saved: boolean }>(`${one(id)}/save/`) : http.delete<{ is_saved: boolean }>(`${one(id)}/save/`);
}

// --- Propositions ---
export const listMissionProposals = (id: string, signal?: AbortSignal) =>
    http.get<Proposal[]>(`${one(id)}/proposals/`, { signal });
export const sendProposal = (id: string, data: ProposalInput) => http.post<Proposal>(`${one(id)}/proposals/`, data);
export const listMyProposals = (signal?: AbortSignal) => http.get<Proposal[]>(`${BASE}/proposals/mine/`, { signal });
export const updateProposal = (pk: string, data: Partial<ProposalInput>) =>
    http.patch<Proposal>(`${BASE}/proposals/${pk}/`, data);
export const withdrawProposal = (pk: string) => http.delete(`${BASE}/proposals/${pk}/`);
export const acceptProposal = (pk: string, message = "") =>
    http.post<Proposal>(`${BASE}/proposals/${pk}/accept/`, { message });
export const declineProposal = (pk: string, message = "") =>
    http.post<Proposal>(`${BASE}/proposals/${pk}/decline/`, { message });

// --- Livraisons ---
export const listDeliveries = (id: string, signal?: AbortSignal) =>
    http.get<Delivery[]>(`${one(id)}/deliveries/`, { signal });

export function sendDelivery(id: string, input: DeliveryInput) {
    const form = new FormData();
    form.append("message", input.message);
    for (const field of ["repository_url", "demo_url", "design_url"] as const) form.append(field, input[field]);
    for (const file of input.files) form.append("files", file);
    return http.post<Delivery>(`${one(id)}/deliveries/`, form);
}

export const reviewDelivery = (pk: string, decision: DeliveryDecision, comment = "") =>
    http.post<Delivery>(`${BASE}/deliveries/${pk}/review/`, { decision, comment });

// --- Questions ---
export const listQuestions = (id: string, signal?: AbortSignal) =>
    http.get<MissionQuestion[]>(`${one(id)}/questions/`, { signal });
export const askQuestion = (id: string, body: string) => http.post<MissionQuestion>(`${one(id)}/questions/`, { body });
export const answerQuestion = (pk: string, answer: string) =>
    http.put<MissionQuestion>(`${BASE}/questions/${pk}/answer/`, { answer });
export const deleteQuestion = (pk: string) => http.delete(`${BASE}/questions/${pk}/`);

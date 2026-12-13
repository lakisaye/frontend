import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";

import type {
    Answer, AnswerInput, Collaborator, EcosystemInput, EcosystemItem, MemberQa, QaFilters, QaStats, Question, QuestionInput, QuestionSummary, VoteResult, VoteValue,
} from "../types";

const BASE = "/api/v1/qa";
const question = (id: string) => `${BASE}/questions/${id}`;

export function listQuestions(filters: QaFilters = {}, signal?: AbortSignal) {
    const { collective, tab, kind, technology, search, page } = filters;
    return api.get<Paginated<QuestionSummary>>(
        withQuery(`${BASE}/questions/`, {
            collective, tab: tab === "all" ? undefined : tab, kind: kind || undefined,
            technology: technology || undefined, search: search?.trim() || undefined, page,
        }),
        { signal },
    );
}

export function getQaStats(collective?: string, signal?: AbortSignal) {
    return api.get<QaStats>(withQuery(`${BASE}/questions/stats/`, { collective }), { signal });
}

export function getQuestion(id: string, signal?: AbortSignal) {
    return api.get<Question>(`${question(id)}/`, { signal });
}

export function createQuestion(data: QuestionInput) {
    return api.post<Question>(`${BASE}/questions/`, data);
}

export function updateQuestion(id: string, data: Partial<QuestionInput>) {
    return api.patch<Question>(`${question(id)}/`, data);
}

export function deleteQuestion(id: string) {
    return api.delete(`${question(id)}/`);
}

export function voteQuestion(id: string, value: VoteValue) {
    return api.put<VoteResult>(`${question(id)}/vote/`, { value });
}

export function followQuestion(id: string, following: boolean) {
    return api.put<{ following: boolean }>(`${question(id)}/follow/`, { following });
}

export function acceptAnswer(id: string, answer: string | null) {
    return api.put<Question>(`${question(id)}/accept/`, { answer });
}

export function listAnswers(id: string, signal?: AbortSignal) {
    return api.get<Answer[]>(`${question(id)}/answers/`, { signal });
}

export function addAnswer(id: string, data: AnswerInput) {
    return api.post<Answer>(`${question(id)}/answers/`, data);
}

export function updateAnswer(id: string, data: Partial<AnswerInput>) {
    return api.patch<Answer>(`${BASE}/answers/${id}/`, data);
}

export function deleteAnswer(id: string) {
    return api.delete(`${BASE}/answers/${id}/`);
}

export function voteAnswer(id: string, value: VoteValue) {
    return api.put<VoteResult>(`${BASE}/answers/${id}/vote/`, { value });
}

export function listCollaborators(id: string, signal?: AbortSignal) {
    return api.get<Collaborator[]>(`${question(id)}/collaborators/`, { signal });
}

export function joinAsCollaborator(id: string, role = "") {
    return api.post<Collaborator>(`${question(id)}/collaborators/`, { role });
}

export function inviteCollaborator(id: string, username: string, role = "") {
    return api.post<Collaborator>(`${question(id)}/collaborators/invite/`, { username, role });
}

export function removeCollaborator(id: string) {
    return api.delete(`${BASE}/collaborators/${id}/`);
}

export function listEcosystem(id: string, signal?: AbortSignal) {
    return api.get<EcosystemItem[]>(`${question(id)}/ecosystem/`, { signal });
}

export function addEcosystemItem(id: string, data: EcosystemInput) {
    return api.post<EcosystemItem>(`${question(id)}/ecosystem/`, data);
}

export function updateEcosystemItem(id: string, data: Partial<EcosystemInput>) {
    return api.patch<EcosystemItem>(`${BASE}/ecosystem/${id}/`, data);
}

export function deleteEcosystemItem(id: string) {
    return api.delete(`${BASE}/ecosystem/${id}/`);
}

export function getMemberQa(username: string, signal?: AbortSignal) {
    return api.get<MemberQa>(`${BASE}/members/${encodeURIComponent(username)}/`, { signal });
}

import { api as http } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";

import type {
    Delivery, DeliveryDecision, DeliveryInput, Mission, MissionEvent, MissionFilters, MissionInput, MissionQuestion,
    MissionSummary, MyInvitations, Participant, Proposal, ProposalInput, Submission, SubmissionInput, Team, TeamInput,
    TeamInvitation,
} from "../types";

const BASE = "/api/v1/missions";
const one = (id: string) => `${BASE}/${id}`;

export function listMissions(filters: MissionFilters = {}, signal?: AbortSignal) {
    const { search, sort, mine, saved, assigned, participating, page, ...rest } = filters;
    return http.get<Paginated<MissionSummary>>(
        withQuery(`${BASE}/`, {
            ...rest, search: search?.trim() || undefined, sort: sort === "recent" ? undefined : sort,
            mine: mine || undefined, saved: saved || undefined, assigned: assigned || undefined,
            participating: participating || undefined, page,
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
export const answerQuestion = (pk: string, answer: string, previous: string) =>
    http.put<MissionQuestion>(`${BASE}/questions/${pk}/answer/`, { answer, previous });
export const deleteQuestion = (pk: string) => http.delete(`${BASE}/questions/${pk}/`);

// --- Collaboration ---
export const startCollaboration = (id: string) => http.post<Mission>(`${one(id)}/start/`, {});

// --- Compétitions : inscription, équipes, invitations ---
export const joinCompetition = (id: string, version: string) => http.post<Mission>(`${one(id)}/participation/`, { version });
export const leaveCompetition = (id: string) => http.delete<Mission>(`${one(id)}/participation/`);
export const listParticipants = (id: string, signal?: AbortSignal) =>
    http.get<Participant[]>(`${one(id)}/participants/`, { signal });
export const listTeams = (id: string, signal?: AbortSignal) => http.get<Team[]>(`${one(id)}/teams/`, { signal });
export const createTeam = (id: string, data: TeamInput) => http.post<Team>(`${one(id)}/teams/`, data);
export const listMyTeams = (signal?: AbortSignal) => http.get<Team[]>(`${BASE}/teams/mine/`, { signal });
export const updateTeam = (pk: string, data: Partial<TeamInput>) => http.patch<Team>(`${BASE}/teams/${pk}/`, data);
export const disbandTeam = (pk: string) => http.delete(`${BASE}/teams/${pk}/`);
export const joinTeam = (pk: string) => http.post<Team>(`${BASE}/teams/${pk}/join/`, {});
export const leaveTeam = (pk: string) => http.post(`${BASE}/teams/${pk}/leave/`, {});
export const removeTeamMember = (pk: string, userId: string) => http.delete<Team>(`${BASE}/teams/${pk}/members/${userId}/`);
export const inviteToTeam = (pk: string, username: string) =>
    http.post<TeamInvitation>(`${BASE}/teams/${pk}/invitations/`, { username });
export const listMyInvitations = (signal?: AbortSignal) => http.get<MyInvitations>(`${BASE}/invitations/mine/`, { signal });
export const acceptInvitation = (pk: string) => http.post<Team>(`${BASE}/invitations/${pk}/accept/`, {});
export const declineInvitation = (pk: string) => http.post(`${BASE}/invitations/${pk}/decline/`, {});
export const cancelInvitation = (pk: string) => http.delete(`${BASE}/invitations/${pk}/`);

// --- Compétitions : soumissions, évaluation, résultats ---
function submissionForm(input: Partial<SubmissionInput>) {
    const form = new FormData();
    for (const field of ["title", "description", "repository_url", "demo_url", "design_url"] as const) {
        if (input[field] !== undefined) form.append(field, input[field] ?? "");
    }
    for (const file of input.files ?? []) form.append("files", file);
    for (const pk of input.remove_files ?? []) form.append("remove_files", pk);
    return form;
}

export const listSubmissions = (id: string, signal?: AbortSignal) =>
    http.get<Submission[]>(`${one(id)}/submissions/`, { signal });
export const sendSubmission = (id: string, input: SubmissionInput) =>
    http.post<Submission>(`${one(id)}/submissions/`, submissionForm(input));
export const updateSubmission = (pk: string, input: Partial<SubmissionInput>) =>
    http.patch<Submission>(`${BASE}/submissions/${pk}/`, submissionForm(input));
export const withdrawSubmission = (pk: string) => http.delete(`${BASE}/submissions/${pk}/`);
/** `seenAt` : date de l'évaluation affichée ; le serveur refuse si quelqu'un d'autre a évalué entre-temps. */
export const evaluateSubmission = (pk: string, score: number | null, comment: string, seenAt: string | null) =>
    http.put<Submission>(`${BASE}/submissions/${pk}/evaluation/`, { score, comment, seen_at: seenAt });
export const closeCompetition = (id: string) => http.post<Mission>(`${one(id)}/close/`, {});
export const publishResults = (id: string, ranking: { submission: string; rank: number }[]) =>
    http.post<Mission>(`${one(id)}/results/`, { ranking });

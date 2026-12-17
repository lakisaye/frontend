import { infiniteQueryOptions, keepPreviousData, queryOptions } from "@tanstack/react-query";

import {
    getMission, getMissionHistory, listDeliveries, listMissionProposals, listMissions, listMyInvitations, listMyProposals,
    listMyTeams, listParticipants, listQuestions, listSimilarMissions, listSubmissions, listTeams,
} from "./services/missions-service";
import type { MissionFilters } from "./types";

export const missionKeys = {
    all: ["missions"] as const,
    lists: () => [...missionKeys.all, "list"] as const,
    list: (filters: MissionFilters) => [...missionKeys.lists(), filters] as const,
    detail: (id: string) => [...missionKeys.all, "detail", id] as const,
    similar: (id: string) => [...missionKeys.all, "similar", id] as const,
    proposals: (id: string) => [...missionKeys.all, "proposals", id] as const,
    myProposals: () => [...missionKeys.all, "my-proposals"] as const,
    deliveries: (id: string) => [...missionKeys.all, "deliveries", id] as const,
    history: (id: string) => [...missionKeys.all, "history", id] as const,
    questions: (id: string) => [...missionKeys.all, "questions", id] as const,
    teams: (id: string) => [...missionKeys.all, "teams", id] as const,
    submissions: (id: string) => [...missionKeys.all, "submissions", id] as const,
    participants: (id: string) => [...missionKeys.all, "participants", id] as const,
    myTeams: () => [...missionKeys.all, "my-teams"] as const,
    myInvitations: () => [...missionKeys.all, "my-invitations"] as const,
};

/** Missions page par page ; la liste précédente reste affichée pendant un changement de filtre. */
export function missionsQuery(filters: Omit<MissionFilters, "page">) {
    return infiniteQueryOptions({
        queryKey: missionKeys.list(filters),
        queryFn: ({ signal, pageParam }) => listMissions({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (last.next ? pages.length + 1 : undefined),
        placeholderData: keepPreviousData,
    });
}

export const missionQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.detail(id), queryFn: ({ signal }) => getMission(id, signal) });
export const similarMissionsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.similar(id), queryFn: ({ signal }) => listSimilarMissions(id, signal) });
export const missionProposalsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.proposals(id), queryFn: ({ signal }) => listMissionProposals(id, signal) });
export const myProposalsQuery = () =>
    queryOptions({ queryKey: missionKeys.myProposals(), queryFn: ({ signal }) => listMyProposals(signal) });
export const deliveriesQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.deliveries(id), queryFn: ({ signal }) => listDeliveries(id, signal) });
export const historyQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.history(id), queryFn: ({ signal }) => getMissionHistory(id, signal) });
export const questionsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.questions(id), queryFn: ({ signal }) => listQuestions(id, signal) });
export const teamsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.teams(id), queryFn: ({ signal }) => listTeams(id, signal) });
export const submissionsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.submissions(id), queryFn: ({ signal }) => listSubmissions(id, signal) });
export const participantsQuery = (id: string) =>
    queryOptions({ queryKey: missionKeys.participants(id), queryFn: ({ signal }) => listParticipants(id, signal) });
export const myTeamsQuery = () =>
    queryOptions({ queryKey: missionKeys.myTeams(), queryFn: ({ signal }) => listMyTeams(signal) });
export const myInvitationsQuery = () =>
    queryOptions({ queryKey: missionKeys.myInvitations(), queryFn: ({ signal }) => listMyInvitations(signal) });

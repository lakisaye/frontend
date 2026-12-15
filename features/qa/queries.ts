import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import { getMemberQa, getQaStats, getQuestion, listAnswers, listCollaborators, listEcosystem, listQuestions } from "./services/qa-service";
import type { QaFilters } from "./types";

export const qaKeys = {
    all: ["qa"] as const,
    thread: (id: string) => [...qaKeys.all, "thread", id] as const,
    lists: () => [...qaKeys.all, "questions"] as const,
    questions: (filters: Omit<QaFilters, "page">) => [...qaKeys.lists(), filters] as const,
    stats: (collective?: string) => [...qaKeys.all, "stats", collective ?? ""] as const,
    member: (username: string) => [...qaKeys.all, "member", username.toLowerCase()] as const,
};

/** Fil d'une question : la question, ses réponses, ses collaborateurs et son écosystème, chargés ensemble. */
export function questionThreadQuery(id: string) {
    return queryOptions({
        queryKey: qaKeys.thread(id),
        queryFn: async ({ signal }) => {
            const [question, answers, collaborators, ecosystem] = await Promise.all([
                getQuestion(id, signal), listAnswers(id, signal), listCollaborators(id, signal), listEcosystem(id, signal),
            ]);
            return { question, answers, collaborators, ecosystem };
        },
    });
}

/** Questions filtrées, paginées (« Afficher plus »). */
export function questionsQuery(filters: Omit<QaFilters, "page">) {
    return infiniteQueryOptions({
        queryKey: qaKeys.questions(filters),
        queryFn: ({ pageParam, signal }) => listQuestions({ ...filters, page: pageParam }, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function qaStatsQuery(collective?: string) {
    return queryOptions({
        queryKey: qaKeys.stats(collective),
        queryFn: ({ signal }) => getQaStats(collective, signal),
    });
}

/** Réputation et activité Q&R d'un membre. */
export function memberQaQuery(username: string) {
    return queryOptions({
        queryKey: qaKeys.member(username),
        queryFn: ({ signal }) => getMemberQa(username, signal),
    });
}

import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { nextPageNumber } from "@/lib/api/query-pages";

import { getConversation, getUnread, listCollectiveChannels, listContacts, listConversations, listMessages, listPeople, listPins } from "./services/messaging-service";

/** Actualisation régulière en attendant le temps réel (phase 5) ; suspendue quand l'onglet est caché. */
export const POLL = { thread: 4_000, list: 10_000, badge: 30_000 } as const;

export const messagingKeys = {
    all: ["messaging"] as const,
    lists: () => [...messagingKeys.all, "list"] as const,
    list: (search: string) => [...messagingKeys.lists(), search] as const,
    /** Rangé avec les listes : rafraîchi en même temps qu'elles. */
    collectives: () => [...messagingKeys.lists(), { collectives: true }] as const,
    detail: (id: string) => [...messagingKeys.all, "detail", id] as const,
    messages: (id: string) => [...messagingKeys.all, "messages", id] as const,
    changes: (id: string) => [...messagingKeys.all, "changes", id] as const,
    pins: (id: string) => [...messagingKeys.all, "pins", id] as const,
    contacts: (search: string) => [...messagingKeys.all, "contacts", search] as const,
    people: (id: string, search: string) => [...messagingKeys.all, "people", id, search] as const,
    unread: () => [...messagingKeys.all, "unread"] as const,
};

export function conversationsQuery(search: string) {
    return infiniteQueryOptions({
        queryKey: messagingKeys.list(search),
        queryFn: ({ pageParam, signal }) => listConversations(search, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
        refetchInterval: POLL.list,
        refetchOnWindowFocus: "always",
        staleTime: 0,
    });
}

export function collectiveChannelsQuery() {
    return queryOptions({
        queryKey: messagingKeys.collectives(),
        queryFn: ({ signal }) => listCollectiveChannels(signal),
        refetchInterval: POLL.list,
        refetchOnWindowFocus: "always",
        staleTime: 0,
    });
}

export function conversationQuery(id: string) {
    return queryOptions({
        queryKey: messagingKeys.detail(id),
        queryFn: ({ signal }) => getConversation(id, signal),
        staleTime: 0,
    });
}

export function messagesQuery(id: string) {
    return infiniteQueryOptions({
        queryKey: messagingKeys.messages(id),
        queryFn: ({ pageParam, signal }) => listMessages(id, pageParam, signal),
        initialPageParam: null as string | null,
        getNextPageParam: (page) => page.next ?? null,
        staleTime: 0,
    });
}

export function pinsQuery(id: string) {
    return queryOptions({
        queryKey: messagingKeys.pins(id),
        queryFn: ({ signal }) => listPins(id, signal),
        refetchInterval: POLL.list,
        staleTime: 0,
    });
}

export function contactsQuery(search: string) {
    return infiniteQueryOptions({
        queryKey: messagingKeys.contacts(search),
        queryFn: ({ pageParam, signal }) => listContacts(search, pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: nextPageNumber,
    });
}

export function peopleQuery(id: string, search: string) {
    return queryOptions({
        queryKey: messagingKeys.people(id, search),
        queryFn: ({ signal }) => listPeople(id, search, signal),
        enabled: search !== "",
        staleTime: 30_000,
    });
}

export function unreadQuery() {
    return queryOptions({
        queryKey: messagingKeys.unread(),
        queryFn: ({ signal }) => getUnread(signal),
        refetchInterval: POLL.badge,
        refetchOnWindowFocus: "always",
    });
}

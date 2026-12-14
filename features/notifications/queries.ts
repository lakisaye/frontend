import { infiniteQueryOptions } from "@tanstack/react-query";

import { listNotifications, listNotificationsPage } from "./services/notifications-service";
import type { NotificationFilter } from "./types";

export const notificationKeys = {
    all: ["notifications"] as const,
    list: (filter: NotificationFilter) => [...notificationKeys.all, "list", filter] as const,
};

/**
 * Notifications paginées par curseur. Toujours considérées comme périmées :
 * la liste en cache s'affiche aussitôt, puis se met à jour à chaque visite.
 */
export function notificationsQuery(filter: NotificationFilter) {
    return infiniteQueryOptions({
        queryKey: notificationKeys.list(filter),
        queryFn: ({ pageParam, signal }) => (pageParam ? listNotificationsPage(pageParam, signal) : listNotifications(filter, signal)),
        initialPageParam: null as string | null,
        getNextPageParam: (page) => page.next ?? null,
        staleTime: 0,
    });
}

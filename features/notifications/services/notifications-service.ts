import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { CursorPage } from "@/features/posts/types";

import type { Notification, NotificationCategory, NotificationCount, NotificationFilter } from "../types";

const BASE = "/api/v1/notifications";

export function listNotifications(filter: NotificationFilter, signal?: AbortSignal) {
    return api.get<CursorPage<Notification>>(
        withQuery(`${BASE}/`, { filter: filter === "all" ? undefined : filter }), { signal },
    );
}

/** Page suivante : l'URL `next` du curseur, ramenée à un chemin relatif. */
export function listNotificationsPage(nextUrl: string, signal?: AbortSignal) {
    const url = new URL(nextUrl);
    return api.get<CursorPage<Notification>>(`${url.pathname}${url.search}`, { signal });
}

export function getNotificationCount(signal?: AbortSignal) {
    return api.get<NotificationCount>(`${BASE}/count/`, { signal });
}

export function markNotification(id: string, isRead: boolean) {
    return api.patch<Notification>(`${BASE}/${id}/`, { is_read: isRead });
}

export function markAllNotifications(category?: NotificationCategory) {
    return api.post<NotificationCount>(`${BASE}/read-all/`, category ? { category } : {});
}

export function deleteNotification(id: string) {
    return api.delete(`${BASE}/${id}/`);
}

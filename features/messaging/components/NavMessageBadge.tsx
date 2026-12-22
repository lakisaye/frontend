"use client";

import { useQuery } from "@tanstack/react-query";

import { badgeLabel } from "@/features/notifications/constants";

import { unreadQuery } from "../queries";

/** Pastille des messages privés non lus, posée sur l'icône Échanges. */
export function NavMessageBadge({ enabled }: { enabled: boolean }) {
    const { data } = useQuery({ ...unreadQuery(), enabled });
    const unread = enabled ? data?.messages ?? 0 : 0;
    if (unread === 0) return null;
    return (
        <span data-testid="unread-messages" className="absolute -right-2 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {badgeLabel(unread)}
            <span className="sr-only"> message{unread > 1 ? "s" : ""} non lu{unread > 1 ? "s" : ""}</span>
        </span>
    );
}

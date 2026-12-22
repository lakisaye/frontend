"use client";

import { useQuery } from "@tanstack/react-query";

import { badgeLabel } from "@/features/notifications/constants";

import { unreadQuery } from "../queries";

/** Nombre de messages privés non lus, ou simple point s'il n'y a du nouveau que dans les salons, posée sur l'icône Échanges. */
export function NavMessageBadge({ enabled }: { enabled: boolean }) {
    const { data } = useQuery({ ...unreadQuery(), enabled });
    const unread = enabled ? data?.messages ?? 0 : 0;
    if (unread === 0 && enabled && data?.channels) {
        return (
            <span data-testid="unread-channels" className="absolute -top-1 -right-1 size-2.5 rounded-full bg-rose-600 ring-2 ring-white">
                <span className="sr-only"> du nouveau dans vos salons</span>
            </span>
        );
    }
    if (unread === 0) return null;
    return (
        <span data-testid="unread-messages" className="absolute -right-2 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {badgeLabel(unread)}
            <span className="sr-only"> message{unread > 1 ? "s" : ""} non lu{unread > 1 ? "s" : ""}</span>
        </span>
    );
}

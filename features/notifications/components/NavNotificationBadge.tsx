"use client";

import { badgeLabel } from "../constants";
import { useNotificationCounts } from "../store";

/** Pastille du nombre de notifications non lues, posée sur la cloche de la barre de navigation. */
export function NavNotificationBadge({ enabled }: { enabled: boolean }) {
    const counts = useNotificationCounts(enabled);
    const unread = enabled ? counts?.unread ?? 0 : 0;
    if (unread === 0) return null;
    return (
        <span className="absolute -right-2 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {badgeLabel(unread)}
            <span className="sr-only"> notification{unread > 1 ? "s" : ""} non lue{unread > 1 ? "s" : ""}</span>
        </span>
    );
}

"use client";

import { useEffect, useSyncExternalStore } from "react";

import { getNotificationCount } from "./services/notifications-service";
import type { NotificationCount } from "./types";

/** Actualisation du badge : toutes les 60 s, et au retour sur l'onglet. */
export const POLL_INTERVAL = 60_000;

let counts: NotificationCount | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function setNotificationCounts(next: NotificationCount | null) {
    counts = next;
    listeners.forEach((listener) => listener());
}

export async function refreshNotificationCounts() {
    try {
        setNotificationCounts(await getNotificationCount());
    } catch {
        /* hors ligne ou session expirée : le badge garde sa dernière valeur */
    }
}

/**
 * Compteurs de notifications non lues, partagés entre la barre de navigation et la page.
 * `poll` : un seul composant (la barre) interroge l'API à intervalle régulier.
 */
export function useNotificationCounts(poll = false) {
    const value = useSyncExternalStore(subscribe, () => counts, () => null);
    useEffect(() => {
        if (!poll) return;
        void refreshNotificationCounts();
        const refreshIfVisible = () => {
            if (document.visibilityState === "visible") void refreshNotificationCounts();
        };
        const timer = window.setInterval(refreshIfVisible, POLL_INTERVAL);
        document.addEventListener("visibilitychange", refreshIfVisible);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", refreshIfVisible);
        };
    }, [poll]);
    return value;
}

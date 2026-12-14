import { QueryClient, isServer } from "@tanstack/react-query";

import { isApiError } from "./errors";

/**
 * Réglages communs du cache de données (TanStack Query).
 *
 * - `staleTime` : une donnée lue il y a moins de 30 s est réaffichée sans requête ;
 *   au-delà, elle s'affiche tout de suite puis se met à jour en arrière-plan.
 * - `gcTime` : une page quittée garde ses données 5 min (retour arrière instantané).
 * - Pas de nouvel essai sur une erreur 4xx (404, 403…) : seule une panne réseau
 *   ou une erreur serveur est retentée, une fois.
 */
function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                gcTime: 5 * 60_000,
                refetchOnWindowFocus: false,
                retry: (failureCount, error) => {
                    if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
                    return failureCount < 1;
                },
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Un client par requête côté serveur (jamais partagé entre utilisateurs),
 * un seul côté navigateur (le cache survit aux navigations).
 */
export function getQueryClient() {
    if (isServer) return makeQueryClient();
    browserQueryClient ??= makeQueryClient();
    return browserQueryClient;
}

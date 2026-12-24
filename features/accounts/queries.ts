import { queryOptions } from "@tanstack/react-query";

import { getClosureStatus, getMe } from "./services/accounts-service";

export const accountKeys = {
    all: ["accounts"] as const,
    me: () => [...accountKeys.all, "me"] as const,
    closure: () => [...accountKeys.all, "closure"] as const,
};

/** Mon compte (identifiants, courriel) pour la page Réglages. */
export function meQuery() {
    return queryOptions({
        queryKey: accountKeys.me(),
        queryFn: ({ signal }) => getMe(signal),
    });
}

/** Suppression du compte : toujours relue, car on revient ici après avoir réglé un point ailleurs. */
export function closureQuery() {
    return queryOptions({
        queryKey: accountKeys.closure(),
        queryFn: ({ signal }) => getClosureStatus(signal),
        staleTime: 0,
    });
}

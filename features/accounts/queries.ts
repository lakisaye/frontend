import { queryOptions } from "@tanstack/react-query";

import { getMe } from "./services/accounts-service";

export const accountKeys = {
    all: ["accounts"] as const,
    me: () => [...accountKeys.all, "me"] as const,
};

/** Mon compte (identifiants, courriel) pour la page Réglages. */
export function meQuery() {
    return queryOptions({
        queryKey: accountKeys.me(),
        queryFn: ({ signal }) => getMe(signal),
    });
}

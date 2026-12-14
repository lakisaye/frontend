import { queryOptions } from "@tanstack/react-query";

import { getMyProfile, getProfile } from "./services/profiles-service";

export const profileKeys = {
    all: ["profiles"] as const,
    me: () => [...profileKeys.all, "me"] as const,
    detail: (username: string) => [...profileKeys.all, "detail", username] as const,
};

/** Mon profil (`username` absent) ou celui d'un membre. */
export function profileQuery(username?: string) {
    const queryKey: readonly string[] = username ? profileKeys.detail(username) : profileKeys.me();
    return queryOptions({
        queryKey,
        queryFn: ({ signal }) => (username ? getProfile(username, signal) : getMyProfile(signal)),
    });
}

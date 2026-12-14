"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";

import { profileKeys, profileQuery } from "../queries";
import type { Profile } from "../types";

/**
 * Charge un profil : le mien (`username` absent) ou celui d'un membre, depuis le cache.
 * `setProfile` permet aux éditeurs de mettre la page à jour sans recharger.
 */
export function useProfile(username?: string) {
    const queryClient = useQueryClient();
    const query = useQuery(profileQuery(username));

    const setProfile = useCallback((next: Profile) => {
        // Mon profil est lisible sous deux clés (/profile et /profile/<moi>) : on garde les deux à jour.
        if (next.is_owner) queryClient.setQueryData(profileKeys.me(), next);
        queryClient.setQueryData(profileKeys.detail(next.user.username), next);
    }, [queryClient]);

    const { refetch } = query;
    const reload = useCallback(() => void refetch(), [refetch]);

    return {
        profile: query.data ?? null,
        setProfile,
        status: loadStatus(query),
        error: query.error ? getErrorMessage(query.error) : null,
        reload,
    };
}

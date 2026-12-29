"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";

import { organizationKeys, organizationMembersQuery, organizationQuery } from "../queries";
import type { Membership, Organization } from "../types";

/**
 * Charge une organisation et ses membres (en parallèle, depuis le cache) ;
 * `reload` relit tout ce qui en dépend en arrière-plan (ex. après une adhésion), sans repasser par le squelette.
 */
export function useOrganization(slug: string) {
    const queryClient = useQueryClient();
    const organization = useQuery(organizationQuery(slug));
    const members = useQuery(organizationMembersQuery(slug));

    const setOrganization = useCallback(
        (next: Organization) => queryClient.setQueryData(organizationKeys.detail(slug), next),
        [queryClient, slug],
    );
    const setMembers = useCallback(
        (next: Membership[]) => queryClient.setQueryData(organizationKeys.members(slug), next),
        [queryClient, slug],
    );
    const reload = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(slug) });
        void queryClient.invalidateQueries({ queryKey: organizationKeys.members(slug) });
        void queryClient.invalidateQueries({ queryKey: organizationKeys.history(slug) });
        void queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
        void queryClient.invalidateQueries({ queryKey: organizationKeys.mine() });
    }, [queryClient, slug]);

    // La page attend l'organisation et ses membres ; une erreur de l'un ou l'autre s'affiche.
    const both = {
        data: organization.data !== undefined && members.data !== undefined ? true : undefined,
        isError: organization.isError || members.isError,
        error: organization.error ?? members.error,
    };

    return {
        organization: organization.data ?? null,
        setOrganization,
        members: members.data ?? [],
        setMembers,
        status: loadStatus(both),
        error: both.error ? getErrorMessage(both.error) : null,
        reload,
    };
}

"use client";

import { useQuery } from "@tanstack/react-query";

import { myCollectiveInvitationsQuery } from "@/features/collectives/queries";
import { myInvitationsQuery } from "@/features/missions/queries";
import { receivedApplicationsQuery } from "@/features/opportunities/queries";
import { myOrganizationsQuery } from "@/features/organizations/queries";

import type { PendingKey } from "./nav";

/**
 * Ce qui attend une réponse de ma part : invitations (organisations, collectifs, équipes)
 * et candidatures reçues pas encore examinées. Mêmes requêtes (et même cache) que les sections.
 */
export function usePendingCounts(): Record<PendingKey, number> {
    const organizations = useQuery(myOrganizationsQuery()).data?.invitations.length ?? 0;
    const collectives = useQuery(myCollectiveInvitationsQuery()).data?.length ?? 0;
    const teams = useQuery(myInvitationsQuery()).data?.received.length ?? 0;
    const recruitment = useQuery(receivedApplicationsQuery({ stage: "received" })).data?.length ?? 0;
    return { organizations, collectives, teams, recruitment };
}

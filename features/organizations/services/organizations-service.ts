import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";
import type { Paginated } from "@/lib/api/types";

import type {
    InviteInput,
    MemberRole,
    Membership,
    MembershipRequest,
    MyMembership,
    Organization,
    OrganizationEvent,
    OrganizationFilters,
    OrganizationInput,
    OrganizationSummary,
} from "../types";

const BASE = "/api/v1/organizations";
const org = (slug: string) => `${BASE}/${encodeURIComponent(slug)}`;

export function listOrganizations(filters: OrganizationFilters = {}, signal?: AbortSignal) {
    return api.get<Paginated<OrganizationSummary>>(withQuery(`${BASE}/`, { ...filters, followed: filters.followed || undefined, hiring: filters.hiring || undefined }), { signal });
}

export function getOrganization(slug: string, signal?: AbortSignal) {
    return api.get<Organization>(`${org(slug)}/`, { signal });
}

export function createOrganization(data: OrganizationInput) {
    return api.post<Organization>(`${BASE}/`, data);
}

export function updateOrganization(slug: string, data: Partial<OrganizationInput>) {
    return api.patch<Organization>(`${org(slug)}/`, data);
}

export function deleteOrganization(slug: string) {
    return api.delete<null>(`${org(slug)}/`);
}

/** Fermer (rien n'est effacé) ou rouvrir. */
export function setOrganizationClosed(slug: string, closed: boolean) {
    return closed ? api.post<Organization>(`${org(slug)}/closure/`, {}) : api.delete<Organization>(`${org(slug)}/closure/`);
}

export function listHistory(slug: string, page: number, signal?: AbortSignal) {
    return api.get<Paginated<OrganizationEvent>>(withQuery(`${org(slug)}/history/`, { page }), { signal });
}

export function uploadLogo(slug: string, file: File) {
    const body = new FormData();
    body.append("logo", file);
    return api.put<Organization>(`${org(slug)}/logo/`, body);
}

/** Suivre ou ne plus suivre une organisation (nouvelles offres notifiées). */
export function setOrganizationFollow(slug: string, on: boolean) {
    return on ? api.post<Organization>(`${org(slug)}/follow/`, {}) : api.delete<Organization>(`${org(slug)}/follow/`);
}

export function deleteLogo(slug: string) {
    return api.delete<Organization>(`${org(slug)}/logo/`);
}

// --- Membres ---------------------------------------------------------------

export function listMembers(slug: string, signal?: AbortSignal) {
    return api.get<Membership[]>(`${org(slug)}/members/`, { signal });
}

export function updateMember(slug: string, memberId: string, data: { role?: MemberRole; title?: string }) {
    return api.patch<Membership>(`${org(slug)}/members/${memberId}/`, data);
}

export function removeMember(slug: string, memberId: string) {
    return api.delete<null>(`${org(slug)}/members/${memberId}/`);
}

export function leaveOrganization(slug: string) {
    return api.post<null>(`${org(slug)}/leave/`);
}

// --- Invitations et demandes --------------------------------------------

export function listPendingRequests(slug: string, signal?: AbortSignal) {
    return api.get<MembershipRequest[]>(`${org(slug)}/requests/`, { signal });
}

export function inviteMember(slug: string, data: InviteInput) {
    return api.post<MembershipRequest>(`${org(slug)}/invitations/`, data);
}

export function requestToJoin(slug: string, message = "") {
    return api.post<MembershipRequest>(`${org(slug)}/join/`, { message });
}

export function acceptRequest(id: string) {
    return api.post<Membership>(`${BASE}/requests/${id}/accept/`);
}

export function declineRequest(id: string) {
    return api.post<null>(`${BASE}/requests/${id}/decline/`);
}

export function cancelRequest(id: string) {
    return api.post<null>(`${BASE}/requests/${id}/cancel/`);
}

// --- Mon espace ----------------------------------------------------------

export function listMyMemberships(signal?: AbortSignal) {
    return api.get<MyMembership[]>(`${BASE}/me/memberships/`, { signal });
}

export function listMyInvitations(signal?: AbortSignal) {
    return api.get<MembershipRequest[]>(`${BASE}/me/invitations/`, { signal });
}

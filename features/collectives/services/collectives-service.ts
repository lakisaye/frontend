import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type {
    Collective,
    CollectiveComment,
    CollectiveContributor,
    CollectiveEvent,
    CollectiveInput,
    CollectiveMember,
    CollectivePost,
    CollectivePostInput,
    CollectivePostKind,
    CollectiveRequest,
    CollectiveResource,
    CollectiveResourceInput,
    CollectiveRole,
    CollectiveScope,
    CollectiveSummary,
    JoinResult,
    Paginated,
    ResourceKind,
} from "../types";

const BASE = "/api/v1/collectives";
const one = (slug: string) => `${BASE}/${encodeURIComponent(slug)}`;

// --- Collectifs ---------------------------------------------------------------------

export function listCollectives(
    filters: { search?: string; category?: string; scope?: CollectiveScope; page?: number } = {},
    signal?: AbortSignal,
) {
    const { search, category, scope, page } = filters;
    return api.get<Paginated<CollectiveSummary>>(
        withQuery(`${BASE}/`, { search: search?.trim(), category, scope: scope === "all" ? undefined : scope, page }),
        { signal },
    );
}

export function getCollective(slug: string, signal?: AbortSignal) {
    return api.get<Collective>(`${one(slug)}/`, { signal });
}

export function createCollective(data: CollectiveInput) {
    return api.post<Collective>(`${BASE}/`, data);
}

export function updateCollective(slug: string, data: Partial<CollectiveInput>) {
    return api.patch<Collective>(`${one(slug)}/`, data);
}

export function deleteCollective(slug: string) {
    return api.delete(`${one(slug)}/`);
}

/** Lecture seule, sans rien effacer ; réversible. */
export function setCollectiveArchived(slug: string, on: boolean) {
    const path = `${one(slug)}/archive/`;
    return on ? api.post<Collective>(path) : api.delete<Collective>(path);
}

/** Proposer le collectif à un membre : rien ne change avant sa réponse. */
export function offerTransfer(slug: string, memberId: string) {
    return api.post<Collective>(`${one(slug)}/transfer/`, { member_id: memberId });
}

/** Retirer sa proposition, ou la refuser. */
export function endTransfer(slug: string) {
    return api.delete<Collective>(`${one(slug)}/transfer/`);
}

export function acceptTransfer(slug: string) {
    return api.post<Collective>(`${one(slug)}/transfer/accept/`);
}

export function listCollectiveHistory(slug: string, page: number, signal?: AbortSignal) {
    return api.get<Paginated<CollectiveEvent>>(withQuery(`${one(slug)}/history/`, { page }), { signal });
}

export function joinCollective(slug: string, message = "") {
    return api.post<JoinResult>(`${one(slug)}/join/`, { message });
}

export function leaveCollective(slug: string) {
    return api.post<Collective>(`${one(slug)}/leave/`);
}

export function myCollectivesFeed(signal?: AbortSignal) {
    return api.get<Paginated<CollectivePost>>(`${BASE}/feed/`, { signal });
}

export function myInvitations(signal?: AbortSignal) {
    return api.get<CollectiveRequest[]>(`${BASE}/invitations/`, { signal });
}

/** Répondre à une invitation / demande (accept, decline, cancel). */
export function answerRequest(id: string, action: "accept" | "decline" | "cancel") {
    return api.post(`${BASE}/requests/${id}/${action}/`);
}

// --- Membres ------------------------------------------------------------------------

export function listMembers(slug: string, page = 1, signal?: AbortSignal) {
    return api.get<Paginated<CollectiveMember>>(withQuery(`${one(slug)}/members/`, { page }), { signal });
}

export function listContributors(slug: string, signal?: AbortSignal) {
    return api.get<CollectiveContributor[]>(`${one(slug)}/contributors/`, { signal });
}

export function setMemberRole(slug: string, memberId: string, role: CollectiveRole) {
    return api.patch<CollectiveMember>(`${one(slug)}/members/${memberId}/`, { role });
}

export function removeMember(slug: string, memberId: string) {
    return api.delete(`${one(slug)}/members/${memberId}/`);
}

export function listPendingRequests(slug: string, signal?: AbortSignal) {
    return api.get<CollectiveRequest[]>(`${one(slug)}/requests/`, { signal });
}

export function inviteMember(slug: string, username: string, message = "") {
    return api.post<CollectiveRequest>(`${one(slug)}/requests/`, { username, message });
}

// --- Discussions --------------------------------------------------------------------

export function listPosts(slug: string, filters: { kind?: CollectivePostKind | ""; page?: number } = {}, signal?: AbortSignal) {
    return api.get<Paginated<CollectivePost>>(withQuery(`${one(slug)}/posts/`, { kind: filters.kind || undefined, page: filters.page }), { signal });
}

export function createPost(slug: string, data: CollectivePostInput) {
    return api.post<CollectivePost>(`${one(slug)}/posts/`, data);
}

export function updatePost(slug: string, id: string, data: Partial<CollectivePostInput>) {
    return api.patch<CollectivePost>(`${one(slug)}/posts/${id}/`, data);
}

export function deletePost(slug: string, id: string) {
    return api.delete(`${one(slug)}/posts/${id}/`);
}

export function setPostLike(slug: string, id: string, on: boolean) {
    const path = `${one(slug)}/posts/${id}/like/`;
    return on ? api.put<CollectivePost>(path) : api.delete<CollectivePost>(path);
}

export function setPostPinned(slug: string, id: string, on: boolean) {
    const path = `${one(slug)}/posts/${id}/pin/`;
    return on ? api.put<CollectivePost>(path) : api.delete<CollectivePost>(path);
}

export function listComments(slug: string, postId: string, signal?: AbortSignal) {
    return api.get<CollectiveComment[]>(`${one(slug)}/posts/${postId}/comments/`, { signal });
}

/** Commentaire (contenu Tiptap de Comment Box) ou réponse à `parent`. */
export function addComment(slug: string, postId: string, content_json: unknown, parent?: string) {
    return api.post<CollectiveComment>(`${one(slug)}/posts/${postId}/comments/`, { content_json, parent: parent ?? null });
}

/** Ajoute ou retire la réaction du membre connecté ; renvoie le résumé à jour. */
export function toggleCommentReaction(slug: string, commentId: string, emoji: string) {
    return api.post<{ emoji: string; count: number; reacted: boolean }[]>(
        `${one(slug)}/comments/${commentId}/reactions/`, { emoji },
    );
}

export function deleteComment(slug: string, commentId: string) {
    return api.delete(`${one(slug)}/comments/${commentId}/`);
}

// --- Ressources ---------------------------------------------------------------------

export function listResources(slug: string, kind: ResourceKind | "" = "", signal?: AbortSignal) {
    return api.get<Paginated<CollectiveResource>>(withQuery(`${one(slug)}/resources/`, { kind: kind || undefined }), { signal });
}

export function addResource(slug: string, data: CollectiveResourceInput) {
    return api.post<CollectiveResource>(`${one(slug)}/resources/`, data);
}

export function deleteResource(slug: string, id: string) {
    return api.delete(`${one(slug)}/resources/${id}/`);
}

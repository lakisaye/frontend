import type { CursorPage } from "@/features/posts/types";
import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";
import type { Paginated } from "@/lib/api/types";

import type { QuestionInput } from "@/features/qa/types";

import type { ChannelInput, ChannelLayout, CollectiveChannels, Conversation, ConversationDetail, Correspondent, GroupInput, Message, MessageChanges, Unread, LinkedKind } from "../types";

const BASE = "/api/v1/messaging";
const conversation = (id: string) => `${BASE}/conversations/${id}`;

export function listConversations(search: string, page: number, signal?: AbortSignal) {
    return api.get<Paginated<Conversation>>(
        withQuery(`${BASE}/conversations/`, { search: search.trim() || undefined, page }), { signal });
}

/** Ouvre la conversation avec un membre ; elle est créée si c'est la première fois. */
export function startConversation(username: string) {
    return api.post<ConversationDetail>(`${BASE}/conversations/`, { username });
}

export function getConversation(id: string, signal?: AbortSignal) {
    return api.get<ConversationDetail>(`${conversation(id)}/`, { signal });
}

export function pinConversation(id: string, pinned: boolean) {
    return api.patch<ConversationDetail>(`${conversation(id)}/`, { is_pinned: pinned });
}

/** Retire la conversation de ma liste ; elle revient au prochain message. */
export function hideConversation(id: string) {
    return api.delete(`${conversation(id)}/`);
}

export function markConversationRead(id: string, message: string) {
    return api.post<Unread>(`${conversation(id)}/read/`, { message });
}

/** Messages du plus récent au plus ancien ; `next` est l'adresse du curseur, ramenée à un chemin relatif. */
export function listMessages(id: string, next: string | null, signal?: AbortSignal) {
    const url = next ? new URL(next) : null;
    return api.get<CursorPage<Message>>(url ? `${url.pathname}${url.search}` : `${conversation(id)}/messages/`, { signal });
}

export function getChanges(id: string, since: string, signal?: AbortSignal) {
    return api.get<MessageChanges>(withQuery(`${conversation(id)}/changes/`, { since }), { signal });
}

export function sendMessage(id: string, content: string, replyTo: string | null, files: File[] = []) {
    const url = `${conversation(id)}/messages/`;
    if (files.length === 0) return api.post<Message>(url, { content, reply_to: replyTo });
    const form = new FormData();
    form.append("content", content);
    if (replyTo) form.append("reply_to", replyTo);
    for (const file of files) form.append("files", file);
    return api.post<Message>(url, form);
}

/** Ajoute ma réaction, ou la retire si elle y est déjà. */
export function toggleReaction(id: string, emoji: string) {
    return api.post<Message>(`${BASE}/messages/${id}/reactions/`, { emoji });
}

export function setMessagePinned(id: string, pinned: boolean) {
    const url = `${BASE}/messages/${id}/pin/`;
    return pinned ? api.put<Message>(url) : api.delete<Message>(url);
}

export function listPins(id: string, signal?: AbortSignal) {
    return api.get<Message[]>(`${conversation(id)}/pins/`, { signal });
}

// --- Salons des collectifs ---

/** Mes collectifs et leurs salons, avec les non-lus. */
export function listCollectiveChannels(signal?: AbortSignal) {
    return api.get<CollectiveChannels[]>(`${BASE}/collectives/`, { signal });
}

export function createChannel(slug: string, input: ChannelInput) {
    return api.post<ConversationDetail>(`${BASE}/collectives/${encodeURIComponent(slug)}/channels/`, input);
}

/** Enregistre l'ordre des salons et leurs catégories, en une fois. */
export function organizeChannels(slug: string, layout: ChannelLayout) {
    return api.put<CollectiveChannels>(`${BASE}/collectives/${encodeURIComponent(slug)}/layout/`, layout);
}

export function updateChannel(id: string, input: ChannelInput) {
    return api.put<ConversationDetail>(`${BASE}/channels/${id}/`, input);
}

/** Archivé, un salon reste lisible, sans nouveau message. */
export function setChannelArchived(id: string, archived: boolean) {
    const url = `${BASE}/channels/${id}/archive/`;
    return archived ? api.post<ConversationDetail>(url) : api.delete<ConversationDetail>(url);
}

/** Supprime un salon où personne d'autre n'a écrit. */
export function deleteChannel(id: string) {
    return api.delete(`${BASE}/channels/${id}/`);
}

// --- Groupes ---

/** Membres que je peux ajouter à un groupe : ils me suivent ou m'ont déjà écrit. */
export function listContacts(search: string, page: number, signal?: AbortSignal) {
    return api.get<Paginated<Correspondent>>(withQuery(`${BASE}/contacts/`, { search: search.trim() || undefined, page }), { signal });
}

export function createGroup(input: GroupInput & { usernames: string[] }) {
    return api.post<ConversationDetail>(`${BASE}/groups/`, input);
}

export function updateGroup(id: string, input: GroupInput) {
    return api.put<ConversationDetail>(`${BASE}/groups/${id}/`, input);
}

export function addGroupMembers(id: string, usernames: string[]) {
    return api.post<ConversationDetail>(`${BASE}/groups/${id}/members/`, { usernames });
}

/** Retire une personne ; avec mon propre nom, je quitte le groupe. */
export function removeGroupMember(id: string, username: string) {
    return api.delete(`${BASE}/groups/${id}/members/${encodeURIComponent(username)}/`);
}

/** Discussion d'un projet, d'une mission ou d'une candidature, créée au premier accès. */
export function openDiscussion(kind: LinkedKind, target: string) {
    return api.post<ConversationDetail>(`${BASE}/discussions/`, { kind, target });
}

/** Membres à mentionner ici, d'après le début de leur nom. */
export function listPeople(id: string, search: string, signal?: AbortSignal) {
    return api.get<Correspondent[]>(withQuery(`${BASE}/conversations/${id}/people/`, { search }), { signal });
}

/** Transforme un message en question ; renvoie le message, relié à sa question. */
export function askQuestion(id: string, data: QuestionInput) {
    return api.post<Message>(`${BASE}/messages/${id}/question/`, data);
}

export function editMessage(id: string, content: string) {
    return api.patch<Message>(`${BASE}/messages/${id}/`, { content });
}

export function deleteMessage(id: string) {
    return api.delete(`${BASE}/messages/${id}/`);
}

export function getUnread(signal?: AbortSignal) {
    return api.get<Unread>(`${BASE}/unread/`, { signal });
}

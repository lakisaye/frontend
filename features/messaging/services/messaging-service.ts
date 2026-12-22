import type { CursorPage } from "@/features/posts/types";
import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";
import type { Paginated } from "@/lib/api/types";

import type { Conversation, ConversationDetail, Message, MessageChanges, Unread } from "../types";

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

export function sendMessage(id: string, content: string, replyTo: string | null) {
    return api.post<Message>(`${conversation(id)}/messages/`, { content, reply_to: replyTo });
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

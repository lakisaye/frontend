import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { CommentReaction, CursorPage, FeedFilters, HashtagTrend, NewPost, Post, PostComment, PostWrite } from "../types";

const BASE = "/api/v1/posts";

export function listPosts(filters: FeedFilters = {}, signal?: AbortSignal) {
    return api.get<CursorPage<Post>>(withQuery(`${BASE}/`, { ...filters, saved: filters.saved || undefined, following: filters.following || undefined }), { signal });
}

/** Page suivante du fil : l'URL `next` renvoyée par le backend (curseur). */
export function listPostsPage(nextUrl: string, signal?: AbortSignal) {
    const url = new URL(nextUrl);
    return api.get<CursorPage<Post>>(`${url.pathname}${url.search}`, { signal });
}

export function getPost(id: string, signal?: AbortSignal) {
    return api.get<Post>(`${BASE}/${id}/`, { signal });
}

/** Publication en multipart (texte + images). */
export function createPost(data: NewPost) {
    const body = new FormData();
    body.append("kind", data.kind ?? "classic");
    body.append("content", data.content);
    for (const field of ["code", "code_filename", "code_language"] as const) {
        const value = data[field];
        if (value) body.append(field, value);
    }
    for (const tag of data.hashtags ?? []) body.append("hashtags", tag);
    (data.images ?? []).forEach((file, i) => {
        body.append("images", file);
        body.append("alts", data.alts?.[i] ?? "");
    });
    return api.post<Post>(`${BASE}/`, body);
}

export function updatePost(id: string, data: Partial<PostWrite>) {
    return api.patch<Post>(`${BASE}/${id}/`, data);
}

export function deletePost(id: string) {
    return api.delete<null>(`${BASE}/${id}/`);
}

export function setLike(id: string, liked: boolean) {
    return liked ? api.put<Post>(`${BASE}/${id}/like/`) : api.delete<Post>(`${BASE}/${id}/like/`);
}

export function setSaved(id: string, saved: boolean) {
    return saved ? api.put<Post>(`${BASE}/${id}/save/`) : api.delete<Post>(`${BASE}/${id}/save/`);
}

export function listComments(postId: string, signal?: AbortSignal) {
    return api.get<PostComment[]>(`${BASE}/${postId}/comments/`, { signal });
}

/** Commentaire (contenu Tiptap de Comment Box) ou réponse à `parent`. */
export function addComment(postId: string, content_json: unknown, parent?: string) {
    return api.post<PostComment>(`${BASE}/${postId}/comments/`, { content_json, parent: parent ?? null });
}

/** Ajoute ou retire la réaction du membre connecté ; renvoie le résumé à jour. */
export function toggleCommentReaction(commentId: string, emoji: string) {
    return api.post<CommentReaction[]>(`${BASE}/comments/${commentId}/reactions/`, { emoji });
}

export function deleteComment(commentId: string) {
    return api.delete<null>(`${BASE}/comments/${commentId}/`);
}

export function trendingHashtags(signal?: AbortSignal) {
    return api.get<HashtagTrend[]>(`${BASE}/hashtags/trending/`, { signal });
}

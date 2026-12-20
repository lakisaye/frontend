import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { LinkPreview } from "../components/LinkCard";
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
    // Document de l'éditeur editorcn (le serveur en dérive le texte), sinon texte brut.
    if (data.content_json) body.append("content_json", JSON.stringify(data.content_json));
    else if (data.content) body.append("content", data.content);
    for (const field of ["code", "code_filename", "code_language"] as const) {
        const value = data[field];
        if (value) body.append(field, value);
    }
    if (data.link_url) body.append("link_url", data.link_url);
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

/** Aperçu d'un lien externe (titre, description, image), lu par le serveur. */
export function previewLink(url: string) {
    return api.get<LinkPreview>(`${BASE}/link-preview/?url=${encodeURIComponent(url)}`);
}

/** Hashtags existants commençant par `search` (suggestions du champ hashtags). */
export function searchHashtags(search: string, signal?: AbortSignal) {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return api.get<HashtagTrend[]>(`${BASE}/hashtags/${query}`, { signal });
}

export function trendingHashtags(signal?: AbortSignal) {
    return api.get<HashtagTrend[]>(`${BASE}/hashtags/trending/`, { signal });
}

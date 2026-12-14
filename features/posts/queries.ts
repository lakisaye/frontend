import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { getPost, listComments, listPosts, listPostsPage, trendingHashtags } from "./services/posts-service";
import type { FeedFilters } from "./types";

/** Clés du cache des publications : `postKeys.all` invalide tout le module. */
export const postKeys = {
    all: ["posts"] as const,
    feeds: () => [...postKeys.all, "feed"] as const,
    feed: (filters: FeedFilters, version = 0) => [...postKeys.feeds(), filters, version] as const,
    detail: (id: string) => [...postKeys.all, "detail", id] as const,
    trending: () => [...postKeys.all, "trending"] as const,
    comments: (id: string) => [...postKeys.all, "comments", id] as const,
};

/** Fil paginé par curseur : chaque page suit l'URL `next` renvoyée par le backend. */
export function feedQuery(filters: FeedFilters, version = 0) {
    return infiniteQueryOptions({
        queryKey: postKeys.feed(filters, version),
        queryFn: ({ pageParam, signal }) => (pageParam ? listPostsPage(pageParam, signal) : listPosts(filters, signal)),
        initialPageParam: null as string | null,
        getNextPageParam: (page) => page.next ?? null,
    });
}

export function postQuery(id: string) {
    return queryOptions({
        queryKey: postKeys.detail(id),
        queryFn: ({ signal }) => getPost(id, signal),
    });
}

export function trendingQuery() {
    return queryOptions({
        queryKey: postKeys.trending(),
        queryFn: ({ signal }) => trendingHashtags(signal),
        staleTime: 5 * 60_000,
    });
}

/** Commentaires d'une publication. */
export function commentsQuery(postId: string) {
    return queryOptions({
        queryKey: postKeys.comments(postId),
        queryFn: ({ signal }) => listComments(postId, signal),
    });
}

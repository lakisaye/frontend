"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { CommentBox } from "@/components/templates/comment-box";
import { Skeleton } from "@/components/shared/skeletons";
import { toCommentAuthor, toCommentItem, useCommentAuthor, useThreadCount } from "@/features/comments";
import { useSafety } from "@/features/moderation";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { commentsQuery } from "../queries";
import { addComment, deleteComment, toggleCommentReaction } from "../services/posts-service";
import type { Post } from "../types";

/**
 * Tiroir de commentaires d'une publication (chargé à l'ouverture), rendu par Comment Box :
 * réponses sur un niveau, réactions emoji, @mentions. Comment Box gère son état de façon
 * optimiste ; le cache est seulement marqué périmé pour la prochaine ouverture.
 */
export function PostComments({ post, onCountChange }: { post: Post; onCountChange: (delta: number) => void }) {
    const queryClient = useQueryClient();
    const me = useCommentAuthor();
    const { report } = useSafety();
    const query = useQuery({ ...commentsQuery(post.id), refetchOnWindowFocus: false });
    const [error, setError] = useState<string | null>(null);
    const counter = useThreadCount(query.data);

    const initial = useMemo(() => (query.data ?? []).map((c) => toCommentItem(c)), [query.data]);

    const people = useMemo(() => {
        const byId = new Map([[post.author.username, toCommentAuthor(post.author)]]);
        for (const comment of initial) {
            for (const c of [comment, ...(comment.replies ?? [])]) byId.set(c.author.id, c.author);
        }
        return [...byId.values()];
    }, [initial, post.author]);

    const stale = () =>
        void queryClient.invalidateQueries({ queryKey: commentsQuery(post.id).queryKey, refetchType: "none" });

    const fail = (err: unknown) => {
        const fields = getFieldErrors(err);
        setError(fields.content_json ?? fields.parent ?? getErrorMessage(err));
    };

    if (query.isPending) return <Skeleton className="mt-4 h-24" />;
    if (query.isError) {
        return <p role="alert" className="mt-4 text-xs text-red-600">{getErrorMessage(query.error)}</p>;
    }

    return (
        <div className="mt-4 space-y-2">
            <CommentBox
                key={query.dataUpdatedAt}
                className="max-h-[36rem] rounded-xl border-slate-200 shadow-none"
                currentUser={me ?? { id: "", name: "Visiteur" }}
                readOnly={!me}
                footer={
                    <p className="text-xs text-slate-500">
                        <Link href={`${LOGIN_ROUTE}?next=${encodeURIComponent(`/posts/${post.id}`)}`}
                            className="font-semibold text-blue-700 hover:underline">Connectez-vous</Link>
                        {" "}pour commenter, répondre et réagir.
                    </p>
                }
                initialComments={initial}
                users={people}
                placeholder="Ajouter un commentaire technique…"
                emptyText="Soyez le premier à commenter cette publication."
                onPost={async (content, parentId) => {
                    setError(null);
                    try {
                        const saved = await addComment(post.id, content, parentId);
                        counter.added(saved);
                        onCountChange(1);
                        stale();
                        return saved.id;
                    } catch (err) {
                        fail(err);
                        throw err;
                    }
                }}
                onReact={(id, emoji) => {
                    setError(null);
                    toggleCommentReaction(id, emoji).then(stale, fail);
                }}
                onReport={(c) => report({ type: "comment", id: c.id, author: { username: c.author.id, display_name: c.author.name } })}
                onDelete={(id) => {
                    setError(null);
                    deleteComment(id).then(() => {
                        onCountChange(-counter.removed(id));
                        stale();
                    }, fail);
                }}
            />
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

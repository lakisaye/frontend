"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Send, Trash2 } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { Skeleton } from "@/components/shared/skeletons";

import { timeAgo } from "../constants";
import { commentsQuery } from "../queries";
import { addComment, deleteComment } from "../services/posts-service";
import type { Post, PostComment } from "../types";

/** Tiroir de commentaires d'une publication (chargé à l'ouverture). */
export function PostComments({ post, onCountChange }: { post: Post; onCountChange: (delta: number) => void }) {
    const { status } = useSession();
    const queryClient = useQueryClient();
    const query = useQuery(commentsQuery(post.id));
    const comments = query.data ?? (query.isError ? [] : null);
    const setComments = (change: (previous: PostComment[] | undefined) => PostComment[]) =>
        queryClient.setQueryData(commentsQuery(post.id).queryKey, change);
    const [input, setInput] = useState("");
    const [pending, setPending] = useState(false);
    const [actionError, setError] = useState<string | null>(null);
    const error = actionError ?? (query.error ? getErrorMessage(query.error) : null);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const content = input.trim();
        if (!content) return;
        setPending(true);
        setError(null);
        try {
            const comment = await addComment(post.id, content);
            setComments((previous) => [...(previous ?? []), comment]);
            setInput("");
            onCountChange(1);
        } catch (err) {
            setError(getFieldErrors(err).content ?? getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    const remove = async (comment: PostComment) => {
        setError(null);
        try {
            await deleteComment(comment.id);
            setComments((previous) => (previous ?? []).filter((c) => c.id !== comment.id));
            onCountChange(-1);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            {comments === null ? (
                <Skeleton className="h-10" />
            ) : comments.length > 0 ? (
                <ul className="space-y-2.5" aria-label="Commentaires">
                    {comments.map((comment) => (
                        <li key={comment.id} className="group flex items-start gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5">
                            <Link href={`/profile/${comment.author.username}`} className="shrink-0">
                                <ProfileAvatar name={comment.author.display_name} src={comment.author.avatar} size="sm" />
                            </Link>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2">
                                    <Link href={`/profile/${comment.author.username}`} className="text-xs font-semibold text-slate-900 hover:text-blue-700">
                                        {comment.author.display_name}
                                    </Link>
                                    <span className="text-[11px] text-slate-400">
                                        @{comment.author.username} · {timeAgo(comment.created_at)}{comment.edited_at ? " · modifié" : ""}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed whitespace-pre-line text-slate-700">{comment.content}</p>
                            </div>
                            {comment.can_delete && (
                                <button type="button" onClick={() => void remove(comment)} aria-label="Supprimer le commentaire"
                                    className="rounded p-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-red-600 focus-visible:opacity-100">
                                    <Trash2 className="size-3.5" />
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-xs text-slate-500">Soyez le premier à commenter cette publication.</p>
            )}

            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

            {status === "authenticated" ? (
                <form onSubmit={(e) => void submit(e)} className="flex items-center gap-2">
                    <input type="text" value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000}
                        placeholder="Ajouter un commentaire technique…" aria-label="Ajouter un commentaire"
                        className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                    <button type="submit" disabled={!input.trim() || pending}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
                        <Send className="size-3" aria-hidden="true" /> Envoyer
                    </button>
                </form>
            ) : (
                <p className="text-xs text-slate-500">
                    <Link href={`${LOGIN_ROUTE}?next=${encodeURIComponent(`/posts/${post.id}`)}`} className="font-semibold text-blue-700 hover:underline">Connectez-vous</Link>
                    {" "}pour commenter.
                </p>
            )}
        </div>
    );
}

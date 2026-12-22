"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MessageSquare, MoreHorizontal, Pencil, Pin, PinOff, Trash2 } from "lucide-react";

import { CodeSnippet } from "@/components/shared/CodeSnippet";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { CommentBox } from "@/components/templates/comment-box";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { countThread, toCommentAuthor, toCommentItem, useCommentAuthor, useThreadCount } from "@/features/comments";
import { SafetyItems, useSafety } from "@/features/moderation";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { POST_KINDS } from "../constants";
import {
    addComment, deleteComment, deletePost, listComments, setPostLike, setPostPinned, toggleCommentReaction, updatePost,
} from "../services/collectives-service";
import type { CollectiveComment, CollectivePost } from "../types";
import { FacePile } from "./shared";

/**
 * Discussion d'un collectif, présentée comme un post de réseau social :
 * auteur, réactions, participants et derniers commentaires visibles sans clic.
 */
export function DiscussionCard({ slug, post, isMember, onChange, onDelete }: {
    slug: string;
    post: CollectivePost;
    isMember: boolean;
    onChange: (post: CollectivePost) => void;
    onDelete: (id: string) => void;
}) {
    const me = useCommentAuthor();
    const { report } = useSafety();
    const confirm = useConfirm();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState({ title: post.title, content: post.content });
    const [allComments, setAllComments] = useState<CollectiveComment[] | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const kind = POST_KINDS[post.kind ?? "debate"];
    // Aperçu (derniers commentaires et leurs réponses) jusqu'au clic sur « Voir les N commentaires ».
    const [preview] = useState(post.latest_comments);
    const comments = allComments ?? preview;
    // Messages ajoutés ou retirés dans Comment Box depuis le dernier chargement du fil.
    const [local, setLocal] = useState(0);
    const hidden = post.comments_count - countThread(comments) - local;
    const counter = useThreadCount(comments);
    const initial = useMemo(() => comments.map((c) => toCommentItem(c)), [comments]);
    const people = useMemo(() => {
        const byId = new Map([[post.author.username, toCommentAuthor(post.author)]]);
        for (const u of post.commenters) byId.set(u.username, toCommentAuthor(u));
        for (const c of initial) for (const m of [c, ...(c.replies ?? [])]) byId.set(m.author.id, m.author);
        return [...byId.values()];
    }, [initial, post.author, post.commenters]);

    const act = async (fn: () => Promise<void>) => {
        setBusy(true);
        setError(null);
        try { await fn(); } catch (err) { setError(getErrorMessage(err)); } finally { setBusy(false); }
    };

    const toggleLike = () => {
        const next = !post.liked;
        const previous = post;
        onChange({ ...post, liked: next, likes_count: post.likes_count + (next ? 1 : -1) }); // optimiste
        void setPostLike(slug, post.id, next).then(onChange).catch((err: unknown) => { onChange(previous); setError(getErrorMessage(err)); });
    };

    const fail = (err: unknown) => {
        const fields = getFieldErrors(err);
        setError(fields.content_json ?? fields.parent ?? getErrorMessage(err));
    };

    const post_ = async (content: unknown, parentId?: string) => {
        setError(null);
        try {
            const created = await addComment(slug, post.id, content, parentId);
            counter.added(created);
            setLocal((n) => n + 1);
            const joins = created.author.id !== post.author.id && !post.commenters.some((u) => u.id === created.author.id);
            onChange({
                ...post,
                comments_count: post.comments_count + 1,
                commenters: joins ? [created.author, ...post.commenters].slice(0, 4) : post.commenters,
            });
            return created.id;
        } catch (err) {
            fail(err);
            throw err;
        }
    };

    const removeComment = (id: string) => {
        setError(null);
        deleteComment(slug, id).then(() => {
            const removed = counter.removed(id);
            setLocal((n) => n - removed);
            onChange({ ...post, comments_count: post.comments_count - removed });
        }, fail);
    };

    return (
        <article id={`post-${post.id}`} className={`scroll-mt-24 rounded-xl border bg-white shadow-card p-5 ${post.is_pinned ? "border-orange-200 ring-1 ring-orange-100" : "border-slate-200"}`}>
            <header className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <Link href={`/profile/${post.author.username}`}>
                        <ProfileAvatar name={post.author.display_name} src={post.author.avatar} />
                    </Link>
                    <div className="min-w-0">
                        <p className="truncate text-sm">
                            <Link href={`/profile/${post.author.username}`} className="font-semibold text-slate-900 hover:text-blue-700">{post.author.display_name}</Link>
                            {post.author.headline && <span className="text-slate-500"> · {post.author.headline}</span>}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                            <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${kind.badge}`}>{kind.label}</span>
                            <span>{timeAgo(post.created_at)}</span>
                            {post.edited_at && <span className="text-slate-400">· modifiée</span>}
                            {post.is_pinned && (
                                <span className="inline-flex items-center gap-0.5 font-semibold text-orange-600"><Pin className="size-3" aria-hidden="true" />Épinglée</span>
                            )}
                        </p>
                    </div>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger aria-label="Options de la discussion"
                        className="rounded-md p-1 text-slate-400 outline-none hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-500/40 data-popup-open:bg-slate-100 data-popup-open:text-slate-700">
                        <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {post.can_moderate && (
                            <DropdownMenuItem disabled={busy}
                                onClick={() => void act(async () => onChange(await setPostPinned(slug, post.id, !post.is_pinned)))}>
                                {post.is_pinned ? <PinOff /> : <Pin />}
                                {post.is_pinned ? "Désépingler" : "Épingler en tête"}
                            </DropdownMenuItem>
                        )}
                        {post.is_author ? (
                            <DropdownMenuItem onClick={() => setEditing(true)}>
                                <Pencil /> Modifier
                            </DropdownMenuItem>
                        ) : <SafetyItems target={{ type: "collective_post", id: post.id, author: post.author }} />}
                        {(post.is_author || post.can_moderate) && (
                            <DropdownMenuItem variant="destructive" disabled={busy} onClick={() => void (async () => {
                                const ok = await confirm({
                                    title: "Supprimer cette discussion ?",
                                    description: "Ses commentaires seront supprimés avec elle. Cette action est définitive.",
                                    confirmLabel: "Supprimer",
                                    destructive: true,
                                });
                                if (ok) await act(async () => { await deletePost(slug, post.id); onDelete(post.id); });
                            })()}>
                                <Trash2 /> Supprimer
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </header>

            {editing ? (
                <form className="mt-4 space-y-2" onSubmit={(e) => {
                    e.preventDefault();
                    void act(async () => { onChange(await updatePost(slug, post.id, draft)); setEditing(false); });
                }}>
                    <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-label="Titre de la discussion"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-blue-600 focus:outline-none" />
                    <textarea value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} rows={4} aria-label="Contenu de la discussion"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">Annuler</button>
                        <button type="submit" disabled={busy} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Enregistrer</button>
                    </div>
                </form>
            ) : (
                <>
                    <h3 className="mt-4 font-display text-base font-bold text-slate-900">{post.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-700">{post.content}</p>
                </>
            )}

            {post.code && !editing && (
                <CodeSnippet code={post.code} language={post.code_language} filename={post.code_filename} className="mt-4" />
            )}

            {/* Réactions et participants */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-4 text-xs text-slate-600">
                    <button type="button" onClick={toggleLike} disabled={!isMember} aria-pressed={post.liked}
                        title={isMember ? undefined : "Rejoignez le collectif pour réagir"}
                        className={`inline-flex items-center gap-1.5 font-medium transition-colors disabled:cursor-not-allowed ${post.liked ? "text-orange-600" : "hover:text-orange-600"}`}>
                        <Heart className={`size-4 ${post.liked ? "fill-orange-500 text-orange-500" : ""}`} aria-hidden="true" />
                        {post.likes_count} J&apos;aime
                    </button>
                    <span className="inline-flex items-center gap-1.5">
                        <MessageSquare className="size-4" aria-hidden="true" />
                        {post.comments_count} commentaire{post.comments_count > 1 ? "s" : ""}
                    </span>
                </div>
                {post.commenters.length > 0 && (
                    <FacePile users={post.commenters} label={post.commenters.length > 1 ? "participent" : "participe"} />
                )}
            </div>

            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}

            {/* Commentaires visibles sans clic (Comment Box : réponses, réactions, mentions) */}
            {(comments.length > 0 || isMember) && (
                <div className="mt-3 space-y-2">
                    {hidden > 0 && allComments === null && (
                        <button type="button" onClick={() => void act(async () => {
                            setAllComments(await listComments(slug, post.id));
                            setLocal(0);
                        })}
                            className="text-xs font-semibold text-slate-600 hover:text-blue-700">
                            Voir les {post.comments_count} commentaires
                        </button>
                    )}
                    <CommentBox
                        key={allComments ? "all" : "preview"}
                        className="max-h-[36rem] rounded-xl border-slate-200 shadow-none"
                        currentUser={me ?? { id: "", name: "Visiteur" }}
                        readOnly={!isMember || !me}
                        footer={<p className="text-xs text-slate-500">Rejoignez le collectif pour commenter, répondre et réagir.</p>}
                        initialComments={initial}
                        users={people}
                        placeholder="Réagir à la discussion…"
                        emptyText="Aucun commentaire pour l'instant. Lancez l'échange."
                        onPost={(content, parentId) => post_(content, parentId)}
                        onReact={(id, emoji) => {
                            setError(null);
                            toggleCommentReaction(slug, id, emoji).catch(fail);
                        }}
                        onReport={(c) => report({ type: "collective_comment", id: c.id, author: { username: c.author.id, display_name: c.author.name } })}
                        onDelete={removeComment}
                    />
                </div>
            )}
        </article>
    );
}

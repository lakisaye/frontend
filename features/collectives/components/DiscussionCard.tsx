"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Heart, MessageSquare, MoreHorizontal, Pin, PinOff, Send, Trash2 } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { useSession } from "@/features/auth/components/SessionProvider";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { POST_KINDS } from "../constants";
import {
    addComment, deleteComment, deletePost, listComments, setPostLike, setPostPinned, updatePost,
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
    const { user } = useSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState({ title: post.title, content: post.content });
    const [allComments, setAllComments] = useState<CollectiveComment[] | null>(null);
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const kind = POST_KINDS[post.kind ?? "debate"];
    const comments = allComments ?? post.latest_comments;
    const hidden = post.comments_count - comments.length;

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

    const send = () => act(async () => {
        const created = await addComment(slug, post.id, comment.trim());
        setComment("");
        const list = allComments ?? post.latest_comments;
        setAllComments([...list, created]);
        const joins = created.author.id !== post.author.id && !post.commenters.some((u) => u.id === created.author.id);
        onChange({
            ...post,
            comments_count: post.comments_count + 1,
            latest_comments: [...post.latest_comments, created].slice(-2),
            commenters: joins ? [created.author, ...post.commenters].slice(0, 4) : post.commenters,
        });
    });

    const removeComment = (id: string) => act(async () => {
        await deleteComment(slug, id);
        setAllComments((list) => (list ?? post.latest_comments).filter((c) => c.id !== id));
        onChange({ ...post, comments_count: post.comments_count - 1, latest_comments: post.latest_comments.filter((c) => c.id !== id) });
    });

    const copyCode = async () => {
        await navigator.clipboard.writeText(post.code ?? "");
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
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
                {(post.is_author || post.can_moderate) && (
                    <div className="relative">
                        <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-label="Options de la discussion" aria-expanded={menuOpen}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                            <MoreHorizontal className="size-4" />
                        </button>
                        {menuOpen && (
                            <div role="menu" className="absolute right-0 z-20 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg">
                                {post.can_moderate && (
                                    <button type="button" role="menuitem" disabled={busy}
                                        onClick={() => { setMenuOpen(false); void act(async () => onChange(await setPostPinned(slug, post.id, !post.is_pinned))); }}
                                        className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-slate-700 hover:bg-slate-50">
                                        {post.is_pinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
                                        {post.is_pinned ? "Désépingler" : "Épingler en tête"}
                                    </button>
                                )}
                                {post.is_author && (
                                    <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setEditing(true); }}
                                        className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-slate-700 hover:bg-slate-50">
                                        Modifier
                                    </button>
                                )}
                                <ConfirmButton pending={busy} confirmLabel="Confirmer la suppression"
                                    onConfirm={() => void act(async () => { await deletePost(slug, post.id); onDelete(post.id); })}
                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-red-700 hover:bg-red-50">
                                    <Trash2 className="size-3.5" /> Supprimer
                                </ConfirmButton>
                            </div>
                        )}
                    </div>
                )}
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
                <div className="mt-4 overflow-hidden rounded-lg bg-slate-950">
                    <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[11px] text-slate-400">
                        <span className="font-mono">{post.code_filename || post.code_language || "extrait"}</span>
                        <button type="button" onClick={() => void copyCode()} className="inline-flex items-center gap-1 hover:text-white">
                            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}{copied ? "Copié" : "Copier"}
                        </button>
                    </div>
                    <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-100"><code>{post.code}</code></pre>
                </div>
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

            {/* Commentaires visibles sans clic */}
            {(comments.length > 0 || isMember) && (
                <div className="mt-3 space-y-2.5">
                    {hidden > 0 && allComments === null && (
                        <button type="button" onClick={() => void act(async () => setAllComments(await listComments(slug, post.id)))}
                            className="text-xs font-semibold text-slate-600 hover:text-blue-700">
                            Voir les {post.comments_count} commentaires
                        </button>
                    )}
                    {comments.map((c) => (
                        <div key={c.id} className="group flex items-start gap-2.5">
                            <Link href={`/profile/${c.author.username}`} className="shrink-0">
                                <ProfileAvatar name={c.author.display_name} src={c.author.avatar} size="sm" />
                            </Link>
                            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-slate-50 px-3 py-2">
                                <p className="flex items-center justify-between gap-2 text-xs">
                                    <span>
                                        <Link href={`/profile/${c.author.username}`} className="font-semibold text-slate-900 hover:text-blue-700">{c.author.display_name}</Link>
                                        <span className="text-slate-400"> · {timeAgo(c.created_at)}</span>
                                    </span>
                                    {c.can_delete && (
                                        <button type="button" onClick={() => void removeComment(c.id)} aria-label="Supprimer le commentaire"
                                            className="text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-red-600 focus:opacity-100">
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    )}
                                </p>
                                <p className="mt-0.5 text-sm whitespace-pre-line text-slate-700">{c.content}</p>
                            </div>
                        </div>
                    ))}
                    {isMember && (
                        <form className="flex items-center gap-2.5 pt-1" onSubmit={(e) => { e.preventDefault(); if (comment.trim()) void send(); }}>
                            <ProfileAvatar name={user?.display || user?.username || "?"} size="sm" />
                            <div className="relative flex-1">
                                <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000}
                                    placeholder="Réagir à la discussion…" aria-label="Ajouter un commentaire"
                                    className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pr-10 pl-4 text-sm focus:border-blue-600 focus:bg-white focus:outline-none" />
                                <button type="submit" disabled={busy || !comment.trim()} aria-label="Envoyer le commentaire"
                                    className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1.5 text-blue-700 hover:bg-blue-50 disabled:text-slate-300">
                                    <Send className="size-4" />
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </article>
    );
}

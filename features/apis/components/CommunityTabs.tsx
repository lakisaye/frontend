"use client";

import { BadgeCheck, MessageSquare, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { CommentBox } from "@/components/templates/comment-box";
import { ErrorBanner, Input, Select, Textarea } from "@/components/forms/fields";
import type { Paginated } from "@/features/collectives/types";
import { toCommentAuthor, toCommentItem, useCommentAuthor, type BadgeOf } from "@/features/comments";
import { SafetyMenu, useSafety } from "@/features/moderation";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { formatRating, plural, TOPICS } from "../constants";
import {
    deleteDiscussion, deleteReply, deleteReview, listDiscussions, listReviews, replyToDiscussion, saveReview, startDiscussion,
    toggleReplyReaction,
} from "../services/apis-service";
import type { Api, ApiTopic, Discussion, Review } from "../types";
import { EmptyState, Stars, useLoginGuard } from "./shared";

const card = "surface";

function Author({ user, team = false, date }: { user: Review["author"]; team?: boolean; date: string }) {
    return (
        <div className="flex items-center gap-2.5">
            <ProfileAvatar name={user.display_name} src={user.avatar} size="sm" />
            <div className="min-w-0 text-xs">
                <Link href={`/profile/${user.username}`} className="font-semibold text-slate-900 hover:text-blue-700">{user.display_name}</Link>
                {team && (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        <BadgeCheck className="size-3" aria-hidden="true" /> Équipe
                    </span>
                )}
                <span className="block text-slate-500">@{user.username} · {timeAgo(date)}</span>
            </div>
        </div>
    );
}

/**
 * Liste paginée (avis, discussions) en cache : revenir sur l'onglet l'affiche aussitôt.
 * `key` change après une modification : la nouvelle liste se charge pendant que l'ancienne reste visible.
 */
function usePaged<T>(name: string, load: (page: number, signal: AbortSignal) => Promise<Paginated<T>>, key: string) {
    const query = useInfiniteQuery({
        queryKey: ["apis", "community", name, key],
        queryFn: ({ pageParam, signal }) => load(pageParam, signal),
        initialPageParam: 1,
        getNextPageParam: (last, all) => (last.next ? all.length + 1 : undefined),
        placeholderData: keepPreviousData,
    });
    return {
        items: (query.data?.pages ?? []).flatMap((page) => page.results),
        next: query.hasNextPage,
        error: query.error ? getErrorMessage(query.error) : null,
        loading: query.isLoading || query.isFetchingNextPage,
        more: () => void query.fetchNextPage(),
    };
}

/* ------------------------------------------------------------------ Avis */

export function ReviewsTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [version, setVersion] = useState(0);
    const { items, next, error, loading, more } = usePaged<Review>("reviews", (page, signal) => listReviews(api.slug, page, signal), `${api.slug}:${version}`);
    const breakdown = api.rating_breakdown;
    const refresh = () => { setVersion((v) => v + 1); onChanged(); };

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <aside className="space-y-4 lg:col-span-4">
                <div className={`${card} p-5`}>
                    <p className="font-display text-4xl font-bold text-slate-900">{formatRating(api.rating)}</p>
                    <Stars value={api.rating ?? 0} size="size-4" />
                    <p className="mt-1 text-xs text-slate-500">{plural(api.reviews_count, "avis", "avis")}</p>
                    <ul className="mt-4 space-y-1.5" aria-label="Répartition des notes">
                        {[5, 4, 3, 2, 1].map((n) => {
                            const count = breakdown[String(n)] ?? 0;
                            const width = api.reviews_count ? Math.round((count / api.reviews_count) * 100) : 0;
                            return (
                                <li key={n} className="flex items-center gap-2 text-xs text-slate-600">
                                    <span className="w-3 tabular-nums">{n}</span>
                                    <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                                        <span className="block h-full rounded-full bg-amber-400" style={{ width: `${width}%` }} />
                                    </span>
                                    <span className="w-6 text-right tabular-nums">{count}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
                {api.status === "archived" ? (
                    <p className="rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-600">API archivée : elle ne reçoit plus d&apos;avis.</p>
                ) : api.can_manage ? (
                    <p className="rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-600">Vous gérez cette API : les avis sont réservés aux autres membres.</p>
                ) : (
                    <ReviewForm api={api} mine={items.find((r) => r.id === api.my_review) ?? null} onDone={refresh} />
                )}
            </aside>

            <section className="space-y-3 lg:col-span-8" aria-label="Avis des membres" aria-busy={loading}>
                {error && <ErrorBanner>{error}</ErrorBanner>}
                {items.length === 0 && !loading ? (
                    <EmptyState icon={<Star className="size-6" />} title="Pas encore d'avis">Testez l&apos;API et partagez votre expérience.</EmptyState>
                ) : items.map((review) => (
                    <article key={review.id} className={`${card} p-5`}>
                        <div className="flex items-start justify-between gap-3">
                            <Author user={review.author} date={review.updated_at} />
                            <span className="flex shrink-0 items-center gap-2">
                                <Stars value={review.rating} />
                                {review.id !== api.my_review && <SafetyMenu target={{ type: "api_review", id: review.id, author: review.author }} />}
                            </span>
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-slate-900">{review.title}</h3>
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{review.comment}</p>
                        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                            {review.version_tested ? <span>Version testée : <span className="font-mono">{review.version_tested}</span></span> : <span />}
                            {review.can_delete && (
                                <ConfirmButton onConfirm={() => void deleteReview(review.id).then(refresh)} confirmLabel="Confirmer"
                                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-rose-700 hover:bg-rose-50">
                                    <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                                </ConfirmButton>
                            )}
                        </div>
                    </article>
                ))}
                {next && <button type="button" onClick={more} className="w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Plus d&apos;avis</button>}
            </section>
        </div>
    );
}

function ReviewForm({ api, mine, onDone }: { api: Api; mine: Review | null; onDone: () => void }) {
    const requireLogin = useLoginGuard();
    const [rating, setRating] = useState(mine?.rating ?? 0);
    const [title, setTitle] = useState(mine?.title ?? "");
    const [comment, setComment] = useState(mine?.comment ?? "");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const [saved, setSaved] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (requireLogin()) return;
        if (!rating) { setErrors({ rating: "Choisissez une note." }); return; }
        setPending(true);
        setErrors({});
        try {
            await saveReview(api.slug, { rating, title: title.trim(), comment: comment.trim(), version_tested: api.version });
            setSaved(true);
            onDone();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={(e) => void submit(e)} className={`${card} space-y-3 p-5`} aria-label="Mon avis">
            <h3 className="font-display text-sm font-bold text-slate-900">{mine || api.my_review ? "Modifier mon avis" : "Donner mon avis"}</h3>
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <div role="radiogroup" aria-label="Note" className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} sur 5`} onClick={() => setRating(n)}>
                        <Star className={`size-6 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} aria-hidden="true" />
                    </button>
                ))}
            </div>
            {errors.rating && <p className="text-xs text-red-600">{errors.rating}</p>}
            <Input id="review-title" label="Titre" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} required maxLength={120} />
            <Textarea id="review-comment" label="Votre expérience" value={comment} onChange={(e) => setComment(e.target.value)} error={errors.comment} required />
            {saved && <p role="status" className="text-xs font-medium text-emerald-700">Merci, votre avis est publié.</p>}
            <button type="submit" disabled={pending}
                className="w-full rounded-lg bg-blue-700 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                {mine || api.my_review ? "Mettre à jour" : "Publier mon avis"}
            </button>
        </form>
    );
}

/* ------------------------------------------------------------------ Discussions */

export function DiscussionsTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [version, setVersion] = useState(0);
    const { items, next, error, loading, more } = usePaged<Discussion>("discussions", (page, signal) => listDiscussions(api.slug, page, signal), `${api.slug}:${version}`);
    const refresh = () => { setVersion((v) => v + 1); onChanged(); };

    return (
        <div className="space-y-4">
            {api.status === "archived"
                ? <p className="rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-600">API archivée : les discussions se lisent, mais ne reçoivent plus de réponse.</p>
                : <DiscussionForm api={api} onDone={refresh} />}
            {error && <ErrorBanner>{error}</ErrorBanner>}
            {items.length === 0 && !loading ? (
                <EmptyState icon={<MessageSquare className="size-6" />} title="Aucune discussion">
                    Une question d&apos;intégration, une suggestion ? Lancez la conversation avec l&apos;équipe et la communauté.
                </EmptyState>
            ) : (
                <ul className="space-y-3" aria-label="Discussions">
                    {items.map((d) => <DiscussionItem key={d.id} discussion={d} isTeam={api.can_manage} closed={api.status === "archived"} onChanged={refresh} />)}
                </ul>
            )}
            {next && <button type="button" onClick={more} className="w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Plus de discussions</button>}
        </div>
    );
}

function DiscussionForm({ api, onDone }: { api: Api; onDone: () => void }) {
    const requireLogin = useLoginGuard();
    const [open, setOpen] = useState(false);
    const [topic, setTopic] = useState<ApiTopic>("integration");
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    if (!open) {
        return (
            <button type="button" onClick={() => { if (!requireLogin()) setOpen(true); }}
                className="flex w-full items-center gap-3 surface surface-hover px-4 py-3 text-left text-sm text-slate-500">
                <MessageSquare className="size-4 text-blue-700" aria-hidden="true" /> Poser une question ou lancer une discussion…
            </button>
        );
    }
    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        try {
            await startDiscussion(api.slug, { topic, title: title.trim(), content: content.trim() });
            setTitle(""); setContent(""); setOpen(false);
            onDone();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };
    return (
        <form onSubmit={(e) => void submit(e)} className={`${card} space-y-3 p-5`} aria-label="Nouvelle discussion">
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[12rem_1fr]">
                <Select id="disc-topic" label="Sujet" value={topic} onValueChange={(v) => setTopic(v as ApiTopic)}>
                    {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </Select>
                <Input id="disc-title" label="Titre" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} required maxLength={160} />
            </div>
            <Textarea id="disc-content" label="Message" value={content} onChange={(e) => setContent(e.target.value)} error={errors.content} required />
            <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">Publier</button>
            </div>
        </form>
    );
}

function DiscussionItem({ discussion, isTeam, closed, onChanged }: { discussion: Discussion; isTeam: boolean; closed: boolean; onChanged: () => void }) {
    const author = useCommentAuthor();
    const { report } = useSafety();
    // Mes nouvelles réponses portent tout de suite le badge « Équipe » si je gère l'API.
    const me = author && isTeam ? { ...author, badge: "Équipe" } : author;
    const pathname = usePathname();
    const [error, setError] = useState<string | null>(null);
    // Comment Box garde son propre état : on fige le fil chargé, la liste se met à jour en arrière-plan.
    const [replies] = useState(discussion.replies);
    const team: BadgeOf = (r) => ("is_team" in r && r.is_team ? "Équipe" : undefined);
    const initial = useMemo(() => replies.map((r) => toCommentItem(r, team)), [replies]);
    const people = useMemo(() => {
        const byId = new Map([[discussion.author.username, toCommentAuthor(discussion.author)]]);
        for (const c of initial) for (const m of [c, ...(c.replies ?? [])]) byId.set(m.author.id, m.author);
        return [...byId.values()];
    }, [initial, discussion.author]);

    const fail = (err: unknown) => {
        const fields = getFieldErrors(err);
        setError(fields.content_json ?? fields.parent ?? getErrorMessage(err));
    };

    return (
        <li className={`${card} p-5`}>
            <div className="flex items-start justify-between gap-3">
                <Author user={discussion.author} team={discussion.is_team} date={discussion.created_at} />
                <div className="flex shrink-0 items-center gap-1">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{discussion.topic_label}</span>
                    {discussion.can_delete && (
                        <ConfirmButton onConfirm={() => void deleteDiscussion(discussion.id).then(onChanged)} confirmLabel="Supprimer ?"
                            className="rounded-lg px-2 py-1 text-xs text-rose-700 hover:bg-rose-50">
                            <Trash2 className="size-3.5" aria-label="Supprimer la discussion" />
                        </ConfirmButton>
                    )}
                    {discussion.author.username !== author?.id && (
                        <SafetyMenu target={{ type: "api_discussion", id: discussion.id, author: discussion.author }} />
                    )}
                </div>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">{discussion.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{discussion.content}</p>

            <CommentBox
                className="mt-4 max-h-[36rem] rounded-xl border-slate-200 shadow-none"
                title="Réponses"
                currentUser={me ?? { id: "", name: "Visiteur" }}
                readOnly={!me || closed}
                footer={closed ? <p className="text-xs text-slate-500">Cette API est archivée.</p> : (
                    <p className="text-xs text-slate-500">
                        <Link href={`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`} className="font-semibold text-blue-700 hover:underline">Connectez-vous</Link>
                        {" "}pour répondre et réagir.
                    </p>
                )}
                initialComments={initial}
                users={people}
                placeholder={`Répondre à « ${discussion.title} »…`}
                emptyText="Pas encore de réponse. Partagez votre expérience."
                submitLabel="Répondre"
                onPost={async (content, parentId) => {
                    setError(null);
                    try {
                        const created = await replyToDiscussion(discussion.id, content, parentId);
                        onChanged();
                        return created.id;
                    } catch (err) {
                        fail(err);
                        throw err;
                    }
                }}
                onReact={(id, emoji) => {
                    setError(null);
                    toggleReplyReaction(id, emoji).catch(fail);
                }}
                onReport={(c) => report({ type: "api_reply", id: c.id, author: { username: c.author.id, display_name: c.author.name } })}
                onDelete={(id) => {
                    setError(null);
                    deleteReply(id).then(onChanged, fail);
                }}
            />
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
        </li>
    );
}

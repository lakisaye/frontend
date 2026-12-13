"use client";

import { BadgeCheck, MessageSquare, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input, Select, Textarea } from "@/components/forms/fields";
import type { Paginated } from "@/features/collectives/types";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { formatRating, plural, TOPICS } from "../constants";
import {
    deleteDiscussion, deleteReply, deleteReview, listDiscussions, listReviews, replyToDiscussion, saveReview, startDiscussion,
} from "../services/apis-service";
import type { Api, ApiTopic, Discussion, Review } from "../types";
import { EmptyState, Stars, useLoginGuard } from "./shared";

const card = "rounded-xl border border-slate-200 bg-white";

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

function usePaged<T>(load: (page: number, signal: AbortSignal) => Promise<Paginated<T>>, key: string) {
    const [items, setItems] = useState<T[]>([]);
    const [next, setNext] = useState(false);
    const [page, setPage] = useState(1);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const current = `${key}:${page}`;

    useEffect(() => {
        const controller = new AbortController();
        load(page, controller.signal)
            .then((data) => {
                setItems((prev) => (page === 1 ? data.results : [...prev, ...data.results]));
                setNext(Boolean(data.next));
                setLoadedKey(current);
            })
            .catch((err) => { if (!isAbortError(err)) { setError(getErrorMessage(err)); setLoadedKey(current); } });
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `current` résume la clé et la page
    }, [current]);

    return { items, next, error, loading: loadedKey !== current, more: () => setPage((p) => p + 1), reset: () => setPage(1) };
}

/* ------------------------------------------------------------------ Avis */

export function ReviewsTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [version, setVersion] = useState(0);
    const { items, next, error, loading, more } = usePaged<Review>((page, signal) => listReviews(api.slug, page, signal), `${api.slug}:${version}`);
    const breakdown = api.rating_breakdown;
    const refresh = () => { setVersion((v) => v + 1); onChanged(); };

    return (
        <div className="grid gap-6 lg:grid-cols-12">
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
                {api.can_manage ? (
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
                            <Stars value={review.rating} />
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
    const { items, next, error, loading, more } = usePaged<Discussion>((page, signal) => listDiscussions(api.slug, page, signal), `${api.slug}:${version}`);
    const refresh = () => { setVersion((v) => v + 1); onChanged(); };

    return (
        <div className="space-y-4">
            <DiscussionForm api={api} onDone={refresh} />
            {error && <ErrorBanner>{error}</ErrorBanner>}
            {items.length === 0 && !loading ? (
                <EmptyState icon={<MessageSquare className="size-6" />} title="Aucune discussion">
                    Une question d&apos;intégration, une suggestion ? Lancez la conversation avec l&apos;équipe et la communauté.
                </EmptyState>
            ) : (
                <ul className="space-y-3" aria-label="Discussions">
                    {items.map((d) => <DiscussionItem key={d.id} discussion={d} onChanged={refresh} />)}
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
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-500 hover:border-slate-300">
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
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
                <Select id="disc-topic" label="Sujet" value={topic} onChange={(e) => setTopic(e.target.value as ApiTopic)}>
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

function DiscussionItem({ discussion, onChanged }: { discussion: Discussion; onChanged: () => void }) {
    const requireLogin = useLoginGuard();
    const [reply, setReply] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const send = async (event: React.FormEvent) => {
        event.preventDefault();
        if (requireLogin() || !reply.trim()) return;
        setPending(true);
        setError(null);
        try {
            await replyToDiscussion(discussion.id, reply.trim());
            setReply("");
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <li className={`${card} p-5`}>
            <div className="flex items-start justify-between gap-3">
                <Author user={discussion.author} team={discussion.is_team} date={discussion.created_at} />
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{discussion.topic_label}</span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">{discussion.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{discussion.content}</p>

            {discussion.replies.length > 0 && (
                <ul className="mt-4 space-y-3 border-l-2 border-slate-100 pl-4" aria-label="Réponses">
                    {discussion.replies.map((r) => (
                        <li key={r.id} className={`rounded-lg p-3 ${r.is_team ? "bg-blue-50/60" : "bg-slate-50"}`}>
                            <div className="flex items-start justify-between gap-2">
                                <Author user={r.author} team={r.is_team} date={r.created_at} />
                                {r.can_delete && (
                                    <ConfirmButton onConfirm={() => void deleteReply(r.id).then(onChanged)} confirmLabel="Confirmer"
                                        className="rounded px-1.5 py-0.5 text-xs text-rose-700 hover:bg-rose-50">
                                        <Trash2 className="size-3.5" aria-label="Supprimer la réponse" />
                                    </ConfirmButton>
                                )}
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{r.content}</p>
                        </li>
                    ))}
                </ul>
            )}

            <form onSubmit={(e) => void send(e)} className="mt-4 flex gap-2">
                <label htmlFor={`reply-${discussion.id}`} className="sr-only">Répondre à « {discussion.title} »</label>
                <input id={`reply-${discussion.id}`} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Répondre…" maxLength={3000}
                    className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" />
                <button type="submit" disabled={pending || !reply.trim()} className="rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white disabled:opacity-40">Répondre</button>
                {discussion.can_delete && (
                    <ConfirmButton onConfirm={() => void deleteDiscussion(discussion.id).then(onChanged)} confirmLabel="Supprimer ?"
                        className="rounded-lg px-2 text-xs text-rose-700 hover:bg-rose-50">
                        <Trash2 className="size-3.5" aria-label="Supprimer la discussion" />
                    </ConfirmButton>
                )}
            </form>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
        </li>
    );
}

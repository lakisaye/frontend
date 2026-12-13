"use client";

import { AtSign, BellOff, CheckCheck, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { isAbortError } from "@/lib/api/query";

import { CATEGORY_META, dateGroup, type DateGroup, NOTIFICATION_FILTERS } from "../constants";
import {
    deleteNotification, listNotifications, listNotificationsPage, markAllNotifications, markNotification,
} from "../services/notifications-service";
import { refreshNotificationCounts, setNotificationCounts, useNotificationCounts } from "../store";
import type { Notification, NotificationCategory, NotificationFilter } from "../types";
import { NotificationItem } from "./NotificationItem";

interface Loaded {
    key: NotificationFilter;
    items: Notification[];
    next: string | null;
    error: string | null;
}

const EMPTY: Record<NotificationFilter, string> = {
    all: "Rien de neuf pour le moment. Publiez, répondez ou présentez un projet : la communauté vous répondra ici.",
    unread: "Vous êtes à jour : toutes vos notifications sont lues.",
    mention: "Personne ne vous a encore mentionné. Citez un membre avec @pseudo pour lancer la conversation.",
    invitation: "Aucune invitation en attente.",
    social: "Les nouveaux abonnés, j'aime et commentaires apparaîtront ici.",
    qa: "Les réponses à vos questions et les collaborations apparaîtront ici.",
    project: "Les nouvelles des projets que vous suivez apparaîtront ici.",
    api: "Les avis, discussions et nouvelles versions de vos API apparaîtront ici.",
};

const GROUP_ORDER: DateGroup[] = ["Aujourd'hui", "Hier", "Cette semaine", "Plus ancien"];

export function NotificationsCenter() {
    const [filter, setFilter] = useState<NotificationFilter>("all");
    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const counts = useNotificationCounts();

    useEffect(() => {
        const controller = new AbortController();
        listNotifications(filter, controller.signal)
            .then((page) => setLoaded({ key: filter, items: page.results, next: page.next ?? null, error: null }))
            .catch((err) => {
                if (!isAbortError(err)) setLoaded({ key: filter, items: [], next: null, error: "Impossible de charger les notifications." });
            });
        void refreshNotificationCounts();
        return () => controller.abort();
    }, [filter]);

    const loading = loaded?.key !== filter;
    const items = useMemo(() => (loading ? [] : loaded?.items ?? []), [loaded, loading]);
    const groups = useMemo(() => {
        const byGroup = new Map<DateGroup, Notification[]>();
        for (const item of items) {
            const group = dateGroup(item.last_at);
            byGroup.set(group, [...(byGroup.get(group) ?? []), item]);
        }
        return GROUP_ORDER.filter((group) => byGroup.has(group)).map((group) => ({ group, items: byGroup.get(group)! }));
    }, [items]);

    const patchItem = (id: string, patch: Partial<Notification>) =>
        setLoaded((current) => current && { ...current, items: current.items.map((n) => (n.id === id ? { ...n, ...patch } : n)) });

    const setRead = async (notification: Notification, isRead: boolean) => {
        patchItem(notification.id, { is_read: isRead });
        try {
            await markNotification(notification.id, isRead);
        } catch {
            patchItem(notification.id, { is_read: notification.is_read });
            setError("La notification n'a pas pu être mise à jour.");
        }
        void refreshNotificationCounts();
    };

    const open = (notification: Notification) => {
        if (!notification.is_read) void setRead(notification, true);
    };

    const remove = async (notification: Notification) => {
        setLoaded((current) => current && { ...current, items: current.items.filter((n) => n.id !== notification.id) });
        try {
            await deleteNotification(notification.id);
        } catch {
            setError("La notification n'a pas pu être supprimée.");
        }
        void refreshNotificationCounts();
    };

    const category = filter === "all" || filter === "unread" ? undefined : filter;
    const unreadHere = category ? counts?.by_category[category] ?? 0 : counts?.unread ?? 0;

    const markAll = async () => {
        setError(null);
        try {
            setNotificationCounts(await markAllNotifications(category));
            setLoaded((current) => current && { ...current, items: current.items.map((n) => ({ ...n, is_read: true })) });
        } catch {
            setError("Impossible de tout marquer comme lu.");
        }
    };

    const loadMore = async () => {
        if (!loaded?.next) return;
        setLoadingMore(true);
        try {
            const page = await listNotificationsPage(loaded.next);
            setLoaded((current) => current && { ...current, items: [...current.items, ...page.results], next: page.next ?? null });
        } catch {
            setError("Impossible de charger la suite.");
        } finally {
            setLoadingMore(false);
        }
    };

    const countFor = (id: NotificationFilter) =>
        id === "all" ? 0 : id === "unread" ? counts?.unread ?? 0 : counts?.by_category[id] ?? 0;

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-12">
                <main className="lg:col-span-8">
                    {/* En-tête */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                        <div className="flex flex-col gap-4 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-5 py-6 text-white sm:flex-row sm:items-end sm:justify-between sm:px-6">
                            <div>
                                <h1 className="font-display text-2xl font-bold tracking-tight">Notifications</h1>
                                <p className="mt-1 text-sm text-blue-100">
                                    {counts && counts.unread > 0
                                        ? `${counts.unread} nouvelle${counts.unread > 1 ? "s" : ""} activité${counts.unread > 1 ? "s" : ""} autour de vous.`
                                        : "Abonnés, réponses, invitations et nouvelles de vos projets, au même endroit."}
                                </p>
                            </div>
                            <button type="button" onClick={() => void markAll()} disabled={unreadHere === 0}
                                className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm hover:bg-white/25 disabled:opacity-50 sm:self-auto">
                                <CheckCheck className="size-4" aria-hidden="true" />
                                Tout marquer comme lu
                            </button>
                        </div>
                        <div role="tablist" aria-label="Filtrer les notifications"
                            className="flex gap-1 overflow-x-auto px-3 py-2.5 sm:px-4">
                            {NOTIFICATION_FILTERS.map((item) => {
                                const active = item.id === filter;
                                const count = countFor(item.id);
                                return (
                                    <button key={item.id} type="button" role="tab" aria-selected={active}
                                        onClick={() => { setError(null); setFilter(item.id); }}
                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                        {item.label}
                                        {count > 0 && (
                                            <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${active ? "bg-white/20" : "bg-blue-100 text-blue-700"}`}>
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}

                    {/* Liste */}
                    <div className="mt-6 space-y-6" aria-busy={loading}>
                        {loading ? (
                            <div className="space-y-3" aria-label="Chargement des notifications">
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className="flex animate-pulse gap-3 rounded-2xl border border-slate-200 bg-white p-5">
                                        <span className="size-11 rounded-full bg-slate-200" />
                                        <span className="flex-1 space-y-2">
                                            <span className="block h-3 w-3/4 rounded bg-slate-200" />
                                            <span className="block h-3 w-1/3 rounded bg-slate-100" />
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : loaded?.error ? (
                            <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{loaded.error}</p>
                        ) : groups.length === 0 ? (
                            <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                                <span className="inline-flex size-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                    <BellOff className="size-6" aria-hidden="true" />
                                </span>
                                <p className="mt-4 max-w-sm text-sm text-slate-600">{EMPTY[filter]}</p>
                                {filter === "all" && (
                                    <Link href="/home" className="mt-4 rounded-full bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                        Aller au fil d&apos;actualité
                                    </Link>
                                )}
                            </div>
                        ) : (
                            groups.map(({ group, items: list }) => (
                                <section key={group} aria-label={group}>
                                    <h2 className="mb-2 px-1 font-display text-xs font-semibold uppercase tracking-wide text-slate-500">{group}</h2>
                                    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                                        {list.map((notification) => (
                                            <NotificationItem key={notification.id} notification={notification} onOpen={open}
                                                onToggleRead={(n) => void setRead(n, !n.is_read)} onDelete={(n) => void remove(n)} />
                                        ))}
                                    </ul>
                                </section>
                            ))
                        )}
                        {!loading && loaded?.next && (
                            <div className="flex justify-center">
                                <button type="button" onClick={() => void loadMore()} disabled={loadingMore}
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                                    {loadingMore && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                                    Voir les notifications plus anciennes
                                </button>
                            </div>
                        )}
                    </div>
                </main>

                {/* Colonne latérale */}
                <aside className="space-y-4 lg:col-span-4">
                    <section aria-label="Résumé des notifications" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <h2 className="font-display text-sm font-semibold text-slate-900">À lire par catégorie</h2>
                        <ul className="mt-3 space-y-1">
                            {(Object.keys(CATEGORY_META) as NotificationCategory[]).map((id) => {
                                const { label, hint, Icon, color } = CATEGORY_META[id];
                                const count = counts?.by_category[id] ?? 0;
                                return (
                                    <li key={id}>
                                        <button type="button" onClick={() => setFilter(id)}
                                            className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-50 ${filter === id ? "bg-slate-50" : ""}`}>
                                            <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${color}`}>
                                                <Icon className="size-4" aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-semibold text-slate-800">{label}</span>
                                                <span className="block truncate text-xs text-slate-500">{hint}</span>
                                            </span>
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${count ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-400"}`}>
                                                {count}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                    <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5">
                        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-indigo-900">
                            <Sparkles className="size-4" aria-hidden="true" /> Astuce
                        </h2>
                        <p className="mt-2 text-sm text-indigo-900/80">
                            Citez un membre avec <span className="inline-flex items-center rounded bg-white px-1 font-mono text-xs text-indigo-700"><AtSign className="size-3" aria-hidden="true" />pseudo</span> dans
                            une publication, un commentaire ou une réponse : il sera prévenu ici.
                        </p>
                        <p className="mt-2 text-xs text-indigo-900/60">Les j&apos;aime et nouveaux abonnés sont regroupés pour garder la liste lisible.</p>
                    </section>
                </aside>
            </div>
        </div>
    );
}

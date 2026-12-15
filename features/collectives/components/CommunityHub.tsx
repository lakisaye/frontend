"use client";

import { useEffect, useState } from "react";
import { type InfiniteData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, HelpCircle, Layers, Mail, MessageSquare, Plus, Search, Users } from "lucide-react";

import { Modal } from "@/components/forms/Modal";
import { useSession } from "@/features/auth/components/SessionProvider";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { PublicQaSpace } from "@/features/qa";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages, type NumberedPage } from "@/lib/api/query-pages";
import { updateCachedLists } from "@/lib/api/query-cache";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonCard } from "@/components/shared/skeletons";

import { CATEGORIES } from "../constants";
import {
    answerRequest, createCollective,
} from "../services/collectives-service";
import { collectiveKeys, collectivesQuery, myCollectiveInvitationsQuery, myCollectivesFeedQuery } from "../queries";
import type { CollectiveCategory, CollectiveRequest, CollectiveScope, CollectiveSummary, CoverTone } from "../types";
import { CollectiveCard } from "./CollectiveCard";
import { CollectiveBadge } from "./shared";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const CollectiveForm = dynamic(() => import("./CollectiveForm").then((m) => m.CollectiveForm), { ssr: false });

const SCOPES: { id: CollectiveScope; label: string; auth?: boolean }[] = [
    { id: "all", label: "Tous" },
    { id: "mine", label: "Mes collectifs", auth: true },
    { id: "open", label: "Ouverts" },
    { id: "restricted", label: "Sur invitation / approbation" },
];

type Space = "collectives" | "questions";

/** /community : deux espaces (maquette) — collectifs, et Questions & Réponses publiques (?space=questions). */
export function CommunityHub() {
    const router = useRouter();
    const params = useSearchParams();
    const space: Space = params.get("space") === "questions" ? "questions" : "collectives";
    const spaces: { id: Space; label: string; icon: typeof Layers }[] = [
        { id: "collectives", label: "Collectifs", icon: Layers },
        { id: "questions", label: "Questions & Réponses publiques", icon: HelpCircle },
    ];
    return (
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
            <nav aria-label="Espaces du module Communauté"
                className="mt-6 flex items-center gap-1.5 overflow-x-auto surface p-1.5 text-xs font-medium">
                {spaces.map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" aria-pressed={space === id}
                        onClick={() => router.replace(id === "questions" ? "/community?space=questions" : "/community", { scroll: false })}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 whitespace-nowrap transition-colors ${space === id ? "bg-blue-700 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                        <Icon className="size-4" aria-hidden="true" /> {label}
                    </button>
                ))}
            </nav>

            {space === "questions" ? <div className="mt-6"><PublicQaSpace /></div> : <CollectivesSpace />}
        </div>
    );
}

/** Espace « Collectifs » : catalogue, activité de mes collectifs, invitations. */
function CollectivesSpace() {
    const router = useRouter();
    const { status } = useSession();
    const authed = status === "authenticated";
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [scope, setScope] = useState<CollectiveScope>("all");
    const [category, setCategory] = useState<CollectiveCategory | "">("");
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setQuery(search.trim()), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const queryClient = useQueryClient();
    const options = collectivesQuery({ search: query, scope, category });
    const list = useInfiniteQuery(options);
    const items = flattenPages(list.data?.pages);
    const count = list.data?.pages[0]?.count ?? 0;
    const loading = list.isLoading;
    const error = list.error ? getErrorMessage(list.error) : null;

    const filtered = Boolean(query || category || scope !== "all");
    const reset = () => { setSearch(""); setQuery(""); setScope("all"); setCategory(""); };
    const replace = (updated: CollectiveSummary) =>
        updateCachedLists<InfiniteData<NumberedPage<CollectiveSummary>>>(queryClient, collectiveKeys.lists(), (data) => ({
            ...data,
            pages: data.pages.map((page) => ({ ...page, results: page.results.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)) })),
        }));

    return (
        <div>
            {/* Barre d'actions & recherche (maquette) */}
            <div className="mt-4 flex flex-col gap-4 surface p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">Collectifs</h2>
                        <p className="text-xs text-slate-500">Rejoignez un groupe par technologie, métier ou ville — ou lancez le vôtre.</p>
                    </div>
                    <button type="button" onClick={() => (authed ? setCreating(true) : router.push("/login?next=%2Fcommunity"))}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Créer un collectif
                    </button>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative max-w-md flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                            placeholder="Rechercher Django, Flutter, data, freelance…" aria-label="Rechercher un collectif"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                    </div>
                    <div role="tablist" aria-label="Filtrer les collectifs" className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium">
                        {SCOPES.filter((s) => !s.auth || authed).map((s) => (
                            <button key={s.id} type="button" role="tab" aria-selected={scope === s.id} onClick={() => setScope(s.id)}
                                className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${scope === s.id ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {authed && <MyActivity />}

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside className="space-y-5 lg:col-span-3">
                    {authed && <MyInvitations />}
                    <div className="surface p-4">
                        <h3 className="px-2 font-display text-xs font-semibold text-slate-900">Catégories</h3>
                        <ul className="mt-3 space-y-1 text-xs">
                            {([["", "Toutes les catégories"], ...Object.entries(CATEGORIES)] as [CollectiveCategory | "", string][]).map(([value, label]) => (
                                <li key={value || "all"}>
                                    <button type="button" onClick={() => setCategory(value)} aria-pressed={category === value}
                                        className={`flex w-full items-center rounded-lg px-2.5 py-1.5 text-left ${category === value ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                                        {label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                <div className="lg:col-span-9">
                    <p className="mb-3 text-xs text-slate-500 tabular-nums" aria-live="polite">
                        {!loading ? `${count} collectif${count > 1 ? "s" : ""}` : " "}
                    </p>
                    {error && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                    {loading ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-busy="true">
                            {Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}
                        </div>
                    ) : items.length === 0 ? (
                        <div className="surface p-8 text-center">
                            <Users className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                            <p className="mt-3 font-display text-sm font-semibold text-slate-900">
                                {filtered ? "Aucun collectif trouvé pour ce filtre" : "Aucun collectif pour le moment"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {filtered ? "Essayez un autre mot-clé." : "Lancez le premier et invitez vos collègues !"}
                            </p>
                            {filtered && (
                                <button type="button" onClick={reset} className="mt-3 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                    Afficher tous les collectifs
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                {items.map((c) => (
                                    <StaggerItem key={c.id} className="flex *:min-w-0 *:flex-1"><CollectiveCard collective={c} onChange={replace} /></StaggerItem>
                                ))}
                            </Stagger>
                            {items.length < count && (
                                <div className="mt-6 text-center">
                                    <button type="button" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}
                                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        {list.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <Modal open={creating} title="Créer un collectif" description="Vous en serez le créateur et pourrez inviter d'autres membres." onClose={() => setCreating(false)} size="lg">
                {creating && (
                    <CollectiveForm submitLabel="Créer le collectif" onCancel={() => setCreating(false)}
                        onSubmit={async (data) => {
                            const created = await createCollective(data);
                            // Fermer la fenêtre modale avant de naviguer : sinon elle reste dans la « top layer »
                            // du navigateur et bloque les clics sur la page suivante.
                            setCreating(false);
                            router.push(`/community/${created.slug}`);
                        }} />
                )}
            </Modal>
        </div>
    );
}

/** Activité récente de mes collectifs : le côté « réseau » de la page. */
function MyActivity() {
    const posts = useQuery(myCollectivesFeedQuery()).data?.results.slice(0, 3) ?? null;
    if (!posts || posts.length === 0) return null;
    return (
        <section aria-labelledby="activity-title" className="mt-6 surface p-5">
            <h2 id="activity-title" className="font-display text-sm font-semibold text-slate-900">Dernières discussions de vos collectifs</h2>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                {posts.map((post) => (
                    <Link key={post.id} href={`/community/${post.collective.slug}#post-${post.id}`}
                        className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-blue-300 hover:bg-white">
                        <div>
                            <span className="flex items-center gap-2 text-[11px] text-slate-500">
                                <CollectiveBadge name={post.collective.name} tone={post.collective.cover_tone as CoverTone} size="sm" />
                                <span className="truncate font-semibold text-slate-700">{post.collective.name}</span>
                            </span>
                            <p className="mt-3 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-blue-700">{post.title}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="flex min-w-0 items-center gap-1.5">
                                <ProfileAvatar name={post.author.display_name} src={post.author.avatar} size="sm" />
                                <span className="truncate">{post.author.display_name} · {timeAgo(post.created_at)}</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-2 tabular-nums">
                                <span className="inline-flex items-center gap-0.5"><Heart className="size-3" aria-hidden="true" />{post.likes_count}</span>
                                <span className="inline-flex items-center gap-0.5"><MessageSquare className="size-3" aria-hidden="true" />{post.comments_count}</span>
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** Invitations en attente (colonne gauche). */
function MyInvitations() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const options = myCollectiveInvitationsQuery();
    const items = useQuery(options).data ?? [];
    const setItems = (change: (list: CollectiveRequest[]) => CollectiveRequest[]) =>
        queryClient.setQueryData(options.queryKey, (list) => change(list ?? []));
    const [busy, setBusy] = useState<string | null>(null);
    if (items.length === 0) return null;
    const answer = async (invitation: CollectiveRequest, action: "accept" | "decline") => {
        setBusy(invitation.id);
        try {
            await answerRequest(invitation.id, action);
            setItems((list) => list.filter((i) => i.id !== invitation.id));
            if (action === "accept") router.push(`/community/${invitation.collective.slug}`);
        } finally {
            setBusy(null);
        }
    };
    return (
        <section aria-labelledby="invitations-title" className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 shadow-card">
            <h3 id="invitations-title" className="flex items-center gap-1.5 font-display text-xs font-semibold text-slate-900">
                <Mail className="size-3.5 text-blue-700" aria-hidden="true" /> Invitations ({items.length})
            </h3>
            <ul className="mt-3 space-y-3">
                {items.map((invitation) => (
                    <li key={invitation.id} className="text-xs">
                        <p className="text-slate-700">
                            <strong className="font-semibold text-slate-900">{invitation.created_by?.display_name ?? "Un administrateur"}</strong>{" "}
                            vous invite dans <strong className="font-semibold text-slate-900">{invitation.collective.name}</strong>
                        </p>
                        <div className="mt-2 flex gap-2">
                            <button type="button" disabled={busy === invitation.id} onClick={() => void answer(invitation, "accept")}
                                className="rounded-md bg-blue-700 px-2.5 py-1 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Accepter</button>
                            <button type="button" disabled={busy === invitation.id} onClick={() => void answer(invitation, "decline")}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Refuser</button>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

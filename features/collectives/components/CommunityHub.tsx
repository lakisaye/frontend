"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, HelpCircle, Layers, Mail, MessageSquare, Plus, Search, Users } from "lucide-react";

import { Modal } from "@/components/forms/Modal";
import { useSession } from "@/features/auth/components/SessionProvider";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { PublicQaSpace } from "@/features/qa";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { CATEGORIES } from "../constants";
import {
    answerRequest, createCollective, listCollectives, myCollectivesFeed, myInvitations,
} from "../services/collectives-service";
import type { CollectiveCategory, CollectivePost, CollectiveRequest, CollectiveScope, CollectiveSummary, CoverTone } from "../types";
import { CollectiveCard } from "./CollectiveCard";
import { CollectiveForm } from "./CollectiveForm";
import { CollectiveBadge } from "./shared";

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
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Communauté &amp; Collectifs</h1>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Rejoignez des collectifs (discussions, Q&amp;R internes, ressources) ou participez aux Questions &amp; Réponses publiques.
                    </p>
                </div>
            </header>

            <nav aria-label="Espaces du module Communauté"
                className="mt-6 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium">
                {spaces.map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" aria-pressed={space === id}
                        onClick={() => router.replace(id === "questions" ? "/community?space=questions" : "/community", { scroll: false })}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 whitespace-nowrap transition-colors ${
                            space === id ? "bg-blue-700 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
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
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<CollectiveSummary[]>([]);
    const [count, setCount] = useState(0);
    const [loadedKey, setLoadedKey] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [creating, setCreating] = useState(false);
    const key = JSON.stringify([query, scope, category, page]);

    useEffect(() => {
        const timer = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();
        const requestKey = JSON.stringify([query, scope, category, page]);
        listCollectives({ search: query, scope, category, page }, controller.signal)
            .then((data) => {
                setItems((previous) => (page === 1 ? data.results : [...previous, ...data.results]));
                setCount(data.count);
                setError(null);
                setLoadedKey(requestKey);
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedKey(requestKey);
            });
        return () => controller.abort();
    }, [query, scope, category, page]);

    const loading = loadedKey !== key;
    const filtered = Boolean(query || category || scope !== "all");
    const reset = () => { setSearch(""); setQuery(""); setScope("all"); setCategory(""); setPage(1); };
    const replace = (updated: CollectiveSummary) =>
        setItems((list) => list.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));

    return (
        <div>
            {authed && <MyActivity />}

            {/* Barre d'actions & recherche (maquette) */}
            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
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
                            <button key={s.id} type="button" role="tab" aria-selected={scope === s.id} onClick={() => { setScope(s.id); setPage(1); }}
                                className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${scope === s.id ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside className="space-y-5 lg:col-span-3">
                    {authed && <MyInvitations />}
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <h3 className="px-2 font-display text-xs font-semibold text-slate-900">Catégories</h3>
                        <ul className="mt-3 space-y-1 text-xs">
                            {([["", "Toutes les catégories"], ...Object.entries(CATEGORIES)] as [CollectiveCategory | "", string][]).map(([value, label]) => (
                                <li key={value || "all"}>
                                    <button type="button" onClick={() => { setCategory(value); setPage(1); }} aria-pressed={category === value}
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
                        {!loading || page > 1 ? `${count} collectif${count > 1 ? "s" : ""}` : " "}
                    </p>
                    {error && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                    {loading && page === 1 ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-busy="true">
                            {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-100" />)}
                        </div>
                    ) : items.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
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
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                {items.map((c) => <CollectiveCard key={c.id} collective={c} onChange={replace} />)}
                            </div>
                            {items.length < count && (
                                <div className="mt-6 text-center">
                                    <button type="button" disabled={loading} onClick={() => setPage((p) => p + 1)}
                                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        {loading ? "Chargement…" : "Afficher plus"}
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
    const [posts, setPosts] = useState<CollectivePost[] | null>(null);
    useEffect(() => {
        const controller = new AbortController();
        myCollectivesFeed(controller.signal)
            .then((data) => setPosts(data.results.slice(0, 3)))
            .catch((err: unknown) => { if (!isAbortError(err)) setPosts([]); });
        return () => controller.abort();
    }, []);
    if (!posts || posts.length === 0) return null;
    return (
        <section aria-labelledby="activity-title" className="mt-6">
            <h2 id="activity-title" className="font-display text-sm font-semibold text-slate-900">Dernières discussions de vos collectifs</h2>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                {posts.map((post) => (
                    <Link key={post.id} href={`/community/${post.collective.slug}#post-${post.id}`}
                        className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300">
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
    const [items, setItems] = useState<CollectiveRequest[]>([]);
    const [busy, setBusy] = useState<string | null>(null);
    useEffect(() => {
        const controller = new AbortController();
        myInvitations(controller.signal).then(setItems).catch(() => undefined);
        return () => controller.abort();
    }, []);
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
        <section aria-labelledby="invitations-title" className="rounded-xl border border-blue-200 bg-blue-50/40 p-4">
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

"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { profileQuery } from "@/features/profiles";
import { SuggestionsCard } from "@/features/social";

import { useFeed } from "../hooks/use-feed";
import type { FeedFilters, PostKind } from "../types";
import { MyProfileCard, TrendingHashtags } from "./HomeSidebars";
import { PostCard } from "./PostCard";
import { PostComposer, type ComposerExtraKind } from "./PostComposer";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonPost } from "@/components/shared/skeletons";
import { useTwoWaySticky } from "@/lib/hooks/use-two-way-sticky";

type FeedTab = "all" | "following" | "code" | "question" | "project" | "saved";

const TABS: { id: FeedTab; label: string }[] = [
    { id: "all", label: "Pour vous" },
    { id: "following", label: "Abonnements" },
    { id: "code", label: "Code" },
    { id: "question", label: "Questions" },
    { id: "project", label: "Projets" },
    { id: "saved", label: "Enregistrés" },
];

/** Fil d'actualité (/home) : 3 colonnes de la maquette, branchées au backend. */
export function HomeFeed({ composerExtraKinds }: { composerExtraKinds?: ComposerExtraKind[] } = {}) {
    const router = useRouter();
    const params = useSearchParams();
    const [tab, setTab] = useState<FeedTab>("all");
    // Colonne de gauche plus haute que l'écran : collée par le bas en descendant, par le haut en remontant.
    const sidebarRef = useTwoWaySticky<HTMLDivElement>();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const tag = params.get("tag") ?? "";
    const [trendsVersion, setTrendsVersion] = useState(0);
    const [followVersion, setFollowVersion] = useState(0);

    const profile = useQuery(profileQuery()).data ?? null;

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const filters: FeedFilters = {
        kind: tab === "code" || tab === "question" || tab === "project" ? (tab as PostKind) : "",
        saved: tab === "saved" || undefined,
        following: tab === "following" || undefined,
        tag,
        search,
    };
    // Le fil « Abonnements » se recharge quand je suis / ne suis plus quelqu'un.
    const feed = useFeed(filters, tab === "following" ? followVersion : 0);

    // Le hashtag actif vit dans l'URL (?tag=…) : partageable, et les liens #tag des cartes y mènent.
    const selectTag = (next: string) => {
        router.replace(next ? `/home?tag=${encodeURIComponent(next)}` : "/home", { scroll: false });
        if (next) window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const resetFilters = () => { setTab("all"); setSearchInput(""); setSearch(""); selectTag(""); };
    const filtered = Boolean(tag || search || tab !== "all");

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Recherche et filtres rapides */}
            <div className="mb-6 flex flex-col gap-4 surface px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative max-w-md flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Rechercher dans les publications et le code…" aria-label="Rechercher dans les publications"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                </div>
                <div role="tablist" aria-label="Filtrer le fil" className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium">
                    {TABS.map((item) => (
                        <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}
                            className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${tab === item.id ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside aria-label="Espace personnel" className="hidden lg:col-span-3 lg:block">
                    <div ref={sidebarRef} className="sticky top-20 space-y-5">
                        <MyProfileCard profile={profile} />
                        <SuggestionsCard onFollowChange={() => setFollowVersion((n) => n + 1)} />
                    </div>
                </aside>

                <div className="space-y-5 lg:col-span-6">
                    <PostComposer me={{ name: profile?.user.display_name ?? "", avatar: profile?.avatar }} extraKinds={composerExtraKinds}
                        onPublished={(post) => {
                            if (!filtered) feed.prepend(post);
                            else resetFilters();
                            if (post.hashtags.length) setTrendsVersion((n) => n + 1);
                        }} />

                    {(tag || search) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 surface px-4 py-2.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2 text-slate-600">
                                <span className="font-medium text-slate-900">Fil filtré</span>
                                {tag && (
                                    <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                                        #{tag}
                                        <button type="button" onClick={() => selectTag("")} aria-label="Retirer le filtre de hashtag" className="hover:text-blue-900">
                                            <X className="size-3" />
                                        </button>
                                    </span>
                                )}
                                {search && <span>« {search} »</span>}
                            </div>
                            <button type="button" onClick={resetFilters} className="font-medium text-blue-700 hover:underline">Tout afficher</button>
                        </div>
                    )}

                    {feed.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{feed.error}</p>}

                    {feed.loading ? (
                        <div className="space-y-5" aria-busy="true" aria-label="Chargement du fil">
                            {[0, 1, 2].map((i) => <SkeletonPost key={i} />)}
                        </div>
                    ) : feed.posts.length === 0 ? (
                        <div className="surface p-8 text-center">
                            <p className="font-display text-base font-semibold text-slate-900">
                                {tab === "following" && !tag && !search ? "Aucune publication de vos abonnements"
                                    : tab === "saved" && !tag && !search ? "Aucune publication enregistrée"
                                    : filtered ? "Aucune publication ne correspond à ces critères" : "Le fil est encore vide"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {tab === "following" && !tag && !search ? "Suivez des développeurs pour voir leurs publications ici."
                                    : tab === "saved" && !tag && !search ? "Utilisez « Enregistrer » sur une publication pour la retrouver ici."
                                    : filtered ? "Essayez un autre mot-clé ou réinitialisez les filtres." : "Soyez le premier à partager quelque chose avec la communauté."}
                            </p>
                            {filtered && (
                                <button type="button" onClick={resetFilters}
                                    className="mt-4 inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800">
                                    Réinitialiser les filtres
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <Stagger className="space-y-5">
                                {feed.posts.map((post) => (
                                    <StaggerItem key={post.id}>
                                        <PostCard post={post} onTagClick={selectTag}
                                            onChange={(updated) => (tab === "saved" && !updated.saved ? feed.remove(updated.id) : feed.replace(updated))}
                                            onDelete={feed.remove} />
                                    </StaggerItem>
                                ))}
                            </Stagger>
                            {feed.hasMore && (
                                <div className="text-center">
                                    <button type="button" disabled={feed.loadingMore} onClick={() => void feed.loadMore()}
                                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        {feed.loadingMore ? "Chargement…" : "Afficher plus"}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <aside aria-label="Tendances" className="lg:col-span-3">
                    <div className="sticky top-20"><TrendingHashtags active={tag} onSelect={selectTag} refreshKey={trendsVersion} /></div>
                </aside>
            </div>
        </div>
    );
}

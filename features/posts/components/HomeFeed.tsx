"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { profileQuery } from "@/features/profiles";
import { SuggestionsCard } from "@/features/social";

import { useFeed } from "../hooks/use-feed";
import { postKeys } from "../queries";
import { DiscoverCard } from "./DiscoverCard";
import { MyProfileCard } from "./HomeSidebars";
import { PostCard } from "./PostCard";
import { PostComposer, type ComposerExtraKind } from "./PostComposer";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonPost } from "@/components/shared/skeletons";
import { useTwoWaySticky } from "@/lib/hooks/use-two-way-sticky";

/**
 * Fil d'actualité (/home) : 3 colonnes de la maquette, branchées au backend.
 * La barre de recherche est le seul filtre (texte, code, « #hashtag ») ; ?q=… la préremplit
 * (liens #hashtag des cartes affichées hors de l'accueil).
 */
export function HomeFeed({ composerExtraKinds }: { composerExtraKinds?: ComposerExtraKind[] } = {}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useSearchParams();
    // Colonne de gauche plus haute que l'écran : collée par le bas en descendant, par le haut en remontant.
    const sidebarRef = useTwoWaySticky<HTMLDivElement>();
    const initial = params.get("q") ?? "";
    const [searchInput, setSearchInput] = useState(initial);
    const [search, setSearch] = useState(initial.trim());

    const profile = useQuery(profileQuery()).data ?? null;

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const feed = useFeed({ search });

    // Un clic sur un #hashtag d'une carte le cherche dans la barre de recherche.
    const searchTag = (tag: string) => {
        setSearchInput(`#${tag}`);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const resetSearch = () => {
        setSearchInput(""); setSearch("");
        if (initial) router.replace("/home", { scroll: false });
    };
    const filtered = Boolean(search);

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Recherche : seul filtre du fil */}
            <div className="mb-6 surface px-5 py-4">
                <div className="relative max-w-xl">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Rechercher une publication, une question, une offre ou un #hashtag…" aria-label="Rechercher dans les publications"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside aria-label="Espace personnel" className="hidden lg:col-span-3 lg:block">
                    <div ref={sidebarRef} className="sticky top-20 space-y-5">
                        <MyProfileCard profile={profile} />
                        <SuggestionsCard />
                    </div>
                </aside>

                <div className="space-y-5 lg:col-span-6">
                    <PostComposer me={{ name: profile?.user.display_name ?? "", avatar: profile?.avatar }} extraKinds={composerExtraKinds}
                        onPublished={(post) => {
                            if (!post) void queryClient.invalidateQueries({ queryKey: postKeys.feeds() });
                            else if (!filtered) feed.prepend(post);
                            if (filtered) resetSearch();
                        }} />

                    {feed.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{feed.error}</p>}

                    {feed.loading ? (
                        <div className="space-y-5" aria-busy="true" aria-label="Chargement du fil">
                            {[0, 1, 2].map((i) => <SkeletonPost key={i} />)}
                        </div>
                    ) : feed.posts.length === 0 ? (
                        <div className="surface p-8 text-center">
                            <p className="font-display text-base font-semibold text-slate-900">
                                {filtered ? `Aucune publication pour « ${search} »` : "Le fil est encore vide"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {filtered ? "Essayez un autre mot-clé." : "Soyez le premier à partager quelque chose avec la communauté."}
                            </p>
                            {filtered && (
                                <button type="button" onClick={resetSearch}
                                    className="mt-4 inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800">
                                    Effacer la recherche
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <Stagger className="space-y-5">
                                {feed.posts.map((post) => (
                                    <StaggerItem key={post.id}>
                                        <PostCard post={post} onTagClick={searchTag} onChange={feed.replace}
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

                {/* Masquée sur mobile / petit écran : elle tomberait sous le fil. */}
                <aside aria-label="À découvrir" className="hidden lg:col-span-3 lg:block">
                    <div className="sticky top-20">
                        <DiscoverCard />
                    </div>
                </aside>
            </div>
        </div>
    );
}

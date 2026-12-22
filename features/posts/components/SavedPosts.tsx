"use client";

import Link from "next/link";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonPost } from "@/components/shared/skeletons";

import { useFeed } from "../hooks/use-feed";
import { PostCard } from "./PostCard";

/** Mes activités › Publications enregistrées (une publication retirée des enregistrements disparaît de la liste). */
export function SavedPosts() {
    const feed = useFeed({ saved: true });

    return (
        <div className="mx-auto max-w-3xl">
            <section aria-labelledby="saved-title" className="space-y-5">
                <h2 id="saved-title" className="sr-only">Publications enregistrées</h2>

                {feed.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{feed.error}</p>}

                {feed.loading ? (
                    <div className="space-y-5" aria-busy="true" aria-label="Chargement des publications enregistrées">
                        {[0, 1].map((i) => <SkeletonPost key={i} />)}
                    </div>
                ) : feed.posts.length === 0 ? (
                    <div className="surface p-8 text-center">
                        <p className="font-display text-base font-semibold text-slate-900">Aucune publication enregistrée</p>
                        <p className="mt-1 text-sm text-slate-500">Utilisez « Enregistrer » sur une publication du fil pour la retrouver ici.</p>
                        <Link href="/home" className="mt-4 inline-flex rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            Aller au fil
                        </Link>
                    </div>
                ) : (
                    <>
                        <Stagger className="space-y-5">
                            {feed.posts.map((post) => (
                                <StaggerItem key={post.id}>
                                    <PostCard post={post} onDelete={feed.remove}
                                        onChange={(updated) => (updated.saved ? feed.replace(updated) : feed.remove(updated.id))} />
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
            </section>
        </div>
    );
}

"use client";

import { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";

import { PostCard, type Post } from "@/features/posts";
import { getErrorMessage } from "@/lib/api/errors";
import { editPages } from "@/lib/api/query-pages";
import { Skeleton } from "@/components/shared/skeletons";

import { ENTRY_KIND_IDS, ENTRY_KINDS } from "../constants";
import { projectJournalQuery, projectKeys } from "../queries";
import { setResolved } from "../services/projects-service";
import type { EntryKind, Project } from "../types";
import { EntryComposer } from "./EntryComposer";

/** Journal du projet : composer (équipe), filtres par type, entrées avec j'aime et commentaires. */
export function JournalTab({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const [filter, setFilter] = useState<EntryKind | "">("");
    const queryClient = useQueryClient();
    const options = projectJournalQuery(project.slug, filter);
    const journal = useInfiniteQuery(options);
    const posts = (journal.data?.pages ?? []).flatMap((page) => page.results);
    const next = journal.hasNextPage;
    const loadingMore = journal.isFetchingNextPage;
    const [actionError, setError] = useState<string | null>(null);
    const error = actionError ?? (journal.error ? getErrorMessage(journal.error) : null);
    const setPosts = (change: (items: Post[]) => Post[]) => {
        queryClient.setQueryData(options.queryKey, editPages(change));
        // Les autres filtres du journal seront relus à leur prochaine visite.
        void queryClient.invalidateQueries({ queryKey: projectKeys.journal(project.slug, "").slice(0, 3), refetchType: "none" });
    };
    const counts = project.journal_counts as Record<string, number>;
    const total = Object.values(counts).reduce((a, b) => a + b, 0);

    const loadMore = async () => {
        const result = await journal.fetchNextPage();
        if (result.isError) setError(getErrorMessage(result.error));
    };

    const replace = (post: Post) => setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));

    const toggleResolved = async (post: Post) => {
        if (!post.project) return;
        replace({ ...post, project: { ...post.project, resolved: !post.project.resolved } });
        try {
            replace(await setResolved(post.id, !post.project.resolved));
            onChanged();
        } catch (err) {
            replace(post);
            setError(getErrorMessage(err));
        }
    };

    return (
        <div className="space-y-5">
            {project.can_edit && (
                <EntryComposer slug={project.slug} onPublished={(post) => {
                    if (!filter || post.project?.kind === filter) setPosts((list) => [post, ...list]);
                    onChanged();
                }} />
            )}

            <div role="tablist" aria-label="Filtrer le journal" className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium">
                <button type="button" role="tab" aria-selected={filter === ""} onClick={() => setFilter("")}
                    className={`shrink-0 rounded-lg px-3 py-1.5 whitespace-nowrap ${filter === "" ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                    Toutes ({total})
                </button>
                {ENTRY_KIND_IDS.map((id) => (
                    <button key={id} type="button" role="tab" aria-selected={filter === id} onClick={() => setFilter(id)}
                        className={`shrink-0 rounded-lg px-3 py-1.5 whitespace-nowrap tabular-nums ${filter === id ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                        {ENTRY_KINDS[id].label} ({counts[id] ?? 0})
                    </button>
                ))}
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {journal.isLoading ? (
                <div className="space-y-5" aria-busy="true" aria-label="Chargement du journal">
                    {[0, 1].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
                </div>
            ) : posts.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-display text-sm font-semibold text-slate-900">
                        {filter ? "Aucune publication pour cette catégorie" : "Le journal est encore vide"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        {project.can_edit ? "Publiez une évolution, un problème rencontré ou un lien de test ci-dessus."
                            : "L'équipe n'a encore rien publié ici. Suivez le projet pour voir ses mises à jour dans votre fil."}
                    </p>
                </div>
            ) : (
                <>
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} inProject onChange={replace}
                            onDelete={(id) => { setPosts((list) => list.filter((p) => p.id !== id)); onChanged(); }}
                            actions={project.can_edit && post.project?.kind === "problem" ? (
                                <button type="button" onClick={() => void toggleResolved(post)} aria-pressed={post.project.resolved}
                                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${post.project.resolved ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-emerald-700"}`}>
                                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                                    {post.project.resolved ? "Résolu (Rouvrir)" : "Marquer résolu"}
                                </button>
                            ) : undefined} />
                    ))}
                    {next && (
                        <div className="text-center">
                            <button type="button" disabled={loadingMore} onClick={() => void loadMore()}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                {loadingMore ? "Chargement…" : "Afficher plus"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

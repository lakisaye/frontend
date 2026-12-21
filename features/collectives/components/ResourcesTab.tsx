"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, Plus, Trash2 } from "lucide-react";

import { OptionSelect } from "@/components/shared/OptionSelect";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/features/posts";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { RESOURCE_KINDS } from "../constants";
import { collectiveKeys, collectiveResourcesQuery } from "../queries";
import { addResource, deleteResource } from "../services/collectives-service";
import type { Collective, CollectiveResource, ResourceKind } from "../types";

/** Onglet « Ressources » : liens partagés par les membres, filtrables par type. */
export function ResourcesTab({ collective }: { collective: Collective }) {
    const isMember = Boolean(collective.viewer.role) && !collective.is_archived;
    const [kind, setKind] = useState<ResourceKind | "">("");
    const queryClient = useQueryClient();
    const options = collectiveResourcesQuery(collective.slug, kind);
    const query = useQuery(options);
    const items = query.data?.results ?? (query.isError ? [] : null);
    // Modifie la liste en cache du filtre courant ; les autres filtres seront relus à leur prochaine visite.
    const setItems = (change: (list: CollectiveResource[] | null) => CollectiveResource[]) => {
        queryClient.setQueryData(options.queryKey, (page) => {
            if (!page) return page;
            const results = change(page.results);
            return { ...page, count: results.length, results };
        });
        void queryClient.invalidateQueries({ queryKey: [...collectiveKeys.scope(collective.slug), "resources"], refetchType: "none" });
    };
    const [adding, setAdding] = useState(false);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                    {([["", "Toutes"], ...Object.entries(RESOURCE_KINDS)] as [ResourceKind | "", string][]).map(([value, label]) => (
                        <button key={value || "all"} type="button" onClick={() => setKind(value)} aria-pressed={kind === value}
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${kind === value ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"}`}>
                            {label}
                        </button>
                    ))}
                </div>
                {isMember && !adding && (
                    <button type="button" onClick={() => setAdding(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Partager une ressource
                    </button>
                )}
            </div>

            {adding && (
                <ResourceForm slug={collective.slug} onCancel={() => setAdding(false)}
                    onAdded={(resource) => { setItems((list) => [resource, ...(list ?? [])]); setAdding(false); }} />
            )}

            {items === null ? (
                <Skeleton className="h-32 rounded-xl" />
            ) : items.length === 0 ? (
                <div className="surface p-8 text-center">
                    <BookOpen className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-3 text-sm text-slate-500">Aucune ressource partagée pour le moment.</p>
                </div>
            ) : (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {items.map((resource) => (
                        <li key={resource.id} className="group flex flex-col justify-between surface surface-hover p-4">
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">{resource.kind_label}</span>
                                    {resource.can_delete && (
                                        <button type="button" aria-label={`Supprimer ${resource.title}`}
                                            onClick={() => void deleteResource(collective.slug, resource.id).then(() => setItems((list) => (list ?? []).filter((r) => r.id !== resource.id)))}
                                            className="text-slate-300 hover:text-red-600"><Trash2 className="size-3.5" /></button>
                                    )}
                                </div>
                                <a href={resource.url} target="_blank" rel="noopener noreferrer nofollow"
                                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-blue-700">
                                    {resource.title} <ExternalLink className="size-3.5 text-slate-400" aria-hidden="true" />
                                </a>
                                {resource.description && <p className="mt-1 line-clamp-2 text-xs text-slate-600">{resource.description}</p>}
                            </div>
                            <p className="mt-3 truncate text-[11px] text-slate-400">
                                {new URL(resource.url).hostname} · partagé par {resource.author?.display_name ?? "un ancien membre"} · {timeAgo(resource.created_at)}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function ResourceForm({ slug, onAdded, onCancel }: { slug: string; onAdded: (r: CollectiveResource) => void; onCancel: () => void }) {
    const [data, setData] = useState({ kind: "documentation" as ResourceKind, title: "", url: "", description: "" });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const field = "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";
    return (
        <form className="space-y-2 rounded-xl border border-blue-200 bg-white shadow-card p-4" onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            setErrors({});
            try {
                onAdded(await addResource(slug, data));
            } catch (err) {
                const fields = getFieldErrors(err);
                setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            } finally {
                setPending(false);
            }
        }}>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <OptionSelect value={data.kind} onValueChange={(v) => setData({ ...data, kind: v as ResourceKind })} aria-label="Type de ressource" className={field}>
                    {Object.entries(RESOURCE_KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </OptionSelect>
                <input value={data.title} onChange={(e) => setData({ ...data, title: e.target.value })} placeholder="Titre" aria-label="Titre de la ressource" required maxLength={120} className={`${field} sm:col-span-2`} />
            </div>
            <input value={data.url} onChange={(e) => setData({ ...data, url: e.target.value })} placeholder="https://…" aria-label="Lien" required type="url" className={field} />
            {errors.url && <p className="text-xs text-red-600">{errors.url}</p>}
            <input value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} placeholder="Pourquoi la recommandez-vous ? (facultatif)" aria-label="Description" maxLength={300} className={field} />
            {(errors.detail || errors.title) && <p role="alert" className="text-xs text-red-600">{errors.detail || errors.title}</p>}
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Partager</button>
            </div>
        </form>
    );
}

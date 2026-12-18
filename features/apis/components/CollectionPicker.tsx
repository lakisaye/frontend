"use client";

import { Check, FolderPlus, Loader2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { Modal } from "@/components/forms/Modal";
import { Hint } from "@/components/shared/Hint";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { apiQuery, collectionsQuery } from "../queries";
import { addToCollection, createCollection, removeFromCollection } from "../services/apis-service";
import type { Collection } from "../types";

/** Ranger une API dans mes collections (cases à cocher), ou en créer une à la volée. */
export function CollectionPicker({ api, open, onClose, onChanged }: {
    api: { slug: string; name: string };
    open: boolean;
    onClose: () => void;
    onChanged?: (collectionIds: string[]) => void;
}) {
    const [collections, setCollections] = useState<Collection[] | null>(null);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [name, setName] = useState("");
    const [pending, setPending] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const queryClient = useQueryClient();
    useEffect(() => {
        if (!open) return;
        let active = true;
        // Lecture via le cache (requêtes dédupliquées, relues si périmées) ; la fiche détaillée
        // de l'API indique les collections qui la contiennent déjà.
        Promise.all([queryClient.fetchQuery(collectionsQuery()), queryClient.fetchQuery(apiQuery(api.slug))])
            .then(([list, detail]) => {
                if (!active) return;
                setCollections(list);
                setSelected(new Set(detail.collection_ids));
            })
            .catch((err) => { if (active && !isAbortError(err)) setError(getErrorMessage(err)); });
        return () => { active = false; };
    }, [open, api.slug, queryClient]);

    const toggle = async (collection: Collection) => {
        const has = selected.has(collection.id);
        setPending(collection.id);
        setError(null);
        try {
            const detail = has ? await removeFromCollection(collection.id, api.slug) : await addToCollection(collection.id, api.slug);
            const next = new Set(selected);
            if (has) next.delete(collection.id); else next.add(collection.id);
            setSelected(next);
            setCollections((list) => list?.map((c) => (c.id === collection.id ? { ...c, apis_count: detail.apis_count } : c)) ?? null);
            onChanged?.([...next]);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(null);
        }
    };

    const create = async (event: React.FormEvent) => {
        event.preventDefault();
        if (name.trim().length < 2) return;
        setPending("new");
        setError(null);
        try {
            const created = await createCollection({ name: name.trim(), tone: "blue" });
            setCollections((list) => [created, ...(list ?? [])]);
            setName("");
            await toggle(created);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(null);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title="Ajouter à une collection" description={`Rangez ${api.name} dans vos collections.`}>
            <div className="space-y-4">
                {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
                {collections === null ? (
                    <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Chargement…</p>
                ) : collections.length === 0 ? (
                    <p className="text-sm text-slate-500">Vous n&apos;avez pas encore de collection.</p>
                ) : (
                    <ul className="max-h-64 space-y-1.5 overflow-y-auto" aria-label="Mes collections">
                        {collections.map((collection) => {
                            const on = selected.has(collection.id);
                            return (
                                <li key={collection.id}>
                                    <button type="button" role="checkbox" aria-checked={on} onClick={() => void toggle(collection)}
                                        disabled={pending !== null}
                                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${on ? "border-blue-300 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
                                        <span>
                                            <span className="block font-semibold text-slate-900">{collection.name}</span>
                                            <span className="text-xs text-slate-500">{collection.apis_count} API</span>
                                        </span>
                                        <span className={`inline-flex size-5 items-center justify-center rounded border ${on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"}`}>
                                            {pending === collection.id ? <Loader2 className="size-3 animate-spin" /> : on && <Check className="size-3" />}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <form onSubmit={(e) => void create(e)} className="flex gap-2 border-t border-slate-100 pt-4">
                    <label htmlFor="new-collection" className="sr-only">Nouvelle collection</label>
                    <input id="new-collection" value={name} onChange={(e) => setName(e.target.value)} maxLength={60}
                        placeholder="Nouvelle collection (ex. Paiements RDC)"
                        className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500" />
                    <button type="submit" disabled={pending !== null || name.trim().length < 2}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-700 px-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        <Plus className="size-4" aria-hidden="true" /> Créer
                    </button>
                </form>
            </div>
        </Modal>
    );
}

export function CollectionButton({ onClick, name, wide = false }: { onClick: () => void; name: string; wide?: boolean }) {
    return (
        <Hint label="Ajouter à une collection">
            <button type="button" onClick={onClick} aria-label={`Ajouter ${name} à une collection`}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 ${wide ? "px-3 py-2" : "size-8"}`}>
                <FolderPlus className="size-3.5" aria-hidden="true" />
                {wide && <span>Ajouter à une collection</span>}
            </button>
        </Hint>
    );
}

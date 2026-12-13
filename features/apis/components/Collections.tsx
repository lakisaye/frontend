"use client";

import { ArrowLeft, Check, Copy, FolderHeart, Globe, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input, Textarea } from "@/components/forms/fields";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors, isApiError } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { TONES, toneClass } from "../constants";
import {
    createCollection, deleteCollection, getCollection, listCollections, removeFromCollection, updateCollection,
} from "../services/apis-service";
import type { ApiTone, Collection, CollectionDetail, CollectionInput } from "../types";
import { ApiCard } from "./ApiCard";
import { ApisShell, EmptyState } from "./shared";

export const collectionHref = (id: string) => `/explore/collections/${id}`;

/** Mes collections d'API. */
export function Collections() {
    const [items, setItems] = useState<Collection[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        listCollections(controller.signal).then(setItems)
            .catch((err) => { if (!isAbortError(err)) setError(getErrorMessage(err)); });
        return () => controller.abort();
    }, []);

    return (
        <ApisShell active="collections">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Mes collections</h1>
                    <p className="mt-1 text-sm text-slate-600">Regroupez les API d&apos;un projet ou d&apos;un thème, et partagez la liste avec votre équipe.</p>
                </div>
                {!creating && (
                    <button type="button" onClick={() => setCreating(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Nouvelle collection
                    </button>
                )}
            </header>

            {creating && (
                <div className="mt-6">
                    <CollectionForm onCancel={() => setCreating(false)}
                        onSave={async (data) => {
                            const created = await createCollection(data);
                            setItems((list) => [created, ...(list ?? [])]);
                            setCreating(false);
                        }} />
                </div>
            )}

            <section className="mt-6">
                {error ? <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
                    : items === null ? <div className="h-32 animate-pulse rounded-xl bg-slate-200/60" />
                        : items.length === 0 ? (
                            <EmptyState icon={<FolderHeart className="size-6" />} title="Aucune collection">
                                Créez-en une, ou rangez une API depuis le <Link href="/explore" className="font-semibold text-blue-700 hover:underline">catalogue</Link>.
                            </EmptyState>
                        ) : (
                            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Collections">
                                {items.map((c) => (
                                    <li key={c.id}>
                                        <Link href={collectionHref(c.id)} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
                                            <span className={`inline-flex size-10 items-center justify-center rounded-lg border ${toneClass(c.tone)}`}>
                                                <FolderHeart className="size-5" aria-hidden="true" />
                                            </span>
                                            <span className="mt-3 font-display font-semibold text-slate-900">{c.name}</span>
                                            {c.description && <span className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description}</span>}
                                            <span className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
                                                <span className="font-semibold text-slate-800">{c.apis_count} API</span>
                                                <span className="inline-flex items-center gap-1">
                                                    {c.is_shared ? <Globe className="size-3.5" aria-hidden="true" /> : <Lock className="size-3.5" aria-hidden="true" />}
                                                    {c.is_shared ? "Partagée" : "Privée"}
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
            </section>
        </ApisShell>
    );
}

function CollectionForm({ initial, onSave, onCancel }: {
    initial?: Collection;
    onSave: (data: CollectionInput) => Promise<void>;
    onCancel: () => void;
}) {
    const [name, setName] = useState(initial?.name ?? "");
    const [description, setDescription] = useState(initial?.description ?? "");
    const [tone, setTone] = useState<ApiTone>(initial?.tone ?? "blue");
    const [shared, setShared] = useState(initial?.is_shared ?? false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        try {
            await onSave({ name: name.trim(), description: description.trim(), tone, is_shared: shared });
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };
    return (
        <form onSubmit={(e) => void submit(e)} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-label="Collection">
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <Input id="col-name" label="Nom" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} required maxLength={60} placeholder="Paiements RDC" />
            <Textarea id="col-description" label="Description (facultatif)" value={description} onChange={(e) => setDescription(e.target.value)} />
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2" role="radiogroup" aria-label="Couleur">
                    {TONES.map((t) => (
                        <button key={t.id} type="button" role="radio" aria-checked={tone === t.id} aria-label={t.label} onClick={() => setTone(t.id)}
                            className={`size-7 rounded-full ${t.swatch} ${tone === t.id ? "ring-2 ring-blue-600 ring-offset-2" : ""}`} />
                    ))}
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} className="size-4 rounded border-slate-300" />
                    Partager par lien
                </label>
            </div>
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={pending} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">Enregistrer</button>
            </div>
        </form>
    );
}

/** Une collection (/explore/collections/[id]) : la mienne, ou une collection partagée par lien. */
export function CollectionPage({ id }: { id: string }) {
    const router = useRouter();
    const [collection, setCollection] = useState<CollectionDetail | null>(null);
    const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
    const [editing, setEditing] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        getCollection(id, controller.signal)
            .then((c) => { setCollection(c); setState("ready"); })
            .catch((err) => {
                if (isAbortError(err)) return;
                setState(isApiError(err) && err.status === 404 ? "missing" : "error");
            });
        return () => controller.abort();
    }, [id]);

    if (state !== "ready" || !collection) {
        return (
            <ApisShell active="collections">
                {state === "loading" ? <div className="h-32 animate-pulse rounded-xl bg-slate-200/60" /> : (
                    <EmptyState icon={<Lock className="size-6" />} title="Collection introuvable">
                        Elle n&apos;existe pas ou n&apos;est pas partagée. <Link href="/explore/collections" className="font-semibold text-blue-700 hover:underline">Mes collections</Link>
                    </EmptyState>
                )}
            </ApisShell>
        );
    }

    const remove = async (slug: string) => {
        const next = await removeFromCollection(collection.id, slug);
        setCollection(next);
    };

    return (
        <ApisShell active="collections">
            <Link href="/explore/collections" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Mes collections
            </Link>
            {editing ? (
                <div className="mt-4">
                    <CollectionForm initial={collection} onCancel={() => setEditing(false)}
                        onSave={async (data) => { setCollection(await updateCollection(collection.id, data)); setEditing(false); }} />
                </div>
            ) : (
                <header className="mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex items-start gap-4">
                        <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl border ${toneClass(collection.tone)}`}>
                            <FolderHeart className="size-6" aria-hidden="true" />
                        </span>
                        <div>
                            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">{collection.name}</h1>
                            {collection.description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{collection.description}</p>}
                            <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                                <ProfileAvatar name={collection.owner.display_name} src={collection.owner.avatar} size="sm" />
                                <Link href={`/profile/${collection.owner.username}`} className="font-semibold text-slate-800 hover:text-blue-700">{collection.owner.display_name}</Link>
                                · {collection.apis_count} API · {collection.is_shared ? "Partagée" : "Privée"}
                            </p>
                        </div>
                    </div>
                    {collection.is_owner && (
                        <div className="flex flex-wrap gap-2">
                            {collection.is_shared && (
                                <button type="button" onClick={() => void navigator.clipboard?.writeText(window.location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                    {copied ? <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                                    {copied ? "Lien copié" : "Copier le lien"}
                                </button>
                            )}
                            <button type="button" onClick={() => setEditing(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                            </button>
                            <ConfirmButton onConfirm={() => void deleteCollection(collection.id).then(() => router.push("/explore/collections"))}
                                confirmLabel="Supprimer ?" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50">
                                <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                            </ConfirmButton>
                        </div>
                    )}
                </header>
            )}

            <section className="mt-6">
                {collection.apis.length === 0 ? (
                    <EmptyState icon={<FolderHeart className="size-6" />} title="Collection vide">
                        Ajoutez des API depuis le <Link href="/explore" className="font-semibold text-blue-700 hover:underline">catalogue</Link> (bouton dossier sur chaque carte).
                    </EmptyState>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {collection.apis.map((api) => (
                            <div key={api.id} className="relative">
                                <ApiCard api={api} onChange={(next) => setCollection({ ...collection, apis: collection.apis.map((a) => (a.id === next.id ? next : a)) })} />
                                {collection.is_owner && (
                                    <button type="button" onClick={() => void remove(api.slug)} aria-label={`Retirer ${api.name} de la collection`}
                                        className="absolute -right-2 -top-2 inline-flex size-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-rose-600">
                                        <X className="size-3.5" aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </ApisShell>
    );
}

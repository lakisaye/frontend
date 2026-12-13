"use client";

import { Code2, Link2, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { apiHref, RELATIONS } from "../constants";
import { linkProjectApi, listApis, listProjectApis, unlinkProjectApi } from "../services/apis-service";
import type { ApiRelation, ApiSummary, ProjectApiList } from "../types";
import { ApiMonogram } from "./shared";

/** Onglet « API associées » d'un projet : les API qu'il utilise ou qu'il expose. */
export function ProjectApisTab({ project }: { project: { slug: string; name: string } }) {
    const [data, setData] = useState<ProjectApiList | null>(null);
    const [version, setVersion] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        listProjectApis(project.slug, controller.signal)
            .then((d) => { setData(d); setError(null); })
            .catch((err) => { if (!isAbortError(err)) setError(getErrorMessage(err)); });
        return () => controller.abort();
    }, [project.slug, version]);

    const reload = () => setVersion((v) => v + 1);
    if (!data) {
        return error ? <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
            : <div className="h-32 animate-pulse rounded-xl bg-slate-200/60" />;
    }

    return (
        <section className="space-y-4" aria-label="API associées">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-600">
                    Les API du catalogue que <strong className="text-slate-900">{project.name}</strong> utilise ou expose.
                </p>
                {data.can_edit && !adding && (
                    <button type="button" onClick={() => setAdding(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Associer une API
                    </button>
                )}
            </div>

            {adding && (
                <ApiLinker exclude={data.links.map((l) => l.api.slug)} onCancel={() => setAdding(false)}
                    onLink={async (slug, relation) => { await linkProjectApi(project.slug, slug, relation); setAdding(false); reload(); }} />
            )}

            {data.links.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                    <Code2 className="size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-900">Aucune API associée</p>
                    <p className="mt-1 text-xs text-slate-500">
                        {data.can_edit ? "Indiquez les API que votre projet consomme ou publie : elles apparaîtront sur leur fiche." : "L'équipe n'a pas encore indiqué d'API."}
                    </p>
                </div>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                    {data.links.map((link) => (
                        <li key={link.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                            <ApiMonogram name={link.api.name} tone={link.api.tone} size="sm" />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <Link href={apiHref(link.api.slug)} className="truncate font-semibold text-slate-900 hover:text-blue-700">{link.api.name}</Link>
                                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${link.relation === "exposes" ? "bg-violet-50 text-violet-700" : "bg-blue-50 text-blue-700"}`}>
                                        {link.relation_label}
                                    </span>
                                </div>
                                <p className="truncate text-xs text-slate-500">{link.api.publisher.name} · {link.api.category_label} · <span className="font-mono">{link.api.version}</span></p>
                                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{link.api.tagline}</p>
                            </div>
                            {data.can_edit && (
                                <ConfirmButton onConfirm={() => void unlinkProjectApi(link.id).then(reload)} confirmLabel="Retirer ?"
                                    className="shrink-0 rounded-md px-1.5 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-700">
                                    <Trash2 className="size-3.5" aria-label={`Retirer ${link.api.name}`} />
                                </ConfirmButton>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function ApiLinker({ exclude, onLink, onCancel }: {
    exclude: string[];
    onLink: (slug: string, relation: ApiRelation) => Promise<void>;
    onCancel: () => void;
}) {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState<ApiSummary[]>([]);
    const [relation, setRelation] = useState<ApiRelation>("uses");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(() => {
            listApis({ search, sort: "popular" }, controller.signal)
                .then((d) => setResults(d.results.filter((a) => !exclude.includes(a.slug)).slice(0, 6)))
                .catch(() => undefined);
        }, 250);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [search, exclude]);

    const link = async (slug: string) => {
        setPending(slug);
        setError(null);
        try { await onLink(slug, relation); } catch (err) { setError(getErrorMessage(err)); setPending(null); }
    };

    return (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus aria-label="Rechercher une API à associer"
                        placeholder="Rechercher une API du catalogue…"
                        className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500" />
                </div>
                <select value={relation} onChange={(e) => setRelation(e.target.value as ApiRelation)} aria-label="Relation"
                    className="h-9 rounded-lg border border-slate-200 px-2 text-sm">
                    {RELATIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                <button type="button" onClick={onCancel} className="h-9 rounded-lg px-3 text-sm text-slate-600 hover:bg-slate-100">Fermer</button>
            </div>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            <ul className="divide-y divide-slate-100" aria-label="API trouvées">
                {results.length === 0 ? <li className="py-3 text-xs text-slate-500">Aucune API trouvée.</li> : results.map((api) => (
                    <li key={api.id} className="flex items-center gap-3 py-2">
                        <ApiMonogram name={api.name} tone={api.tone} size="sm" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">{api.name}</p>
                            <p className="truncate text-xs text-slate-500">{api.publisher.name} · {api.category_label}</p>
                        </div>
                        <button type="button" onClick={() => void link(api.slug)} disabled={pending !== null} aria-label={`Associer ${api.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                            <Link2 className="size-3.5" aria-hidden="true" /> Associer
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

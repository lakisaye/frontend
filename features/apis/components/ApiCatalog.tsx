"use client";

import { Building2, ChevronDown, Code2, FolderHeart, Plus, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";

import { API_CATEGORIES, AUTH_METHODS, PRICINGS, PROTOCOLS, SORTS } from "../constants";
import { apiKeys, apiCategoriesQuery, apisQuery } from "../queries";
import { updateCachedLists } from "@/lib/api/query-cache";
import type { NumberedPage } from "@/lib/api/query-pages";
import type { ApiFilters, ApiSummary } from "../types";
import { ApiCard } from "./ApiCard";
import { CollectionPicker } from "./CollectionPicker";
import { ApisShell, EmptyState, useLoginGuard } from "./shared";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { PageHeaderCard } from "@/components/shared/Card";

const EMPTY: ApiFilters = { search: "", category: "", protocol: "", pricing: "", auth_method: "", sort: "recent" };

function useDebounced<T>(value: T, delay = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

/** Catalogue des API (/explore) : recherche, catégories, filtres, tri et pagination. */
export function ApiCatalog() {
    const params = useSearchParams();
    const [filters, setFilters] = useState<ApiFilters>(() => ({
        ...EMPTY, organization: params.get("organization") ?? "", technology: params.get("technology") ?? "",
    }));
    const [page, setPage] = useState(1);
    const [collecting, setCollecting] = useState<ApiSummary | null>(null);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const activeCount = [filters.protocol, filters.pricing, filters.auth_method].filter(Boolean).length;
    const requireLogin = useLoginGuard();

    const search = useDebounced(filters.search ?? "");
    const query = useMemo(() => ({ ...filters, search, page }), [filters, search, page]);
    const queryClient = useQueryClient();
    const list = useQuery(apisQuery(query));
    const data = list.data ?? null;
    // La liste précédente reste affichée (estompée) pendant le chargement d'un autre filtre ou d'une autre page.
    const loading = list.isLoading || list.isPlaceholderData;
    const error = list.error ? getErrorMessage(list.error) : null;
    const categories = useQuery(apiCategoriesQuery()).data ?? [];

    const update = (patch: Partial<ApiFilters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
    const active = Boolean(filters.search || filters.category || filters.protocol || filters.pricing || filters.auth_method
        || filters.organization || filters.technology);
    const counts = Object.fromEntries(categories.map((c) => [c.id, c.apis_count]));
    const total = categories.reduce((sum, c) => sum + c.apis_count, 0);
    const pages = data ? Math.max(1, Math.ceil(data.count / 20)) : 1; // PAGE_SIZE du backend
    // Toutes les listes d'API (recherches, filtres) ; une lecture partie avant le clic est relancée.
    const replace = (next: ApiSummary) => updateCachedLists<NumberedPage<ApiSummary>>(queryClient, apiKeys.lists(),
        (d) => ({ ...d, results: d.results.map((a) => (a.id === next.id ? next : a)) }));

    return (
        <ApisShell active="explore">
            <PageHeaderCard eyebrow="Catalogue communautaire" title="Explorer les API"
                description={<>
                    {total > 0 ? `${total} API publiées` : "Les API publiées"} par les membres et les organisations de la communauté :
                    documentation, plans, avis et discussions au même endroit.
                </>}
                actions={<>
                    <Link href="/explore/collections"
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <FolderHeart className="size-3.5 text-rose-600" aria-hidden="true" /> Mes collections
                    </Link>
                    <Link href="/explore/publish"
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Publier une API
                    </Link>
                </>}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative max-w-xl flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={filters.search} onChange={(e) => update({ search: e.target.value })}
                        placeholder="Rechercher une API, un fournisseur, une fonctionnalité (ex. Mobile Money, OCR)…"
                        aria-label="Rechercher une API"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                </div>
                <div className="flex items-center gap-2.5">
                    <label htmlFor="explore-sort" className="text-xs font-medium text-slate-500">Trier par :</label>
                    <OptionSelect id="explore-sort" value={filters.sort} onValueChange={(v) => update({ sort: v as ApiFilters["sort"] })}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none">
                        {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </OptionSelect>
                </div>
            </div>
            </PageHeaderCard>

            <section aria-labelledby="categories-heading" className="mt-6 surface p-5">
                <div className="mb-3.5 flex items-center justify-between">
                    <h2 id="categories-heading" className="font-display text-base font-bold text-slate-900">Parcourir par catégorie</h2>
                    {filters.category && (
                        <button type="button" onClick={() => update({ category: "" })} className="text-xs font-semibold text-blue-700 hover:underline">
                            Afficher toutes les catégories
                        </button>
                    )}
                </div>
                {/* Mobile : rangée défilante (12 cartes empilées repoussaient les résultats) ; grille dès sm. */}
                <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-0.5 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
                    {API_CATEGORIES.map((cat) => {
                        const on = filters.category === cat.id;
                        return (
                            <button key={cat.id} type="button" aria-pressed={on} onClick={() => update({ category: on ? "" : cat.id })}
                                className={`flex w-40 shrink-0 flex-col items-start rounded-xl border p-3 text-left transition-colors sm:w-auto ${on ? "border-blue-600 bg-blue-50/80" : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white"}`}>
                                <span className="flex w-full items-center justify-between gap-2">
                                    <span className={`truncate text-xs font-semibold ${on ? "text-blue-700" : "text-slate-900"}`}>{cat.label}</span>
                                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">{counts[cat.id] ?? 0}</span>
                                </span>
                                <span className="mt-1 line-clamp-1 text-[11px] text-slate-500">{cat.hint}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside aria-label="Filtres du catalogue" className="space-y-6 self-start surface p-5 lg:col-span-3">
                    <div className="flex items-center justify-between">
                        {/* Mobile/tablette : les filtres se replient derrière ce bouton. */}
                        <button type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen((v) => !v)}
                            className="-my-2 inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-slate-900 lg:hidden">
                            <SlidersHorizontal className="size-3.5 text-slate-500" aria-hidden="true" /> Filtres
                            {activeCount > 0 && <span className="rounded-full bg-blue-700 px-1.5 text-[10px] text-white tabular-nums">{activeCount}</span>}
                            <ChevronDown className={`size-4 text-slate-500 transition-transform ${filtersOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                        </button>
                        <span className="hidden items-center gap-1.5 text-xs font-bold text-slate-900 lg:inline-flex">
                            <SlidersHorizontal className="size-3.5 text-slate-500" aria-hidden="true" /> Filtres
                        </span>
                        {active && (
                            <button type="button" onClick={() => { setFilters({ ...EMPTY, sort: filters.sort }); setPage(1); }}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
                                <RotateCcw className="size-3" aria-hidden="true" /> Réinitialiser
                            </button>
                        )}
                    </div>
                    <div id="catalog-filters" className={`space-y-6 ${filtersOpen ? "" : "max-lg:hidden"}`}>
                    <FilterGroup legend="Protocole" value={filters.protocol ?? ""} options={PROTOCOLS} onChange={(v) => update({ protocol: v as ApiFilters["protocol"] })} />
                    <FilterGroup legend="Tarification" value={filters.pricing ?? ""} options={PRICINGS} onChange={(v) => update({ pricing: v as ApiFilters["pricing"] })} />
                    <FilterGroup legend="Authentification" value={filters.auth_method ?? ""} options={AUTH_METHODS} onChange={(v) => update({ auth_method: v as ApiFilters["auth_method"] })} />
                    </div>
                </aside>

                <section aria-label="Résultats" className="lg:col-span-9" aria-busy={loading}>
                    {(filters.organization || filters.technology) && (
                        <div className="mb-3 flex flex-wrap gap-2">
                            {filters.organization && (
                                <button type="button" onClick={() => update({ organization: "" })}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                                    <Building2 className="size-3.5" aria-hidden="true" /> {filters.organization} <X className="size-3" aria-label="Retirer le filtre" />
                                </button>
                            )}
                            {filters.technology && (
                                <button type="button" onClick={() => update({ technology: "" })}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                                    {filters.technology} <X className="size-3" aria-label="Retirer le filtre" />
                                </button>
                            )}
                        </div>
                    )}
                    <p className="mb-4 text-xs text-slate-500" aria-live="polite">
                        {data && !loading ? `${data.count} API trouvée${data.count > 1 ? "s" : ""}` : "Chargement…"}
                    </p>
                    {error ? (
                        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
                    ) : data && data.results.length === 0 && !loading ? (
                        <EmptyState icon={<Code2 className="size-6" />} title={active ? "Aucune API ne correspond" : "Aucune API publiée pour l'instant"}>
                            {active ? "Essayez d'autres filtres ou une autre recherche." : (
                                <>Soyez le premier à partager la vôtre : <Link href="/explore/publish" className="font-semibold text-blue-700 hover:underline">publier une API</Link>.</>
                            )}
                        </EmptyState>
                    ) : (
                        <Stagger className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
                            {data?.results.map((api) => (
                                <StaggerItem key={api.id} className="flex *:min-w-0 *:flex-1">
                                    <ApiCard api={api} onChange={replace}
                                        onCollect={(a) => { if (!requireLogin()) setCollecting(a); }} />
                                </StaggerItem>
                            ))}
                        </Stagger>
                    )}
                    {pages > 1 && (
                        <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-2 text-xs">
                            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40">Précédente</button>
                            <span className="tabular-nums text-slate-500">Page {page} / {pages}</span>
                            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40">Suivante</button>
                        </nav>
                    )}
                </section>
            </div>

            {collecting && <CollectionPicker api={collecting} open onClose={() => setCollecting(null)} />}
        </ApisShell>
    );
}

function FilterGroup({ legend, value, options, onChange }: {
    legend: string;
    value: string;
    options: { id: string; label: string }[];
    onChange: (value: string) => void;
}) {
    return (
        <fieldset>
            <legend className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{legend}</legend>
            <div className="flex flex-wrap gap-1.5">
                {options.map((o) => {
                    const on = value === o.id;
                    return (
                        <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(on ? "" : o.id)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}>
                            {o.label}
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}

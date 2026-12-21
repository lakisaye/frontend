"use client";

import { useState } from "react";
import { AlertCircle, Cpu, ExternalLink, RotateCcw, Search, X } from "lucide-react";

import { useTechnologyCategories } from "../hooks/use-technology-categories";
import { useTechnologySearch } from "../hooks/use-technology-search";
import { TECHNOLOGY_KIND_LABELS, type Technology, type TechnologyKind } from "../types";
import { PageHeaderCard } from "@/components/shared/Card";
import { OptionSelect } from "@/components/shared/OptionSelect";

const KIND_OPTIONS = Object.entries(TECHNOLOGY_KIND_LABELS) as [TechnologyKind, string][];

/** Page « Catalogue des technologies » : recherche, catégories, type. */
export function TechnologyCatalog() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [kind, setKind] = useState<TechnologyKind | "">("");

    const categories = useTechnologyCategories();
    const technologies = useTechnologySearch({ search, category, kind });

    const totalActive = categories.categories.reduce((sum, c) => sum + c.technologies_count, 0);
    const hasFilters = Boolean(search || category || kind);

    const resetFilters = () => {
        setSearch("");
        setCategory("");
        setKind("");
    };

    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <PageHeaderCard
                title={
                    <span className="flex items-center gap-3">
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                            <Cpu className="size-5" aria-hidden="true" />
                        </span>
                        Catalogue des technologies
                    </span>
                }
                description="Le référentiel commun de la plateforme : il sert aux profils, aux collectifs, aux projets et aux API.">
            {/* Filtres */}
            <section aria-label="Filtres" className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <label className="relative flex-1">
                        <span className="sr-only">Rechercher une technologie</span>
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Rechercher : Django, Flutter, Docker…"
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                        />
                    </label>
                    <label className="sm:w-56">
                        <span className="sr-only">Type de technologie</span>
                        <OptionSelect aria-label="Type de technologie"
                            value={kind}
                            onValueChange={(v) => setKind(v as TechnologyKind | "")}
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="">Tous les types</option>
                            {KIND_OPTIONS.map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </OptionSelect>
                    </label>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
                        >
                            <X className="size-4" /> Réinitialiser
                        </button>
                    )}
                </div>

                <div role="group" aria-label="Catégories" className="no-scrollbar flex flex-wrap gap-2 max-sm:-mx-1 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-1 max-sm:pb-0.5 max-sm:*:shrink-0">
                    <CategoryChip
                        label="Toutes"
                        count={categories.isLoading ? undefined : totalActive}
                        active={category === ""}
                        onClick={() => setCategory("")}
                    />
                    {categories.categories.map((item) => (
                        <CategoryChip
                            key={item.id}
                            label={item.name}
                            count={item.technologies_count}
                            active={category === item.slug}
                            onClick={() => setCategory(item.slug)}
                        />
                    ))}
                    {categories.error && (
                        <span className="text-xs text-red-600">
                            Catégories indisponibles.{" "}
                            <button type="button" onClick={categories.retry} className="underline">Réessayer</button>
                        </span>
                    )}
                </div>
            </section>
            </PageHeaderCard>

            {/* Résultats */}
            <section aria-live="polite" aria-busy={technologies.isLoading}>
                {technologies.error ? (
                    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                        <AlertCircle className="size-6 text-red-600" />
                        <p className="text-sm text-red-700">{technologies.error}</p>
                        <button
                            type="button"
                            onClick={technologies.retry}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100"
                        >
                            <RotateCcw className="size-4" /> Réessayer
                        </button>
                    </div>
                ) : technologies.isLoading ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div key={index} className="h-28 skeleton rounded-xl" />
                        ))}
                    </div>
                ) : technologies.items.length === 0 ? (
                    <div className="surface p-10 text-center text-sm text-slate-500">
                        Aucune technologie ne correspond à ces critères.
                    </div>
                ) : (
                    <>
                        <p className="mb-3 text-sm text-slate-500">
                            {technologies.count} technologie{technologies.count > 1 ? "s" : ""}
                        </p>
                        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {technologies.items.map((technology) => (
                                <li key={technology.id}>
                                    <TechnologyCard technology={technology} />
                                </li>
                            ))}
                        </ul>
                        {technologies.hasMore && (
                            <div className="mt-6 flex justify-center">
                                <button
                                    type="button"
                                    onClick={technologies.loadMore}
                                    disabled={technologies.isLoadingMore}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60"
                                >
                                    {technologies.isLoadingMore ? "Chargement…" : "Voir plus"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}

function CategoryChip({
    label,
    count,
    active,
    onClick,
}: {
    label: string;
    count?: number;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${active
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
        >
            {label}
            {count !== undefined && (
                <span className={active ? "text-blue-100" : "text-slate-400"}>{count}</span>
            )}
        </button>
    );
}

function TechnologyCard({ technology }: { technology: Technology }) {
    return (
        <article className="flex h-full flex-col gap-2 surface surface-hover p-4">
            <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-900">{technology.name}</h2>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {technology.kind_label}
                </span>
            </div>
            <p className="text-xs text-slate-500">{technology.category.name}</p>
            {technology.description && (
                <p className="line-clamp-2 text-xs text-slate-600">{technology.description}</p>
            )}
            {technology.website && (
                <a
                    href={technology.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                >
                    Site officiel <ExternalLink className="size-3" />
                </a>
            )}
        </article>
    );
}

"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";

import { Modal } from "@/components/forms/Modal";
import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { PROJECT_FILTERS, plural, projectHref, type ProjectFilterId } from "../constants";
import { projectsQuery, projectTechnologiesQuery } from "../queries";
import type { ProjectFilters, ProjectSort, ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Skeleton } from "@/components/shared/skeletons";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const ProjectForm = dynamic(() => import("./ProjectForm").then((m) => m.ProjectForm), { ssr: false });

function filtersFor(filter: ProjectFilterId, sort: ProjectSort, technology: string, search: string): ProjectFilters {
    return {
        status: filter === "in_progress" || filter === "completed" || filter === "abandoned" ? filter : "",
        mine: filter === "mine", starred: filter === "starred", technology, search, sort,
    };
}

/** Catalogue des projets (/projects) : recherche, filtres, tri, technologies et fiches. */
export function ProjectsCatalog() {
    const router = useRouter();
    const { status } = useSession();
    const [filter, setFilter] = useState<ProjectFilterId>("all");
    const [sort, setSort] = useState<ProjectSort>("recent");
    const [technology, setTechnology] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [creating, setCreating] = useState(false);

    const queryClient = useQueryClient();
    const filters = filtersFor(filter, sort, technology, search);
    const list = useQuery(projectsQuery(filters));
    const projects = list.data?.results ?? [];
    const count = list.data?.count ?? 0;
    const error = list.error ? getErrorMessage(list.error) : null;
    const technologies = useQuery(projectTechnologiesQuery()).data ?? [];
    const setProjects = (change: (list: ProjectSummary[]) => ProjectSummary[]) =>
        queryClient.setQueryData(projectsQuery(filters).queryKey, (page) => page && { ...page, results: change(page.results) });

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loading = list.isLoading;
    const reset = () => { setFilter("all"); setTechnology(""); setSearchInput(""); setSearch(""); };

    const present = () => {
        if (status !== "authenticated") return router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent("/projects")}`);
        setCreating(true);
    };

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Projets &amp; Réalisations techniques</h1>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Explorez les applications développées par la communauté, suivez leur évolution, consultez les problèmes rencontrés et accédez aux liens de test.
                    </p>
                </div>
                <button type="button" onClick={present}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-800">
                    <Plus className="size-3.5" aria-hidden="true" /> Présenter un projet
                </button>
            </div>

            <div className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative max-w-md flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                        <input type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Rechercher un projet, une technologie ou un auteur…" aria-label="Rechercher un projet"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500">Trier :</span>
                        <select aria-label="Trier les projets" value={sort} onChange={(e) => setSort(e.target.value as ProjectSort)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-800">
                            <option value="recent">Récents</option>
                            <option value="stars">Plus étoilés</option>
                            <option value="active">Plus de publications</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div role="tablist" aria-label="Filtrer les projets" className="flex items-center gap-1 overflow-x-auto text-xs font-medium">
                        {PROJECT_FILTERS.map((item) => (
                            <button key={item.id} type="button" role="tab" aria-selected={filter === item.id}
                                onClick={() => ((item.id === "mine" || item.id === "starred") && status !== "authenticated"
                                    ? router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent("/projects")}`) : setFilter(item.id))}
                                className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${filter === item.id ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">{plural(count, "réalisation")}</span>
                </div>

                {technologies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs">
                        <span className="font-medium text-slate-500">Technologies :</span>
                        <button type="button" onClick={() => setTechnology("")} aria-pressed={!technology}
                            className={!technology ? "font-semibold text-blue-700" : "text-slate-500 hover:text-slate-900"}>
                            Toutes
                        </button>
                        {technologies.map((t) => (
                            <button key={t.id} type="button" aria-pressed={technology === t.slug}
                                onClick={() => setTechnology(technology === t.slug ? "" : t.slug)}
                                className={`tabular-nums ${technology === t.slug ? "font-semibold text-blue-700 underline" : "text-slate-600 hover:text-blue-700"}`}>
                                #{t.name} <span className="text-slate-400">{t.projects_count}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading ? (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true" aria-label="Chargement des projets">
                    {[0, 1].map((i) => <Skeleton key={i} className="h-96 rounded-xl" />)}
                </div>
            ) : projects.length === 0 ? (
                <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-display text-base font-semibold text-slate-900">
                        {filter === "all" && !technology && !search ? "Aucun projet présenté pour l'instant" : "Aucun projet ne correspond à ces filtres"}
                    </p>
                    {filter === "all" && !technology && !search ? (
                        <button type="button" onClick={present}
                            className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            Présenter le premier projet
                        </button>
                    ) : (
                        <button type="button" onClick={reset}
                            className="mt-3 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            Réinitialiser les filtres
                        </button>
                    )}
                </div>
            ) : (
                <Stagger className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                    {projects.map((project) => (
                        <StaggerItem key={project.id} className="flex *:min-w-0 *:flex-1">
                            <ProjectCard project={project}
                                onChange={(id, patch) => setProjects((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))} />
                        </StaggerItem>
                    ))}
                </Stagger>
            )}

            <Modal open={creating} onClose={() => setCreating(false)} size="lg" title="Présenter une réalisation technique"
                description="Ajoutez votre projet, puis publiez ses évolutions, ses problèmes rencontrés et ses liens de test.">
                {creating && (
                    <ProjectForm onCancel={() => setCreating(false)}
                        onDone={(project) => { setCreating(false); router.push(projectHref(project.slug)); }} />
                )}
            </Modal>
        </div>
    );
}

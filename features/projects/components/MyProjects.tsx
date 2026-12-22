"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FolderGit2, Plus, Star } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Skeleton } from "@/components/shared/skeletons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";
import type { NumberedPage } from "@/lib/api/query-pages";

import { plural, projectHref } from "../constants";
import { projectKeys, projectsQuery } from "../queries";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";

const ProjectDrawer = dynamic(() => import("./ProjectForm").then((m) => m.ProjectDrawer), { ssr: false });

type View = "mine" | "starred";
const PAGE_SIZE = 20; // PAGE_SIZE du backend

/** Mes activités › Projets : les projets que je présente et ceux que j'ai étoilés. */
export function MyProjects() {
    const router = useRouter();
    const params = useSearchParams();
    const queryClient = useQueryClient();
    const [view, setView] = useState<View>("mine");
    const [page, setPage] = useState(1);
    // « Créer › Projet » (menu du tableau de bord) arrive avec ?nouveau=1.
    const [creating, setCreating] = useState(params.get("nouveau") === "1");

    const list = useQuery(projectsQuery({ mine: view === "mine", starred: view === "starred", page }));
    const projects = list.data?.results ?? [];
    const count = list.data?.count ?? 0;
    const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
    const error = list.error ? getErrorMessage(list.error) : null;
    const setProjects = (change: (items: ProjectSummary[]) => ProjectSummary[]) =>
        updateCachedLists<NumberedPage<ProjectSummary>>(queryClient, projectKeys.lists(), (data) => ({ ...data, results: change(data.results) }));

    const closeDrawer = () => {
        setCreating(false);
        if (params.get("nouveau")) router.replace("/activites/projets", { scroll: false });
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 surface px-4 py-3">
                <Tabs value={view} onValueChange={(v) => { setView(v as View); setPage(1); }}>
                    <TabsList variant="segmented" aria-label="Projets affichés" className="text-xs">
                        <TabsTrigger value="mine"><FolderGit2 className="size-3.5" aria-hidden="true" /> Mes projets</TabsTrigger>
                        <TabsTrigger value="starred"><Star className="size-3.5" aria-hidden="true" /> Étoilés</TabsTrigger>
                    </TabsList>
                </Tabs>
                <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 tabular-nums">{list.isLoading ? " " : plural(count, "projet")}</span>
                    <button type="button" onClick={() => setCreating(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Présenter un projet
                    </button>
                </div>
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {list.isLoading ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-busy="true" aria-label="Chargement des projets">
                    {[0, 1].map((i) => <Skeleton key={i} className="h-96 rounded-xl" />)}
                </div>
            ) : projects.length === 0 ? (
                <div className="surface p-8 text-center">
                    <p className="font-display text-base font-semibold text-slate-900">
                        {view === "mine" ? "Vous n'avez présenté aucun projet" : "Aucun projet étoilé"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        {view === "mine" ? "Présentez une réalisation pour suivre son évolution et recevoir des retours."
                            : <>Étoilez un projet depuis le <Link href="/projects" className="font-semibold text-blue-700 hover:underline">catalogue</Link> pour le retrouver ici.</>}
                    </p>
                </div>
            ) : (
                <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {projects.map((project) => (
                        <StaggerItem key={project.id} className="flex *:min-w-0 *:flex-1">
                            <ProjectCard project={project}
                                onChange={(id, patch) => setProjects((items) => items.map((p) => (p.id === id ? { ...p, ...patch } : p)))} />
                        </StaggerItem>
                    ))}
                </Stagger>
            )}

            {pages > 1 && (
                <nav aria-label="Pages" className="flex items-center justify-center gap-3 text-xs">
                    <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Précédent</button>
                    <span className="text-slate-500 tabular-nums">Page {page} / {pages}</span>
                    <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Suivant</button>
                </nav>
            )}

            <ProjectDrawer open={creating} onClose={closeDrawer}
                onDone={(project) => { setCreating(false); router.push(projectHref(project.slug)); }} />
        </div>
    );
}

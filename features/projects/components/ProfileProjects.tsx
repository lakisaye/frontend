"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { Skeleton } from "@/components/shared/skeletons";

import { projectKeys, projectsQuery } from "../queries";
import { updateCachedLists } from "@/lib/api/query-cache";
import type { NumberedPage } from "@/lib/api/query-pages";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";

/** Onglet « Projets » du profil : projets dont le membre fait partie de l'équipe (sans `username` : les miens). */
export function ProfileProjects({ username: requested }: { username?: string }) {
    const { user } = useSession();
    const username = requested ?? user?.username ?? "";
    const mine = !requested || requested === user?.username;
    const queryClient = useQueryClient();
    const options = projectsQuery({ member: username });
    const list = useQuery({ ...options, enabled: Boolean(username) });
    const projects = list.data?.results ?? [];
    const error = list.error ? getErrorMessage(list.error) : null;
    const setProjects = (change: (list: ProjectSummary[]) => ProjectSummary[]) =>
        updateCachedLists<NumberedPage<ProjectSummary>>(queryClient, projectKeys.lists(), (page) => ({ ...page, results: change(page.results) }));

    if (list.isLoading) return <Skeleton className="h-48 rounded-xl" />;
    if (error) return <p role="alert" className="text-sm text-red-600">{error}</p>;
    if (projects.length === 0) {
        return (
            <div className="surface p-8 text-center">
                <p className="font-display text-sm font-semibold text-slate-900">{mine ? "Aucun projet présenté" : "Aucun projet public"}</p>
                <p className="mt-1 text-xs text-slate-500">
                    {mine ? "Présentez vos réalisations : journal d'évolution, liens de test, aperçus." : "Ce membre n'a pas encore présenté de projet."}
                </p>
                {mine && <Link href="/projects" className="mt-3 inline-block text-xs font-semibold text-blue-700 hover:underline">Présenter un projet →</Link>}
            </div>
        );
    }
    return (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {projects.map((project) => (
                <ProjectCard key={project.id} project={project}
                    onChange={(id, patch) => setProjects((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))} />
            ))}
        </div>
    );
}

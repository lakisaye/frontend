"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listProjects } from "../services/projects-service";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";

/** Onglet « Projets » du profil : projets dont le membre fait partie de l'équipe (sans `username` : les miens). */
export function ProfileProjects({ username: requested }: { username?: string }) {
    const { user } = useSession();
    const username = requested ?? user?.username ?? "";
    const mine = !requested || requested === user?.username;
    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [loadedFor, setLoadedFor] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!username) return;
        const controller = new AbortController();
        listProjects({ member: username }, controller.signal)
            .then((page) => { setProjects(page.results); setError(null); setLoadedFor(username); })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedFor(username);
            });
        return () => controller.abort();
    }, [username]);

    if (loadedFor !== username) return <div className="h-48 animate-pulse rounded-xl bg-slate-100" aria-busy="true" aria-label="Chargement des projets" />;
    if (error) return <p role="alert" className="text-sm text-red-600">{error}</p>;
    if (projects.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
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

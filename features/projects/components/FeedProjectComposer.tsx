"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderGit2 } from "lucide-react";

import type { Post } from "@/features/posts";
import { isAbortError } from "@/lib/api/query";

import { listProjects } from "../services/projects-service";
import type { ProjectSummary } from "../types";
import { EntryComposer } from "./EntryComposer";

/** Type « Projet » du compositeur du fil : publier dans le journal d'un de mes projets. */
export function FeedProjectComposer({ onPublished }: { onPublished: (post: Post) => void }) {
    const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
    const [slug, setSlug] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        listProjects({ mine: true }, controller.signal)
            .then((page) => setProjects(page.results))
            .catch((err: unknown) => { if (!isAbortError(err)) setProjects([]); });
        return () => controller.abort();
    }, []);

    if (projects === null) return <div className="h-24 animate-pulse rounded-lg bg-slate-100" aria-busy="true" />;
    if (projects.length === 0) {
        return (
            <div className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm">
                <FolderGit2 className="mx-auto size-6 text-violet-600" aria-hidden="true" />
                <p className="mt-2 font-semibold text-slate-900">Vous ne faites partie d&apos;aucune équipe de projet</p>
                <p className="mt-1 text-xs text-slate-500">Présentez un projet pour publier ses évolutions, ses problèmes et ses liens de test dans le fil.</p>
                <Link href="/projects" className="mt-3 inline-block rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                    Présenter un projet
                </Link>
            </div>
        );
    }

    const selected = slug || projects[0].slug;
    return (
        <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs text-slate-600">
                <FolderGit2 className="size-4 text-violet-600" aria-hidden="true" />
                <span className="font-medium">Projet :</span>
                <select value={selected} onChange={(e) => setSlug(e.target.value)} aria-label="Projet concerné"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800">
                    {projects.map((p) => <option key={p.slug} value={p.slug}>{p.name}{p.visibility === "private" ? " (privé)" : ""}</option>)}
                </select>
            </label>
            <EntryComposer key={selected} slug={selected} onPublished={onPublished} bare />
        </div>
    );
}

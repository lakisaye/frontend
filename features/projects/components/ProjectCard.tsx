"use client";

import Link from "next/link";
import { Archive, ExternalLink, FolderGit2, Lock, Users } from "lucide-react";

import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { usePrefetchOnIntent } from "@/lib/api/use-prefetch";

import { COVER_THEMES, ENTRY_KINDS, plural, projectHref } from "../constants";
import { projectQuery } from "../queries";
import type { ProjectSummary } from "../types";
import { StarButton } from "./StarButton";

/** Fiche d'un projet dans le catalogue (maquette : bannière, auteur, dernière entrée du journal). */
export function ProjectCard({ project, onChange }: {
    project: ProjectSummary;
    /** Changement partiel (étoile), à fusionner avec l'état courant. */
    onChange: (id: string, patch: Partial<ProjectSummary>) => void;
}) {
    const theme = COVER_THEMES[project.cover_tone ?? "blue"];
    const href = projectHref(project.slug);
    const prefetch = usePrefetchOnIntent(projectQuery(project.slug));
    const latest = project.latest_entry;
    const latestStyle = latest ? ENTRY_KINDS[latest.kind] : null;

    return (
        <article aria-label={project.name} {...prefetch}
            className="flex flex-col justify-between overflow-hidden surface surface-hover">
            <div>
                <div className={`relative flex h-36 flex-col justify-between bg-gradient-to-br ${theme.bg} p-5 text-white`}>
                    <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-white/80">
                            {project.sector_label}
                            {project.is_archived && (
                                <span className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    <Archive className="size-3" aria-hidden="true" /> Archivé
                                </span>
                            )}
                            {project.visibility === "private" && (
                                <span className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    <Lock className="size-3" aria-hidden="true" /> Privé
                                </span>
                            )}
                        </span>
                        <span className="font-mono text-white/90">{project.status_label}</span>
                    </div>
                    <div>
                        {project.technologies.length > 0 && (
                            <p className={`truncate font-mono text-xs ${theme.accent}`}>{project.technologies.map((t) => t.name).join(" · ")}</p>
                        )}
                        <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-white">
                            <Link href={href} className="hover:underline">{project.name}</Link>
                        </h2>
                    </div>
                </div>

                <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                        <Link href={`/profile/${project.owner.username}`} className="flex min-w-0 items-center gap-2.5">
                            <ProfileAvatar name={project.owner.display_name} src={project.owner.avatar} size="sm" />
                            <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-900">{project.owner.display_name}</p>
                                <p className="truncate text-[11px] text-slate-500">
                                    Mis à jour {timeAgo(project.last_activity)}
                                    {project.team_count > 1 && (
                                        <span className="ml-1 inline-flex items-center gap-0.5" title="Membres de l'équipe">· <Users className="size-3" aria-hidden="true" /> {project.team_count}</span>
                                    )}
                                </p>
                            </div>
                        </Link>
                        <StarButton project={project} onChange={(next) => onChange(project.id, next)} />
                    </div>

                    <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-slate-600">{project.description}</p>

                    {latest && latestStyle && (
                        <Link href={href} className="mt-4 block rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs transition-colors hover:border-slate-300">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className={`inline-flex items-center gap-1 font-semibold ${latestStyle.color}`}>
                                    <latestStyle.Icon className="size-3.5" aria-hidden="true" />
                                    Journal : {latest.kind_label}{latest.version_tag ? ` · ${latest.version_tag}` : ""}
                                </span>
                                <span className="text-slate-400">{timeAgo(latest.created_at)}</span>
                            </div>
                            <p className="mt-1 truncate font-medium text-slate-900">{latest.title}</p>
                            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                                {plural(project.entries_count, "publication")} · {plural(project.test_links_count, "lien")} de test
                                {project.open_problems > 0 && (
                                    <span className="font-semibold text-rose-700"> · {plural(project.open_problems, "problème ouvert", "problèmes ouverts")}</span>
                                )}
                            </p>
                        </Link>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs font-medium">
                <div className="flex items-center gap-4">
                    {project.github_url && (
                        <a href={project.github_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900">
                            <FolderGit2 className="size-4 text-slate-500" aria-hidden="true" /> Code
                        </a>
                    )}
                    {project.demo_url && (
                        <a href={project.demo_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-700">
                            Démo <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                    )}
                </div>
                <Link href={href} className="font-semibold whitespace-nowrap text-blue-700 hover:underline">Publications &amp; Tests →</Link>
            </div>
        </article>
    );
}

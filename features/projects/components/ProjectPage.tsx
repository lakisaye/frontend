"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, Code2, ExternalLink, FlaskConical, FolderGit2, Image as ImageIcon, Layers, Lock, Pencil, Users } from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { useSession } from "@/features/auth/components/SessionProvider";
import { SafetyMenu } from "@/features/moderation";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";
import { DetailSkeleton, Skeleton } from "@/components/shared/skeletons";
import { ShareButton } from "@/components/shared/ShareButton";
import { excerpt } from "@/lib/seo/text";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { COVER_THEMES, PROJECT_STATUSES, plural, projectHref } from "../constants";
import { projectKeys, projectQuery } from "../queries";
import { updateProject } from "../services/projects-service";
import type { Project, ProjectStatus } from "../types";
import { JournalTab } from "./JournalTab";
import { FollowProjectButton, StarButton } from "./StarButton";
import { InvitationBanner, TeamPanel, TransferBanner } from "./TeamPanel";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const ProjectDrawer = dynamic(() => import("./ProjectForm").then((m) => m.ProjectDrawer), { ssr: false });
const ProjectHistory = dynamic(() => import("./ProjectHistory").then((m) => m.ProjectHistory), { ssr: false });
const ProjectDangerZone = dynamic(() => import("./ProjectDangerZone").then((m) => m.ProjectDangerZone), { ssr: false });
const ScreenshotsTab = dynamic(() => import("./ProjectTabs").then((m) => m.ScreenshotsTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const TestersTab = dynamic(() => import("./ProjectTabs").then((m) => m.TestersTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const TestLinksTab = dynamic(() => import("./ProjectTabs").then((m) => m.TestLinksTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const ProjectApisTab = dynamic(() => import("@/features/apis/components/ProjectApis").then((m) => m.ProjectApisTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });

type Tab = "journal" | "links" | "screenshots" | "testers" | "apis";

const HASH_TABS: Record<string, Tab> = { "#liens": "links", "#apercus": "screenshots", "#testeurs": "testers", "#api": "apis" };
const TAB_HASH: Record<Tab, string> = { journal: "#journal", links: "#liens", screenshots: "#apercus", testers: "#testeurs", apis: "#api" };
const tabFromHash = (): Tab => HASH_TABS[window.location.hash] ?? "journal";

/** Fiche d'un projet (/projects/[slug]) : en-tête, journal, liens de test, aperçus, testeurs, équipe. */
export function ProjectPage({ slug }: { slug: string }) {
    const router = useRouter();
    const { status: session } = useSession();
    const queryClient = useQueryClient();
    const query = useQuery(projectQuery(slug));
    const project = query.data ?? null;
    const status = loadStatus(query);
    // Erreur d'une action (ex. changement de statut), sinon erreur de chargement.
    const [actionError, setError] = useState<string | null>(null);
    const error = actionError ?? (query.error ? getErrorMessage(query.error) : null);
    const setProject = (next: Project | ((current: Project | undefined) => Project | undefined)) =>
        queryClient.setQueryData(projectQuery(slug).queryKey, next);
    const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" ? tabFromHash() : "journal"));
    const [editing, setEditing] = useState(false);

    useEffect(() => {
        const onHash = () => setTab(tabFromHash());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);

    // Après une modification (journal, équipe, liens…), relecture en arrière-plan.
    const reload = () => {
        void queryClient.invalidateQueries({ queryKey: projectQuery(slug).queryKey });
        void queryClient.invalidateQueries({ queryKey: projectKeys.history(slug) });
    };
    const requireLogin = () => {
        if (session === "authenticated") return false;
        router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(projectHref(slug))}`);
        return true;
    };
    const openTab = (next: Tab) => {
        setTab(next);
        window.history.replaceState(null, "", TAB_HASH[next]);
    };

    if (status === "loading") return <DetailSkeleton label="Chargement du projet" />;
    if (!project) {
        return (
            <div className="mx-4 mt-16 max-w-2xl surface px-6 py-12 text-center sm:mx-auto">
                <h1 className="font-display text-xl font-bold text-slate-900">{status === "error" ? "Erreur de chargement" : "Projet introuvable"}</h1>
                <p className="mt-2 text-sm text-slate-500">{error ?? "Il a peut-être été supprimé, ou il est réservé à son équipe."}</p>
                <Link href="/projects" className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">← Projets</Link>
            </div>
        );
    }

    // Projet privé, invitation sans réponse : la présentation et l'équipe, pas encore le travail.
    const sealed = project.visibility === "private" && !project.my_role && project.my_invitation !== null;
    const theme = COVER_THEMES[project.cover_tone ?? "blue"];
    const changeStatus = async (next: ProjectStatus) => {
        const previous = project.status ?? "in_progress";
        const labelOf = (id: ProjectStatus) => PROJECT_STATUSES.find((s) => s.id === id)?.label ?? id;
        setProject((p) => p && { ...p, status: next, status_label: labelOf(next) });
        try {
            setProject(await updateProject(project.slug, { status: next }));
        } catch (err) {
            setProject((p) => p && { ...p, status: previous, status_label: labelOf(previous) });
            setError(getErrorMessage(err));
        }
    };

    const tabs: { id: Tab; label: string; count?: number; Icon: typeof Layers }[] = [
        { id: "journal", label: "Journal & Publications", count: project.entries_count, Icon: Layers },
        { id: "links", label: "Liens de test", count: project.test_links_count, Icon: FlaskConical },
        { id: "screenshots", label: "Aperçus", count: project.screenshots_count, Icon: ImageIcon },
        { id: "testers", label: "Testeurs & Retours", count: project.testers_count, Icon: Users },
        { id: "apis", label: "API associées", Icon: Code2 },
    ];

    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <InvitationBanner project={project} onChanged={reload} />
            <TransferBanner project={project} onChanged={reload} />
            {project.is_archived && (
                <p role="status" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    <Archive className="size-4 shrink-0" aria-hidden="true" />
                    Ce projet est archivé : il n&apos;évolue plus, mais son journal reste lisible.
                </p>
            )}

            <section className="overflow-hidden surface">
                <div className={`flex flex-col justify-between gap-4 bg-gradient-to-br ${theme.bg} p-6 text-white sm:flex-row sm:items-end`}>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-medium text-white/80">{project.sector_label}</span>
                            <span aria-hidden="true" className="text-white/40">·</span>
                            <span className="font-mono font-semibold text-white">{project.status_label}</span>
                            <span aria-hidden="true" className="text-white/40">·</span>
                            <span>Mis à jour {timeAgo(project.last_activity)}</span>
                            {project.visibility === "private" && (
                                <span className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[11px] font-semibold">
                                    <Lock className="size-3" aria-hidden="true" /> Privé (équipe)
                                </span>
                            )}
                            {project.open_problems > 0 && (
                                <>
                                    <span aria-hidden="true" className="text-white/40">·</span>
                                    <span className="font-medium text-orange-300 tabular-nums">
                                        {plural(project.open_problems, "problème actif", "problèmes actifs")}
                                    </span>
                                </>
                            )}
                        </div>
                        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">{project.name}</h1>
                        {project.technologies.length > 0 && (
                            <p className={`mt-1.5 font-mono text-xs ${theme.accent}`}>{project.technologies.map((t) => t.name).join(" · ")}</p>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <StarButton banner project={project} onChange={(next) => setProject((p) => p && { ...p, ...next })} />
                        <FollowProjectButton project={project} onChange={(next) => setProject((p) => p && { ...p, ...next })} />
                        <ShareButton url={projectHref(project.slug)} title={`${project.name} — projet de ${project.owner.display_name}`}
                            text={excerpt(project.description, 120) || undefined}
                            className="border-0 bg-white/15 px-3.5 py-2 text-white hover:bg-white/25" />
                        {project.my_role !== "owner" && (
                            <SafetyMenu target={{ type: "project", id: project.id, author: project.owner }} onBlocked={() => router.replace("/projects")}
                                className="rounded-lg bg-white/15 p-2 text-white hover:bg-white/25 hover:text-white" />
                        )}
                    </div>
                </div>

                <div className="p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <Link href={`/profile/${project.owner.username}`} className="flex items-center gap-3">
                            <ProfileAvatar name={project.owner.display_name} src={project.owner.avatar} size="md" />
                            <div>
                                <p className="text-sm font-semibold text-slate-900">
                                    {project.owner.display_name} <span className="font-normal text-slate-400">@{project.owner.username}</span>
                                </p>
                                {project.owner.headline && <p className="text-xs text-slate-500">{project.owner.headline}</p>}
                            </div>
                        </Link>

                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                            {project.can_edit && (
                                <>
                                    <OptionSelect aria-label="Statut du projet" value={project.status} onValueChange={(v) => void changeStatus(v as ProjectStatus)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">
                                        {PROJECT_STATUSES.map((s) => <option key={s.id} value={s.id}>Statut : {s.label}</option>)}
                                    </OptionSelect>
                                    <button type="button" onClick={() => setEditing(true)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-slate-700 hover:bg-slate-50">
                                        <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                                    </button>
                                </>
                            )}
                            {project.github_url && (
                                <a href={project.github_url} target="_blank" rel="noreferrer noopener"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-slate-700 hover:bg-slate-50">
                                    <FolderGit2 className="size-4 text-slate-500" aria-hidden="true" /> Code
                                </a>
                            )}
                            {project.demo_url && (
                                <a href={project.demo_url} target="_blank" rel="noreferrer noopener"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-white hover:bg-blue-800">
                                    Tester la démo <ExternalLink className="size-3.5" aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </div>

                    <p className="mt-4 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-slate-700">{project.description}</p>
                    {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}

                    <Tabs value={tab} onValueChange={(v) => openTab(v as Tab)} className="min-w-0">
                        <TabsList variant="primary" aria-label="Sections du projet" className="mt-6 overflow-x-auto border-t border-slate-100 pt-4 text-xs font-medium">
                            {tabs.map(({ id, label, count, Icon }) => (
                                <TabsTrigger key={id} value={id}>
                                    <Icon className="size-3.5" aria-hidden="true" /> {label}{count !== undefined && ` (${count})`}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                    {sealed ? (
                        <div className="surface p-8 text-center">
                            <p className="font-display text-sm font-semibold text-slate-900">Réservé à l&apos;équipe</p>
                            <p className="mt-1 text-xs text-slate-500">Le journal, le code, les liens de test et les aperçus s&apos;ouvriront dès que vous aurez accepté l&apos;invitation.</p>
                        </div>
                    ) : (<>
                    {tab === "journal" && <JournalTab project={project} onChanged={reload} />}
                    {tab === "links" && <TestLinksTab project={project} onChanged={reload} />}
                    {tab === "screenshots" && <ScreenshotsTab project={project} onChanged={reload} />}
                    {tab === "testers" && <TestersTab project={project} onChanged={reload} requireLogin={requireLogin} />}
                    {tab === "apis" && <ProjectApisTab project={project} />}
                    </>)}
                </div>

                <aside className="space-y-5 lg:col-span-4">
                    <TeamPanel project={project} onChanged={reload} />
                    {project.my_role && <ProjectHistory slug={project.slug} />}

                    {!sealed && <section aria-label="Liens de test rapides" className="surface p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-sm font-semibold text-slate-900">Liens de test rapides</h2>
                            <button type="button" onClick={() => openTab("links")} className="text-xs font-medium text-blue-700 hover:underline">
                                {project.can_edit ? "Gérer" : "Tout voir"}
                            </button>
                        </div>
                        {project.test_links.length === 0 ? (
                            <p className="mt-2 text-xs text-slate-500">
                                {project.can_edit ? "Ajoutez un lien de test dans l'onglet dédié." : "Aucun lien de test publié."}
                            </p>
                        ) : (
                            <ul className="mt-3 space-y-2.5 text-xs">
                                {project.test_links.slice(0, 4).map((link) => (
                                    <li key={link.id} className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0">
                                        <a href={link.url} target="_blank" rel="noreferrer noopener"
                                            className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
                                            {link.label} <ExternalLink className="size-3" aria-hidden="true" />
                                        </a>
                                        <p className="mt-0.5 text-[11px] text-slate-500">{link.environment_label}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>}

                    {project.testers.length > 0 && (
                        <section aria-label="Ils testent ce projet" className="surface p-5">
                            <h2 className="font-display text-sm font-semibold text-slate-900">Ils testent ce projet</h2>
                            <div className="mt-3 flex -space-x-2">
                                {project.testers.slice(0, 8).map((t) => (
                                    <Link key={t.id} href={`/profile/${t.user.username}`} title={t.user.display_name} className="rounded-full ring-2 ring-white">
                                        <ProfileAvatar name={t.user.display_name} src={t.user.avatar} size="sm" />
                                    </Link>
                                ))}
                            </div>
                            <button type="button" onClick={() => openTab("testers")} className="mt-3 text-xs font-medium text-blue-700 hover:underline">
                                {plural(project.testers_count, "testeur")} · Rejoindre
                            </button>
                        </section>
                    )}
                    {project.is_owner && <ProjectDangerZone project={project} onChanged={reload} />}
                </aside>
            </div>

            <ProjectDrawer open={editing} project={project} onClose={() => setEditing(false)}
                onDone={(saved) => { setEditing(false); setProject(saved); reload(); }} />
        </div>
    );
}

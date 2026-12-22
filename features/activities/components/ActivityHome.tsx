"use client";

import Link from "next/link";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { AlertCircle, Check, CheckCircle2, ChevronRight, Inbox } from "lucide-react";

import { Skeleton } from "@/components/shared/skeletons";
import { collectionsQuery, myApiStatsQuery } from "@/features/apis/queries";
import { collectivesQuery } from "@/features/collectives/queries";
import { useMissionActivityCounts } from "@/features/missions/components/Activities";
import { missionsQuery } from "@/features/missions/queries";
import { useMyApplicationsCount } from "@/features/opportunities/components/Activities";
import { jobsQuery } from "@/features/opportunities/queries";
import { myOrganizationsQuery } from "@/features/organizations/queries";
import { ProfileAvatar, profileCompletion, profileQuery } from "@/features/profiles";
import { projectsQuery } from "@/features/projects/queries";
import { questionsQuery } from "@/features/qa/queries";

import { usePendingCounts } from "../hooks";
import { ACTIVITY_GROUPS, sectionById, type PendingKey } from "../nav";
import { CREATE_ITEMS } from "./CreateMenu";

const firstCount = (data: { pages: { count: number }[] } | undefined) => data?.pages[0]?.count;

/** Statut du profil : photo avec pastille, complétion et prochaine étape. */
function ProfileStatusCard() {
    const { data: profile, isLoading } = useQuery(profileQuery());
    if (isLoading || !profile) {
        return <section className="surface p-5" aria-busy="true"><Skeleton className="h-16 rounded-lg" /></section>;
    }
    const { percent, steps } = profileCompletion(profile);
    const next = steps.find((step) => !step.done);
    const complete = percent === 100;
    return (
        <section aria-labelledby="profile-status-title" className="surface p-5">
            <h2 id="profile-status-title" className="font-display text-lg font-bold text-slate-900">Statut du profil</h2>
            <div className="mt-3 flex items-center gap-3">
                <span className="relative shrink-0">
                    <ProfileAvatar name={profile.user.display_name} src={profile.avatar} size="lg" />
                    <span className={`absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full text-white ring-2 ring-white ${complete ? "bg-emerald-600" : "bg-orange-500"}`}
                        aria-hidden="true">
                        {complete ? <Check className="size-3" strokeWidth={3} /> : <AlertCircle className="size-3" strokeWidth={3} />}
                    </span>
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-slate-900">{profile.user.display_name}</p>
                    {complete ? (
                        <p className="text-sm text-slate-600">Votre profil est complet. <Link href="/profile" className="font-medium text-blue-700 hover:underline">Voir mon profil</Link></p>
                    ) : (
                        <p className="text-sm text-slate-600">
                            Profil complété à <span className="font-semibold text-slate-900 tabular-nums">{percent} %</span>
                            {next && <> · prochaine étape : {next.label.toLowerCase()}.</>}{" "}
                            <Link href="/profile" className="font-medium text-blue-700 hover:underline">Compléter</Link>
                        </p>
                    )}
                </div>
            </div>
            {!complete && (
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Complétion du profil">
                    <div className="h-full rounded-full bg-blue-700" style={{ width: `${percent}%` }} />
                </div>
            )}
        </section>
    );
}

const PENDING_ROWS: { key: PendingKey; section: string; text: (n: number) => string }[] = [
    { key: "organizations", section: "organisations", text: (n) => `${n} invitation${n > 1 ? "s" : ""} à rejoindre une organisation` },
    { key: "collectives", section: "collectifs", text: (n) => `${n} invitation${n > 1 ? "s" : ""} dans un collectif` },
    { key: "teams", section: "equipes", text: (n) => `${n} invitation${n > 1 ? "s" : ""} dans une équipe de compétition` },
    { key: "recruitment", section: "recrutement", text: (n) => `${n} candidature${n > 1 ? "s" : ""} reçue${n > 1 ? "s" : ""} à examiner` },
];

/** Ce qui attend une réponse : invitations et candidatures reçues non examinées. */
function PendingCard() {
    const pending = usePendingCounts();
    const rows = PENDING_ROWS.filter((row) => pending[row.key] > 0);
    return (
        <section aria-labelledby="pending-title" className="surface p-5">
            <h2 id="pending-title" className="font-display text-lg font-bold text-slate-900">À traiter</h2>
            {rows.length === 0 ? (
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600" aria-hidden="true" /> Rien en attente : vous êtes à jour.
                </p>
            ) : (
                <ul className="mt-2 -mx-2">
                    {rows.map((row) => {
                        const section = sectionById(row.section);
                        const Icon = section.icon;
                        return (
                            <li key={row.key}>
                                <Link href={section.href} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                                        <Icon className="size-[18px]" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0 flex-1 text-sm font-medium text-slate-900">{row.text(pending[row.key])}</span>
                                    <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

/** Compteurs réels de chaque section (mêmes requêtes et même cache que les sections). */
function useOverviewCounts(): Record<string, number | undefined> {
    const projects = useQuery(projectsQuery({ mine: true })).data?.count;
    const apis = useQuery(myApiStatsQuery()).data?.total;
    const collections = useQuery(collectionsQuery()).data?.length;
    const missions = useMissionActivityCounts();
    const applications = useMyApplicationsCount();
    const myJobs = firstCount(useInfiniteQuery(jobsQuery({ mine: true })).data);
    const savedJobs = firstCount(useInfiniteQuery(jobsQuery({ saved: true })).data);
    const savedMissions = firstCount(useInfiniteQuery(missionsQuery({ saved: true })).data);
    const organizations = useQuery(myOrganizationsQuery()).data?.memberships.length;
    const collectives = firstCount(useInfiniteQuery(collectivesQuery({ search: "", scope: "mine", category: "" })).data);
    const questions = firstCount(useInfiniteQuery(questionsQuery({ tab: "following" })).data);
    return {
        projets: projects,
        api: apis,
        collections,
        missions: missions.participations,
        candidatures: applications,
        annonces: myJobs === undefined ? undefined : missions.publications + myJobs,
        favoris: savedJobs === undefined || savedMissions === undefined ? undefined : savedJobs + savedMissions,
        organisations: organizations,
        collectifs: collectives,
        questions,
    };
}

/** Vue d'ensemble : une tuile par section, avec son compteur quand il existe. */
function OverviewCard() {
    const counts = useOverviewCounts();
    return (
        <section aria-labelledby="overview-title" className="surface p-5">
            <h2 id="overview-title" className="font-display text-lg font-bold text-slate-900">Vue d&apos;ensemble</h2>
            <div className="mt-3 space-y-4">
                {ACTIVITY_GROUPS.map((group) => (
                    <div key={group.id}>
                        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{group.label}</h3>
                        <ul className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {group.sections.map((section) => {
                                const Icon = section.icon;
                                const count = counts[section.id];
                                return (
                                    <li key={section.id}>
                                        <Link href={section.href}
                                            className="flex h-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50/40">
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800">
                                                <Icon className="size-[18px]" aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-semibold text-slate-900">{section.label}</span>
                                                <span className="block truncate text-[11px] text-slate-500">{section.description}</span>
                                            </span>
                                            {section.id in counts && (
                                                <span className="shrink-0 font-display text-lg font-bold text-slate-900 tabular-nums">
                                                    {count ?? <span className="inline-block h-5 w-5 skeleton rounded" aria-hidden="true" />}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
}

/** Raccourcis de création (le bouton « Créer » de la barre latérale, à portée de pouce sur mobile). */
function CreateCard() {
    return (
        <section aria-labelledby="create-title" className="surface p-5">
            <h2 id="create-title" className="font-display text-lg font-bold text-slate-900">Créer</h2>
            <ul className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-0.5 sm:flex-wrap sm:overflow-visible">
                {CREATE_ITEMS.map(({ label, href, icon: Icon }) => (
                    <li key={href} className="shrink-0">
                        <Link href={href}
                            className="inline-flex min-h-9 items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-slate-800 transition-colors hover:bg-slate-200">
                            <Icon className="size-4" aria-hidden="true" /> {label}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** Accueil du tableau de bord « Mes activités ». */
export function ActivityHome() {
    return (
        <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-5 sm:px-6 lg:py-6">
            <h1 className="sr-only">Mes activités</h1>
            <ProfileStatusCard />
            <PendingCard />
            <OverviewCard />
            <CreateCard />
            <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-slate-400">
                <Inbox className="size-3.5" aria-hidden="true" /> Tout ce qui vous concerne sur Sangisa, au même endroit.
            </p>
        </div>
    );
}

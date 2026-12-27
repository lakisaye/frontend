"use client";

import { useState } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Briefcase, Calendar, ExternalLink, FileText, Kanban, MapPin, Paperclip, Undo2 } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { OrganizationLogo } from "@/features/organizations/components/OrganizationLogo";
import { refreshNotificationCounts } from "@/features/notifications";
import { getErrorMessage } from "@/lib/api/errors";

import { JOB_STATUS_LABELS, STAGE_BADGE, formatDate, formatDateTime, formatSize } from "../constants";
import { useToggleSave } from "../hooks";
import { applicationKeys, jobKeys, jobsQuery, myApplicationsQuery } from "../queries";
import { withdrawApplication } from "../services/applications-service";
import type { MyApplication } from "../types";
import { JobCard } from "./JobCard";

/** Nombre de candidatures pour l'onglet « Mes candidatures ». */
export function useMyApplicationsCount() {
    return useQuery(myApplicationsQuery()).data?.length ?? 0;
}

/** Historique d'une candidature (vu par le candidat ou les recruteurs). */
export function ApplicationTimeline({ application }: { application: { events: (MyApplication["events"][number] & { actor_name?: string })[] } }) {
    return (
        <ol className="mt-2 space-y-1.5 text-xs text-slate-600">
            {application.events.map((event) => (
                <li key={event.id} className="flex justify-between gap-3">
                    <span>
                        <span className="font-semibold text-slate-900">
                            {event.kind === "stage" ? event.stage_label : event.kind_label}
                        </span>
                        {event.message && <> : {event.message}</>}
                        {event.actor_name && <span className="text-slate-400"> · {event.actor_name}</span>}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">{formatDate(event.created_at)}</span>
                </li>
            ))}
        </ol>
    );
}

export function InterviewNotice({ interview }: { interview: NonNullable<MyApplication["interview"]> }) {
    const link = /^https?:\/\//.test(interview.location);
    return (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
            <p className="inline-flex items-center gap-1.5 font-bold text-amber-900">
                <Calendar className="size-4" aria-hidden="true" />
                Entretien : {interview.kind_label}, {formatDateTime(interview.scheduled_at)}
            </p>
            <p className="mt-1 break-all text-amber-800">
                Lieu / lien : {link ? <a href={interview.location} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{interview.location}</a> : interview.location}
            </p>
            {interview.instructions && <p className="mt-1 whitespace-pre-line text-amber-800">{interview.instructions}</p>}
        </div>
    );
}

function ApplicationItem({ application }: { application: MyApplication }) {
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { job } = application;

    const withdraw = async () => {
        if (!(await confirm({ title: "Retirer votre candidature ?", description: `Candidature à « ${job.title} » : vos documents seront effacés.`, confirmLabel: "Retirer", destructive: true }))) return;
        setBusy(true);
        try {
            await withdrawApplication(application.id);
            void queryClient.invalidateQueries({ queryKey: applicationKeys.all });
            void queryClient.invalidateQueries({ queryKey: jobKeys.all });
            void refreshNotificationCounts(); // ses notifications de suivi sont effacées avec elle
        } catch (err) {
            setBusy(false);
            setError(getErrorMessage(err));
        }
    };

    return (
        <Collapsible open={open} onOpenChange={setOpen} render={<article className="surface p-6" />}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-start gap-3">
                    <OrganizationLogo name={job.organization.name} src={job.organization.logo} size="md" />
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-700">{job.organization.name} · {job.contract_label}</p>
                        <Link href={`/opportunites/emplois/${job.id}`} className="mt-0.5 block font-display text-lg font-bold text-slate-900 hover:text-blue-700">
                            {job.title}
                        </Link>
                        <p className="mt-1 inline-flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{job.location}</span>
                            <span>· Envoyée le {formatDate(application.created_at)}</span>
                            {job.status !== "published" && <span>· Offre {JOB_STATUS_LABELS[job.status].toLowerCase()}</span>}
                        </p>
                    </div>
                </div>
                <span className={`inline-flex shrink-0 self-start rounded-lg border px-3 py-1 text-xs font-semibold ${STAGE_BADGE[application.stage]}`}>
                    {application.stage_label}
                </span>
            </div>

            {application.interview && <div className="mt-4"><InterviewNotice interview={application.interview} /></div>}

            <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-800">Suivi de la candidature</p>
                <ApplicationTimeline application={application} />
            </div>

            <CollapsibleContent>
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 text-xs">
                    <div className="flex flex-wrap gap-2">
                        {application.cv_url && (
                            <a href={application.cv_url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-blue-700 hover:bg-slate-50">
                                <FileText className="size-3.5" aria-hidden="true" /> {application.cv_name} ({formatSize(application.cv_size)})
                            </a>
                        )}
                        {application.attachments.map((file) => (
                            <a key={file.id} href={file.url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                                <Paperclip className="size-3.5" aria-hidden="true" /> {file.name}
                            </a>
                        ))}
                        {application.portfolio_url && (
                            <a href={application.portfolio_url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                                <ExternalLink className="size-3.5" aria-hidden="true" /> Portfolio
                            </a>
                        )}
                    </div>
                    {application.cover_letter && (
                        <div>
                            <p className="font-semibold text-slate-900">Lettre de motivation</p>
                            <p className="mt-1 whitespace-pre-line rounded-xl bg-slate-50 p-3 leading-relaxed text-slate-700">{application.cover_letter}</p>
                        </div>
                    )}
                    {application.answers.map((a) => (
                        <div key={a.question}>
                            <p className="font-semibold text-slate-900">{a.question}</p>
                            <p className="mt-0.5 whitespace-pre-line text-slate-700">{a.answer}</p>
                        </div>
                    ))}
                </div>
            </CollapsibleContent>

            {error && <p role="alert" className="mt-3 flex items-center gap-1.5 text-xs text-red-600"><AlertCircle className="size-3.5" /> {error}</p>}

            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3">
                <CollapsibleTrigger className="text-xs font-semibold text-blue-700 hover:underline">
                    {open ? "Masquer mon dossier" : "Voir mon dossier"}
                </CollapsibleTrigger>
                {application.can_withdraw && (
                    <button type="button" onClick={withdraw} disabled={busy}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-700 disabled:opacity-60">
                        <Undo2 className="size-3.5" aria-hidden="true" /> Retirer ma candidature
                    </button>
                )}
            </div>
        </Collapsible>
    );
}

/** Onglet « Mes candidatures » de Mes activités. */
export function MyApplications() {
    const query = useQuery(myApplicationsQuery());
    const applications = query.data ?? [];

    if (query.isLoading) return <div className="h-48 skeleton rounded-xl" aria-busy="true" />;
    if (query.error) {
        return <div role="alert" className="surface p-6 text-sm text-red-700">{getErrorMessage(query.error)}</div>;
    }
    if (applications.length === 0) {
        return (
            <div className="surface p-10 text-center">
                <p className="font-display text-base font-bold text-slate-900">Aucune candidature envoyée pour le moment</p>
                <p className="mt-1 text-xs text-slate-500">Postulez depuis la fiche d’une offre : vous suivrez ici chaque étape.</p>
                <Link href="/opportunites/emplois" className="mt-4 inline-block rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                    Explorer les offres d’emploi
                </Link>
            </div>
        );
    }
    return <section className="space-y-4">{applications.map((a) => <ApplicationItem key={a.id} application={a} />)}</section>;
}

/** « Mes offres d'emploi » (onglet Mes publications) : offres des organisations que je gère. */
export function MyJobOffers() {
    const list = useInfiniteQuery(jobsQuery({ mine: true }));
    const jobs = list.data?.pages.flatMap((p) => p.results) ?? [];
    const total = list.data?.pages[0]?.count ?? 0;
    return (
        <section className="surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Briefcase className="size-4 text-blue-700" aria-hidden="true" /> Mes offres d’emploi ({total})
                </h2>
                <Link href="/activites/recrutement" className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                    <Kanban className="size-3.5" aria-hidden="true" /> Tableau de recrutement
                </Link>
            </div>
            {list.isLoading ? <div className="mt-4 h-24 skeleton rounded-xl" /> : jobs.length === 0 ? (
                <p className="surface mt-4 p-5 text-sm text-slate-600">
                    Aucune offre publiée par vos organisations. <Link href="/opportunites/emplois/nouvelle" className="font-semibold text-blue-700 hover:underline">Publier une offre</Link>
                </p>
            ) : (
                <div className="mt-4 divide-y divide-slate-100">
                    {jobs.map((job) => (
                        <div key={job.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    <span className={job.status === "draft" ? "text-amber-700" : job.status === "published" ? "text-emerald-700" : "text-slate-600"}>
                                        {JOB_STATUS_LABELS[job.status]}
                                    </span>
                                    {" · "}{job.organization.name} · {job.contract_label} · {job.location}
                                </p>
                                <Link href={`/opportunites/emplois/${job.id}`} className="mt-0.5 block text-sm font-bold text-slate-900 hover:text-blue-700">{job.title}</Link>
                                <p className="font-mono text-xs text-slate-500 tabular-nums">
                                    {job.applications_count ?? 0} candidature{(job.applications_count ?? 0) > 1 ? "s" : ""}
                                </p>
                            </div>
                            <Link href={`/opportunites/recrutement?offre=${job.id}`} className="self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:self-center">
                                Candidats →
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

/** Offres enregistrées (onglet Mes favoris). */
export function SavedJobs() {
    const list = useInfiniteQuery(jobsQuery({ saved: true }));
    const { toggle } = useToggleSave();
    const jobs = list.data?.pages.flatMap((p) => p.results) ?? [];
    return (
        <section>
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Briefcase className="size-4 text-blue-700" aria-hidden="true" /> Offres d’emploi enregistrées ({list.data?.pages[0]?.count ?? 0})
            </h2>
            {jobs.length === 0 ? (
                <p className="surface mt-3 p-5 text-sm text-slate-600">Utilisez le signet d’une offre pour la retrouver ici.</p>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {jobs.map((job) => <JobCard key={job.id} job={job} onToggleSave={toggle} />)}
                </div>
            )}
        </section>
    );
}

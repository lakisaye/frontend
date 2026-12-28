"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle, ArrowLeft, Bookmark, Building2, Calendar, CheckCircle2, Lock, MapPin, Pencil, RotateCcw,
    Send, Share2, Trash2, Users, XCircle,
} from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { useLoginGuard } from "@/features/apis/components/shared";
import { OrganizationLogo } from "@/features/organizations/components/OrganizationLogo";
import { SafetyMenu } from "@/features/moderation";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useShare } from "@/lib/hooks/use-share";
import { excerpt, joinParts } from "@/lib/seo/text";

import { JOB_STATUS_LABELS, STAGE_BADGE, formatDate, formatSalary } from "../constants";
import { useToggleSave } from "../hooks";
import { jobKeys, jobQuery, similarJobsQuery } from "../queries";
import { deleteJob, updateJob } from "../services/jobs-service";
import type { Job, JobStatus } from "../types";
import { ApplyDialog } from "./ApplyDialog";
import { JobCard } from "./JobCard";

const button = "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-60";

function Bullets({ items, check = false }: { items: string[]; check?: boolean }) {
    return (
        <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                    {check ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-blue-700" aria-hidden="true" />
                        : <span className="mt-2 size-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />}
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="border-t border-slate-100 pt-5 first:border-0 first:pt-0">
            <h2 className="font-display text-base font-bold text-slate-900">{title}</h2>
            {children}
        </div>
    );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex justify-between gap-3">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-medium text-slate-900">{children}</dd>
        </div>
    );
}

/** Fiche d'une offre (/opportunites/emplois/[id]). */
export function JobDetail({ id }: { id: string }) {
    const confirm = useConfirm();
    const router = useRouter();
    const queryClient = useQueryClient();
    const query = useQuery(jobQuery(id));
    const similar = useQuery({ ...similarJobsQuery(id), enabled: query.isSuccess }).data ?? [];
    const { toggle, error: saveError } = useToggleSave();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { share: shareLink, copied } = useShare();
    const [applying, setApplying] = useState(false);
    const requireLogin = useLoginGuard();
    const job = query.data;

    if (query.isLoading) {
        return (
            <OpportunitiesShell activeSection="jobs">
                <div className="space-y-5" aria-busy="true">
                    <div className="h-40 skeleton rounded-xl" />
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="h-96 skeleton rounded-xl lg:col-span-8" />
                        <div className="h-72 skeleton rounded-xl lg:col-span-4" />
                    </div>
                </div>
            </OpportunitiesShell>
        );
    }

    if (!job) {
        const missing = isApiError(query.error) && query.error.status === 404;
        return (
            <OpportunitiesShell activeSection="jobs">
                <div className="surface p-10 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">
                        {missing ? "Offre introuvable" : "Impossible d’afficher cette offre"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        {missing ? "Elle a peut-être été retirée par l’organisation." : getErrorMessage(query.error)}
                    </p>
                    <Link href="/opportunites/emplois" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline">
                        <ArrowLeft className="size-3.5" aria-hidden="true" /> Retour aux offres d’emploi
                    </Link>
                </div>
            </OpportunitiesShell>
        );
    }

    const setStatus = async (status: JobStatus) => {
        setBusy(true);
        setError(null);
        try {
            const updated = await updateJob(job.id, { status, version: job.updated_at });
            queryClient.setQueryData<Job>(jobKeys.detail(job.id), updated);
            void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
        } catch (err) {
            const deadline = isApiError(err) ? (err.data as { deadline?: string[] } | null)?.deadline?.[0] : undefined;
            setError(deadline ?? getErrorMessage(err));
            void queryClient.invalidateQueries({ queryKey: jobKeys.detail(job.id) });
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!(await confirm({ title: "Supprimer l’offre ?", description: `« ${job.title} » sera supprimée définitivement.`, confirmLabel: "Supprimer", destructive: true }))) return;
        setBusy(true);
        try {
            await deleteJob(job.id);
            void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
            router.push("/opportunites/emplois?vue=mes-offres");
        } catch (err) {
            setBusy(false);
            setError(getErrorMessage(err));
        }
    };

    const share = () => void shareLink({
        url: `/opportunites/emplois/${job.id}`,
        title: joinParts(job.title, job.organization?.name),
        text: excerpt(job.summary, 120) || undefined,
    });

    const documents = [
        job.require_cv && "Curriculum vitae (CV)",
        job.require_cover_letter && "Lettre de motivation",
        job.require_portfolio && "Portfolio / réalisations",
        ...job.other_documents,
    ].filter(Boolean) as string[];

    return (
        <OpportunitiesShell activeSection="jobs">
            <div className="space-y-5">
                <Link href="/opportunites/emplois" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700">
                    <ArrowLeft className="size-3.5" aria-hidden="true" /> Retour aux offres d’emploi
                </Link>

                {job.can_manage && (
                    <section className="surface flex flex-col gap-3 border-l-4 border-l-blue-600 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-700">
                            Vous gérez cette offre pour <strong>{job.organization.name}</strong> · statut :{" "}
                            <span className={`font-semibold ${job.status === "published" ? "text-emerald-700" : job.status === "draft" ? "text-amber-700" : "text-slate-700"}`}>
                                {JOB_STATUS_LABELS[job.status]}
                            </span>
                            {job.status === "closed" && job.deadline && !job.closed_at && " (date limite passée)"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <Link href={`/opportunites/emplois/${job.id}/modifier`} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                                <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                            </Link>
                            {job.status === "draft" && (
                                <button type="button" disabled={busy} onClick={() => setStatus("published")} className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                    <Send className="size-3.5" aria-hidden="true" /> Publier
                                </button>
                            )}
                            {job.status === "published" && (
                                <button type="button" disabled={busy} onClick={() => setStatus("closed")} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                                    <XCircle className="size-3.5" aria-hidden="true" /> Clôturer
                                </button>
                            )}
                            {job.status === "closed" && (
                                <button type="button" disabled={busy} onClick={() => setStatus("published")} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                                    <RotateCcw className="size-3.5" aria-hidden="true" /> Republier
                                </button>
                            )}
                            {job.can_delete && (
                                <button type="button" disabled={busy} onClick={remove} className={`${button} border border-red-200 bg-white text-red-700 hover:bg-red-50`}>
                                    <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                                </button>
                            )}
                        </div>
                    </section>
                )}

                {(error || saveError) && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="size-4 shrink-0" /> {error ?? saveError}
                    </div>
                )}

                {/* En-tête */}
                <section className="surface p-6 sm:p-7">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                        <div className="flex items-start gap-4">
                            <OrganizationLogo name={job.organization.name} src={job.organization.logo} size="lg" />
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    <span className="font-semibold text-blue-700">{job.contract_label}</span> · {job.work_mode_label} · {job.domain_label}
                                </p>
                                <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">{job.title}</h1>
                                <p className="mt-1.5 text-sm font-medium text-slate-700">
                                    <Link href={job.organization.url} className="hover:text-blue-700">{job.organization.name}</Link>
                                    {job.department && ` · ${job.department}`} · {job.location}
                                </p>
                                {(job.positions_count ?? 1) > 1 && (
                                    <p className="mt-1 text-xs text-slate-500">{job.positions_count} postes à pourvoir</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {job.my_application ? (
                                <Link href="/activites/candidatures"
                                    className={`${button} border ${STAGE_BADGE[job.my_application.stage]}`}>
                                    <CheckCircle2 className="size-4" aria-hidden="true" /> Candidature envoyée · {job.my_application.stage_label}
                                </Link>
                            ) : job.can_manage ? (
                                <Link href={`/opportunites/recrutement?offre=${job.id}`} className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                    <Users className="size-4" aria-hidden="true" /> Candidatures reçues ({job.applications_count ?? 0})
                                </Link>
                            ) : job.is_open ? (
                                <button type="button" onClick={() => { if (!requireLogin()) setApplying(true); }}
                                    className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                    <Send className="size-4" aria-hidden="true" /> Postuler
                                </button>
                            ) : (
                                <span className={`${button} cursor-default bg-slate-100 text-slate-600`}>
                                    <Lock className="size-4" aria-hidden="true" /> {job.status === "draft" ? "Brouillon non publié" : "Offre clôturée"}
                                </span>
                            )}
                            <button type="button" onClick={() => toggle(job)} aria-pressed={job.is_saved}
                                className={`${button} border ${job.is_saved ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
                                <Bookmark className="size-3.5" fill={job.is_saved ? "currentColor" : "none"} aria-hidden="true" />
                                {job.is_saved ? "Enregistrée" : "Enregistrer"}
                            </button>
                            <button type="button" onClick={share} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                                <Share2 className="size-3.5" aria-hidden="true" /> {copied ? "Lien copié" : "Partager"}
                            </button>
                            {!job.can_manage && (
                                <SafetyMenu target={{ type: "job", id: job.id }} className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600" />
                            )}
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <section className="surface space-y-5 p-6 lg:col-span-8">
                        <Block title="Description du poste">
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{job.description}</p>
                        </Block>
                        {job.responsibilities.length > 0 && (
                            <Block title="Responsabilités principales"><Bullets items={job.responsibilities} check /></Block>
                        )}
                        {(job.objectives.length > 0 || job.daily_tasks.length > 0) && (
                            <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                                {job.objectives.length > 0 && (
                                    <div><h2 className="font-display text-base font-bold text-slate-900">Objectifs clés</h2><Bullets items={job.objectives} /></div>
                                )}
                                {job.daily_tasks.length > 0 && (
                                    <div><h2 className="font-display text-base font-bold text-slate-900">Tâches quotidiennes</h2><Bullets items={job.daily_tasks} /></div>
                                )}
                            </div>
                        )}
                        <Block title="Profil recherché et compétences">
                            {job.sought_profile && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{job.sought_profile}</p>}
                            {(job.technologies.length > 0 || job.required_skills.length > 0) && (
                                <div className="mt-3">
                                    <p className="text-xs font-semibold text-slate-900">Compétences obligatoires</p>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {job.technologies.map((t) => (
                                            <Link key={t.id} href={`/technologies/${t.slug}`} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100">{t.name}</Link>
                                        ))}
                                        {job.required_skills.map((s) => <span key={s} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{s}</span>)}
                                    </div>
                                </div>
                            )}
                            {job.optional_skills.length > 0 && (
                                <div className="mt-3">
                                    <p className="text-xs font-semibold text-slate-900">Compétences appréciées</p>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {job.optional_skills.map((s) => <span key={s} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600">{s}</span>)}
                                    </div>
                                </div>
                            )}
                            <dl className="mt-4 space-y-1.5 text-sm">
                                <div><dt className="inline font-semibold text-slate-900">Expérience : </dt><dd className="inline text-slate-700">{job.experience_label}</dd></div>
                                {job.education && <div><dt className="inline font-semibold text-slate-900">Formation : </dt><dd className="inline text-slate-700">{job.education}</dd></div>}
                                {job.languages.length > 0 && <div><dt className="inline font-semibold text-slate-900">Langues : </dt><dd className="inline text-slate-700">{job.languages.join(" · ")}</dd></div>}
                                {job.certifications.length > 0 && <div><dt className="inline font-semibold text-slate-900">Certifications : </dt><dd className="inline text-slate-700">{job.certifications.join(" · ")}</dd></div>}
                            </dl>
                        </Block>
                        {job.benefits.length > 0 && <Block title="Avantages et conditions"><Bullets items={job.benefits} /></Block>}
                    </section>

                    <aside className="space-y-5 lg:col-span-4">
                        {job.events.length > 0 && (
                            <section className="surface p-5">
                                <h2 className="font-display text-sm font-bold text-slate-900">Historique</h2>
                                <p className="mt-0.5 text-[11px] text-slate-500">Visible des gestionnaires seulement.</p>
                                <ol className="mt-3 max-h-64 space-y-2.5 overflow-y-auto text-xs">
                                    {[...job.events].reverse().map((event) => (
                                        <li key={event.id}>
                                            <p className="font-medium text-slate-900">{event.kind_label}</p>
                                            {event.changes.length > 0 && <p className="text-slate-600">{event.changes.join(", ")}</p>}
                                            <p className="text-slate-500">{joinParts(event.actor_name || "Compte supprimé", formatDate(event.created_at))}</p>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        )}
                        <section className="surface p-5">
                            <h2 className="font-display text-sm font-bold text-slate-900">Informations clés</h2>
                            <dl className="mt-3 space-y-2.5 text-xs">
                                <Row label="Type de contrat"><span className="font-semibold">{job.contract_label}</span></Row>
                                <Row label="Temps de travail">{job.working_time_label}</Row>
                                {job.contract_duration && <Row label="Durée">{job.contract_duration}</Row>}
                                <Row label="Rémunération"><span className="font-mono font-bold text-blue-700 tabular-nums">{formatSalary(job)}</span></Row>
                                <Row label="Localisation"><span className="inline-flex items-center gap-1"><MapPin className="size-3 text-slate-400" aria-hidden="true" />{job.location}</span></Row>
                                <Row label="Prise de fonction"><span className="inline-flex items-center gap-1"><Calendar className="size-3 text-slate-400" aria-hidden="true" />{job.start_date ? formatDate(job.start_date) : "Dès que possible"}</span></Row>
                                <Row label="Date limite"><span className="font-semibold text-amber-700">{job.deadline ? formatDate(job.deadline) : "Aucune"}</span></Row>
                                {job.published_at && <Row label="Publiée le">{formatDate(job.published_at)}</Row>}
                                {job.edited_at && <Row label="Modifiée le">{formatDate(job.edited_at)}</Row>}
                            </dl>
                            {documents.length > 0 && (
                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="text-xs font-semibold text-slate-900">Documents demandés</p>
                                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">{documents.map((d) => <li key={d}>• {d}</li>)}</ul>
                                </div>
                            )}
                            {job.questions.length > 0 && (
                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="text-xs font-semibold text-slate-900">Questions aux candidats</p>
                                    <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-slate-600">{job.questions.map((q) => <li key={q}>{q}</li>)}</ol>
                                </div>
                            )}
                        </section>

                        <section className="surface p-5">
                            <div className="flex items-center gap-3">
                                <OrganizationLogo name={job.organization.name} src={job.organization.logo} size="md" />
                                <div className="min-w-0">
                                    <p className="truncate font-display text-sm font-bold text-slate-900">{job.organization.name}</p>
                                    {job.organization.sector_label && <p className="text-[11px] text-slate-500">{job.organization.sector_label}</p>}
                                </div>
                            </div>
                            {job.organization.tagline && <p className="mt-3 text-xs leading-relaxed text-slate-600">{job.organization.tagline}</p>}
                            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                                {job.organization.size_label ? (
                                    <span className="inline-flex items-center gap-1"><Building2 className="size-3.5" aria-hidden="true" />{job.organization.size_label}</span>
                                ) : <span />}
                                <Link href={job.organization.url} className="font-semibold text-blue-700 hover:underline">Voir l’organisation</Link>
                            </div>
                            <Link href={`/opportunites/emplois?organization=${job.organization.slug}`}
                                className="mt-3 block rounded-lg bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                Toutes ses offres
                            </Link>
                        </section>
                    </aside>
                </div>

                {applying && <ApplyDialog job={job} onClose={() => setApplying(false)} />}

                {similar.length > 0 && (
                    <section className="pt-2">
                        <h2 className="font-display text-lg font-bold text-slate-900">Offres similaires</h2>
                        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                            {similar.map((s) => <JobCard key={s.id} job={s} onToggleSave={toggle} />)}
                        </div>
                    </section>
                )}
            </div>
        </OpportunitiesShell>
    );
}

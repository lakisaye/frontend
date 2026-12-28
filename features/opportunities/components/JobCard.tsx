"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Briefcase, MapPin } from "lucide-react";

import { OrganizationLogo } from "@/features/organizations/components/OrganizationLogo";

import { JOB_STATUS_LABELS, STAGE_BADGE, formatDate, formatSalary, skillsOf } from "../constants";
import type { JobSummary } from "../types";

/** Carte d'une offre d'emploi (liste, offres similaires, Découvrir, fil d'accueil). */
export function JobCard({ job, onToggleSave, menu }: {
    job: JobSummary;
    onToggleSave?: (job: JobSummary) => void;
    /** Options propres au fil d'accueil. */
    menu?: ReactNode;
}) {
    const skills = skillsOf(job);
    const href = `/opportunites/emplois/${job.id}`;

    return (
        <article className="surface surface-hover flex flex-col justify-between p-5">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <OrganizationLogo name={job.organization.name} src={job.organization.logo} size="md" />
                        <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-800">{job.organization.name}</p>
                            <p className="truncate text-[11px] text-slate-500">
                                {job.contract_label} · {job.work_mode_label} · {job.domain_label}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                        {onToggleSave && (
                            <button type="button" onClick={() => onToggleSave(job)} aria-pressed={job.is_saved}
                                aria-label={job.is_saved ? `Retirer « ${job.title} » des offres enregistrées` : `Enregistrer « ${job.title} »`}
                                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${job.is_saved
                                    ? "border-blue-200 bg-blue-50 text-blue-700"
                                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
                                <Bookmark className="size-4" fill={job.is_saved ? "currentColor" : "none"} aria-hidden="true" />
                            </button>
                        )}
                        {menu}
                    </div>
                </div>

                <h3 className="mt-3 font-display text-base font-bold leading-snug text-slate-900">
                    <Link href={href} className="transition-colors hover:text-blue-700">{job.title}</Link>
                </h3>
                {job.status !== "published" && (
                    <span className={`mt-1.5 inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${job.status === "draft"
                        ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-600"}`}>
                        {JOB_STATUS_LABELS[job.status]}
                    </span>
                )}
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">{job.summary}</p>
                {skills.length > 0 && (
                    <p className="mt-3 truncate text-[11px] font-medium text-slate-500">
                        Compétences : <span className="text-slate-700">
                            {skills.slice(0, 4).join(" · ")}{skills.length > 4 ? ` +${skills.length - 4}` : ""}
                        </span>
                    </p>
                )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                        <span className="text-[11px] text-slate-500">Rémunération</span>
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">{formatSalary(job)}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-right text-[11px] text-slate-500">
                        <MapPin className="size-3 text-slate-400" aria-hidden="true" /> {job.location}
                    </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                        <Briefcase className="size-3.5 text-slate-400" aria-hidden="true" /> {job.experience_label}
                    </span>
                    <span>
                        {job.published_at ? `Publiée le ${formatDate(job.published_at)}` : "Non publiée"}
                        {job.deadline ? ` · Clôture ${formatDate(job.deadline)}` : ""}
                    </span>
                </div>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                    {job.my_application ? (
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${STAGE_BADGE[job.my_application.stage]}`}>
                            Candidature : {job.my_application.stage_label}
                        </span>
                    ) : job.applications_count != null ? (
                        <Link href={`/opportunites/recrutement?offre=${job.id}`} className="text-[11px] font-semibold text-blue-700 hover:underline">
                            {job.applications_count} candidature{job.applications_count > 1 ? "s" : ""}
                        </Link>
                    ) : <span />}
                    <Link href={href}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700">
                        Consulter <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </article>
    );
}

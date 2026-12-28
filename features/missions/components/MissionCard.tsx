"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Calendar, MapPin, Send, Trophy } from "lucide-react";

import { OrganizationLogo } from "@/features/organizations/components/OrganizationLogo";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { formatDate } from "@/features/opportunities/constants";

import { MISSION_STATUS, PROPOSAL_BADGE, formatCompensation, missionSkills } from "../constants";
import type { MissionPublisher, MissionSummary } from "../types";

/** Logo de l'organisation ou photo du membre qui publie. */
export function PublisherAvatar({ publisher, size = "sm" }: { publisher: MissionPublisher; size?: "sm" | "md" }) {
    return publisher.kind === "organization"
        ? <OrganizationLogo name={publisher.name} src={publisher.logo} size={size} />
        : <ProfileAvatar name={publisher.name} src={publisher.logo} size={size} />;
}

/** Carte d'une mission (liste, missions similaires, Découvrir, Mes activités, fil d'accueil). */
export function MissionCard({ mission, onToggleSave, menu }: {
    mission: MissionSummary;
    onToggleSave?: (mission: MissionSummary) => void;
    /** Options propres au fil d'accueil. */
    menu?: ReactNode;
}) {
    const href = `/opportunites/missions/${mission.id}`;
    const skills = missionSkills(mission);
    const status = MISSION_STATUS[mission.status];

    return (
        <article className="surface surface-hover flex flex-col justify-between p-5">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">
                        <span className="font-semibold text-blue-700">{mission.category_label}</span>
                        <span aria-hidden="true"> · </span>
                        <span className={mission.mode === "competition" ? "font-semibold text-amber-700" : mission.mode === "collaboration" ? "font-semibold text-indigo-700" : ""}>{mission.mode_label}</span>
                        <span aria-hidden="true"> · </span>{mission.work_mode_label}
                    </p>
                    <div className="flex shrink-0 items-center gap-1">
                        {onToggleSave && (
                            <button type="button" onClick={() => onToggleSave(mission)} aria-pressed={mission.is_saved}
                                aria-label={mission.is_saved ? `Retirer « ${mission.title} » des missions enregistrées` : `Enregistrer « ${mission.title} »`}
                                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${mission.is_saved
                                    ? "border-blue-200 bg-blue-50 text-blue-700"
                                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
                                <Bookmark className="size-4" fill={mission.is_saved ? "currentColor" : "none"} aria-hidden="true" />
                            </button>
                        )}
                        {menu}
                    </div>
                </div>

                <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900">
                    <Link href={href} className="transition-colors hover:text-blue-700">{mission.title}</Link>
                </h3>
                {mission.status !== "open" && (
                    <span className={`mt-1.5 inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${status.badge}`}>
                        {status.label}
                    </span>
                )}

                <div className="mt-3 flex items-center gap-2.5">
                    <PublisherAvatar publisher={mission.publisher} />
                    <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-800">{mission.publisher.name}</p>
                        <p className="truncate text-[11px] text-slate-500">{mission.domain_label}</p>
                    </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">{mission.summary}</p>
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
                        <span className="text-[11px] text-slate-500">{mission.compensation_label}</span>
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">{formatCompensation(mission)}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-right text-[11px] text-slate-500">
                        <MapPin className="size-3 text-slate-400" aria-hidden="true" /> {mission.location}
                    </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        {mission.mode === "competition" ? <>
                            <Trophy className="size-3.5 text-slate-400" aria-hidden="true" />
                            {mission.participants_count} participant{mission.participants_count > 1 ? "s" : ""}
                        </> : <>
                            <Send className="size-3.5 text-slate-400" aria-hidden="true" />
                            {mission.proposals_count} proposition{mission.proposals_count > 1 ? "s" : ""}
                        </>}
                    </span>
                    {mission.proposal_deadline && (
                        <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 text-slate-400" aria-hidden="true" /> Limite : {formatDate(mission.proposal_deadline)}
                        </span>
                    )}
                </div>
                <div className="mt-3.5 flex items-center justify-between gap-2">
                    {mission.my_proposal ? (
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${PROPOSAL_BADGE[mission.my_proposal.status]}`}>
                            Proposition : {mission.my_proposal.status_label}
                        </span>
                    ) : mission.can_manage ? (
                        <Link href={`${href}/gestion`} className="text-[11px] font-semibold text-blue-700 hover:underline">Gérer la mission</Link>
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

"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle, ArrowLeft, Bookmark, Calendar, CheckCircle2, FolderKanban, MapPin, Pencil, Send, Share2, Trash2, Trophy, UserCheck,
} from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { useLoginGuard } from "@/features/apis/components/shared";
import { DiscussionButton } from "@/features/messaging/components/DiscussionButton";
import { formatDate } from "@/features/opportunities/constants";
import { SafetyMenu } from "@/features/moderation";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useShare } from "@/lib/hooks/use-share";
import { excerpt, joinParts } from "@/lib/seo/text";

import {
    MISSION_STATUS, MODE_EXPLANATION, PROPOSAL_BADGE, deadlineLabel, formatAmount, formatCompensation, missionSkills,
} from "../constants";
import { useToggleMissionSave } from "../hooks";
import { missionKeys, missionProposalsQuery, missionQuery, similarMissionsQuery } from "../queries";
import { deleteMission, joinCompetition, leaveCompetition, withdrawProposal } from "../services/missions-service";
import type { Mission } from "../types";
import { CompetitionWorkspace, Results, firstError } from "./Competition";
import { AssigneeWorkspace } from "./Delivery";
import { MissionCard, PublisherAvatar } from "./MissionCard";
import { ProposalDialog } from "./ProposalDialog";
import { Questions } from "./Questions";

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

/** Fiche d'une mission (/opportunites/missions/[id]). */
export function MissionDetail({ id }: { id: string }) {
    const query = useQuery(missionQuery(id));
    const mission = query.data;

    if (query.isLoading) {
        return (
            <OpportunitiesShell activeSection="missions">
                <div className="space-y-5" aria-busy="true">
                    <div className="h-44 skeleton rounded-xl" />
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="h-96 skeleton rounded-xl lg:col-span-8" />
                        <div className="h-72 skeleton rounded-xl lg:col-span-4" />
                    </div>
                </div>
            </OpportunitiesShell>
        );
    }
    if (!mission) {
        const missing = isApiError(query.error) && query.error.status === 404;
        return (
            <OpportunitiesShell activeSection="missions">
                <div className="surface p-10 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">{missing ? "Mission introuvable" : "Impossible d’afficher cette mission"}</p>
                    <p className="mt-1 text-sm text-slate-500">{missing ? "Elle a peut-être été retirée par son publieur." : getErrorMessage(query.error)}</p>
                    <Link href="/opportunites/missions" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline">
                        <ArrowLeft className="size-3.5" aria-hidden="true" /> Retour aux missions
                    </Link>
                </div>
            </OpportunitiesShell>
        );
    }
    return <MissionView mission={mission} />;
}

function MissionView({ mission }: { mission: Mission }) {
    const confirm = useConfirm();
    const router = useRouter();
    const queryClient = useQueryClient();
    const requireLogin = useLoginGuard();
    const { toggle, error: saveError } = useToggleMissionSave();
    const similar = useQuery(similarMissionsQuery(mission.id)).data ?? [];
    // Ma proposition (pour la modifier) : la liste ne contient que la mienne si je ne publie pas.
    const mine = useQuery({ ...missionProposalsQuery(mission.id), enabled: Boolean(mission.my_proposal) }).data?.[0] ?? null;
    const [proposing, setProposing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { share: shareLink, copied } = useShare();
    const status = MISSION_STATUS[mission.status];
    const skills = missionSkills(mission);
    const editable = mission.status === "draft" || mission.status === "open";
    const competition = mission.mode === "competition";
    const participation = mission.my_participation;
    const teamOnly = mission.participation_format === "team";
    const manageCount = competition
        ? `${mission.participants_count} participant${mission.participants_count > 1 ? "s" : ""}`
        : `${mission.proposals_count} proposition${mission.proposals_count > 1 ? "s" : ""}`;
    const deletable = mission.proposals_count === 0 && mission.participants_count === 0;

    const participate = async (join: boolean) => {
        if (requireLogin()) return;
        if (!join && !(await confirm({
            title: "Retirer votre inscription à la compétition ?",
            description: participation?.team ? "Vous quitterez aussi votre équipe." : undefined,
            confirmLabel: "Retirer",
            destructive: true,
        }))) return;
        setBusy(true);
        setError(null);
        try {
            await (join ? joinCompetition(mission.id) : leaveCompetition(mission.id));
            await queryClient.invalidateQueries({ queryKey: missionKeys.all });
        } catch (err) {
            setError(firstError(err));
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!(await confirm({ title: "Supprimer la mission ?", description: `« ${mission.title} » sera supprimée définitivement.`, confirmLabel: "Supprimer", destructive: true }))) return;
        setBusy(true);
        try {
            await deleteMission(mission.id);
            void queryClient.invalidateQueries({ queryKey: missionKeys.lists() });
            router.push("/activites/annonces");
        } catch (err) {
            setBusy(false);
            setError(getErrorMessage(err));
        }
    };

    const withdraw = async () => {
        if (!mission.my_proposal || !(await confirm({ title: "Retirer votre proposition ?", description: "Vous pourrez en envoyer une nouvelle.", confirmLabel: "Retirer", destructive: true }))) return;
        setBusy(true);
        try {
            await withdrawProposal(mission.my_proposal.id);
            await queryClient.invalidateQueries({ queryKey: missionKeys.all });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const share = () => void shareLink({
        url: `/opportunites/missions/${mission.id}`,
        title: joinParts(mission.title, mission.publisher?.name),
        text: excerpt(mission.summary, 120) || undefined,
    });

    return (
        <OpportunitiesShell activeSection="missions">
            <div className="space-y-5">
                <nav aria-label="Fil d’Ariane" className="text-xs text-slate-500">
                    <Link href="/opportunites/missions" className="inline-flex items-center gap-1 hover:text-slate-900">
                        <ArrowLeft className="size-3.5" aria-hidden="true" /> Missions
                    </Link>
                </nav>

                <section className="surface p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500">
                                <span className="font-semibold text-blue-700">{mission.category_label}</span> · {mission.domain_label} · {mission.work_mode_label}
                            </p>
                            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">{mission.title}</h1>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${status.badge}`}>{status.label}</span>
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">{mission.mode_label}</span>
                                {mission.accepts_proposals && mission.proposal_deadline && (
                                    <span className="text-xs font-medium text-amber-700">{deadlineLabel(mission.proposal_deadline, undefined, competition)}</span>
                                )}
                            </div>
                            <Link href={mission.publisher.url} className="mt-4 flex w-fit items-center gap-2.5">
                                <PublisherAvatar publisher={mission.publisher} size="md" />
                                <span>
                                    <span className="block text-sm font-semibold text-slate-900 hover:text-blue-700">{mission.publisher.name}</span>
                                    <span className="block text-xs text-slate-500">
                                        {mission.publisher.kind === "organization" ? "Organisation" : "Membre"}
                                        {mission.publisher.headline ? ` · ${mission.publisher.headline}` : ""}
                                    </span>
                                </span>
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2 lg:items-end">
                            <div className="flex flex-wrap items-center gap-2">
                                {mission.can_manage ? (
                                    <Link href={`/opportunites/missions/${mission.id}/gestion`} className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                        <FolderKanban className="size-3.5" aria-hidden="true" /> Gérer ({manageCount})
                                    </Link>
                                ) : competition ? (
                                    participation ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                                            <UserCheck className="size-3.5" aria-hidden="true" />
                                            {participation.team ? `Inscrit · équipe ${participation.team.name}` : "Inscrit"}
                                        </span>
                                    ) : mission.accepts_proposals ? (
                                        <button type="button" disabled={busy} onClick={() => participate(true)} className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                            <Trophy className="size-3.5" aria-hidden="true" /> {teamOnly ? "S’inscrire (puis former une équipe)" : "Participer"}
                                        </button>
                                    ) : (
                                        <span className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-600">
                                            {mission.status === "open" ? "Inscriptions closes" : status.label}
                                        </span>
                                    )
                                ) : mission.my_proposal ? (
                                    <span className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${PROPOSAL_BADGE[mission.my_proposal.status]}`}>
                                        Proposition envoyée · {mission.my_proposal.status_label}
                                    </span>
                                ) : mission.accepts_proposals ? (
                                    <button type="button" onClick={() => { if (!requireLogin()) setProposing(true); }}
                                        className={`${button} bg-blue-700 text-white hover:bg-blue-800`}>
                                        <Send className="size-3.5" aria-hidden="true" /> Envoyer une proposition
                                    </button>
                                ) : (
                                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-600">
                                        {mission.status === "open" ? "Propositions closes" : status.label}
                                    </span>
                                )}
                                {(mission.is_assignee || (mission.can_manage && (mission.assignee || mission.contributors.length > 0))) && (
                                    <DiscussionButton kind="mission" target={mission.id} className="shrink-0 rounded-xl px-3.5 py-2.5 text-xs">Discussion</DiscussionButton>
                                )}
                                <button type="button" onClick={() => toggle(mission)} aria-pressed={mission.is_saved}
                                    className={`${button} border ${mission.is_saved ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
                                    <Bookmark className="size-3.5" fill={mission.is_saved ? "currentColor" : "none"} aria-hidden="true" />
                                    {mission.is_saved ? "Enregistrée" : "Enregistrer"}
                                </button>
                                <button type="button" onClick={share} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                                    <Share2 className="size-3.5" aria-hidden="true" /> {copied ? "Lien copié" : "Partager"}
                                </button>
                                {!mission.can_manage && (
                                    <SafetyMenu target={{ type: "mission", id: mission.id }} className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600" />
                                )}
                            </div>
                            {mission.can_manage && editable && (
                                <div className="flex flex-wrap gap-2">
                                    <Link href={`/opportunites/missions/${mission.id}/modifier`} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">
                                        <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                                    </Link>
                                    {deletable && (
                                        <button type="button" disabled={busy} onClick={remove} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700">
                                            <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer
                                        </button>
                                    )}
                                </div>
                            )}
                            {competition && participation && mission.status === "open" && !participation.submission_id && (
                                <button type="button" disabled={busy} onClick={() => participate(false)}
                                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700">
                                    Retirer mon inscription
                                </button>
                            )}
                            {mission.my_proposal?.status === "pending" && (
                                <div className="flex gap-2">
                                    <button type="button" disabled={!mine} onClick={() => setProposing(true)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">Modifier ma proposition</button>
                                    <button type="button" disabled={busy} onClick={withdraw} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700">Retirer</button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
                        <span className="font-semibold text-slate-900">Mode {mission.mode_label} : </span>
                        {MODE_EXPLANATION[mission.mode ?? "attribution"]} Lakisaye ne gère pas les paiements : ils se règlent directement entre vous.
                    </div>
                    {mission.status === "cancelled" && mission.cancel_reason && (
                        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-800"><span className="font-semibold">Mission annulée : </span>{mission.cancel_reason}</p>
                    )}
                    {mission.my_proposal?.status === "declined" && mine?.decision_message && (
                        <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700"><span className="font-semibold">Message du publieur : </span>{mine.decision_message}</p>
                    )}
                </section>

                {(error || saveError) && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="size-4 shrink-0" /> {error ?? saveError}
                    </div>
                )}

                {mission.status === "completed" && <Results mission={mission} />}
                {mission.is_assignee && <AssigneeWorkspace mission={mission} />}
                {competition && !mission.can_manage && <CompetitionWorkspace mission={mission} />}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="space-y-5 lg:col-span-8">
                        <section className="surface space-y-5 p-6">
                            <Block title="Description">
                                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{mission.description}</p>
                            </Block>
                            {mission.objectives && (
                                <Block title="Contexte et objectifs">
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{mission.objectives}</p>
                                </Block>
                            )}
                            {mission.problem && (
                                <Block title="Problème à résoudre">
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{mission.problem}</p>
                                </Block>
                            )}
                            {mission.specifications && (
                                <Block title="Cahier des charges">
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{mission.specifications}</p>
                                </Block>
                            )}
                            {mission.deliverables.length > 0 && <Block title="Livrables attendus"><Bullets items={mission.deliverables} check /></Block>}
                            {mission.acceptance_criteria.length > 0 && <Block title="Critères d’acceptation"><Bullets items={mission.acceptance_criteria} /></Block>}
                            {skills.length > 0 && (
                                <Block title="Compétences recherchées">
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        {mission.technologies.map((t) => (
                                            <Link key={t.id} href={`/technologies/${t.slug}`} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100">{t.name}</Link>
                                        ))}
                                        {mission.skills.filter((s) => !mission.technologies.some((t) => t.name.toLowerCase() === s.toLowerCase())).map((s) => (
                                            <span key={s} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{s}</span>
                                        ))}
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">Niveau : {mission.experience_label}</p>
                                </Block>
                            )}
                            {mission.conditions && (
                                <Block title="Conditions de participation">
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{mission.conditions}</p>
                                </Block>
                            )}
                        </section>

                        <Questions mission={mission} />
                    </div>

                    <aside className="space-y-5 lg:col-span-4">
                        <section className="surface p-5">
                            <h2 className="font-display text-sm font-bold text-slate-900">Rémunération</h2>
                            <p className="mt-2 font-mono text-lg font-bold text-slate-900 tabular-nums">{formatCompensation(mission)}</p>
                            <p className="text-xs text-slate-500">{mission.compensation_label}</p>
                            {mission.prizes.length > 0 && (
                                <ol className="mt-3 space-y-1.5 text-xs">
                                    {mission.prizes.map((p, i) => (
                                        <li key={i} className={`flex justify-between gap-2 rounded-lg px-2.5 py-1.5 ${i === 0 ? "bg-amber-50" : "bg-slate-50"}`}>
                                            <span className="text-slate-700">{i + 1}. {p.title}</span>
                                            <span className="font-mono font-semibold text-slate-900 tabular-nums">{formatAmount(p.amount, mission.currency)}</span>
                                        </li>
                                    ))}
                                </ol>
                            )}
                            {mission.milestones.length > 0 && (
                                <ol className="mt-3 space-y-1.5 text-xs">
                                    {mission.milestones.map((m, i) => (
                                        <li key={i} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5">
                                            <span className="text-slate-700">{i + 1}. {m.title}</span>
                                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                                {m.percentage} %{mission.amount ? ` · ${formatAmount(Math.round(mission.amount * m.percentage / 100), mission.currency)}` : ""}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            )}
                            <p className="mt-3 text-[11px] text-slate-500">Le paiement se règle directement avec le publieur, hors de Lakisaye.</p>
                        </section>

                        <section className="surface p-5">
                            <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                                <Calendar className="size-4 text-blue-700" aria-hidden="true" /> Calendrier
                            </h2>
                            <dl className="mt-3 space-y-2 text-xs">
                                {mission.start_date && <Row label="Début">{formatDate(mission.start_date)}</Row>}
                                {mission.proposal_deadline && <Row label={competition ? "Fin des inscriptions" : "Fin des propositions"}>{formatDate(mission.proposal_deadline)}</Row>}
                                {mission.delivery_deadline && <Row label={competition ? "Remise des travaux" : "Livraison attendue"}>{formatDate(mission.delivery_deadline)}</Row>}
                                {mission.estimated_duration && <Row label="Durée estimée">{mission.estimated_duration}</Row>}
                                {mission.published_at && <Row label="Publiée le">{formatDate(mission.published_at)}</Row>}
                            </dl>
                        </section>

                        <section className="surface p-5">
                            <h2 className="font-display text-sm font-bold text-slate-900">En bref</h2>
                            <dl className="mt-3 space-y-2 text-xs">
                                {competition ? (
                                    <>
                                        <Row label="Format">{mission.participation_format_label}</Row>
                                        <Row label="Participants">
                                            <span className="font-mono tabular-nums">{mission.participants_count}{mission.max_participants ? ` / ${mission.max_participants}` : ""}</span>
                                        </Row>
                                        {mission.participation_format !== "individual" && <Row label="Équipes"><span className="font-mono tabular-nums">{mission.teams_count}</span></Row>}
                                        <Row label="Soumissions"><span className="font-mono tabular-nums">{mission.submissions_count}</span></Row>
                                    </>
                                ) : (
                                    <Row label="Propositions reçues"><span className="font-mono tabular-nums">{mission.proposals_count}</span></Row>
                                )}
                                {mission.mode === "collaboration" && mission.max_participants && (
                                    <Row label="Contributeurs recherchés"><span className="font-mono tabular-nums">{mission.max_participants}</span></Row>
                                )}
                                <Row label="Lieu"><span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{mission.location}</span></Row>
                                <Row label="Expérience">{mission.experience_label}</Row>
                                {mission.assignee && <Row label="Prestataire"><Link href={mission.assignee.profile_url} className="text-blue-700 hover:underline">{mission.assignee.display_name}</Link></Row>}
                            </dl>
                        </section>

                        {mission.contributors.length > 0 && (
                            <section className="surface p-5">
                                <h2 className="font-display text-sm font-bold text-slate-900">Contributeurs ({mission.contributors.length})</h2>
                                <ul className="mt-3 space-y-2">
                                    {mission.contributors.map((c) => (
                                        <li key={c.id} className="text-xs">
                                            <Link href={c.profile_url} className="font-semibold text-slate-900 hover:text-blue-700">{c.display_name}</Link>
                                            {c.headline && <span className="block truncate text-slate-500">{c.headline}</span>}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </aside>
                </div>

                {similar.length > 0 && (
                    <section>
                        <h2 className="mb-3 font-display text-lg font-bold text-slate-900">Missions similaires</h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {similar.map((m) => <MissionCard key={m.id} mission={m} onToggleSave={toggle} />)}
                        </div>
                    </section>
                )}
            </div>

            {proposing && <ProposalDialog mission={mission} proposal={mission.my_proposal ? mine : null} onClose={() => setProposing(false)} />}
        </OpportunitiesShell>
    );
}

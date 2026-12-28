"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Ban, CheckCircle2, Pencil, Rocket, XCircle } from "lucide-react";

import { DiscussionButton } from "@/features/messaging/components/DiscussionButton";
import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Modal } from "@/features/opportunities/components/Modal";
import { formatDate, formatDateTime } from "@/features/opportunities/constants";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { refreshNotificationCounts } from "@/features/notifications";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { MISSION_STATUS, PROPOSAL_BADGE, awaitsResults, formatAmount, formatCompensation } from "../constants";
import { deliveriesQuery, missionKeys, missionProposalsQuery, missionQuery } from "../queries";
import {
    acceptProposal, cancelMission, declineProposal, reviewDelivery, startCollaboration,
} from "../services/missions-service";
import type { Delivery, DeliveryDecision, Mission, Proposal } from "../types";
import { firstError } from "./Competition";
import { CompetitionManagement } from "./CompetitionManagement";
import { DeliveryItem, MissionHistory } from "./Delivery";

type Tab = "proposals" | "deliveries" | "history";

/** Tableau de gestion d'une mission (/opportunites/missions/[id]/gestion), réservé au publieur. */
export function MissionManagement({ id }: { id: string }) {
    const query = useQuery(missionQuery(id));
    const mission = query.data;

    if (query.isLoading) {
        return <OpportunitiesShell activeSection="missions"><div className="h-96 skeleton rounded-xl" aria-busy="true" /></OpportunitiesShell>;
    }
    if (!mission || !mission.can_manage) {
        const missing = isApiError(query.error) && query.error.status === 404;
        return (
            <OpportunitiesShell activeSection="missions">
                <div className="surface mx-auto max-w-xl p-8 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">{mission ? "Accès réservé au publieur" : missing ? "Mission introuvable" : "Impossible d’afficher la mission"}</p>
                    <p className="mt-1 text-sm text-slate-600">{mission ? "Seul le publieur de la mission peut la gérer." : missing ? "Elle a peut-être été supprimée." : getErrorMessage(query.error)}</p>
                    <Link href={mission ? `/opportunites/missions/${mission.id}` : "/opportunites/missions"} className="mt-4 inline-flex text-xs font-semibold text-blue-700 hover:underline">Retour</Link>
                </div>
            </OpportunitiesShell>
        );
    }
    return <Workspace mission={mission} />;
}

function Workspace({ mission }: { mission: Mission }) {
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const highlighted = useSearchParams().get("proposition");
    const competition = mission.mode === "competition";
    const collaboration = mission.mode === "collaboration";
    const proposals = useQuery({ ...missionProposalsQuery(mission.id), enabled: !competition }).data ?? [];
    const deliveries = useQuery({ ...deliveriesQuery(mission.id), enabled: !competition }).data ?? [];
    const [tab, setTab] = useState<Tab>(mission.status === "in_review" ? "deliveries" : "proposals");
    const [cancelling, setCancelling] = useState(false);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const status = MISSION_STATUS[mission.status];
    const pending = proposals.filter((p) => p.status === "pending").length;
    const refresh = async () => {
        await queryClient.invalidateQueries({ queryKey: missionKeys.all });
        refreshNotificationCounts();
    };

    const accepted = proposals.filter((p) => p.status === "accepted").length;
    const start = async () => {
        if (!(await confirm({ title: `Lancer la collaboration avec ${accepted} contributeur(s) ?`, description: "Les propositions en attente seront déclinées.", confirmLabel: "Lancer" }))) return;
        setStarting(true);
        setError(null);
        try {
            await startCollaboration(mission.id);
            await refresh();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setStarting(false);
        }
    };

    const stats: [string, number | string][] = competition
        ? [["Participants", mission.participants_count], ["Équipes", mission.teams_count], ["Soumissions", mission.submissions_count],
            ["Format", mission.participation_format_label]]
        : collaboration
            ? [["Propositions", proposals.length], ["En attente", pending], ["Contributeurs", `${accepted} / ${mission.max_participants ?? "—"}`],
                ["Livraisons", deliveries.length]]
            : [["Propositions", proposals.length], ["En attente", pending], ["Livraisons", deliveries.length],
                ["Prestataire", mission.assignee?.display_name ?? "—"]];

    const tabs: { id: Tab; label: string }[] = [
        { id: "proposals", label: `Propositions reçues (${proposals.length})` },
        { id: "deliveries", label: `Livraisons (${deliveries.length})` },
        { id: "history", label: "Historique" },
    ];

    return (
        <OpportunitiesShell activeSection="missions">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Link href="/activites/annonces" className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-blue-700">
                        <ArrowLeft className="size-3.5" aria-hidden="true" /> Mes missions publiées
                    </Link>
                    <span className="text-slate-300">/</span>
                    <Link href={`/opportunites/missions/${mission.id}`} className="font-semibold text-blue-700 hover:underline">Voir la fiche publique</Link>
                </div>

                <section className="surface p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div>
                            <p className="text-xs text-slate-500">
                                <span className="font-semibold text-blue-700">Tableau de gestion de mission</span> · {mission.category_label} · {mission.mode_label}
                            </p>
                            <h1 className="mt-1.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">{mission.title}</h1>
                            <p className="mt-1 text-xs text-slate-500">{formatCompensation(mission)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${status.badge}`}>{status.label}</span>
                            {(mission.assignee || mission.contributors.length > 0) && (
                                <DiscussionButton kind="mission" target={mission.id} className="rounded-xl px-3 py-1.5 text-xs">Discussion</DiscussionButton>
                            )}
                            {(mission.status === "draft" || mission.status === "open") && (
                                <Link href={`/opportunites/missions/${mission.id}/modifier`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                                </Link>
                            )}
                            {["open", "in_progress"].includes(mission.status) && !awaitsResults(mission) && (
                                <button type="button" onClick={() => setCancelling(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
                                    <Ban className="size-3.5" aria-hidden="true" /> Annuler la mission
                                </button>
                            )}
                        </div>
                    </div>
                    <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
                        {stats.map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-xs text-slate-500">{label}</dt>
                                <dd className={`mt-1 truncate font-bold text-slate-900 ${typeof value === "number" ? "font-mono text-xl tabular-nums" : "pt-1 text-sm"}`}>{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {mission.status === "draft" && (
                        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                            Brouillon : publiez la mission (Modifier → Publier) pour {competition ? "ouvrir les inscriptions" : "recevoir des propositions"}.
                        </p>
                    )}
                    {!mission.can_decide && (
                        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                            {competition
                                ? "Vous participez à cette compétition : un autre gestionnaire la clôture et évalue les travaux. Vous ne voyez que le vôtre."
                                : "Vous avez répondu à cette mission : un autre gestionnaire choisit le prestataire et évalue le travail."}
                        </p>
                    )}
                    {mission.status === "in_review" && !competition && mission.can_decide && (
                        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
                            Une livraison attend votre réponse. La mission pourra être annulée ensuite.
                        </p>
                    )}
                    {collaboration && mission.can_decide && mission.status === "open" && (
                        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-blue-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-slate-700">
                                Retenez jusqu’à {mission.max_participants} contributeurs, puis lancez la collaboration : la mission passe « En cours »
                                et les contributeurs livrent ensemble.
                            </p>
                            <button type="button" disabled={starting || accepted === 0} onClick={start}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                                <Rocket className="size-3.5" aria-hidden="true" /> {starting ? "Lancement…" : `Lancer la collaboration (${accepted})`}
                            </button>
                        </div>
                    )}
                    {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}
                    {mission.status === "cancelled" && mission.cancel_reason && (
                        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-800"><span className="font-semibold">Annulée : </span>{mission.cancel_reason}</p>
                    )}
                </section>

                {competition ? <CompetitionManagement mission={mission} onChanged={refresh} /> : <>
                <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
                    <TabsList variant="primary" aria-label="Gestion de la mission" className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-semibold shadow-xs">
                        {tabs.map((t) => (
                            <TabsTrigger key={t.id} value={t.id}>{t.label}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                {tab === "proposals" && (
                    <section className="space-y-3">
                        {proposals.length === 0 ? (
                            <div className="surface p-8 text-center text-sm text-slate-500">
                                Aucune proposition pour le moment.{mission.status === "open" ? " Partagez la mission pour la faire connaître." : ""}
                            </div>
                        ) : proposals.map((p) => (
                            <ProposalCard key={p.id} proposal={p} mission={mission} highlighted={p.id === highlighted} onChanged={refresh} />
                        ))}
                    </section>
                )}

                {tab === "deliveries" && (
                    <section className="surface space-y-3 p-6">
                        {deliveries.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                {mission.assignee ? `${mission.assignee.display_name} n’a encore rien livré.`
                                    : collaboration && mission.status === "in_progress" ? "Les contributeurs n’ont encore rien livré."
                                        : "Retenez une proposition : le prestataire livrera ici son travail."}
                            </p>
                        ) : deliveries.map((d) => (
                            <DeliveryItem key={d.id} delivery={d}
                                actions={d.status === "submitted" && mission.status === "in_review" && mission.can_decide ? <ReviewForm delivery={d} onChanged={refresh} /> : null} />
                        ))}
                    </section>
                )}

                {tab === "history" && <section className="surface p-6"><MissionHistory missionId={mission.id} /></section>}
                </>}
            </div>

            {cancelling && <CancelDialog mission={mission} onClose={() => setCancelling(false)} onDone={refresh} />}
        </OpportunitiesShell>
    );
}

function ProposalCard({ proposal, mission, highlighted, onChanged }: {
    proposal: Proposal;
    mission: Mission;
    highlighted: boolean;
    onChanged: () => Promise<void>;
}) {
    const [mode, setMode] = useState<"accept" | "decline" | null>(null);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const author = proposal.author;
    const canDecide = proposal.status === "pending" && mission.status === "open" && mission.can_decide;

    const decide = async () => {
        setBusy(true);
        setError(null);
        try {
            if (mode === "accept") await acceptProposal(proposal.id, message.trim());
            else await declineProposal(proposal.id, message.trim());
            setMode(null);
            await onChanged();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <article id={`proposition-${proposal.id}`}
            className={`surface p-5 ${highlighted ? "ring-2 ring-blue-600" : ""} ${proposal.status === "accepted" ? "border-emerald-300" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <Link href={author.profile_url} className="flex min-w-0 items-center gap-3">
                    <ProfileAvatar name={author.display_name} src={author.avatar} size="md" />
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-900 hover:text-blue-700">{author.display_name}</span>
                        <span className="block truncate text-xs text-slate-500">{author.headline || author.experience_label}{author.location ? ` · ${author.location}` : ""}</span>
                    </span>
                </Link>
                <div className="text-right">
                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${PROPOSAL_BADGE[proposal.status]}`}>{proposal.status_label}</span>
                    <p className="mt-1 text-[11px] text-slate-500">Reçue le {formatDate(proposal.created_at)}</p>
                </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div><dt className="text-slate-500">Montant proposé</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">{proposal.amount != null ? formatAmount(proposal.amount, mission.currency) : "Selon l’annonce"}</dd></div>
                <div><dt className="text-slate-500">Délai</dt><dd className="font-semibold text-slate-900">{proposal.delay}</dd></div>
            </dl>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">{proposal.message}</p>
            {proposal.methodology && (
                <div className="mt-3">
                    <p className="text-xs font-semibold text-slate-900">Méthodologie</p>
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{proposal.methodology}</p>
                </div>
            )}
            {author.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {author.skills.slice(0, 8).map((s) => <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{s}</span>)}
                </div>
            )}
            {proposal.decided_at && (proposal.decided_by_name || proposal.decision_message) && (
                <p className="mt-3 text-xs text-slate-500">Réponse{proposal.decided_by_name ? ` de ${proposal.decided_by_name}` : ""} ({formatDateTime(proposal.decided_at)}){proposal.decision_message ? ` : ${proposal.decision_message}` : ""}</p>
            )}

            {canDecide && (mode ? (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-slate-800">
                        {mode === "accept" && mission.mode === "collaboration"
                            ? `Retenir ${author.display_name} comme contributeur. La mission reste ouverte jusqu’au lancement de la collaboration.`
                            : mode === "accept"
                            ? `Retenir ${author.display_name} : la mission passe « En cours » et les autres propositions en attente sont déclinées.`
                            : `Décliner la proposition de ${author.display_name}.`}
                    </p>
                    <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} aria-label="Message au proposant"
                        placeholder={mode === "accept" ? "Message au prestataire (prochaines étapes, contact…)" : "Message facultatif"}
                        className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-blue-600 focus:outline-none" />
                    {error && <p role="alert" className="flex items-center gap-1.5 text-xs text-red-600"><AlertCircle className="size-3.5" /> {error}</p>}
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setMode(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Annuler</button>
                        <button type="button" disabled={busy} onClick={decide}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60 ${mode === "accept" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-800 hover:bg-slate-900"}`}>
                            {busy ? "…" : mode === "accept" ? (mission.mode === "collaboration" ? "Confirmer" : "Confirmer l’attribution") : "Décliner"}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <button type="button" onClick={() => setMode("decline")} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <XCircle className="size-3.5" aria-hidden="true" /> Décliner
                    </button>
                    <button type="button" onClick={() => setMode("accept")} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" /> Retenir cette proposition
                    </button>
                </div>
            ))}
        </article>
    );
}

function ReviewForm({ delivery, onChanged }: { delivery: Delivery; onChanged: () => Promise<void> }) {
    const confirm = useConfirm();
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState<DeliveryDecision | null>(null);
    const [error, setError] = useState<string | null>(null);

    const review = async (decision: DeliveryDecision) => {
        if (decision === "changes" && comment.trim().length < 10) { setError("Expliquez les corrections attendues."); return; }
        if (decision === "accepted" && !(await confirm({ title: "Valider la livraison ?", description: "La mission sera marquée comme terminée.", confirmLabel: "Valider" }))) return;
        setBusy(decision);
        setError(null);
        try {
            await reviewDelivery(delivery.id, decision, comment.trim());
            await onChanged();
        } catch (err) {
            setError(firstError(err));
            setBusy(null);
        }
    };

    return (
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            <textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} aria-label="Votre retour"
                placeholder="Votre retour (obligatoire pour demander des corrections)"
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-blue-600 focus:outline-none" />
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
                <button type="button" disabled={busy !== null} onClick={() => review("changes")}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60">
                    {busy === "changes" ? "Envoi…" : "Demander des corrections"}
                </button>
                <button type="button" disabled={busy !== null} onClick={() => review("accepted")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" /> {busy === "accepted" ? "Validation…" : "Valider la livraison"}
                </button>
            </div>
        </div>
    );
}

function CancelDialog({ mission, onClose, onDone }: { mission: Mission; onClose: () => void; onDone: () => Promise<void> }) {
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async () => {
        if (reason.trim().length < 10) { setError("Expliquez la raison en 10 caractères au moins."); return; }
        setBusy(true);
        try {
            await cancelMission(mission.id, reason.trim());
            await onDone();
            onClose();
        } catch (err) {
            setError(firstError(err));
            setBusy(false);
        }
    };

    return (
        <Modal width="max-w-lg" onClose={onClose} title="Annuler la mission" subtitle={mission.title}>
            <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-600">
                    Les propositions en attente seront déclinées{mission.assignee ? ` et ${mission.assignee.display_name} sera prévenu·e` : ""}.
                    La raison est affichée sur la fiche. Cette action est définitive.
                </p>
                <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} aria-label="Raison de l’annulation"
                    placeholder="Ex : Le besoin a été couvert en interne."
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-blue-600 focus:outline-none" />
                {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Retour</button>
                    <button type="button" disabled={busy} onClick={submit} className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                        {busy ? "Annulation…" : "Annuler la mission"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

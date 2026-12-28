"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Lock, Trophy } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/features/opportunities/constants";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";

import { formatAmount, submissionsRunning } from "../constants";
import { participantsQuery, submissionsQuery, teamsQuery } from "../queries";
import { closeCompetition, evaluateSubmission, publishResults } from "../services/missions-service";
import type { Mission, Submission } from "../types";
import { SubmissionCard, TeamMembers, firstError } from "./Competition";
import { MissionHistory } from "./Delivery";

type Tab = "submissions" | "participants" | "teams" | "history";
const MAX_WINNERS = 10;

/** Gestion d'une compétition : soumissions (notes, classement), participants, équipes, historique. */
export function CompetitionManagement({ mission, onChanged }: { mission: Mission; onChanged: () => Promise<void> }) {
    const confirm = useConfirm();
    const highlighted = useSearchParams().get("soumission");
    const submissions = useQuery(submissionsQuery(mission.id)).data ?? [];
    const participants = useQuery(participantsQuery(mission.id)).data ?? [];
    const teamsAllowed = mission.participation_format !== "individual";
    const teams = useQuery({ ...teamsQuery(mission.id), enabled: teamsAllowed }).data ?? [];
    const [tab, setTab] = useState<Tab>("submissions");
    const [ranks, setRanks] = useState<Record<string, string>>({});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const reviewing = mission.status === "in_review" && mission.can_decide;
    const running = submissionsRunning(mission);
    const unevaluated = submissions.filter((s) => s.status === "submitted").length;
    const winners = Math.min(MAX_WINNERS, submissions.length);

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            await onChanged();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setBusy(false);
        }
    };

    const close = async () => {
        const ok = await confirm({
            title: "Clôturer la compétition ?",
            description: `Les ${submissions.length} soumission(s) passent en évaluation. Plus personne ne pourra soumettre ni modifier un travail, et la compétition ne pourra plus être annulée. Les participants seront prévenus.`,
            confirmLabel: "Clôturer",
        });
        if (ok) void run(() => closeCompetition(mission.id));
    };

    const publish = async () => {
        const ranking = Object.entries(ranks).filter(([, r]) => r).map(([submission, r]) => ({ submission, rank: Number(r) }))
            .sort((a, b) => a.rank - b.rank);
        if (!ranking.length) { setError("Classez au moins une soumission."); return; }
        if (ranking.some((entry, i) => entry.rank !== i + 1)) { setError("Les rangs doivent se suivre à partir de 1, sans doublon."); return; }
        if (!(await confirm({ title: `Publier le classement de ${ranking.length} gagnant(s) ?`, description: `${unevaluated ? `${unevaluated} soumission(s) sans évaluation resteront marquées « Non évalué ». ` : ""}La publication est définitive : la compétition se termine et tous les participants sont prévenus.`, confirmLabel: "Publier" }))) return;
        void run(() => publishResults(mission.id, ranking));
    };

    const tabs: { id: Tab; label: string }[] = [
        { id: "submissions", label: mission.can_decide ? `Soumissions (${submissions.length})` : "Ma soumission" },
        { id: "participants", label: `Participants (${participants.length})` },
        ...(teamsAllowed ? [{ id: "teams" as const, label: `Équipes (${teams.length})` }] : []),
        { id: "history", label: "Historique" },
    ];

    return (
        <>
            {mission.status === "open" && mission.can_decide && (
                <section className="surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-700">
                        {running
                            ? <>Les participants ont jusqu’au {formatDate(mission.delivery_deadline!)} inclus pour soumettre. Vous pourrez clôturer après cette date.</>
                            : submissions.length ? "Clôturez pour passer à l’évaluation : plus personne ne pourra soumettre." : "Vous pourrez clôturer dès qu’une soumission aura été déposée."}
                    </p>
                    <button type="button" disabled={busy || running || !submissions.length} onClick={close}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        <Lock className="size-3.5" aria-hidden="true" /> Clôturer et évaluer
                    </button>
                </section>
            )}
            {reviewing && (
                <section className="surface flex flex-col gap-3 border-l-4 border-amber-400 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-700">
                        Notez les soumissions puis attribuez un rang aux gagnants (jusqu’à {MAX_WINNERS}).
                        {mission.prizes.length > 0 && <> Les prix suivent le rang : {mission.prizes.map((p, i) => `${i + 1}. ${formatAmount(p.amount, mission.currency)}`).join(" · ")}.</>}
                    </p>
                    <button type="button" disabled={busy || !submissions.length} onClick={publish}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-60">
                        <Trophy className="size-3.5" aria-hidden="true" /> Publier les résultats
                    </button>
                </section>
            )}
            {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
                <TabsList variant="primary" aria-label="Gestion de la mission" className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-semibold shadow-xs">
                    {tabs.map((t) => (
                        <TabsTrigger key={t.id} value={t.id}>{t.label}</TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            {tab === "submissions" && (
                <section className="space-y-3">
                    {submissions.length === 0 ? (
                        <div className="surface p-8 text-center text-sm text-slate-500">Aucune soumission pour le moment.</div>
                    ) : submissions.map((s) => (
                        <div key={s.id} id={`soumission-${s.id}`} className={`surface p-1 ${s.id === highlighted ? "ring-2 ring-blue-600" : ""}`}>
                            <SubmissionCard submission={s} actions={reviewing && (
                                <Evaluation submission={s} rank={ranks[s.id] ?? ""} winners={winners}
                                    onRank={(rank) => setRanks((r) => ({ ...r, [s.id]: rank }))} onChanged={onChanged} />
                            )} />
                        </div>
                    ))}
                </section>
            )}

            {tab === "participants" && (
                <section className="surface p-6">
                    {participants.length === 0 ? <p className="text-sm text-slate-500">Aucun inscrit pour le moment.</p> : (
                        <ul className="divide-y divide-slate-100">
                            {participants.map((p) => (
                                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                                    <Link href={p.user.profile_url} className="flex min-w-0 items-center gap-3">
                                        <ProfileAvatar name={p.user.display_name} src={p.user.avatar} size="sm" />
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-700">{p.user.display_name}</span>
                                            <span className="block truncate text-xs text-slate-500">{p.user.headline || p.user.experience_label}</span>
                                        </span>
                                    </Link>
                                    <span className="shrink-0 text-right text-[11px] text-slate-500">
                                        {p.team_name ? <span className="block font-semibold text-slate-700">Équipe {p.team_name}</span> : <span className="block">Individuel</span>}
                                        Inscrit le {formatDate(p.created_at)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {tab === "teams" && (
                <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {teams.length === 0 ? <div className="surface p-8 text-center text-sm text-slate-500 md:col-span-2">Aucune équipe formée.</div>
                        : teams.map((t) => (
                            <article key={t.id} className="surface p-4">
                                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                                <p className="text-[11px] text-slate-500">{t.members_count}/{mission.max_team_size} membres{t.has_submission ? " · Travail soumis" : ""}</p>
                                {t.description && <p className="mt-1.5 text-xs text-slate-600">{t.description}</p>}
                                <TeamMembers team={t} />
                            </article>
                        ))}
                </section>
            )}

            {tab === "history" && <section className="surface p-6"><MissionHistory missionId={mission.id} /></section>}
        </>
    );
}

function Evaluation({ submission, rank, winners, onRank, onChanged }: {
    submission: Submission;
    rank: string;
    winners: number;
    onRank: (rank: string) => void;
    onChanged: () => Promise<void>;
}) {
    const [score, setScore] = useState(submission.score?.toString() ?? "");
    const [comment, setComment] = useState(submission.comment ?? "");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [seen, setSeen] = useState(submission.evaluated_at);
    const changed = !busy && submission.evaluated_at !== seen;

    const save = async () => {
        const value = score.trim() ? Number(score) : null;
        if (value !== null && (!Number.isInteger(value) || value < 0 || value > 100)) { setMessage("Une note entière entre 0 et 100."); return; }
        if (value === null && !comment.trim()) { setMessage("Donnez une note ou un commentaire."); return; }
        setBusy(true);
        setMessage(null);
        try {
            const saved = await evaluateSubmission(submission.id, value, comment.trim(), submission.evaluated_at ?? null);
            await onChanged();
            setSeen(saved.evaluated_at);
            setMessage("Évaluation enregistrée.");
        } catch (err) {
            setMessage(firstError(err));
            await onChanged();
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-[6rem_1fr_8rem_auto] sm:items-end">
            <label className="text-[11px] font-semibold text-slate-700">Note /100
                <input type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-blue-600 focus:outline-none" />
            </label>
            <label className="text-[11px] font-semibold text-slate-700">Commentaire (visible par le participant)
                <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={3000}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-blue-600 focus:outline-none" />
            </label>
            <label className="text-[11px] font-semibold text-slate-700">Rang
                <OptionSelect value={rank} onValueChange={(v) => onRank(v)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-blue-600 focus:outline-none">
                    <option value="">Non classé</option>
                    {Array.from({ length: winners }, (_, i) => <option key={i} value={i + 1}>{i + 1}{i ? "e" : "er"}</option>)}
                </OptionSelect>
            </label>
            <button type="button" disabled={busy} onClick={save}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                {busy ? "…" : "Enregistrer la note"}
            </button>
            {message && <p role="status" className="text-xs text-slate-600 sm:col-span-4">{message}</p>}
            {changed && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:col-span-4">
                    Entre-temps, {submission.evaluated_by_name || "un autre gestionnaire"} a évalué ce travail
                    {submission.score != null && ` : ${submission.score}/100`}{submission.comment && ` · ${submission.comment}`}. Votre saisie la remplacera.
                </p>
            )}
            {!changed && submission.evaluated_by_name && (
                <p className="text-[11px] text-slate-500 sm:col-span-4">Évalué par {submission.evaluated_by_name}</p>
            )}
        </div>
    );
}

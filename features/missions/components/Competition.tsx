"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown, FileText, Medal, Paperclip, Trophy, UserPlus, Users, X } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useLoginGuard } from "@/features/apis/components/shared";
import { MAX_ATTACHMENTS, formatDate, pdfProblem } from "@/features/opportunities/constants";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { SUBMISSION_BADGE, formatAmount } from "../constants";
import { missionKeys, submissionsQuery, teamsQuery } from "../queries";
import {
    createTeam, joinTeam, leaveTeam, sendSubmission, updateSubmission, withdrawSubmission,
} from "../services/missions-service";
import type { Mission, Submission, SubmissionInput, Team } from "../types";
import { DeliveryLinks } from "./Delivery";

const field = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";

/** Premier message d'erreur d'une réponse 400 (champ ou général). */
export function firstError(err: unknown): string {
    const body = isApiError(err) ? (err.data as Record<string, string[] | string> | string[] | null) : null;
    if (Array.isArray(body)) return String(body[0]);
    const value = body ? Object.values(body)[0] : undefined;
    return value ? String(Array.isArray(value) ? value[0] : value) : getErrorMessage(err);
}

function useRefresh(missionId: string) {
    const queryClient = useQueryClient();
    return () => Promise.all([
        queryClient.invalidateQueries({ queryKey: missionKeys.detail(missionId) }),
        queryClient.invalidateQueries({ queryKey: missionKeys.teams(missionId) }),
        queryClient.invalidateQueries({ queryKey: missionKeys.submissions(missionId) }),
        queryClient.invalidateQueries({ queryKey: missionKeys.myTeams() }),
        queryClient.invalidateQueries({ queryKey: missionKeys.lists() }),
    ]);
}

// --- Équipes ----------------------------------------------------------------------------------

export function TeamMembers({ team, action }: { team: Team; action?: (memberId: string) => ReactNode }) {
    return (
        <ul className="mt-3 flex flex-wrap gap-2">
            {team.members.map((m) => (
                <li key={m.id} className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-1 pr-3 text-xs">
                    <ProfileAvatar name={m.name} src={m.avatar} size="sm" />
                    <Link href={`/profile/${m.username}`} className="font-semibold text-slate-800 hover:text-blue-700">{m.name}</Link>
                    {m.is_leader && <Crown className="size-3.5 text-amber-500" aria-label="Chef d’équipe" />}
                    {action?.(m.id)}
                </li>
            ))}
        </ul>
    );
}

function TeamsSection({ mission }: { mission: Mission }) {
    const confirm = useConfirm();
    const requireLogin = useLoginGuard();
    const refresh = useRefresh(mission.id);
    const teams = useQuery(teamsQuery(mission.id)).data ?? [];
    const [creating, setCreating] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [open, setOpen] = useState(true);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const myTeam = mission.my_participation?.team ?? null;
    const canChange = mission.status === "open" && !mission.can_manage;
    const max = mission.max_team_size ?? 0;

    const run = async (key: string, action: () => Promise<unknown>) => {
        if (requireLogin()) return;
        setBusy(key);
        setError(null);
        try {
            await action();
            await refresh();
            return true;
        } catch (err) {
            setError(firstError(err));
            return false;
        } finally {
            setBusy(null);
        }
    };

    const create = async (e: FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) { setError("Donnez un nom à l’équipe."); return; }
        if (await run("create", () => createTeam(mission.id, { name: name.trim(), description: description.trim(), open_to_join: open }))) {
            setCreating(false);
            setName("");
            setDescription("");
        }
    };

    return (
        <section className="surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                        <Users className="size-4 text-blue-700" aria-hidden="true" /> Équipes ({teams.length})
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {mission.participation_format === "team" ? "Compétition en équipe" : "Seul ou en équipe"} · {max} membres au plus par équipe.
                        {" "}Gérez vos invitations dans <Link href="/activites/equipes" className="font-semibold text-blue-700 hover:underline">Mes équipes</Link>.
                    </p>
                </div>
                {canChange && !myTeam && !creating && (
                    <button type="button" onClick={() => { if (!requireLogin()) setCreating(true); }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                        <UserPlus className="size-3.5" aria-hidden="true" /> Créer une équipe
                    </button>
                )}
            </div>

            {creating && (
                <form onSubmit={create} className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-slate-700">Nom de l’équipe *
                        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Ex : Équipe Horizon" className={`${field} bg-white`} />
                    </label>
                    <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
                        <Checkbox checked={open} onCheckedChange={(checked) => setOpen(checked)} />
                        Ouverte : tout participant peut la rejoindre
                    </label>
                    <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">Présentation
                        <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500}
                            placeholder="Compétences recherchées, organisation…" className={`${field} bg-white`} />
                    </label>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <button type="button" onClick={() => setCreating(false)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">Annuler</button>
                        <button type="submit" disabled={busy === "create"} className="rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                            {busy === "create" ? "Création…" : "Créer l’équipe"}
                        </button>
                    </div>
                </form>
            )}
            {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}

            {teams.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Aucune équipe pour le moment.</p>
            ) : (
                <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {teams.map((team) => {
                        const full = team.members_count >= max;
                        return (
                            <li key={team.id} className={`rounded-xl border p-4 ${team.is_member ? "border-blue-300 bg-blue-50/40" : "border-slate-200"}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-900">{team.name}</p>
                                        <p className="text-[11px] text-slate-500">
                                            {team.members_count}/{max} membres · {team.open_to_join ? "Ouverte" : "Sur invitation"}
                                            {team.has_submission ? " · Travail soumis" : ""}
                                        </p>
                                    </div>
                                    {team.is_member ? (
                                        canChange && !team.has_submission && (
                                            <button type="button" disabled={busy === team.id}
                                                onClick={async () => { if (await confirm({ title: `Quitter l’équipe ${team.name} ?`, confirmLabel: "Quitter", destructive: true })) void run(team.id, () => leaveTeam(team.id)); }}
                                                className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-red-700">
                                                Quitter
                                            </button>
                                        )
                                    ) : canChange && team.open_to_join && !myTeam && !full && !team.has_submission && (
                                        <button type="button" disabled={busy === team.id} onClick={() => run(team.id, () => joinTeam(team.id))}
                                            className="shrink-0 rounded-lg bg-blue-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-800">
                                            Rejoindre
                                        </button>
                                    )}
                                </div>
                                {team.description && <p className="mt-1.5 text-xs text-slate-600">{team.description}</p>}
                                <TeamMembers team={team} />
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

// --- Soumission -------------------------------------------------------------------------------

function SubmissionForm({ mission, submission, onDone }: { mission: Mission; submission?: Submission; onDone: () => void }) {
    const refresh = useRefresh(mission.id);
    const inputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<SubmissionInput>({
        title: submission?.title ?? "", description: submission?.description ?? "",
        repository_url: submission?.repository_url ?? "", demo_url: submission?.demo_url ?? "",
        design_url: submission?.design_url ?? "", files: [], remove_files: [],
    });
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const set = (patch: Partial<SubmissionInput>) => setForm((f) => ({ ...f, ...patch }));
    const kept = (submission?.files ?? []).filter((f) => !form.remove_files?.includes(f.id));

    const addFiles = (list: FileList | null) => {
        const files = Array.from(list ?? []);
        const problem = files.map(pdfProblem).find(Boolean);
        if (problem) { setError(problem); return; }
        if (kept.length + form.files.length + files.length > MAX_ATTACHMENTS) { setError(`${MAX_ATTACHMENTS} fichiers au maximum.`); return; }
        setError(null);
        set({ files: [...form.files, ...files] });
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (form.title.trim().length < 3) { setError("Donnez un titre à votre soumission."); return; }
        if (form.description.trim().length < 30) { setError("Décrivez votre travail en 30 caractères au moins."); return; }
        if (!kept.length && !form.files.length && !form.repository_url && !form.demo_url && !form.design_url) {
            setError("Joignez un fichier PDF ou un lien (dépôt, démonstration, maquettes)."); return;
        }
        setBusy(true);
        setError(null);
        try {
            const data = { ...form, title: form.title.trim(), description: form.description.trim() };
            if (submission) await updateSubmission(submission.id, data);
            else await sendSubmission(mission.id, data);
            await refresh();
            onDone();
        } catch (err) {
            setError(firstError(err));
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
            <label className="block text-xs font-semibold text-slate-700">Titre *
                <input value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} className={`${field} bg-white`} />
            </label>
            <label className="block text-xs font-semibold text-slate-700">Description de votre travail *
                <textarea rows={5} value={form.description} onChange={(e) => set({ description: e.target.value })} maxLength={5000}
                    placeholder="Approche, fonctionnalités, instructions pour tester…" className={`${field} bg-white`} />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {([["repository_url", "Dépôt de code"], ["demo_url", "Démonstration"], ["design_url", "Maquettes"]] as const).map(([key, label]) => (
                    <label key={key} className="block text-xs font-semibold text-slate-700">{label}
                        <input type="url" value={form[key]} onChange={(e) => set({ [key]: e.target.value })} placeholder="https://…" className={`${field} bg-white`} />
                    </label>
                ))}
            </div>
            <div>
                <input ref={inputRef} type="file" multiple accept="application/pdf,.pdf" className="sr-only" aria-label="Joindre des fichiers PDF à la soumission"
                    onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                <button type="button" onClick={() => inputRef.current?.click()} disabled={kept.length + form.files.length >= MAX_ATTACHMENTS}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50">
                    <Paperclip className="size-3.5" aria-hidden="true" /> Joindre un PDF ({kept.length + form.files.length}/{MAX_ATTACHMENTS})
                </button>
                <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                    {kept.map((f) => (
                        <li key={f.id} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-slate-700">
                            <FileText className="size-3.5" aria-hidden="true" /> {f.name}
                            <button type="button" aria-label={`Retirer ${f.name}`} onClick={() => set({ remove_files: [...(form.remove_files ?? []), f.id] })}
                                className="text-slate-400 hover:text-red-700"><X className="size-3" /></button>
                        </li>
                    ))}
                    {form.files.map((f, i) => (
                        <li key={`${f.name}-${i}`} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-slate-700">
                            <FileText className="size-3.5" aria-hidden="true" /> {f.name}
                            <button type="button" aria-label={`Retirer ${f.name}`} onClick={() => set({ files: form.files.filter((_, j) => j !== i) })}
                                className="text-slate-400 hover:text-red-700"><X className="size-3" /></button>
                        </li>
                    ))}
                </ul>
            </div>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
                {submission && <button type="button" onClick={onDone} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">Annuler</button>}
                <button type="submit" disabled={busy} className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                    {busy ? "Envoi…" : submission ? "Enregistrer" : "Soumettre mon travail"}
                </button>
            </div>
        </form>
    );
}

export function SubmissionCard({ submission, actions, showScore = true }: { submission: Submission; actions?: ReactNode; showScore?: boolean }) {
    return (
        <article className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{submission.title}</p>
                    <p className="text-xs text-slate-500">
                        {submission.team_name ? `Équipe ${submission.team_name} · déposée par ` : ""}{submission.author_name} · {formatDate(submission.created_at)}
                    </p>
                    {submission.edited_at && submission.edited_by_name && (
                        <p className="text-xs text-slate-500">Modifiée par {submission.edited_by_name} · {formatDate(submission.edited_at)}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {submission.rank && <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900"><Medal className="size-3.5" /> {submission.rank}{submission.rank === 1 ? "er" : "e"}</span>}
                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${SUBMISSION_BADGE[submission.status]}`}>{submission.status_label}</span>
                </div>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{submission.description}</p>
            <DeliveryLinks links={submission} files={submission.files} />
            {showScore && (submission.score != null || submission.comment) && (
                <div className="mt-3 rounded-xl border-l-2 border-indigo-500 bg-indigo-50/60 px-3.5 py-2.5 text-sm">
                    {submission.score != null && <p className="text-[11px] font-semibold text-indigo-900">Note : <span className="font-mono">{submission.score}/100</span></p>}
                    {submission.comment && <p className="mt-0.5 whitespace-pre-line text-slate-800">{submission.comment}</p>}
                </div>
            )}
            {actions}
        </article>
    );
}

function MySubmission({ mission }: { mission: Mission }) {
    const confirm = useConfirm();
    const refresh = useRefresh(mission.id);
    const list = useQuery(submissionsQuery(mission.id)).data ?? [];
    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mine = list[0];
    const participation = mission.my_participation;
    const open = mission.status === "open";
    const needsTeam = mission.participation_format === "team" && !participation?.team;

    const withdraw = async () => {
        if (!mine || !(await confirm({ title: "Retirer la soumission ?", description: `${participation?.team ? "Toute l’équipe sera prévenue. " : ""}Vous pourrez en déposer une nouvelle avant la date limite.`, confirmLabel: "Retirer", destructive: true }))) return;
        setBusy(true);
        try {
            await withdrawSubmission(mine.id);
            await refresh();
        } catch (err) {
            setError(firstError(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="surface p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
                {participation?.team ? `Soumission de l’équipe ${participation.team.name}` : "Ma soumission"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
                {open ? `À déposer${mission.delivery_deadline ? ` avant le ${formatDate(mission.delivery_deadline)}` : " avant la clôture"} ; modifiable jusque-là${participation?.team ? " par tous les membres de l’équipe" : ""}.`
                    : mission.status === "in_review" ? "La compétition est en évaluation." : "Compétition terminée."}
            </p>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            {mine && !editing ? (
                <div className="mt-4">
                    <SubmissionCard submission={mine} actions={open && (
                        <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-3">
                            {mine.can_withdraw ? (
                                <button type="button" disabled={busy} onClick={withdraw} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700">Retirer</button>
                            ) : <p className="mr-auto self-center text-[11px] text-slate-500">Seul le chef d’équipe peut retirer ce travail.</p>}
                            <button type="button" onClick={() => setEditing(true)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Modifier</button>
                        </div>
                    )} />
                </div>
            ) : open && needsTeam ? (
                <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">Cette compétition se joue en équipe : créez ou rejoignez une équipe pour soumettre.</p>
            ) : open ? (
                <SubmissionForm mission={mission} submission={editing ? mine : undefined} onDone={() => setEditing(false)} />
            ) : (
                <p className="mt-4 text-sm text-slate-500">Aucune soumission déposée.</p>
            )}
        </section>
    );
}

/** Espace du participant d'une compétition (équipes et soumission) sur la fiche. */
export function CompetitionWorkspace({ mission }: { mission: Mission }) {
    const teamsAllowed = mission.participation_format !== "individual";
    return (
        <>
            {mission.my_participation && <MySubmission mission={mission} />}
            {teamsAllowed && mission.status !== "draft" && <TeamsSection mission={mission} />}
        </>
    );
}

/** Classement public d'une compétition terminée. */
export function Results({ mission }: { mission: Mission }) {
    const ref = useRef<HTMLElement>(null);
    const hasResults = mission.results.length > 0;
    // La fiche se charge après la navigation : le navigateur n'a pas pu suivre l'ancre (lien de notification).
    useEffect(() => {
        if (hasResults && window.location.hash === "#resultats") ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [hasResults]);
    if (!hasResults) return null;
    return (
        <section ref={ref} id="resultats" className="surface scroll-mt-24 p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Trophy className="size-4 text-amber-500" aria-hidden="true" /> Résultats
            </h2>
            <ol className="mt-4 space-y-2">
                {mission.results.map((r) => (
                    <li key={r.rank} className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${r.rank === 1 ? "bg-amber-50 ring-1 ring-amber-200" : "bg-slate-50"}`}>
                        <div className="flex min-w-0 items-center gap-3">
                            <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${r.rank === 1 ? "bg-amber-400 text-white" : "bg-white text-slate-700"}`}>{r.rank}</span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-900">{r.is_team ? `Équipe ${r.name}` : r.name}</p>
                                <p className="truncate text-xs text-slate-500">{r.title}</p>
                            </div>
                        </div>
                        {r.prize && (
                            <span className="shrink-0 text-right text-xs">
                                <span className="block font-semibold text-slate-700">{r.prize.title}</span>
                                <span className="font-mono font-bold text-slate-900">{formatAmount(r.prize.amount, mission.currency)}</span>
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    );
}


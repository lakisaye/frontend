"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, Mail, Plus, Send, Trash2, UserPlus, Users, X } from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Modal } from "@/features/opportunities/components/Modal";
import { formatDate } from "@/features/opportunities/constants";
import { refreshNotificationCounts } from "@/features/notifications";
import { useDebounced } from "@/features/opportunities/hooks";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { listMembers } from "@/features/social/services/social-service";

import { MISSION_STATUS } from "../constants";
import { missionKeys, missionsQuery, myInvitationsQuery, myTeamsQuery } from "../queries";
import {
    acceptInvitation, cancelInvitation, createTeam, declineInvitation, disbandTeam, inviteToTeam, leaveTeam,
    removeTeamMember, updateTeam,
} from "../services/missions-service";
import type { Team, TeamInvitation } from "../types";
import { TeamMembers, firstError } from "./Competition";

const field = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";

function useTeamActions() {
    const queryClient = useQueryClient();
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const run = async (key: string, action: () => Promise<unknown>) => {
        setBusy(key);
        setError(null);
        try {
            await action();
            await queryClient.invalidateQueries({ queryKey: missionKeys.all });
            refreshNotificationCounts();
            return true;
        } catch (err) {
            setError(firstError(err));
            return false;
        } finally {
            setBusy(null);
        }
    };
    return { busy, error, run };
}

/** Compteur de l'onglet « Mes équipes » (Mes activités). */
export function useTeamCount() {
    return useQuery(myTeamsQuery()).data?.length ?? 0;
}

/** Gestion des équipes de compétition (/opportunites/equipes) : mes équipes, invitations reçues et envoyées. */
export function TeamsWorkspace() {
    const [creating, setCreating] = useState(false);
    return (
        <OpportunitiesShell activeSection="missions">
            <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold text-blue-700">Compétitions en équipe</p>
                        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Gestion des équipes</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Créez une équipe pour une compétition, invitez des membres complémentaires et gérez vos invitations.
                            La soumission collective se dépose depuis la fiche de la compétition.
                        </p>
                    </div>
                    <button type="button" onClick={() => setCreating(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Créer une équipe
                    </button>
                </div>
                <TeamsPanel />
            </div>
            {creating && <CreateTeamDialog onClose={() => setCreating(false)} />}
        </OpportunitiesShell>
    );
}

/** Invitations et équipes : page Équipes et onglet « Mes équipes ». */
export function TeamsPanel() {
    const teamsQuery = useQuery(myTeamsQuery());
    const invitations = useQuery(myInvitationsQuery()).data;
    const teams = teamsQuery.data ?? [];
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = teams.find((t) => t.id === selectedId) ?? teams[0];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Invitations title="Invitations reçues" icon={<Mail className="size-4 text-blue-700" aria-hidden="true" />}
                    items={invitations?.received ?? []} received />
                <Invitations title="Invitations envoyées" icon={<Send className="size-4 text-slate-600" aria-hidden="true" />}
                    items={invitations?.sent ?? []} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                    <h2 className="font-display text-base font-bold text-slate-900">Mes équipes ({teams.length})</h2>
                    {teamsQuery.isLoading ? <div className="h-24 skeleton rounded-xl" /> : teams.length === 0 ? (
                        <div className="surface p-6 text-sm text-slate-600">
                            Vous ne faites partie d’aucune équipe.{" "}
                            <Link href="/opportunites/missions?mode=competition" className="font-semibold text-blue-700 hover:underline">Trouver une compétition</Link>
                        </div>
                    ) : teams.map((team) => (
                        <button key={team.id} type="button" onClick={() => setSelectedId(team.id)} aria-pressed={selected?.id === team.id}
                            className={`surface w-full p-4 text-left transition-colors ${selected?.id === team.id ? "ring-2 ring-blue-600" : "hover:bg-slate-50"}`}>
                            <div className="flex items-center justify-between gap-2">
                                <p className="truncate font-display text-sm font-bold text-slate-900">{team.name}</p>
                                <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">{team.members_count}/{team.mission.max_team_size}</span>
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs text-slate-600">Compétition : {team.mission.title}</p>
                            <p className="mt-1.5 text-[11px] font-semibold text-blue-700">
                                {team.is_leader ? "Vous êtes chef d’équipe" : "Vous êtes membre"}{team.has_submission ? " · Travail soumis" : ""}
                            </p>
                        </button>
                    ))}
                </div>
                <div className="lg:col-span-7">
                    {selected ? <TeamDetail key={selected.id} team={selected} /> : (
                        <div className="surface flex h-full min-h-40 flex-col items-center justify-center p-6 text-center text-sm text-slate-500">
                            <Users className="mb-2 size-6 text-slate-300" aria-hidden="true" />
                            Le détail de l’équipe sélectionnée s’affiche ici.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function Invitations({ title, icon, items, received = false }: { title: string; icon: ReactNode; items: TeamInvitation[]; received?: boolean }) {
    const { busy, error, run } = useTeamActions();
    return (
        <section className="surface p-5">
            <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">{icon} {title} ({items.length})</h2>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            <div className="mt-3 space-y-2.5">
                {items.length === 0 ? <p className="text-xs text-slate-500">{received ? "Aucune invitation reçue." : "Aucune invitation envoyée."}</p>
                    : items.map((inv) => (
                        <div key={inv.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-900">{received ? inv.team.name : `${inv.user.name} → ${inv.team.name}`}</p>
                                <p className="truncate text-[11px] text-slate-600">
                                    {received ? `Invité(e) par ${inv.invited_by_name}` : inv.user.headline || `@${inv.user.username}`} ·{" "}
                                    <Link href={`/opportunites/missions/${inv.team.mission.id}`} className="hover:text-blue-700">{inv.team.mission.title}</Link>
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(inv.created_at)}</p>
                            </div>
                            {received ? (
                                <div className="flex shrink-0 gap-1.5">
                                    <button type="button" disabled={busy !== null} onClick={() => run(inv.id, () => acceptInvitation(inv.id))}
                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                                        <Check className="size-3" aria-hidden="true" /> Accepter
                                    </button>
                                    <button type="button" disabled={busy !== null} onClick={() => run(inv.id, () => declineInvitation(inv.id))}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                                        <X className="size-3" aria-hidden="true" /> Refuser
                                    </button>
                                </div>
                            ) : (
                                <button type="button" disabled={busy !== null} onClick={() => run(inv.id, () => cancelInvitation(inv.id))}
                                    className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50">
                                    Annuler
                                </button>
                            )}
                        </div>
                    ))}
            </div>
        </section>
    );
}

/** Champ « Inviter un membre » : suggestions de l'annuaire au fil de la frappe. */
function MemberSearch({ value, onChange, exclude }: { value: string; onChange: (username: string) => void; exclude: string[] }) {
    const [open, setOpen] = useState(false);
    const search = useDebounced(value.trim().replace(/^@/, ""));
    const results = useQuery({
        queryKey: ["social", "members", "search", search],
        queryFn: ({ signal }) => listMembers({ search }, signal),
        enabled: search.length >= 2,
        staleTime: 30_000,
    }).data?.results.filter((m) => !exclude.includes(m.username)).slice(0, 6) ?? [];
    const show = open && search.length >= 2 && results.length > 0;

    return (
        <div className="relative flex-1">
            <label className="block text-xs font-semibold text-slate-700">Inviter un membre
                <input value={value} role="combobox" aria-expanded={show} aria-controls="team-member-suggestions" aria-autocomplete="list"
                    onChange={(e) => { onChange(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
                    onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder="Nom ou nom d’utilisateur" className={field} />
            </label>
            {show && (
                <ul id="team-member-suggestions" role="listbox"
                    className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    {results.map((m) => (
                        <li key={m.id} role="option" aria-selected={false}>
                            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(m.username); setOpen(false); }}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-50">
                                <ProfileAvatar name={m.display_name} src={m.avatar} size="sm" />
                                <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold text-slate-900">{m.display_name}</span>
                                    <span className="block truncate text-[11px] text-slate-500">@{m.username}{m.headline ? ` · ${m.headline}` : ""}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function TeamDetail({ team }: { team: Team }) {
    const confirm = useConfirm();
    const { busy, error, run } = useTeamActions();
    const [username, setUsername] = useState("");
    const [notice, setNotice] = useState<string | null>(null);
    const open = team.mission.status === "open";
    const editable = open && !team.has_submission;
    const status = MISSION_STATUS[team.mission.status];

    const invite = async (e: FormEvent) => {
        e.preventDefault();
        const name = username.trim().replace(/^@/, "");
        if (!name) return;
        setNotice(null);
        if (await run("invite", () => inviteToTeam(team.id, name))) {
            setUsername("");
            setNotice(`Invitation envoyée à @${name}.`);
        }
    };

    return (
        <section className="surface space-y-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-700">Détail de l’équipe</p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">{team.name}</h2>
                    {team.description && <p className="mt-1 text-xs text-slate-600">{team.description}</p>}
                </div>
                <Link href={`/opportunites/missions/${team.mission.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                    {team.has_submission || !open ? "Voir la compétition" : "Soumettre le travail"}
                </Link>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                <p className="font-semibold text-slate-900">{team.mission.title}</p>
                <p className="mt-0.5 text-slate-600">
                    <span className={`mr-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${status.badge}`}>{status.label}</span>
                    {team.mission.delivery_deadline ? `Remise avant le ${formatDate(team.mission.delivery_deadline)} · ` : ""}
                    {team.open_to_join ? "Ouverte aux participants" : "Sur invitation"}
                </p>
            </div>

            <div>
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Users className="size-3.5" aria-hidden="true" /> Membres ({team.members_count}/{team.mission.max_team_size})
                </h3>
                <TeamMembers team={team} action={(memberId) => team.is_leader && editable && !team.members.find((m) => m.id === memberId)?.is_leader && (
                    <button type="button" aria-label="Retirer ce membre" disabled={busy !== null}
                        onClick={async () => { if (await confirm({ title: "Retirer ce membre de l’équipe ?", confirmLabel: "Retirer", destructive: true })) void run(memberId, () => removeTeamMember(team.id, memberId)); }}
                        className="text-slate-400 hover:text-red-700"><X className="size-3" /></button>
                )} />
            </div>

            {team.is_leader && editable && (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                    <form onSubmit={invite} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                        <MemberSearch value={username} onChange={setUsername} exclude={team.members.map((m) => m.username)} />
                        <button type="submit" disabled={busy === "invite" || !username.trim()}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            <UserPlus className="size-3.5" aria-hidden="true" /> Inviter
                        </button>
                    </form>
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                        <input type="checkbox" checked={team.open_to_join} disabled={busy !== null}
                            onChange={(e) => run("open", () => updateTeam(team.id, { open_to_join: e.target.checked }))}
                            className="size-4 rounded border-slate-300 text-blue-700" />
                        Ouverte : les participants de la compétition peuvent la rejoindre sans invitation
                    </label>
                </div>
            )}
            {notice && <p className="text-xs text-emerald-700">{notice}</p>}
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

            {editable && (
                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                    <button type="button" disabled={busy !== null}
                        onClick={async () => { if (await confirm({ title: "Quitter l’équipe ?", description: team.is_leader && team.members_count > 1 ? "Le membre le plus ancien en deviendra le chef." : undefined, confirmLabel: "Quitter", destructive: true })) void run("leave", () => leaveTeam(team.id)); }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        Quitter l’équipe
                    </button>
                    {team.is_leader && (
                        <button type="button" disabled={busy !== null}
                            onClick={async () => { if (await confirm({ title: `Dissoudre l’équipe ${team.name} ?`, description: "Les membres restent inscrits à la compétition.", confirmLabel: "Dissoudre", destructive: true })) void run("disband", () => disbandTeam(team.id)); }}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700">
                            <Trash2 className="size-3.5" aria-hidden="true" /> Dissoudre
                        </button>
                    )}
                </div>
            )}
            {team.has_submission && <p className="text-[11px] text-slate-500"><Crown className="mr-1 inline size-3 text-amber-500" aria-hidden="true" />Travail soumis : la composition de l’équipe est figée.</p>}
        </section>
    );
}

function CreateTeamDialog({ onClose }: { onClose: () => void }) {
    const { busy, error, run } = useTeamActions();
    const competitions = useInfiniteQuery(missionsQuery({ mode: "competition" }));
    const options = (competitions.data?.pages.flatMap((p) => p.results) ?? [])
        .filter((m) => m.accepts_proposals && m.participation_format !== "individual" && !m.can_manage);
    const [missionId, setMissionId] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [open, setOpen] = useState(false);
    const [problem, setProblem] = useState<string | null>(null);
    const chosen = missionId || options[0]?.id || "";

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (!chosen) { setProblem("Choisissez une compétition."); return; }
        if (name.trim().length < 2) { setProblem("Donnez un nom à l’équipe."); return; }
        setProblem(null);
        if (await run("create", () => createTeam(chosen, { name: name.trim(), description: description.trim(), open_to_join: open }))) onClose();
    };

    return (
        <Modal title="Créer une équipe" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3">
                {competitions.isLoading ? <div className="h-10 skeleton rounded-xl" /> : options.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 px-3.5 py-3 text-xs text-slate-600">
                        Aucune compétition en équipe n’accepte d’inscriptions pour le moment.
                    </p>
                ) : (
                    <label className="block text-xs font-semibold text-slate-700">Compétition *
                        <OptionSelect value={chosen} onValueChange={(v) => setMissionId(v)} className={`${field} bg-white`}>
                            {options.map((m) => <option key={m.id} value={m.id}>{m.title} · {m.max_team_size} max</option>)}
                        </OptionSelect>
                    </label>
                )}
                <label className="block text-xs font-semibold text-slate-700">Nom de l’équipe *
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} />
                </label>
                <label className="block text-xs font-semibold text-slate-700">Présentation
                    <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500}
                        placeholder="Compétences recherchées, organisation…" className={field} />
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} className="size-4 rounded border-slate-300 text-blue-700" />
                    Ouverte : les participants peuvent la rejoindre sans invitation
                </label>
                <p className="text-[11px] text-slate-500">Vous serez inscrit à la compétition et deviendrez chef de l’équipe ; invitez ensuite vos coéquipiers.</p>
                {(problem || error) && <p role="alert" className="text-xs text-red-600">{problem ?? error}</p>}
                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Annuler</button>
                    <button type="submit" disabled={busy !== null || !options.length}
                        className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        {busy ? "Création…" : "Créer l’équipe"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

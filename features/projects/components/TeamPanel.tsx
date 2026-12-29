"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown, Handshake, MailPlus, X } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { useSession } from "@/features/auth/components/SessionProvider";
import { DiscussionButton } from "@/features/messaging/components/DiscussionButton";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { acceptInvitation, acceptTransfer, endTransfer, inviteMember, offerTransfer, removeMember } from "../services/projects-service";
import type { Project } from "../types";

/** Équipe du projet : co-équipiers, invitations (auteur), départ de l'équipe. */
export function TeamPanel({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const { user } = useSession();
    // Un co-équipier (pas l'auteur) peut quitter l'équipe.
    const myMembership = project.my_role === "member" ? project.team.find((m) => m.user.username === user?.username) : undefined;

    const invite = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        try {
            await inviteMember(project.slug, username.trim().replace(/^@/, ""));
            setUsername("");
            onChanged();
        } catch (err) {
            const fields = getFieldErrors(err);
            setError(fields.username ?? getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    const remove = async (memberId: string, leaving = false) => {
        try {
            await removeMember(memberId);
            if (leaving && project.visibility === "private") router.push("/projects");
            else onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const act = async (action: () => Promise<unknown>) => {
        setError(null);
        try {
            await action();
            onChanged();
        } catch (err) {
            setError(Object.values(getFieldErrors(err))[0] ?? getErrorMessage(err));
        }
    };
    // Archivé, le projet garde son équipe telle quelle : on peut seulement la quitter.
    const manages = project.is_owner && !project.is_archived;

    return (
        <section aria-label="Équipe du projet" className="surface p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900">Équipe ({project.team.length})</h2>
            <ul className="mt-3 space-y-2.5">
                {project.team.map((member) => (
                    <li key={member.id} className="flex items-center justify-between gap-2 text-xs">
                        <Link href={`/profile/${member.user.username}`} className="flex min-w-0 items-center gap-2.5">
                            <ProfileAvatar name={member.user.display_name} src={member.user.avatar} size="sm" />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-900">{member.user.display_name}</p>
                                <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                                    {member.role === "owner" && <Crown className="size-3 text-orange-500" aria-hidden="true" />}
                                    {member.role_label}
                                </p>
                            </div>
                        </Link>
                        {manages && member.role !== "owner" && (
                            <span className="flex shrink-0 items-center gap-1">
                                {!project.transfer_to && (
                                    <ConfirmButton onConfirm={() => void act(() => offerTransfer(project.slug, member.id))} confirmLabel="Lui proposer le projet ?"
                                        armedClassName="bg-blue-700 text-white hover:bg-blue-800"
                                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-700">
                                        <Handshake className="size-3.5" aria-label={`Transmettre le projet à ${member.user.display_name}`} />
                                    </ConfirmButton>
                                )}
                                <ConfirmButton onConfirm={() => void remove(member.id)} confirmLabel="Retirer ?"
                                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600">
                                    <X className="size-3.5" aria-label={`Retirer ${member.user.display_name} de l'équipe`} />
                                </ConfirmButton>
                            </span>
                        )}
                    </li>
                ))}
            </ul>
            {project.is_owner && project.transfer_to && (
                <p className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <span>Projet proposé à {project.transfer_to.display_name}, en attente de sa réponse.</span>
                    <button type="button" onClick={() => void act(() => endTransfer(project.slug))} className="shrink-0 font-semibold hover:underline">Annuler</button>
                </p>
            )}
            {project.my_role && project.team.length > 1 && (
                <DiscussionButton kind="project" target={project.id} className="mt-4 w-full rounded-lg px-3 py-2 text-xs">Discussion d&apos;équipe</DiscussionButton>
            )}

            {project.invited.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Invitations en attente</p>
                    <ul className="mt-2 space-y-2">
                        {project.invited.map((member) => (
                            <li key={member.id} className="flex items-center justify-between gap-2 text-xs">
                                <span className="truncate text-slate-700">@{member.user.username}</span>
                                {project.is_owner && (
                                    <button type="button" onClick={() => void remove(member.id)} className="font-medium text-slate-500 hover:text-red-600">
                                        Annuler
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {manages && (
                <form onSubmit={(e) => void invite(e)} aria-label="Inviter un co-équipier" className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@nom_utilisateur"
                        aria-label="Nom d'utilisateur à inviter"
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:bg-white focus:outline-none" />
                    <button type="submit" disabled={pending}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        <MailPlus className="size-3.5" aria-hidden="true" /> Inviter
                    </button>
                </form>
            )}

            {myMembership && (
                <div className="mt-4 border-t border-slate-100 pt-3 text-right">
                    <ConfirmButton onConfirm={() => void remove(myMembership.id, true)} confirmLabel="Confirmer le départ"
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:text-red-600">
                        Quitter l&apos;équipe
                    </ConfirmButton>
                </div>
            )}

            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
        </section>
    );
}

/** Bandeau du co-équipier à qui l'auteur propose le projet. */
export function TransferBanner({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const { user } = useSession();
    const [error, setError] = useState<string | null>(null);
    if (!project.transfer_to || project.transfer_to.username !== user?.username) return null;

    const answer = async (accept: boolean) => {
        try {
            await (accept ? acceptTransfer(project.slug) : endTransfer(project.slug));
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
            <p className="text-blue-900">
                <strong>{project.owner.display_name}</strong> vous propose de reprendre <strong>{project.name}</strong> :
                vous en deviendrez l&apos;auteur et déciderez de son équipe et de sa visibilité.
            </p>
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => void answer(false)} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Refuser
                </button>
                <button type="button" onClick={() => void answer(true)} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                    Reprendre le projet
                </button>
            </div>
            {error && <p role="alert" className="w-full text-xs text-red-600">{error}</p>}
        </div>
    );
}

/** Bandeau d'invitation à rejoindre l'équipe d'un projet. */
export function InvitationBanner({ project, onChanged }: { project: Project; onChanged: () => void }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const invitation = project.my_invitation;
    if (!invitation) return null;

    const answer = async (accept: boolean) => {
        try {
            if (accept) {
                await acceptInvitation(invitation.id);
                onChanged();
            } else {
                await removeMember(invitation.id);
                if (project.visibility === "private") router.push("/projects");
                else onChanged();
            }
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
            <p className="text-blue-900">
                <strong>{project.owner.display_name}</strong> vous invite à rejoindre l&apos;équipe de <strong>{project.name}</strong> :
                publier dans le journal, gérer les liens de test et les aperçus.
            </p>
            <div className="flex items-center gap-2">
                <button type="button" onClick={() => void answer(false)} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Refuser
                </button>
                <button type="button" onClick={() => void answer(true)} className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                    Rejoindre l&apos;équipe
                </button>
            </div>
            {error && <p role="alert" className="w-full text-xs text-red-600">{error}</p>}
        </div>
    );
}

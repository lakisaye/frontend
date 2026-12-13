"use client";

import { useState } from "react";
import Link from "next/link";
import { AtSign, Check, UserPlus, X } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { ReputationBadge } from "./Reputation";
import { inviteCollaborator, joinAsCollaborator, removeCollaborator } from "../services/qa-service";
import type { Collaborator, Question } from "../types";

/** Onglet « Collaborateurs » : se proposer avec un rôle, l'auteur identifie des membres. */
export function CollaboratorsPanel({ question, collaborators, onChange }: {
    question: Question;
    collaborators: Collaborator[];
    onChange: () => void;
}) {
    const { user } = useSession();
    const mine = collaborators.find((c) => c.user.username === user?.username);
    const canJoin = question.can_participate && !question.is_author && mine?.status !== "active";
    const [role, setRole] = useState("");
    const [username, setUsername] = useState("");
    const [inviteRole, setInviteRole] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const run = async (fn: () => Promise<unknown>) => {
        setPending(true);
        setError(null);
        try { await fn(); onChange(); } catch (err) {
            const fields = getFieldErrors(err);
            setError(fields.username ?? getErrorMessage(err));
        } finally { setPending(false); }
    };

    return (
        <div className="space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white">
                <ul className="divide-y divide-slate-100">
                    <li className="flex items-center justify-between gap-3 px-5 py-3">
                        <Link href={`/profile/${question.author.username}`} className="group flex items-center gap-3">
                            <ProfileAvatar name={question.author.display_name} src={question.author.avatar} />
                            <span className="text-sm">
                                <span className="block font-semibold text-slate-900 group-hover:text-blue-700">{question.author.display_name}</span>
                                <span className="block text-xs text-slate-500">Auteur de la question</span>
                            </span>
                        </Link>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">Auteur</span>
                    </li>
                    {collaborators.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3">
                            <Link href={`/profile/${c.user.username}`} className="group flex min-w-0 items-center gap-3">
                                <ProfileAvatar name={c.user.display_name} src={c.user.avatar} />
                                <span className="min-w-0 text-sm">
                                    <span className="flex items-center gap-1.5 truncate font-semibold text-slate-900 group-hover:text-blue-700">{c.user.display_name} <ReputationBadge reputation={c.user.reputation} /></span>
                                    <span className="block truncate text-xs text-slate-500">
                                        {c.role || "Contribution à la solution"}{c.invited_by ? ` · identifié par @${c.invited_by}` : ""}
                                    </span>
                                </span>
                            </Link>
                            <span className="flex shrink-0 items-center gap-2">
                                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${c.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                                    {c.status_label}
                                </span>
                                {c.can_remove && (
                                    <button type="button" disabled={pending} onClick={() => void run(() => removeCollaborator(c.id))}
                                        aria-label={c.user.username === user?.username ? "Me retirer" : `Retirer ${c.user.display_name}`}
                                        className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><X className="size-4" /></button>
                                )}
                            </span>
                        </li>
                    ))}
                </ul>
                {collaborators.length === 0 && (
                    <p className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">Aucun collaborateur pour l&apos;instant.</p>
                )}
            </section>

            {mine?.status === "invited" && (
                <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm">
                    <p className="text-slate-700">{question.author.display_name} vous a identifié{mine.role ? ` pour : ${mine.role}` : ""}.</p>
                    <span className="flex gap-2">
                        <button type="button" disabled={pending} onClick={() => void run(() => joinAsCollaborator(question.id))}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                            <Check className="size-3.5" aria-hidden="true" /> Confirmer
                        </button>
                        <button type="button" disabled={pending} onClick={() => void run(() => removeCollaborator(mine.id))}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Décliner</button>
                    </span>
                </section>
            )}

            {canJoin && mine?.status !== "invited" && (
                <form className="rounded-xl border border-slate-200 bg-white p-5" onSubmit={(e) => { e.preventDefault(); void run(() => joinAsCollaborator(question.id, role)); setRole(""); }}>
                    <h3 className="font-display text-sm font-semibold text-slate-900">Proposer mon aide</h3>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} aria-label="Votre rôle proposé"
                            placeholder="Votre rôle proposé (ex : Tests OpenAPI, Indexation SQL)…"
                            className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-600 focus:outline-none" />
                        <button type="submit" disabled={pending} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                            <UserPlus className="size-3.5" aria-hidden="true" /> Rejoindre comme collaborateur
                        </button>
                    </div>
                </form>
            )}

            {question.is_author && question.can_participate && (
                <form className="rounded-xl border border-slate-200 bg-white p-5" onSubmit={(e) => {
                    e.preventDefault();
                    void run(async () => { await inviteCollaborator(question.id, username.trim(), inviteRole); setUsername(""); setInviteRole(""); });
                }}>
                    <h3 className="font-display text-sm font-semibold text-slate-900">Identifier un membre</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Il verra l&apos;invitation sur cette question et pourra la confirmer.</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                        <label className="relative">
                            <span className="sr-only">Nom d&apos;utilisateur à identifier</span>
                            <AtSign className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="nom d'utilisateur"
                                className="h-9 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none" />
                        </label>
                        <input value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} placeholder="Rôle (facultatif)" aria-label="Rôle proposé au membre" maxLength={120}
                            className="h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-600 focus:outline-none" />
                        <button type="submit" disabled={pending || !username.trim()} className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50">Identifier</button>
                    </div>
                </form>
            )}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </div>
    );
}

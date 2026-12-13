"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, UserPlus, X } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { timeAgo } from "@/features/posts";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { canAdmin, ROLE_RANK, ROLES } from "../constants";
import {
    answerRequest, inviteMember, listMembers, listPendingRequests, removeMember, setMemberRole,
} from "../services/collectives-service";
import type { Collective, CollectiveMember, CollectiveRequest, CollectiveRole } from "../types";

/** Onglet « Membres » : annuaire du collectif ; outils d'administration pour les admins. */
export function MembersTab({ collective, onChange }: { collective: Collective; onChange: () => void }) {
    const { user } = useSession();
    const myRole = collective.viewer.role ?? null;
    const admin = canAdmin(myRole);
    const [members, setMembers] = useState<CollectiveMember[]>([]);
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);
    const [version, setVersion] = useState(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listMembers(collective.slug, page, controller.signal)
            .then((data) => { setMembers((list) => (page === 1 ? data.results : [...list, ...data.results])); setCount(data.count); })
            .catch((err: unknown) => { if (!isAbortError(err)) setError(getErrorMessage(err)); });
        return () => controller.abort();
    }, [collective.slug, page, version]);

    const refresh = () => { setPage(1); setVersion((v) => v + 1); onChange(); };
    const act = async (fn: () => Promise<unknown>) => {
        setError(null);
        try { await fn(); refresh(); } catch (err) { setError(getErrorMessage(err)); }
    };

    // Rôles que je peux attribuer : le créateur tout (dont transmission), un admin modérateur / membre.
    const assignable = (target: CollectiveMember): CollectiveRole[] => {
        if (!admin || target.role === "creator" || target.user.username === user?.username) return [];
        if (myRole === "creator") return ["admin", "moderator", "member", "creator"];
        return target.role === "admin" ? [] : ["moderator", "member"];
    };
    const removable = (target: CollectiveMember) =>
        admin && target.user.username !== user?.username && ROLE_RANK[target.role ?? "member"] > ROLE_RANK[myRole ?? "member"];

    return (
        <div className="space-y-5">
            {admin && !collective.is_archived && <AdminPanel slug={collective.slug} onChange={refresh} />}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <section className="rounded-xl border border-slate-200 bg-white">
                <h3 className="border-b border-slate-100 px-5 py-3 font-display text-sm font-semibold text-slate-900">
                    {count} membre{count > 1 ? "s" : ""}
                </h3>
                <ul className="divide-y divide-slate-100">
                    {members.map((member) => {
                        const roles = assignable(member);
                        const role = ROLES[member.role ?? "member"];
                        return (
                            <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                                <Link href={`/profile/${member.user.username}`} className="group flex min-w-0 items-center gap-3">
                                    <ProfileAvatar name={member.user.display_name} src={member.user.avatar} />
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700">{member.user.display_name}</span>
                                        <span className="block truncate text-xs text-slate-500">{member.user.headline || `@${member.user.username}`} · arrivé {timeAgo(member.joined_at)}</span>
                                    </span>
                                </Link>
                                <span className="flex items-center gap-2">
                                    {roles.length > 0 ? (
                                        <select value={member.role} aria-label={`Rôle de ${member.user.display_name}`}
                                            onChange={(e) => void act(() => setMemberRole(collective.slug, member.id, e.target.value as CollectiveRole))}
                                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs">
                                            <option value={member.role}>{role.label}</option>
                                            {roles.filter((r) => r !== member.role).map((r) => (
                                                <option key={r} value={r}>{r === "creator" ? "Transmettre le rôle de créateur" : ROLES[r].label}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${role.badge}`}>{role.label}</span>
                                    )}
                                    {removable(member) && (
                                        <button type="button" aria-label={`Retirer ${member.user.display_name}`}
                                            onClick={() => void act(() => removeMember(collective.slug, member.id))}
                                            className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><X className="size-4" /></button>
                                    )}
                                </span>
                            </li>
                        );
                    })}
                </ul>
                {members.length < count && (
                    <div className="border-t border-slate-100 p-3 text-center">
                        <button type="button" onClick={() => setPage((p) => p + 1)} className="text-xs font-semibold text-blue-700 hover:underline">Afficher plus</button>
                    </div>
                )}
            </section>
        </div>
    );
}

/** Invitations et demandes en attente (administrateurs). */
function AdminPanel({ slug, onChange }: { slug: string; onChange: () => void }) {
    const [requests, setRequests] = useState<CollectiveRequest[]>([]);
    const [username, setUsername] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState<string | null>(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        listPendingRequests(slug, controller.signal).then(setRequests).catch(() => undefined);
        return () => controller.abort();
    }, [slug, version]);

    const joinRequests = requests.filter((r) => r.kind === "request");
    const invitations = requests.filter((r) => r.kind === "invitation");
    const answer = async (id: string, action: "accept" | "decline" | "cancel") => {
        await answerRequest(id, action);
        setVersion((v) => v + 1);
        if (action === "accept") onChange();
    };

    return (
        <section aria-label="Administration des membres" className="rounded-xl border border-slate-200 bg-white p-5">
            <form className="flex flex-col gap-2 sm:flex-row" onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                setSent(null);
                try {
                    await inviteMember(slug, username.trim());
                    setSent(username.trim());
                    setUsername("");
                    setVersion((v) => v + 1);
                } catch (err) {
                    setError(getFieldErrors(err).username ?? getErrorMessage(err));
                }
            }}>
                <label className="relative flex-1">
                    <span className="sr-only">Nom d&apos;utilisateur à inviter</span>
                    <UserPlus className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Inviter par nom d'utilisateur"
                        className="h-9 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none" />
                </label>
                <button type="submit" disabled={!username.trim()} className="h-9 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Inviter</button>
            </form>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            {sent && <p role="status" className="mt-2 text-xs text-emerald-700">Invitation envoyée à @{sent}.</p>}

            {joinRequests.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-xs font-semibold text-slate-900">Demandes d&apos;adhésion ({joinRequests.length})</h4>
                    <ul className="mt-2 space-y-2">
                        {joinRequests.map((r) => (
                            <li key={r.id} className="flex items-start justify-between gap-3 rounded-lg bg-amber-50/60 p-3">
                                <span className="flex min-w-0 items-start gap-2.5">
                                    <ProfileAvatar name={r.user.display_name} src={r.user.avatar} size="sm" />
                                    <span className="min-w-0 text-xs">
                                        <Link href={`/profile/${r.user.username}`} className="font-semibold text-slate-900 hover:text-blue-700">{r.user.display_name}</Link>
                                        <span className="text-slate-500"> · {timeAgo(r.created_at)}</span>
                                        {r.message && <span className="mt-0.5 block text-slate-600">« {r.message} »</span>}
                                    </span>
                                </span>
                                <span className="flex shrink-0 gap-1.5">
                                    <button type="button" onClick={() => void answer(r.id, "accept")} aria-label={`Accepter ${r.user.display_name}`}
                                        className="rounded-md bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"><Check className="size-3.5" /></button>
                                    <button type="button" onClick={() => void answer(r.id, "decline")} aria-label={`Refuser ${r.user.display_name}`}
                                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"><X className="size-3.5" /></button>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {invitations.length > 0 && (
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Invitations en attente :</span>
                    {invitations.map((r) => (
                        <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5">
                            @{r.user.username}
                            <button type="button" onClick={() => void answer(r.id, "cancel")} aria-label={`Annuler l'invitation de ${r.user.username}`} className="hover:text-red-600">
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}
                </p>
            )}
        </section>
    );
}

"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Mail, UserPlus, X } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input, Select } from "@/components/forms/fields";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import {
    acceptRequest,
    cancelRequest,
    declineRequest,
    deleteOrganization,
    inviteMember,
} from "../services/organizations-service";
import { organizationRequestsQuery } from "../queries";
import type { MembershipRequest, Organization } from "../types";

const card = "rounded-xl border border-slate-200 bg-white p-5";

/** Onglet « Gestion » : inviter, traiter les demandes, zone sensible (gestionnaires uniquement). */
export function ManageTab({ organization, onChanged }: { organization: Organization; onChanged: () => void }) {
    const router = useRouter();
    const isOwner = organization.viewer.role === "owner";
    const queryClient = useQueryClient();
    const requestsQuery = useQuery(organizationRequestsQuery(organization.slug));
    const pending: MembershipRequest[] | null = requestsQuery.data ?? (requestsQuery.isError ? [] : null);
    const reloadRequests = () => void queryClient.invalidateQueries({ queryKey: organizationRequestsQuery(organization.slug).queryKey });
    const [error, setError] = useState<string | null>(null);
    const shownError = error ?? (requestsQuery.error ? getErrorMessage(requestsQuery.error) : null);
    const [busy, setBusy] = useState(false);

    const run = async (action: () => Promise<unknown>, refreshMembers = false) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            reloadRequests();
            if (refreshMembers) onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const requests = pending?.filter((r) => r.kind === "request") ?? [];
    const invitations = pending?.filter((r) => r.kind === "invitation") ?? [];

    return (
        <div className="space-y-5">
            {shownError && <ErrorBanner>{shownError}</ErrorBanner>}

            <InviteForm organization={organization} isOwner={isOwner} onInvited={reloadRequests} />

            <section aria-labelledby="requests-title" className={card}>
                <h2 id="requests-title" className="font-display text-base font-semibold text-slate-900">
                    Demandes d&apos;adhésion <span className="font-mono text-xs font-normal text-slate-400">{requests.length}</span>
                </h2>
                {pending === null ? (
                    <div className="mt-3 h-12 animate-pulse rounded-lg bg-slate-100" />
                ) : requests.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                        {organization.visibility === "private"
                            ? "Organisation privée : on la rejoint uniquement sur invitation."
                            : organization.accepts_requests ? "Aucune demande en attente." : "Les demandes sont désactivées : on rejoint sur invitation."}
                    </p>
                ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                        {requests.map((r) => (
                            <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                                <ProfileAvatar name={r.user.display_name} src={r.user.avatar} size="md" />
                                <div className="min-w-0 flex-1 text-sm">
                                    <Link href={`/profile/${r.user.username}`} className="font-semibold text-slate-900 hover:underline">{r.user.display_name}</Link>
                                    <span className="ml-2 font-mono text-xs text-slate-400">@{r.user.username}</span>
                                    {r.message && <p className="mt-0.5 text-xs text-slate-600">« {r.message} »</p>}
                                </div>
                                <div className="flex gap-2">
                                    <button type="button" disabled={busy} onClick={() => void run(() => declineRequest(r.id))}
                                        aria-label={`Refuser la demande de ${r.user.display_name}`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        <X className="size-3.5" /> Refuser
                                    </button>
                                    <button type="button" disabled={busy} onClick={() => void run(() => acceptRequest(r.id), true)}
                                        aria-label={`Accepter la demande de ${r.user.display_name}`}
                                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                                        <Check className="size-3.5" /> Accepter
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section aria-labelledby="invitations-title" className={card}>
                <h2 id="invitations-title" className="font-display text-base font-semibold text-slate-900">
                    Invitations envoyées <span className="font-mono text-xs font-normal text-slate-400">{invitations.length}</span>
                </h2>
                {invitations.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">Aucune invitation en attente de réponse.</p>
                ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                        {invitations.map((inv) => (
                            <li key={inv.id} className="flex items-center gap-3 py-3">
                                <Mail className="size-4 text-slate-400" aria-hidden="true" />
                                <div className="min-w-0 flex-1 text-sm">
                                    <span className="font-semibold text-slate-900">{inv.user.display_name}</span>
                                    <span className="ml-2 font-mono text-xs text-slate-400">@{inv.user.username}</span>
                                    <span className="ml-2 text-xs text-slate-500">· {inv.role_label}</span>
                                </div>
                                <button type="button" disabled={busy} onClick={() => void run(() => cancelRequest(inv.id))}
                                    aria-label={`Annuler l'invitation de ${inv.user.display_name}`}
                                    className="text-xs font-medium text-slate-500 hover:text-red-600 disabled:opacity-50">
                                    Annuler
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {isOwner && (
                <section aria-labelledby="danger-title" className="rounded-xl border border-red-200 bg-white p-5">
                    <h2 id="danger-title" className="font-display text-base font-semibold text-red-700">Zone sensible</h2>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-600">
                            Supprimer l&apos;organisation retire sa page, ses membres et ses invitations. Action définitive.
                        </p>
                        <ConfirmButton pending={busy} confirmLabel="Confirmer la suppression définitive"
                            onConfirm={() => {
                                setBusy(true);
                                deleteOrganization(organization.slug)
                                    .then(() => router.replace("/organizations"))
                                    .catch((err: unknown) => { setError(getErrorMessage(err)); setBusy(false); });
                            }}
                            className="shrink-0 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                            Supprimer l&apos;organisation
                        </ConfirmButton>
                    </div>
                </section>
            )}
        </div>
    );
}

function InviteForm({ organization, isOwner, onInvited }: { organization: Organization; isOwner: boolean; onInvited: () => void }) {
    const [username, setUsername] = useState("");
    const [role, setRole] = useState<"member" | "admin">("member");
    const [message, setMessage] = useState("");
    const [pending, setPending] = useState(false);
    const [fieldError, setFieldError] = useState<string | undefined>();
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState<string | null>(null);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const name = username.trim().replace(/^@/, "");
        if (!name) {
            setFieldError("Indiquez un nom d'utilisateur.");
            return;
        }
        setPending(true);
        setFieldError(undefined);
        setError(null);
        setSent(null);
        try {
            await inviteMember(organization.slug, { username: name, role, message: message.trim() });
            setSent(name);
            setUsername("");
            setMessage("");
            onInvited();
        } catch (err) {
            const fields = getFieldErrors(err);
            if (fields.username) setFieldError(fields.username);
            else setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <section aria-labelledby="invite-title" className={card}>
            <h2 id="invite-title" className="flex items-center gap-2 font-display text-base font-semibold text-slate-900">
                <UserPlus className="size-4 text-slate-500" aria-hidden="true" /> Inviter un membre
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">La personne recevra l&apos;invitation sur sa page Organisations et pourra l&apos;accepter.</p>
            <form onSubmit={(e) => void submit(e)} className="mt-4 space-y-3" noValidate>
                {error && <ErrorBanner>{error}</ErrorBanner>}
                {sent && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Invitation envoyée à @{sent}.</p>}
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                    <Input id="invite-username" label="Nom d'utilisateur" placeholder="ex. ada" autoComplete="off"
                        value={username} error={fieldError} onChange={(e) => setUsername(e.target.value)} />
                    <Select id="invite-role" label="Rôle" value={role} onChange={(e) => setRole(e.target.value as "member" | "admin")}>
                        <option value="member">Membre</option>
                        {isOwner && <option value="admin">Administrateur</option>}
                    </Select>
                </div>
                <Input id="invite-message" label="Message (facultatif)" maxLength={500} placeholder="Un mot d'accueil…"
                    value={message} onChange={(e) => setMessage(e.target.value)} />
                <div className="flex justify-end">
                    <button type="submit" disabled={pending}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                        Envoyer l&apos;invitation
                    </button>
                </div>
            </form>
        </section>
    );
}

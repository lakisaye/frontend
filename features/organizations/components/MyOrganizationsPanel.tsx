"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Lock, Mail, X } from "lucide-react";

import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { ROLE_LABELS } from "../constants";
import { acceptRequest, declineRequest, listMyInvitations, listMyMemberships } from "../services/organizations-service";
import type { MembershipRequest, MyMembership } from "../types";
import { OrganizationLogo } from "./OrganizationLogo";

/** « Mes organisations » + invitations reçues (membre connecté). */
export function MyOrganizationsPanel() {
    const [memberships, setMemberships] = useState<MyMembership[] | null>(null);
    const [invitations, setInvitations] = useState<MembershipRequest[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        Promise.all([listMyMemberships(controller.signal), listMyInvitations(controller.signal)])
            .then(([mine, invites]) => {
                setMemberships(mine);
                setInvitations(invites);
            })
            .catch((err: unknown) => {
                if (!isAbortError(err)) setError(getErrorMessage(err));
            });
        return () => controller.abort();
    }, [attempt]);

    const answer = async (invitation: MembershipRequest, accept: boolean) => {
        setBusy(invitation.id);
        setError(null);
        try {
            if (accept) await acceptRequest(invitation.id);
            else await declineRequest(invitation.id);
            setAttempt((n) => n + 1);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(null);
        }
    };

    if (memberships === null && !error) {
        return <div className="h-24 animate-pulse rounded-xl bg-slate-100" aria-label="Chargement de vos organisations" />;
    }

    return (
        <section aria-labelledby="my-orgs-title" className="space-y-3">
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {invitations.length > 0 && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                        <Mail className="size-4" aria-hidden="true" />
                        {invitations.length === 1 ? "Une invitation en attente" : `${invitations.length} invitations en attente`}
                    </h2>
                    <ul className="mt-3 space-y-2">
                        {invitations.map((inv) => (
                            <li key={inv.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 ring-1 ring-blue-100">
                                <OrganizationLogo name={inv.organization.name} src={inv.organization.logo} size="sm" />
                                <div className="min-w-0 flex-1 text-xs">
                                    <p className="text-slate-800">
                                        <Link href={`/organizations/${inv.organization.slug}`} className="font-semibold hover:underline">{inv.organization.name}</Link>
                                        {" "}vous invite comme <strong>{inv.role_label.toLowerCase()}</strong>
                                        {inv.invited_by && <span className="text-slate-500"> · par {inv.invited_by}</span>}
                                    </p>
                                    {inv.message && <p className="mt-0.5 truncate text-slate-500">« {inv.message} »</p>}
                                </div>
                                <div className="flex gap-2">
                                    <button type="button" disabled={busy === inv.id} onClick={() => void answer(inv, false)}
                                        aria-label={`Refuser l'invitation de ${inv.organization.name}`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        <X className="size-3.5" /> Refuser
                                    </button>
                                    <button type="button" disabled={busy === inv.id} onClick={() => void answer(inv, true)}
                                        aria-label={`Accepter l'invitation de ${inv.organization.name}`}
                                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                                        <Check className="size-3.5" /> Accepter
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {memberships && memberships.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h2 id="my-orgs-title" className="font-display text-sm font-semibold text-slate-900">Mes organisations</h2>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {memberships.map((m) => (
                            <li key={m.id}>
                                <Link href={`/organizations/${m.organization.slug}`}
                                    className="flex items-center gap-2 rounded-lg border border-slate-200 py-1.5 pr-3 pl-1.5 text-xs hover:border-blue-300 hover:bg-blue-50/40">
                                    <OrganizationLogo name={m.organization.name} src={m.organization.logo} size="sm" />
                                    <span>
                                        <span className="flex items-center gap-1 font-semibold text-slate-900">
                                            {m.organization.name}
                                            {m.organization.visibility === "private" && <Lock className="size-3 text-slate-400" aria-label="Privée" />}
                                        </span>
                                        <span className="block text-[11px] text-slate-500">{ROLE_LABELS[m.role ?? "member"]}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}

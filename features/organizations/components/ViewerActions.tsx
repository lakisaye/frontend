"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Clock, LogIn, LogOut, Pencil, UserPlus, X } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { Modal } from "@/components/forms/Modal";
import { ErrorBanner, FormActions, Textarea } from "@/components/forms/fields";
import { useSession } from "@/features/auth/components/SessionProvider";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";
import { getErrorMessage } from "@/lib/api/errors";

import { ROLE_LABELS } from "../constants";
import { acceptRequest, cancelRequest, declineRequest, leaveOrganization, requestToJoin } from "../services/organizations-service";
import type { Organization } from "../types";
import { FollowButton } from "./FollowButton";

const primary = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

/** Bouton(s) d'action selon la situation du visiteur : rejoindre, invitation, demande, membre. */
export function ViewerActions({ organization, onChanged, onEdit }: {
    organization: Organization;
    onChanged: () => void;
    onEdit: () => void;
}) {
    const { status } = useSession();
    const { viewer } = organization;
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [joinOpen, setJoinOpen] = useState(false);
    const [message, setMessage] = useState("");
    const canRequest = !organization.is_closed && organization.visibility !== "private" && organization.accepts_requests;

    const run = async (action: () => Promise<unknown>) => {
        setPending(true);
        setError(null);
        try {
            await action();
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    let content;
    if (status !== "authenticated") {
        content = canRequest ? (
            <Link href={`${LOGIN_ROUTE}?next=${encodeURIComponent(`/organizations/${organization.slug}`)}`} className={secondary}>
                <LogIn className="size-3.5" aria-hidden="true" /> Se connecter pour rejoindre
            </Link>
        ) : null;
    } else if (viewer.role) {
        content = (
            <>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <Check className="size-3.5" aria-hidden="true" /> {ROLE_LABELS[viewer.role]}
                </span>
                {viewer.can_manage && !organization.is_closed && (
                    <button type="button" onClick={onEdit} className={primary}>
                        <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                    </button>
                )}
                <ConfirmButton pending={pending} onConfirm={() => void run(() => leaveOrganization(organization.slug))}
                    confirmLabel="Confirmer le départ" className={secondary}>
                    <LogOut className="size-3.5" aria-hidden="true" /> Quitter
                </ConfirmButton>
            </>
        );
    } else if (viewer.pending_kind === "invitation" && viewer.pending_request_id) {
        const id = viewer.pending_request_id;
        content = (
            <>
                <button type="button" disabled={pending} onClick={() => void run(() => declineRequest(id))} className={secondary}>
                    <X className="size-3.5" aria-hidden="true" /> Refuser
                </button>
                <button type="button" disabled={pending} onClick={() => void run(() => acceptRequest(id))} className={primary}>
                    <Check className="size-3.5" aria-hidden="true" /> Accepter l&apos;invitation
                </button>
            </>
        );
    } else if (viewer.pending_kind === "request" && viewer.pending_request_id) {
        const id = viewer.pending_request_id;
        content = (
            <>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                    <Clock className="size-3.5" aria-hidden="true" /> Demande envoyée
                </span>
                <button type="button" disabled={pending} onClick={() => void run(() => cancelRequest(id))} className={secondary}>
                    Annuler la demande
                </button>
            </>
        );
    } else if (canRequest) {
        content = (
            <button type="button" onClick={() => setJoinOpen(true)} className={primary}>
                <UserPlus className="size-3.5" aria-hidden="true" /> Demander à rejoindre
            </button>
        );
    } else {
        content = <span className="text-xs text-slate-500">{organization.is_closed ? "Cette organisation est fermée" : "Sur invitation uniquement"}</span>;
    }

    return (
        <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex flex-wrap items-center gap-2">
                {!viewer.role && (!organization.is_closed || organization.is_followed) && <FollowButton organization={organization} />}
                {content}
            </div>
            {organization.open_jobs_count > 0 && (
                <Link href={`/opportunites/emplois?organization=${organization.slug}`} className="text-xs font-semibold text-blue-700 hover:underline">
                    {organization.open_jobs_count} offre{organization.open_jobs_count > 1 ? "s" : ""} d’emploi ouverte{organization.open_jobs_count > 1 ? "s" : ""}
                </Link>
            )}
            {error && <p role="alert" className="max-w-xs text-xs text-red-600">{error}</p>}

            <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title={`Rejoindre ${organization.name}`}
                description="Un administrateur examinera votre demande.">
                <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    void run(async () => {
                        await requestToJoin(organization.slug, message.trim());
                        setJoinOpen(false);
                        setMessage("");
                    });
                }}>
                    {error && <ErrorBanner>{error}</ErrorBanner>}
                    <Textarea id="join-message" label="Message (facultatif)" rows={4} maxLength={500}
                        placeholder="Présentez-vous en une ou deux phrases…" hint={`${message.length} / 500`}
                        value={message} onChange={(e) => setMessage(e.target.value)} />
                    <FormActions pending={pending} onCancel={() => setJoinOpen(false)} submitLabel="Envoyer la demande" />
                </form>
            </Modal>
        </div>
    );
}

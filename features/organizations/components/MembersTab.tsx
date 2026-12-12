"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { Modal } from "@/components/forms/Modal";
import { ErrorBanner, FormActions, Input, Select } from "@/components/forms/fields";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";

import { ROLE_LABELS } from "../constants";
import { removeMember, updateMember } from "../services/organizations-service";
import type { MemberRole, Membership, Organization } from "../types";

const ROLE_BADGE: Record<MemberRole, string> = {
    owner: "bg-violet-50 text-violet-700 ring-violet-200",
    admin: "bg-blue-50 text-blue-700 ring-blue-200",
    member: "bg-slate-50 text-slate-600 ring-slate-200",
};

export function RoleBadge({ role }: { role: MemberRole }) {
    return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${ROLE_BADGE[role]}`}>{ROLE_LABELS[role]}</span>;
}

/** Liste des membres ; édition du rôle / de la fonction selon les droits du visiteur. */
export function MembersTab({ organization, members, onChanged }: {
    organization: Organization;
    members: Membership[];
    onChanged: () => void;
}) {
    const { user } = useSession();
    const [editing, setEditing] = useState<Membership | null>(null);
    const { viewer } = organization;

    const canEdit = (m: Membership) => viewer.can_manage || m.user.username === user?.username;

    return (
        <section aria-labelledby="members-title" className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="members-title" className="font-display text-base font-semibold text-slate-900">
                Membres <span className="font-mono text-xs font-normal text-slate-400 tabular-nums">{members.length}</span>
            </h2>
            <ul className="mt-3 divide-y divide-slate-100">
                {members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 py-3">
                        <ProfileAvatar name={m.user.display_name} src={m.user.avatar} size="md" />
                        <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-2 text-sm">
                                <Link href={`/profile/${m.user.username}`} className="font-semibold text-slate-900 hover:underline">{m.user.display_name}</Link>
                                <span className="font-mono text-xs text-slate-400">@{m.user.username}</span>
                                <RoleBadge role={m.role ?? "member"} />
                            </p>
                            <p className="truncate text-xs text-slate-500">
                                {[m.title, m.user.headline].filter(Boolean).join(" · ") || " "}
                            </p>
                        </div>
                        {canEdit(m) && (
                            <button type="button" onClick={() => setEditing(m)} aria-label={`Gérer ${m.user.display_name}`}
                                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                                <Pencil className="size-4" />
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {editing && (
                <MemberDialog organization={organization} membership={editing} isSelf={editing.user.username === user?.username}
                    onClose={() => setEditing(null)} onChanged={() => { setEditing(null); onChanged(); }} />
            )}
        </section>
    );
}

function MemberDialog({ organization, membership, isSelf, onClose, onChanged }: {
    organization: Organization;
    membership: Membership;
    isSelf: boolean;
    onClose: () => void;
    onChanged: () => void;
}) {
    const viewerRole = organization.viewer.role;
    const isOwner = viewerRole === "owner";
    const [role, setRole] = useState<MemberRole>(membership.role ?? "member");
    const [title, setTitle] = useState(membership.title ?? "");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const canRemove = !isSelf && organization.viewer.can_manage && (membership.role === "member" || isOwner);

    const run = async (action: () => Promise<unknown>) => {
        setPending(true);
        setError(null);
        try {
            await action();
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
            setPending(false);
        }
    };

    const save = () => {
        const data: { role?: MemberRole; title?: string } = { title: title.trim() };
        if (isOwner && role !== membership.role) data.role = role;
        return run(() => updateMember(organization.slug, membership.id, data));
    };

    return (
        <Modal open onClose={onClose} title={membership.user.display_name} description={`@${membership.user.username} · ${organization.name}`}>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
                {error && <ErrorBanner>{error}</ErrorBanner>}
                <Input id="member-title" label="Fonction" maxLength={100} placeholder="Ex. CTO, Développeuse backend…"
                    value={title} onChange={(e) => setTitle(e.target.value)} />
                <Select id="member-role" label="Rôle" value={role} disabled={!isOwner}
                    hint={isOwner ? "Les administrateurs gèrent la page, les membres et les demandes." : "Seul un propriétaire peut changer les rôles."}
                    onChange={(e) => setRole(e.target.value as MemberRole)}>
                    {(Object.keys(ROLE_LABELS) as MemberRole[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </Select>
                <FormActions pending={pending} onCancel={onClose}
                    extra={canRemove ? (
                        <ConfirmButton pending={pending} confirmLabel="Confirmer le retrait"
                            onConfirm={() => void run(() => removeMember(organization.slug, membership.id))}
                            className="h-10 rounded-xl px-3 text-sm font-medium text-red-600 hover:bg-red-50">
                            Retirer de l&apos;organisation
                        </ConfirmButton>
                    ) : undefined} />
            </form>
        </Modal>
    );
}

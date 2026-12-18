"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, Clock, Lock, LogOut, UserPlus } from "lucide-react";

import { Hint } from "@/components/shared/Hint";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { COVER_TONES, joinLabel, monogram } from "../constants";
import { answerRequest, getCollective, joinCollective, leaveCollective } from "../services/collectives-service";
import type { Collective, CollectiveSummary, CollectiveUser, CoverTone } from "../types";

/** Pastille carrée du collectif : monogramme sur dégradé de sa couleur. */
export function CollectiveBadge({ name, tone, size = "md" }: { name: string; tone?: CoverTone; size?: "sm" | "md" | "lg" }) {
    const sizes = { sm: "size-8 text-[11px] rounded-lg", md: "size-11 text-sm rounded-xl", lg: "size-16 text-xl rounded-2xl" };
    return (
        <span aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br font-display font-bold text-white ${sizes[size]} ${COVER_TONES[tone ?? "blue"].badge}`}>
            {monogram(name)}
        </span>
    );
}

/** Pile d'avatars qui se chevauchent (membres, participants). */
export function FacePile({ users, total, label, size = "sm" }: {
    users: CollectiveUser[];
    total?: number;
    label?: string;
    size?: "sm" | "md";
}) {
    if (users.length === 0) return null;
    const extra = (total ?? users.length) - users.length;
    return (
        <span className="inline-flex items-center gap-2">
            <span className="flex -space-x-2">
                {users.map((user) => (
                    <Hint key={user.id} label={user.display_name}>
                        <Link href={`/profile/${user.username}`} aria-label={user.display_name} className="relative rounded-full ring-2 ring-white hover:z-10">
                            <ProfileAvatar name={user.display_name} src={user.avatar} size={size} />
                        </Link>
                    </Hint>
                ))}
                {extra > 0 && (
                    <span className={`relative inline-flex items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-600 ring-2 ring-white ${size === "md" ? "size-10 text-xs" : "size-8 text-[10px]"}`}>
                        +{extra > 99 ? "99" : extra}
                    </span>
                )}
            </span>
            {label && <span className="text-xs text-slate-500">{label}</span>}
        </span>
    );
}

/**
 * Bouton d'adhésion : rejoindre (ouvert), demander (approbation), accepter une invitation,
 * annuler sa demande, quitter (membre). Visiteur anonyme → connexion.
 */
export function JoinButton({ collective, onChange, size = "sm" }: {
    collective: Collective | CollectiveSummary;
    onChange: (collective: Collective) => void;
    size?: "sm" | "md";
}) {
    const { status } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hover, setHover] = useState(false);
    const viewer = collective.viewer;
    const role = viewer.role ?? null;
    const requestId = viewer.request_id ?? null;
    const sizing = size === "md" ? "px-4 py-2" : "px-3 py-1.5";

    const run = async (action: () => Promise<Collective | null>) => {
        if (status !== "authenticated") {
            router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`);
            return;
        }
        setPending(true);
        setError(null);
        try {
            const updated = await action();
            if (updated) onChange(updated);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    if (role === "creator") {
        return <span className={`inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 text-xs font-semibold text-orange-700 ${sizing}`}>Créateur</span>;
    }

    if (role) {
        return (
            <span className="inline-flex flex-col items-end gap-1">
                <button type="button" disabled={pending} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
                    onClick={() => void run(() => leaveCollective(collective.slug))}
                    aria-label={`Quitter ${collective.name}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-60 ${sizing} ${hover ? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-slate-50 text-slate-800"}`}>
                    {hover ? <LogOut className="size-3.5" aria-hidden="true" /> : <Check className="size-3.5 text-emerald-600" aria-hidden="true" />}
                    {hover ? "Quitter" : "Membre"}
                </button>
                {error && <span role="alert" className="max-w-56 text-right text-[11px] text-red-600">{error}</span>}
            </span>
        );
    }

    if (viewer.request === "request") {
        return (
            <span className="inline-flex flex-col items-end gap-1">
                <button type="button" disabled={pending || !requestId} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
                    onClick={() => requestId && void run(async () => {
                        await answerRequest(requestId, "cancel");
                        return getCollective(collective.slug);
                    })}
                    className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${sizing} ${hover ? "border-red-200 bg-red-50 text-red-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                    <Clock className="size-3.5" aria-hidden="true" /> {hover ? "Annuler la demande" : "Demande envoyée"}
                </button>
            </span>
        );
    }

    const locked = collective.join_mode === "invite" && viewer.request !== "invitation";
    return (
        <span className="inline-flex flex-col items-end gap-1">
            <button type="button" disabled={pending || locked}
                onClick={() => void run(async () => (await joinCollective(collective.slug)).collective)}
                className={`inline-flex items-center gap-1.5 rounded-lg bg-blue-700 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-800 disabled:opacity-60 ${sizing}`}>
                {locked ? <Lock className="size-3.5" aria-hidden="true" /> : <UserPlus className="size-3.5" aria-hidden="true" />}
                {locked ? "Sur invitation" : joinLabel(collective.join_mode ?? "open", { role, request: viewer.request })}
            </button>
            {error && <span role="alert" className="max-w-56 text-right text-[11px] text-red-600">{error}</span>}
        </span>
    );
}

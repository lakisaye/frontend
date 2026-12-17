"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing } from "lucide-react";

import { useLoginGuard } from "@/features/apis/components/shared";
import { getErrorMessage } from "@/lib/api/errors";

import { organizationKeys } from "../queries";
import { setOrganizationFollow } from "../services/organizations-service";

type Followable = { slug: string; name: string; is_followed: boolean };

/** Suivre une organisation : ses nouvelles offres d'emploi arrivent dans les notifications. */
export function FollowButton({ organization, compact = false }: { organization: Followable; compact?: boolean }) {
    const queryClient = useQueryClient();
    const requireLogin = useLoginGuard();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const followed = organization.is_followed;

    const toggle = async () => {
        if (requireLogin()) return;
        setPending(true);
        setError(null);
        try {
            await setOrganizationFollow(organization.slug, !followed);
            await queryClient.invalidateQueries({ queryKey: organizationKeys.all });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    const Icon = followed ? BellRing : Bell;
    return (
        <span className="inline-flex flex-col items-end">
            <button type="button" disabled={pending} onClick={toggle} aria-pressed={followed}
                title={followed ? "Vous êtes prévenu de ses nouvelles offres" : `Être prévenu des offres de ${organization.name}`}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors disabled:opacity-60 ${compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs"} ${followed
                    ? "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
                <Icon className="size-3.5" aria-hidden="true" /> {followed ? "Suivie" : "Suivre"}
            </button>
            {error && <span role="alert" className="mt-1 text-[11px] text-red-600">{error}</span>}
        </span>
    );
}

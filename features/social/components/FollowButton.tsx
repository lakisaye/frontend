"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, UserPlus } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { setFollowing } from "../services/social-service";
import type { SocialStats } from "../types";

/**
 * Bouton Suivre / Suivi (couleurs de la maquette : orange pour suivre, bleu une fois suivi).
 * Visiteur anonyme : renvoie vers la connexion puis revient sur la page.
 */
export function FollowButton({ username, following, onChange, size = "sm", className = "" }: {
    username: string;
    following: boolean;
    onChange?: (stats: SocialStats) => void;
    size?: "sm" | "md";
    className?: string;
}) {
    const { status } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [current, setCurrent] = useState(following);
    const [syncedWith, setSyncedWith] = useState(following);
    const [busy, setBusy] = useState(false);
    const [hover, setHover] = useState(false);

    // Resynchronise si la valeur fournie change (ex. liste rechargée).
    if (syncedWith !== following) {
        setSyncedWith(following);
        setCurrent(following);
    }

    const toggle = async () => {
        if (status !== "authenticated") {
            router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`);
            return;
        }
        const next = !current;
        setCurrent(next);
        setBusy(true);
        try {
            // Appel hors de `onChange?.(…)` : un appel optionnel n'évaluerait pas son argument sans `onChange`.
            const stats = await setFollowing(username, next);
            onChange?.(stats);
        } catch {
            setCurrent(!next);
        } finally {
            setBusy(false);
        }
    };

    const sizing = size === "md" ? "px-4 py-2 text-xs" : "px-2.5 py-1 text-xs";
    const label = current ? (hover ? "Ne plus suivre" : "Suivi") : "Suivre";
    return (
        <button type="button" onClick={() => void toggle()} disabled={busy} aria-pressed={current}
            aria-label={current ? `Ne plus suivre ${username}` : `Suivre ${username}`}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-60 ${sizing} ${
                current
                    ? "border border-blue-200 bg-blue-50 text-blue-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    : "border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
            } ${className}`}>
            {current ? <Check className="size-3.5" aria-hidden="true" /> : <UserPlus className="size-3.5" aria-hidden="true" />}
            {label}
        </button>
    );
}

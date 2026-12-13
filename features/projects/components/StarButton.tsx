"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Star } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { projectHref } from "../constants";
import { setProjectFollow, setStar } from "../services/projects-service";

interface Toggleable { slug: string; starred: boolean; following: boolean; stars_count: number }

function useLoginGuard(slug: string) {
    const router = useRouter();
    const { status } = useSession();
    return () => {
        if (status === "authenticated") return false;
        router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(projectHref(slug))}`);
        return true;
    };
}

/** Étoile d'un projet, mise à jour optimiste (annulée si le serveur refuse). */
export function StarButton({ project, onChange, banner = false }: {
    project: Toggleable;
    onChange: (next: Pick<Toggleable, "starred" | "stars_count">) => void;
    banner?: boolean;
}) {
    const [pending, setPending] = useState(false);
    const requireLogin = useLoginGuard(project.slug);

    const toggle = async () => {
        if (requireLogin()) return;
        const on = !project.starred;
        onChange({ starred: on, stars_count: project.stars_count + (on ? 1 : -1) });
        setPending(true);
        try {
            const result = await setStar(project.slug, on);
            onChange({ starred: Boolean(result.starred), stars_count: result.stars_count ?? 0 });
        } catch {
            onChange({ starred: project.starred, stars_count: project.stars_count });
        } finally {
            setPending(false);
        }
    };

    const style = banner
        ? project.starred ? "rounded-lg bg-orange-500 px-3.5 py-2 text-white" : "rounded-lg bg-white/15 px-3.5 py-2 text-white hover:bg-white/25"
        : project.starred ? "rounded-md border border-orange-200 bg-orange-50 px-2 py-1 font-semibold text-orange-700" : "rounded-md border border-slate-200 px-2 py-1 text-slate-600 hover:bg-slate-50";
    return (
        <button type="button" disabled={pending} onClick={() => void toggle()} aria-pressed={project.starred}
            aria-label={`${project.starred ? "Retirer l'étoile" : "Ajouter une étoile"} (${project.stars_count})`}
            className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tabular-nums transition-colors disabled:opacity-70 ${style}`}>
            <Star className={`size-3.5 ${banner ? "" : "text-orange-500"} ${project.starred ? "fill-current" : ""}`} aria-hidden="true" />
            <span>{project.stars_count}</span>
        </button>
    );
}

/** Suivre un projet : son journal rejoint mon fil « Abonnements ». */
export function FollowProjectButton({ project, onChange }: {
    project: Toggleable;
    onChange: (next: Pick<Toggleable, "following">) => void;
}) {
    const [pending, setPending] = useState(false);
    const requireLogin = useLoginGuard(project.slug);

    const toggle = async () => {
        if (requireLogin()) return;
        const on = !project.following;
        onChange({ following: on });
        setPending(true);
        try {
            const result = await setProjectFollow(project.slug, on);
            onChange({ following: Boolean(result.following) });
        } catch {
            onChange({ following: project.following });
        } finally {
            setPending(false);
        }
    };

    return (
        <button type="button" disabled={pending} onClick={() => void toggle()} aria-pressed={project.following}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-70 ${project.following ? "bg-white text-slate-900" : "bg-white/15 text-white hover:bg-white/25"}`}>
            <Bell className="size-3.5" aria-hidden="true" />
            {project.following ? "Projet suivi" : "Suivre le projet"}
        </button>
    );
}

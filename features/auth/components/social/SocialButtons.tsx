"use client";

import { useEffect, useState, type ReactNode } from "react";

import { GitHubLogo } from "@/components/githubLogo";
import { GoogleLogo } from "@/components/googleLogo";
import { Spinner } from "@/components/ui/spinner";

import { listProviders, redirectToProvider, type Provider } from "../../services/security-service";

const LOGOS: Record<string, ReactNode> = {
    google: <GoogleLogo size={20} />,
    github: <GitHubLogo size={20} />,
};

/**
 * Boutons « Continuer avec Google / GitHub ». Rien n'est affiché tant qu'aucun fournisseur
 * n'est configuré côté serveur (identifiants OAuth dans l'environnement).
 * `before` / `after` : séparateurs affichés seulement s'il y a des boutons.
 */
export function SocialButtons({ before, after }: { before?: ReactNode; after?: ReactNode }) {
    const [providers, setProviders] = useState<Provider[]>([]);
    const [leaving, setLeaving] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listProviders(controller.signal).then(setProviders, () => undefined);
        return () => controller.abort();
    }, []);

    if (providers.length === 0) return null;

    const start = (provider: string) => {
        setLeaving(provider);
        const next = new URLSearchParams(window.location.search).get("next");
        const callback = `/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`;
        redirectToProvider(provider, "login", callback).catch(() => setLeaving(null));
    };

    return (
        <>
            {before}
            <div className={`grid gap-2.5 ${providers.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {providers.map((provider) => (
                    <button key={provider.id} type="button" onClick={() => start(provider.id)} disabled={leaving !== null}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60">
                        {leaving === provider.id ? <Spinner /> : LOGOS[provider.id]}
                        <span>{provider.name}</span>
                    </button>
                ))}
            </div>
            {after}
        </>
    );
}

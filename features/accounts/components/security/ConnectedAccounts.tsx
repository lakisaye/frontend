"use client";

import { useEffect, useState, type ReactNode } from "react";

import { GitHubLogo } from "@/components/githubLogo";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { GoogleLogo } from "@/components/googleLogo";
import {
    disconnectProvider, listProviderAccounts, listProviders, redirectToProvider,
    type Provider, type ProviderAccount,
} from "@/features/auth/services/security-service";
import { splitAllauthErrors } from "@/features/auth/lib/allauth-errors";
import { getErrorMessage } from "@/lib/api/errors";

import { FormMessage } from "../form-ui";
import { useSensitiveAction } from "./useSensitiveAction";

const LOGOS: Record<string, ReactNode> = { google: <GoogleLogo size={20} />, github: <GitHubLogo size={20} /> };

/**
 * Comptes Google / GitHub liés : connexion en un clic avec eux. Jamais rattachés
 * automatiquement par l'e-mail : on les lie ici, une fois connecté. Le serveur refuse
 * de retirer le dernier moyen de connexion (pas de mot de passe, aucun autre compte lié).
 */
export function ConnectedAccounts() {
    const confirm = useConfirm();
    const { run, prompt } = useSensitiveAction();
    const [providers, setProviders] = useState<Provider[] | null>(null);
    const [accounts, setAccounts] = useState<ProviderAccount[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        Promise.all([listProviders(controller.signal), listProviderAccounts(controller.signal)]).then(([p, a]) => {
            setProviders(p);
            setAccounts(a);
        }, (err) => {
            if (!controller.signal.aborted) {
                setProviders([]);
                setError(getErrorMessage(err));
            }
        });
        // Retour de Google / GitHub après une liaison refusée (?error=…).
        const params = new URLSearchParams(window.location.search);
        if (params.get("error")) {
            queueMicrotask(() => setError("La liaison n'a pas abouti. Ce compte est peut-être déjà lié à un autre membre."));
        }
        return () => controller.abort();
    }, []);

    if (providers === null || (providers.length === 0 && accounts.length === 0 && !error)) {
        return providers === null ? <div className="h-16 skeleton rounded-xl" /> : (
            <p className="text-sm text-slate-500">La connexion avec Google ou GitHub n&apos;est pas encore disponible.</p>
        );
    }

    async function connect(provider: string) {
        setError(null);
        setBusy(provider);
        try {
            await redirectToProvider(provider, "connect", "/settings/connections");
        } catch (err) {
            setBusy(null);
            setError(getErrorMessage(err));
        }
    }

    async function disconnect(account: ProviderAccount) {
        if (!(await confirm({ title: `Retirer la connexion ${account.provider.name} ?`, description: `Vous ne pourrez plus vous connecter avec ${account.display}.`, confirmLabel: "Retirer", destructive: true }))) return;
        setError(null);
        setBusy(account.uid);
        try {
            const done = await run(async () => { await disconnectProvider(account); return true; });
            if (done) setAccounts(await listProviderAccounts());
        } catch (err) {
            setError(splitAllauthErrors(err, [] as const).formError ?? getErrorMessage(err));
        } finally {
            setBusy(null);
        }
    }

    const ids = new Set([...(providers ?? []).map((p) => p.id), ...accounts.map((a) => a.provider.id)]);

    return (
        <div className="space-y-3">
            {error && <FormMessage type="error">{error}</FormMessage>}
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {[...ids].map((id) => {
                    const linked = accounts.filter((a) => a.provider.id === id);
                    const name = providers?.find((p) => p.id === id)?.name ?? linked[0]?.provider.name ?? id;
                    const available = providers?.some((p) => p.id === id);
                    return (
                        <li key={id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                            <span className="flex items-center gap-3">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-slate-50">{LOGOS[id]}</span>
                                <span>
                                    <span className="block text-sm font-semibold text-slate-900">{name}</span>
                                    <span className="block text-xs text-slate-500">
                                        {linked.length ? linked.map((a) => a.display).join(", ") : "Non lié"}
                                    </span>
                                </span>
                            </span>
                            <span className="flex gap-2 sm:ml-auto">
                                {linked.map((a) => (
                                    <button key={a.uid} type="button" onClick={() => disconnect(a)} disabled={busy !== null}
                                        className="h-9 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                                        {busy === a.uid ? "Retrait…" : "Retirer"}
                                    </button>
                                ))}
                                {!linked.length && available && (
                                    <button type="button" onClick={() => connect(id)} disabled={busy !== null}
                                        className="h-9 rounded-xl bg-blue-700 px-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                                        {busy === id ? "Redirection…" : "Lier"}
                                    </button>
                                )}
                            </span>
                        </li>
                    );
                })}
            </ul>
            {prompt}
        </div>
    );
}

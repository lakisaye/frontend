'use client';

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';

import { homeAfterLogin } from '../../lib/after-login';
import { forgetSavedLogin, listSavedLogins, loginWithSavedLogin, type SavedLogin } from '../../services/saved-logins-service';
import { navigateTo } from '../authHelpers';

/**
 * « Connexions récentes » (colonne gauche de la page de connexion) : les comptes
 * enregistrés sur cet appareil, ouverts d'un clic (façon Facebook).
 * Rien n'est affiché s'il n'y en a aucun.
 */
export function SavedLoginTiles() {
    const [accounts, setAccounts] = useState<SavedLogin[]>([]);
    const [opening, setOpening] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listSavedLogins(controller.signal).then(setAccounts, () => undefined);
        return () => controller.abort();
    }, []);

    if (accounts.length === 0) return null;

    async function open(account: SavedLogin) {
        setError(null);
        setOpening(account.id);
        try {
            const result = await loginWithSavedLogin(account.id);
            const next = new URLSearchParams(window.location.search).get('next');
            // Double authentification : l'appareil remplace le mot de passe, pas le code.
            if (result.mfa_required) {
                navigateTo(`/verify-2fa${next ? `?next=${encodeURIComponent(next)}` : ''}`);
                return;
            }
            // Rechargement complet : la nouvelle session repart d'un état propre.
            navigateTo(await homeAfterLogin(next));
        } catch (err) {
            setOpening(null);
            if (isApiError(err) && err.status === 404) {
                setAccounts((list) => list.filter((item) => item.id !== account.id));
                setError(`${account.display_name} n'est plus enregistré sur cet appareil (mot de passe modifié ?). Connectez-vous avec votre mot de passe.`);
                return;
            }
            setError(getErrorMessage(err));
        }
    }

    async function forget(account: SavedLogin) {
        setError(null);
        setAccounts((list) => list.filter((item) => item.id !== account.id));
        try {
            await forgetSavedLogin(account.id);
        } catch (err) {
            if (!(isApiError(err) && err.status === 404)) {
                setAccounts((list) => [...list, account]);
                setError(getErrorMessage(err));
            }
        }
    }

    return (
        <section aria-labelledby="recent-logins-title" className="mt-6">
            <h2 id="recent-logins-title" className="text-base font-semibold text-slate-900">Connexions récentes</h2>
            <p className="mt-0.5 text-sm text-slate-600">Cliquez sur votre photo ou ajoutez un compte.</p>

            {error && (
                <Alert variant="destructive" className="mt-3">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <ul className="mt-4 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-3">
                {accounts.map((account) => (
                    <li key={account.id} className="relative">
                        <button
                            type="button"
                            onClick={() => void open(account)}
                            disabled={opening !== null}
                            aria-label={`Se connecter en tant que ${account.display_name}`}
                            className="group flex w-full flex-col items-center gap-2.5 rounded-2xl bg-white px-2 pb-3.5 pt-5 text-center shadow-sm ring-1 ring-slate-200/70 transition hover:shadow-md hover:ring-blue-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/40 disabled:cursor-wait disabled:opacity-70"
                        >
                            <span className="relative">
                                <ProfileAvatar name={account.display_name} src={account.avatar} size="xl" />
                                {opening === account.id && (
                                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
                                        <Spinner />
                                    </span>
                                )}
                            </span>
                            <span className="w-full min-w-0">
                                <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                                    {account.display_name}
                                </span>
                                <span className="block truncate text-xs text-slate-500">@{account.username}</span>
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => void forget(account)}
                            disabled={opening !== null}
                            aria-label={`Retirer ${account.display_name} de cet appareil`}
                            title="Retirer de cet appareil"
                            className="absolute right-1.5 top-1.5 inline-flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
                        >
                            <X className="size-3.5" aria-hidden="true" />
                        </button>
                    </li>
                ))}
                <li>
                    {/* Ajouter un compte : renvoie vers le formulaire (colonne de droite). */}
                    <button
                        type="button"
                        onClick={() => document.getElementById('username')?.focus()}
                        className="group flex h-full w-full flex-col items-center justify-center gap-2.5 rounded-2xl bg-white px-2 pb-3.5 pt-5 text-center shadow-sm ring-1 ring-slate-200/70 transition hover:shadow-md hover:ring-blue-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/40"
                    >
                        <span className="inline-flex size-20 items-center justify-center rounded-full bg-slate-100 text-blue-600 transition group-hover:bg-blue-50">
                            <Plus className="size-8" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-semibold text-blue-700">Ajouter un compte</span>
                    </button>
                </li>
            </ul>
        </section>
    );
}

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, MousePointerClick, ShieldAlert } from 'lucide-react';

import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage } from '@/lib/api/errors';
import { DEFAULT_AUTHENTICATED_ROUTE, safeNextPath } from '@/lib/auth/redirect';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';
import { getMyProfile } from '@/features/profiles/services/profiles-service';

import { declineSaveLogin } from '../../lib/after-login';
import { saveCurrentLogin } from '../../services/saved-logins-service';
import { navigateTo } from '../authHelpers';
import { useSession } from '../SessionProvider';

/**
 * Juste après une connexion par mot de passe : « Enregistrer vos informations de connexion ? »
 * Enregistrer = se reconnecter en un clic sur cet appareil, depuis la page de connexion
 * ou le menu de changement de compte.
 */
export function SaveLoginPrompt() {
    const { user } = useSession();
    const params = useSearchParams();
    const destination = safeNextPath(params.get('next')) ?? DEFAULT_AUTHENTICATED_ROUTE;
    const [avatar, setAvatar] = useState<string | null>(null);
    const [busy, setBusy] = useState<'save' | 'skip' | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        getMyProfile(controller.signal).then((profile) => setAvatar(profile.avatar ?? null), () => undefined);
        return () => controller.abort();
    }, []);

    const name = user?.display || user?.username || '';

    async function save() {
        setError(null);
        setBusy('save');
        try {
            await saveCurrentLogin();
            navigateTo(destination);
        } catch (err) {
            setError(getErrorMessage(err));
            setBusy(null);
        }
    }

    function skip() {
        setBusy('skip');
        if (user) declineSaveLogin(user.username);
        navigateTo(destination);
    }

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="flex justify-center">
                {user ? (
                    <ProfileAvatar name={name} src={avatar} size="xl" className="ring-4 ring-blue-50" />
                ) : (
                    <Skeleton className="size-20 rounded-full" />
                )}
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
                Enregistrer vos informations de connexion ?
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                La prochaine fois, connectez-vous {name && <>en tant que <strong className="text-slate-900">{name}</strong> </>}
                d&apos;un simple clic sur cet appareil, sans saisir votre mot de passe.
            </p>

            <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-sm text-slate-600">
                <li className="flex gap-2.5">
                    <MousePointerClick className="mt-0.5 size-4 shrink-0 text-blue-600" aria-hidden="true" />
                    Votre profil apparaîtra dans les connexions récentes.
                </li>
                <li className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    Passez d&apos;un compte enregistré à l&apos;autre depuis le menu de votre profil.
                </li>
                <li className="flex gap-2.5">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
                    À réserver à un appareil personnel : toute personne utilisant ce navigateur pourra ouvrir votre compte.
                </li>
            </ul>

            {error && (
                <Alert variant="destructive" className="mt-5 text-left">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="mt-6 grid gap-2.5">
                <Button variant="auth" onClick={() => void save()} disabled={busy !== null || !user}>
                    {busy === 'save' && <Spinner />}
                    Enregistrer
                </Button>
                <button
                    type="button"
                    onClick={skip}
                    disabled={busy !== null}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60"
                >
                    {busy === 'skip' && <Spinner />}
                    Pas maintenant
                </button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
                Vous pourrez retirer cet appareil à tout moment dans Paramètres › Appareils enregistrés.
            </p>
        </div>
    );
}

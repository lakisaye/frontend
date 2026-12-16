'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookmarkPlus, ChevronDown, CircleUserRound, UserPlus } from 'lucide-react';

import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';

import { forgetSavedLogin, listSavedLogins, loginWithSavedLogin, saveCurrentLogin, type SavedLogin } from '../../services/saved-logins-service';
import { navigateTo } from '../authHelpers';
import { useSession } from '../SessionProvider';

/** Nombre d'autres comptes visibles avant « Voir tous les profils ». */
const PREVIEW = 1;

/**
 * Carte du haut du menu profil : mon profil, les autres comptes enregistrés sur cet
 * appareil (bascule en un clic) et « Voir tous les profils » (tous les comptes,
 * « Enregistrer ce compte », « Ajouter un compte »). Chargée à l'ouverture du menu.
 */
export function AccountSwitcher({ name, avatar }: { name: string; avatar?: string | null }) {
    const { logout } = useSession();
    const [accounts, setAccounts] = useState<SavedLogin[] | null>(null);
    const [switching, setSwitching] = useState<string | null>(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        listSavedLogins(controller.signal).then(setAccounts, () => setAccounts([]));
        return () => controller.abort();
    }, []);

    const others = (accounts ?? []).filter((account) => !account.is_current);
    const currentSaved = (accounts ?? []).some((account) => account.is_current);
    const shown = expanded ? others : others.slice(0, PREVIEW);

    async function switchTo(account: SavedLogin) {
        setSwitching(account.id);
        try {
            const result = await loginWithSavedLogin(account.id);
            // Rechargement complet : aucune donnée de l'ancien compte ne reste à l'écran.
            // Double authentification activée sur ce compte : son code d'abord.
            navigateTo(result.mfa_required ? '/verify-2fa' : '/home');
        } catch {
            // Enregistrement expiré (mot de passe changé…) : on le retire et on passe par la connexion.
            await forgetSavedLogin(account.id).catch(() => undefined);
            await logout();
        }
    }

    async function saveThisAccount() {
        const saved = await saveCurrentLogin().catch(() => null);
        if (saved) setAccounts((list) => [saved, ...(list ?? []).filter((item) => !item.is_current)]);
    }

    const row = 'gap-3 rounded-lg px-2 py-2 text-[15px] font-semibold text-slate-900 focus:bg-slate-100';

    return (
        <div className="rounded-xl bg-white p-1.5 shadow-[0_2px_12px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/70">
            <DropdownMenuItem className={row} render={<Link href="/profile" />}>
                <ProfileAvatar name={name} src={avatar} size="md" />
                <span className="min-w-0 flex-1 truncate">{name}</span>
            </DropdownMenuItem>

            {accounts === null && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500" role="status">
                    <Spinner /> Chargement des comptes…
                </div>
            )}

            {shown.map((account) => (
                <div key={account.id}>
                    <div className="mx-2 my-1 h-px bg-slate-200" aria-hidden="true" />
                    <DropdownMenuItem
                        className={row}
                        disabled={switching !== null}
                        closeOnClick={false}
                        onClick={() => void switchTo(account)}
                        aria-label={`Basculer vers ${account.display_name}`}
                    >
                        <ProfileAvatar name={account.display_name} src={account.avatar} size="md" />
                        <span className="min-w-0 flex-1">
                            <span className="block truncate">{account.display_name}</span>
                            <span className="block truncate text-xs font-normal text-slate-500">@{account.username}</span>
                        </span>
                        {switching === account.id && <Spinner />}
                    </DropdownMenuItem>
                </div>
            ))}

            {expanded && (
                <>
                    <div className="mx-2 my-1 h-px bg-slate-200" aria-hidden="true" />
                    {accounts !== null && !currentSaved && (
                        <DropdownMenuItem className="gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-800 focus:bg-slate-100"
                            onClick={() => void saveThisAccount()} closeOnClick={false}>
                            <span className="flex size-9 items-center justify-center rounded-full bg-slate-100"><BookmarkPlus className="size-[18px]" /></span>
                            Enregistrer ce compte sur cet appareil
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-800 focus:bg-slate-100"
                        disabled={switching !== null} onClick={() => void logout()}>
                        <span className="flex size-9 items-center justify-center rounded-full bg-slate-100"><UserPlus className="size-[18px]" /></span>
                        Ajouter un compte
                    </DropdownMenuItem>
                </>
            )}

            <div className="mx-2 my-1 h-px bg-slate-200" aria-hidden="true" />
            <DropdownMenuItem
                closeOnClick={false}
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                className="mx-1 mt-1.5 mb-1 justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 focus:bg-slate-200"
            >
                {expanded ? <ChevronDown className="size-[18px] rotate-180" /> : <CircleUserRound className="size-[18px]" />}
                {expanded ? 'Réduire' : 'Voir tous les profils'}
            </DropdownMenuItem>
        </div>
    );
}

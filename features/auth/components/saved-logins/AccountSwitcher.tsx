'use client';

import { useEffect, useState } from 'react';
import { BookmarkPlus, UserPlus } from 'lucide-react';

import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';

import { forgetSavedLogin, listSavedLogins, loginWithSavedLogin, saveCurrentLogin, type SavedLogin } from '../../services/saved-logins-service';
import { navigateTo } from '../authHelpers';
import { useSession } from '../SessionProvider';

/**
 * Section « Changer de compte » du menu profil : les autres comptes enregistrés sur
 * cet appareil (bascule en un clic), « Enregistrer ce compte » et « Ajouter un compte ».
 * Chargée à l'ouverture du menu.
 */
export function AccountSwitcher() {
    const { logout } = useSession();
    const [accounts, setAccounts] = useState<SavedLogin[] | null>(null);
    const [switching, setSwitching] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        listSavedLogins(controller.signal).then(setAccounts, () => setAccounts([]));
        return () => controller.abort();
    }, []);

    const others = (accounts ?? []).filter((account) => !account.is_current);
    const currentSaved = (accounts ?? []).some((account) => account.is_current);

    async function switchTo(account: SavedLogin) {
        setSwitching(account.id);
        try {
            await loginWithSavedLogin(account.id);
            // Rechargement complet : aucune donnée de l'ancien compte ne reste à l'écran.
            navigateTo('/home');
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

    return (
        <>
            <DropdownMenuGroup>
                <DropdownMenuLabel>Changer de compte</DropdownMenuLabel>
                {accounts === null && (
                    <div className="flex items-center gap-2 px-2 py-2 text-xs text-slate-500" role="status">
                        <Spinner /> Chargement…
                    </div>
                )}
                {others.map((account) => (
                    <DropdownMenuItem
                        key={account.id}
                        className="py-1.5"
                        disabled={switching !== null}
                        closeOnClick={false}
                        onClick={() => void switchTo(account)}
                    >
                        <ProfileAvatar name={account.display_name} src={account.avatar} size="sm" />
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-900">{account.display_name}</span>
                            <span className="block truncate text-xs text-slate-500">@{account.username}</span>
                        </span>
                        {switching === account.id && <Spinner />}
                    </DropdownMenuItem>
                ))}
                {accounts !== null && !currentSaved && (
                    <DropdownMenuItem className="py-2" onClick={() => void saveThisAccount()}>
                        <BookmarkPlus />
                        Enregistrer ce compte sur cet appareil
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem className="py-2" disabled={switching !== null} onClick={() => void logout()}>
                    <UserPlus />
                    Ajouter un compte
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
        </>
    );
}

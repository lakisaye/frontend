'use client';

import { useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Airplay, ChevronDown, ChevronRight, Gavel, LogOut, Settings, ShieldCheck } from 'lucide-react';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { meQuery } from '@/features/accounts/queries';
import { AccountSwitcher } from '@/features/auth/components/saved-logins/AccountSwitcher';
import { useSession } from '@/features/auth/components/SessionProvider';
import { summaryQuery } from '@/features/moderation/queries';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';
import { profileQuery } from '@/features/profiles/queries';

type Icon = ComponentType<{ className?: string }>;

const ITEMS: { label: string; href: string; icon: Icon; more?: boolean }[] = [
    { label: 'Mes activités', href: '/activites', icon: Airplay },
    { label: 'Paramètres et confidentialité', href: '/settings', icon: Settings, more: true },
    { label: 'Sécurité et mot de passe', href: '/settings/security', icon: ShieldCheck },
];

const itemClass = 'gap-3 rounded-lg px-2 py-1.5 text-[15px] font-medium text-slate-900 focus:bg-slate-100';

/** Pastille ronde grise qui porte l'icône d'une entrée du menu. */
function IconChip({ icon: Icon }: { icon: Icon }) {
    return (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-900">
            <Icon className="size-5" />
        </span>
    );
}

/**
 * Menu du compte (avatar en haut à droite) : carte des profils, réglages et
 * raccourcis personnels, déconnexion, liens légaux.
 */
export function ProfileMenu() {
    const { user, logout } = useSession();
    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    // Mon profil est déjà en cache dès qu'une page l'a chargé : la photo s'affiche sans requête de plus.
    const { data: profile } = useQuery({ ...profileQuery(), enabled: Boolean(user), staleTime: 5 * 60_000 });

    // Entrée « Modération » : lue à l'ouverture du menu, pour l'équipe seulement.
    const { data: me } = useQuery({ ...meQuery(), enabled: Boolean(user) && open, staleTime: 5 * 60_000 });
    const { data: queue } = useQuery({ ...summaryQuery(), enabled: Boolean(me?.is_staff) && open });
    const waiting = (queue?.open ?? 0) + (queue?.appeals ?? 0);

    const name = user?.display || user?.username || '';
    const avatar = profile?.avatar ?? null;

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger
                aria-label="Menu du profil"
                className="group relative my-auto shrink-0 rounded-full outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
                <ProfileAvatar name={name} src={avatar} size="md"
                    className={`transition-[filter,box-shadow] group-hover:brightness-95 ${open ? 'ring-2 ring-blue-700/30' : ''}`} />
                <span aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full bg-slate-200 text-slate-800 ring-2 ring-white">
                    <ChevronDown className={`size-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                </span>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" sideOffset={8}
                className="w-[360px] max-w-[calc(100vw-1rem)] rounded-xl bg-white p-3 shadow-[0_12px_28px_rgba(15,23,42,0.18),0_2px_4px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80">
                <AccountSwitcher name={name} avatar={avatar} />

                <div className="mt-3 space-y-0.5">
                    {ITEMS.map((item) => (
                        <DropdownMenuItem key={item.href} className={itemClass} render={<Link href={item.href} />}>
                            <IconChip icon={item.icon} />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.more && <ChevronRight className="size-5 text-slate-500" />}
                        </DropdownMenuItem>
                    ))}
                    {me?.is_staff && (
                        <DropdownMenuItem className={itemClass} render={<Link href="/moderation" />}>
                            <IconChip icon={Gavel} />
                            <span className="min-w-0 flex-1 truncate">Modération</span>
                            {waiting > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{waiting}</span>}
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className={itemClass} disabled={loggingOut} onClick={() => void handleLogout()}>
                        <IconChip icon={LogOut} />
                        <span className="flex-1">{loggingOut ? 'Déconnexion…' : 'Se déconnecter'}</span>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

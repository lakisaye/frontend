'use client';

import { useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ChevronDown, ChevronRight, FolderGit2, Landmark, LayoutDashboard, LogOut, Settings, ShieldCheck } from 'lucide-react';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AccountSwitcher } from '@/features/auth/components/saved-logins/AccountSwitcher';
import { useSession } from '@/features/auth/components/SessionProvider';
import { ProfileAvatar } from '@/features/profiles/components/ProfileAvatar';
import { profileQuery } from '@/features/profiles/queries';

type Icon = ComponentType<{ className?: string }>;

const ITEMS: { label: string; href: string; icon: Icon; more?: boolean }[] = [
    { label: 'Paramètres et confidentialité', href: '/settings/account', icon: Settings, more: true },
    { label: 'Sécurité et mot de passe', href: '/settings/account#securite', icon: ShieldCheck },
    { label: 'Mes projets', href: '/projects', icon: FolderGit2 },
    { label: 'Mes organisations', href: '/organizations', icon: Landmark },
    { label: 'Mes API et statistiques', href: '/explore/my-apis', icon: LayoutDashboard },
    { label: 'Collections et favoris', href: '/explore/collections', icon: Bookmark },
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
                    <DropdownMenuItem className={itemClass} disabled={loggingOut} onClick={() => void handleLogout()}>
                        <IconChip icon={LogOut} />
                        <span className="flex-1">{loggingOut ? 'Déconnexion…' : 'Se déconnecter'}</span>
                    </DropdownMenuItem>
                </div>

                <p className="mt-3 px-2 text-xs leading-relaxed text-slate-500">
                    <Link href="/privacy" onClick={() => setOpen(false)} className="hover:underline">Confidentialité</Link>
                    {' · '}
                    <Link href="/terms" onClick={() => setOpen(false)} className="hover:underline">Conditions d&apos;utilisation</Link>
                    {' · '}
                    Sangisa © {new Date().getFullYear()}
                </p>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

'use client';

import { useState, type ComponentType, type ReactNode } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FolderGit2,
  Headset,
  Home,
  Kanban,
  Landmark,
  UserSearch,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MessageSquare,
  PenSquare,
  Rocket,
  Settings,
  ShieldCheck,
  Target,
  Terminal,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { initialsOf, useSession } from '@/features/auth/components/SessionProvider';
import { loginUrlFor } from '@/lib/auth/redirect';
import { NavNotificationBadge } from '@/features/notifications';
import { AccountSwitcher } from '@/features/auth/components/saved-logins/AccountSwitcher';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next/app';
import { m } from 'motion/react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '../ui/dropdown-menu';
import Image from 'next/image';
import logo from '@/public/logo.png';

const NAV_LINKS = [
  { label: 'Accueil', href: '/home', icon: Home },
  { label: 'Communauté', href: '/community', icon: Users },
  { label: 'Échanges', href: '/echanges', icon: MessageSquare },
  { label: 'Projets', href: '/projects', icon: FolderGit2 },
  { label: 'Notifications', href: '/notifications', icon: Bell },
];

const QUICK_ACTIVITIES = [
  { label: 'Missions & Emplois', href: '/opportunites', icon: Briefcase },
  { label: 'Publier une mission', href: '/opportunites/missions/nouvelle', icon: Target },
  { label: "Publier une offre d'emploi", href: '/opportunites/emplois/nouvelle', icon: Building2 },
  { label: 'Tableau de recrutement', href: '/opportunites/recrutement', icon: Kanban },
  { label: 'Rédiger un post', href: '/home#composer', icon: PenSquare },
  { label: 'Publier une API', href: '/explore/publish', icon: Rocket },
  { label: 'API Playground', href: '/explore/playground', icon: Terminal },
  { label: 'Mes API & Stats', href: '/explore/my-apis', icon: LayoutDashboard },
  { label: 'Mes Collections', href: '/explore/collections', icon: Bookmark },
  { label: 'Catalogue des technologies', href: '/technologies', icon: Cpu },
  { label: 'Organisations', href: '/organizations', icon: Landmark },
  { label: 'Développeurs', href: '/members', icon: UserSearch },
];

const ECOSYSTEM_SHORTCUTS = [
  {
    title: 'Missions & Emplois',
    desc: 'Découvrir les missions, appels à projets, offres d’emploi et collaborations',
    href: '/opportunites',
  },
  {
    title: 'Équipes & Collaborations',
    desc: 'Constituer des équipes pluridisciplinaires et gérer vos invitations',
    href: '/opportunites/equipes',
  },
  {
    title: 'Mes activités pro',
    desc: 'Suivre vos participations, candidatures, favoris et publications',
    href: '/opportunites/activites',
  },
  {
    title: 'Organisations',
    desc: 'Entreprises, startups, communautés et écoles de l’écosystème',
    href: '/organizations',
  },
  {
    title: 'API Explorer',
    desc: 'Parcourir le catalogue REST, GraphQL et SOAP',
    href: '/explore',
  },
  {
    title: 'API Providers',
    desc: 'Découvrir les éditeurs et équipes vérifiés',
    href: '/explore/providers',
  },
  {
    title: 'Salons Échanges',
    desc: 'Discuter en direct par thématique technique',
    href: '/echanges',
  },
  {
    title: 'Projets collaboratifs',
    desc: 'Suivre l’avancement et les dépôts communautaires',
    href: '/projects',
  },
];

/**
 * Barre de navigation principale inspirée de LinkedIn (icône au-dessus, libellé en dessous),
 * avec menus déroulants Profil (Vous) et Activités / Raccourcis (Plus).
 */
export function Navbar() {
  const pathName = usePathname();
  const router = useRouter();
  const { user, status, logout } = useSession();
  const [openMenu, setOpenMenu] = useState<'profile' | 'plus' | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const userInitials = initialsOf(user);
  const userName = user?.display || user?.username || '';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };


  const closeMenus = () => setOpenMenu(null);

  return (
    <header
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Marque Sangisa */}
        <div className="flex shrink-0 items-center md:flex-1">
          <Link
            href="/home"
            onClick={closeMenus}
            aria-label="Sangisa Accueil"
            className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            <Image
              src={logo}
              alt="Sangisa"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Zone 2 : Onglets icône/texte centrés façon LinkedIn */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex h-16 shrink-0 items-stretch justify-center gap-2 lg:gap-5"
        >
          {NAV_LINKS.map((item) => {
            const isActive = isSectionActive(pathName, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                aria-current={isActive ? 'page' : undefined}
                className={`group/tab relative inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 border-b-2 px-2 text-[11px] leading-none transition-[color,border-color,transform] duration-150 active:scale-95 ${isActive
                  ? 'border-transparent text-blue-700 font-semibold'
                  : 'border-transparent text-slate-600 font-medium hover:border-slate-300 hover:text-slate-900'
                  }`}
              >
                <NavTabContent
                  icon={item.icon}
                  label={item.label}
                  active={isActive}
                  badge={item.href === '/notifications' ? <NavNotificationBadge enabled={status === 'authenticated'} /> : null}
                />
              </Link>
            );
          })}
        </nav>

        {/* Zone 3 : Profil (Vous) + Plus */}
        <div className="flex h-16 shrink-0 items-stretch justify-end gap-1 sm:gap-2 md:flex-1">
          {/* Bouton Dropdown Profil ("Vous ▾") */}
          {status === 'unauthenticated' ? (
            <Link
              href={loginUrlFor(pathName)}
              className="my-auto inline-flex h-9 items-center rounded-full bg-blue-700 px-4 text-sm font-semibold whitespace-nowrap text-white hover:bg-blue-800"
            >
              Se connecter
            </Link>
          ) : (
            <DropdownMenu open={openMenu === 'profile'} onOpenChange={(open) => setOpenMenu(open ? 'profile' : null)}>
              <DropdownMenuTrigger nativeButton={false} render={
                <div className='relative flex items-stretch'>
                  <button
                    // type="button"
                    // onClick={() =>
                    //   setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
                    // }
                    aria-expanded={openMenu === 'profile'}
                    aria-haspopup="menu"
                    aria-label="Menu du profil"
                    className={`inline-flex flex-col items-center justify-center gap-0.5 whitespace-nowrap shrink-0 border-b-2 px-2.5 text-[11px] leading-none transition-[color,border-color,transform] active:scale-95 ${openMenu === 'profile' || pathName.startsWith('/profile')
                      ? 'border-blue-700 text-blue-700 font-semibold'
                      : 'border-transparent text-slate-600 font-medium hover:text-slate-900'
                      }`}
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-700 font-display text-[10px] font-bold text-white">
                      {userInitials}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <span>Vous</span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform duration-150 ${openMenu === 'profile' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </div>
              } />
              <DropdownMenuContent className="w-80" align="start">
                <div className="p-2">
                  <Link
                    href="/profile"
                    onClick={closeMenus}
                    className="group flex items-start justify-between gap-3 rounded-lg p-1.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Avatar
                        initials={userInitials}
                        name={userName}
                        tone="blue"
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                          {userName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-600">
                          {user ? `@${user.username}` : ''}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </div>
                <DropdownMenuSeparator />
                <AccountSwitcher />
                <DropdownMenuGroup>
                  <DropdownMenuItem className="py-2">
                    <LayoutDashboard />
                    Tableau de bord
                    <DropdownMenuShortcut><ChevronRight /></DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="py-2">
                    <Bookmark />
                    Collections & favoris
                    <DropdownMenuShortcut><ChevronRight /></DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Gérer</DropdownMenuLabel>

                  <DropdownMenuItem>
                    <PenSquare />
                    Créer une publication
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Rocket />
                    Publier une API
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <FolderGit2 />
                    Mes projets
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/organizations')}>
                    <Landmark />
                    Mes organisations
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Compte</DropdownMenuLabel>

                  <DropdownMenuItem onClick={() => router.push('/settings/account#securite')}>
                    <ShieldCheck />
                    Sécurité & mot de passe
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/settings/account')}>
                    <Settings />
                    Paramètres du compte
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Headset />
                    Support Téchnique
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant="destructive"
                    className="py-2"
                    disabled={loggingOut}
                    onClick={() => void handleLogout()}
                  >
                    <LogOut />
                    <b>{loggingOut ? 'Déconnexion…' : 'Se déconnecter'}</b>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Bouton Dropdown Plus ("Plus ▾" pour activités et raccourcis façon LinkedIn) */}
          <DropdownMenu open={openMenu === 'plus'} onOpenChange={(open) => setOpenMenu(open ? 'plus' : null)}>
            <DropdownMenuTrigger nativeButton={false} render={
              <div className='relative flex items-stretch'>
                <button
                  aria-label="Plus d'activités et raccourcis"
                  className={`inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 border-b-2 px-2.5 text-[11px] leading-none transition-[color,border-color,transform] active:scale-95 ${openMenu === 'plus' || pathName.startsWith('/opportunites')
                    ? 'border-blue-700 text-blue-700 font-semibold'
                    : 'border-transparent text-slate-600 font-medium hover:text-slate-900'
                    }`}
                >
                  <LayoutGrid
                    className="h-[18px] w-[18px] shrink-0"
                    strokeWidth={openMenu === 'plus' ? 2.2 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-center gap-0.5">
                    <span>Plus</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${openMenu === 'plus' ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            } />
            <DropdownMenuContent className="w-130" align="start">
              <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-12 sm:divide-x sm:divide-y-0">
                {/* Colonne gauche : Raccourcis d'activités */}
                <div className="p-4 sm:col-span-5">
                  <h2 className="px-2 font-display text-xs font-bold text-slate-900">
                    Activités & Raccourcis
                  </h2>
                  <ul className="mt-2.5 space-y-1">
                    {QUICK_ACTIVITIES.map((act) => {
                      const Icon = act.icon;
                      return (
                        <li key={act.label}>
                          <Link
                            href={act.href}
                            onClick={closeMenus}
                            className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-medium text-slate-700 transition-[color,background-color,transform] hover:bg-blue-50/70 hover:text-blue-700 active:scale-[0.98]"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="truncate">{act.label}</span>
                            <LinkPendingDot />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Colonne droite : Explorer les services Sangisa */}
                <div className="p-4 sm:col-span-7">
                  <div className="flex items-center gap-1.5 px-2">
                    <Building2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                    <h2 className="font-display text-xs font-bold text-slate-900">
                      Découvrir sur Sangisa
                    </h2>
                  </div>
                  <ul className="mt-2.5 space-y-1">
                    {ECOSYSTEM_SHORTCUTS.map((item) => (
                      <li key={item.title}>
                        <Link
                          href={item.href}
                          onClick={closeMenus}
                          className="block rounded-lg px-2.5 py-2 transition-[background-color,transform] hover:bg-slate-50 active:scale-[0.98]"
                        >
                          <p className="text-xs font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {item.desc}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Navigation mobile compacte avec icône au-dessus et texte en dessous */}
      {/* <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center justify-between gap-1 overflow-x-auto border-t border-slate-100 bg-white px-2 py-1.5 font-medium"
      >
        {NAV_LINKS.map((item) => {
          const isActive = isNavItemActive(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenus}
              className={`inline-flex flex-col items-center justify-center gap-0.5 whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-[10px] leading-tight transition-colors ${isActive
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
            >
              <Icon
                className="h-4 w-4 shrink-0"
                strokeWidth={isActive ? 2.2 : 1.75}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav> */}
    </header>
  );
}

/** Onglet actif : la page elle-même ou une de ses sous-pages (/projects/abc → Projets). */
function isSectionActive(pathName: string, href: string): boolean {
  return pathName === href || pathName.startsWith(`${href}/`);
}

/**
 * Contenu d'un onglet de la Navbar. Doit être rendu dans le <Link> :
 * `useLinkStatus` signale la navigation en cours vers cet onglet.
 */
function NavTabContent({ icon: Icon, label, active, badge }: {
  icon: ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' }>;
  label: string;
  active: boolean;
  badge: ReactNode;
}) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span className={`relative inline-flex transition-transform duration-200 ${pending ? '-translate-y-0.5' : 'group-hover/tab:-translate-y-0.5'}`}>
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active || pending ? 2.2 : 1.75} aria-hidden="true" />
        {badge}
      </span>
      <span>{label}</span>
      {/* Soulignement de l'onglet actif : glisse d'un onglet à l'autre. */}
      {active && (
        <m.span
          layoutId="navbar-active-tab"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-0.5 bg-blue-700"
          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
        />
      )}
      {/* Soulignement qui pulse pendant le chargement de la page cliquée. */}
      <span
        aria-hidden="true"
        className={`link-pending-bar pointer-events-none absolute inset-x-1 -bottom-0.5 h-0.5 rounded-full bg-blue-500 ${pending ? 'is-pending' : ''}`}
      />
    </>
  );
}

/** Petit indicateur à droite d'un lien du menu « Plus » pendant son chargement. */
function LinkPendingDot() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`link-pending-dot ml-auto size-1.5 shrink-0 rounded-full bg-blue-600 ${pending ? 'is-pending' : ''}`}
    />
  );
}

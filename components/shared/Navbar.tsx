'use client';

import { type ComponentType, type ReactNode } from 'react';
import { Bell, FolderGit2, Home, MessageCircle, Users } from 'lucide-react';
import { useSession } from '@/features/auth/components/SessionProvider';
import { loginUrlFor } from '@/lib/auth/redirect';
import { NavNotificationBadge } from '@/features/notifications';
import { NavMessageBadge } from '@/features/messaging/components/NavMessageBadge';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { m } from 'motion/react';
import Image from 'next/image';
import logo from '@/public/logo.png';
import { AppMenu } from './header/AppMenu';
import { ProfileMenu } from './header/ProfileMenu';

const NAV_LINKS = [
  { label: 'Accueil', href: '/home', icon: Home },
  { label: 'Communauté', href: '/community', icon: Users },
  { label: 'Projets', href: '/projects', icon: FolderGit2 },
  { label: 'Notifications', href: '/notifications', icon: Bell },
];

/** Sections rangées dans le bouton Menu : il reste en surbrillance quand on y est. */
const MENU_SECTIONS = ['/opportunites', '/explore', '/organizations', '/members', '/technologies'];

/**
 * Barre de navigation principale : onglets icône/libellé au centre ; à droite, des
 * boutons ronds — Menu (tout Sangisa), Échanges, et l'avatar qui ouvre le menu du compte.
 */
export function Navbar() {
  const pathName = usePathname();
  const { status } = useSession();
  const echangesActive = isSectionActive(pathName, '/echanges');

  return (
    <>
    <header
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Marque Sangisa */}
        <div className="flex shrink-0 items-center md:flex-1">
          <Link
            href="/home"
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

        {/* Zone 2 : Onglets icône/texte centrés */}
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

        {/* Zone 3 : Menu, Échanges, compte */}
        <div className="flex h-16 shrink-0 items-center justify-end gap-2 md:flex-1">
          {/* Petit écran : les onglets passent dans la barre du bas (MobileTabBar). */}
          <AppMenu active={MENU_SECTIONS.some((href) => isSectionActive(pathName, href))} />

          <Link
            href="/echanges"
            title="Échanges"
            aria-current={echangesActive ? 'page' : undefined}
            className={`hidden size-10 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 md:flex ${echangesActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}
          >
            <span className="sr-only">Échanges</span>
            <span className="relative inline-flex">
              <MessageCircle className="size-5" strokeWidth={2} aria-hidden="true" />
              <NavMessageBadge enabled={status === 'authenticated'} />
            </span>
          </Link>

          {status === 'unauthenticated' ? (
            <Link
              href={loginUrlFor(pathName)}
              className="inline-flex h-9 items-center rounded-full bg-blue-700 px-4 text-sm font-semibold whitespace-nowrap text-white hover:bg-blue-800"
            >
              Se connecter
            </Link>
          ) : (
            <ProfileMenu />
          )}
        </div>
      </div>
    </header>
    {/* Hors du <header> : son backdrop-blur piégerait l'élément fixe. */}
    <MobileTabBar pathName={pathName} authenticated={status === 'authenticated'} />
    </>
  );
}

/** Onglets de la barre du bas (mobile) : les onglets du haut + Échanges. */
const MOBILE_TABS = [
  ...NAV_LINKS.slice(0, 3),
  { label: 'Échanges', href: '/echanges', icon: MessageCircle },
  NAV_LINKS[3],
];

/**
 * Petit écran (< md) : barre d'onglets fixée en bas, à portée de pouce.
 * Elle respecte la zone de sécurité du bas (iPhone) ; sa hauteur est
 * réservée par `--mobile-nav-h` (globals.css) sous le contenu de la page.
 */
function MobileTabBar({ pathName, authenticated }: { pathName: string; authenticated: boolean }) {
  return (
    <nav
      data-mobile-tabbar=""
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <ul className="mx-auto grid h-14 max-w-lg grid-cols-5">
        {MOBILE_TABS.map((item) => {
          const active = isSectionActive(pathName, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 px-0.5 text-[10.5px] leading-none tracking-tight transition-[color,transform] active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 ${active ? 'font-semibold text-blue-700' : 'font-medium text-slate-600'}`}
              >
                <span className="relative inline-flex">
                  <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                  {item.href === '/notifications' && <NavNotificationBadge enabled={authenticated} />}
                  {item.href === '/echanges' && <NavMessageBadge enabled={authenticated} />}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
                {active && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-blue-700" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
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

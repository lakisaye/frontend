'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  FolderGit2,
  Home,
  Kanban,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MessageSquare,
  PenSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { CURRENT_USER } from '@/data/sangisaData';

interface NavbarProps {
  activePath?: string;
}

const NAV_LINKS = [
  { label: 'Accueil', href: '/home', icon: Home },
  { label: 'Explorer', href: '/explore', icon: Compass },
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
export function Navbar({ activePath = '/home' }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'profile' | 'plus' | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const closeMenus = () => setOpenMenu(null);

  const isNavItemActive = (href: string) =>
    activePath === href ||
    (href === '/explore' &&
      (activePath.startsWith('/explore') || activePath.startsWith('/apis')));

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Marque Sangisa */}
        <div className="flex shrink-0 items-center md:flex-1">
          <a
            href="/home"
            onClick={closeMenus}
            aria-label="Sangisa Accueil"
            className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            <img
              src="/assets/aistudio/Logo_Sangisa_en_2d0513b8.png"
              alt="Sangisa"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
          </a>
        </div>

        {/* Zone 2 : Onglets icône/texte centrés façon LinkedIn */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex h-16 shrink-0 items-stretch justify-center gap-2 lg:gap-5"
        >
          {NAV_LINKS.map((item) => {
            const isActive = isNavItemActive(item.href);
            const Icon = item.icon;

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={`inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 border-b-2 px-2 text-[11px] leading-none transition-colors duration-150 ${
                  isActive
                    ? 'border-blue-700 text-blue-700 font-semibold'
                    : 'border-transparent text-slate-600 font-medium hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px] shrink-0"
                  strokeWidth={isActive ? 2.2 : 1.75}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3 : Profil (Vous) + Plus */}
        <div className="flex h-16 shrink-0 items-stretch justify-end gap-1 sm:gap-2 md:flex-1">
          {/* Bouton Dropdown Profil ("Vous ▾") */}
          <div className="relative flex items-stretch">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
              }
              aria-expanded={openMenu === 'profile'}
              aria-haspopup="menu"
              aria-label="Menu du profil"
              className={`inline-flex flex-col items-center justify-center gap-0.5 whitespace-nowrap shrink-0 border-b-2 px-2.5 text-[11px] leading-none transition-colors ${
                openMenu === 'profile' || activePath === '/profile'
                  ? 'border-blue-700 text-blue-700 font-semibold'
                  : 'border-transparent text-slate-600 font-medium hover:text-slate-900'
              }`}
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-700 font-display text-[10px] font-bold text-white">
                {CURRENT_USER.initials}
              </span>
              <span className="inline-flex items-center gap-0.5">
                <span>Vous</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-150 ${
                    openMenu === 'profile' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {/* Dropdown Profil inspiré de LinkedIn */}
            {openMenu === 'profile' && (
              <div
                role="menu"
                aria-label="Options du profil"
                className="fixed right-4 left-4 top-[4.25rem] z-50 rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-80"
              >
                {/* Carte identité + Voir le profil */}
                <div className="border-b border-slate-100 p-4">
                  <a
                    href="/profile"
                    onClick={closeMenus}
                    className="group flex items-start justify-between gap-3 rounded-lg p-1.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <Avatar
                        initials={CURRENT_USER.initials}
                        name={CURRENT_USER.name}
                        tone={CURRENT_USER.avatarTone}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                          {CURRENT_USER.name}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                          {CURRENT_USER.role} · {CURRENT_USER.organization}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </a>

                  <a
                    href="/profile"
                    onClick={closeMenus}
                    className="mt-3 block w-full rounded-full border border-blue-700 py-1.5 text-center text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                  >
                    Voir le profil
                  </a>
                </div>

                {/* Accès rapides type Tableau de bord / Enregistrés */}
                <div className="border-b border-slate-100 p-2">
                  <a
                    href="/explore/my-apis"
                    onClick={closeMenus}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <LayoutDashboard className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Tableau de bord API</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </a>
                  <a
                    href="/explore/collections"
                    onClick={closeMenus}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Bookmark className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Collections & Favoris</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </a>
                </div>

                {/* Section Gérer */}
                <div className="border-b border-slate-100 px-2 py-2.5">
                  <p className="px-3 pb-1 text-[11px] font-bold text-slate-900">
                    Gérer
                  </p>
                  <a
                    href="/home#composer"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <PenSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Créer une publication</span>
                  </a>
                  <a
                    href="/explore/publish"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <Rocket className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Publier une API</span>
                  </a>
                  <a
                    href="/projects"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <FolderGit2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Mes projets</span>
                  </a>
                </div>

                {/* Section Compte */}
                <div className="border-b border-slate-100 px-2 py-2.5">
                  <p className="px-3 pb-1 text-[11px] font-bold text-slate-900">
                    Compte
                  </p>
                  <a
                    href="/verify-2fa"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Sécurité & double authentification</span>
                  </a>
                  <a
                    href="/onboarding"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Préférences & intérêts tech</span>
                  </a>
                </div>

                {/* Bouton Se déconnecter */}
                <div className="p-2">
                  <a
                    href="/login"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Se déconnecter</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Bouton Dropdown Plus ("Plus ▾" pour activités et raccourcis façon LinkedIn) */}
          <div className="relative flex items-stretch">
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => (prev === 'plus' ? null : 'plus'))}
              aria-expanded={openMenu === 'plus'}
              aria-haspopup="menu"
              aria-label="Plus d'activités et raccourcis"
              className={`inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 border-b-2 px-2.5 text-[11px] leading-none transition-colors ${
                openMenu === 'plus' || activePath.startsWith('/opportunites')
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
                  className={`h-3 w-3 transition-transform duration-150 ${
                    openMenu === 'plus' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {/* Mega-menu 2 colonnes inspiré de LinkedIn */}
            {openMenu === 'plus' && (
              <div
                role="menu"
                aria-label="Activités et raccourcis Sangisa"
                className="fixed right-4 left-4 top-[4.25rem] z-50 max-h-[80vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-1.5 sm:w-[520px]"
              >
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
                            <a
                              href={act.href}
                              onClick={closeMenus}
                              className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50/70 hover:text-blue-700"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span className="truncate">{act.label}</span>
                            </a>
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
                          <a
                            href={item.href}
                            onClick={closeMenus}
                            className="block rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-50"
                          >
                            <p className="text-xs font-semibold text-slate-900">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {item.desc}
                            </p>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation mobile compacte avec icône au-dessus et texte en dessous */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center justify-between gap-1 overflow-x-auto border-t border-slate-100 bg-white px-2 py-1.5 font-medium"
      >
        {NAV_LINKS.map((item) => {
          const isActive = isNavItemActive(item.href);
          const Icon = item.icon;

          return (
            <a
              key={item.href}
              href={item.href}
              onClick={closeMenus}
              className={`inline-flex flex-col items-center justify-center gap-0.5 whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-[10px] leading-tight transition-colors ${
                isActive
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
            </a>
          );
        })}
      </nav>
    </header>
  );
}

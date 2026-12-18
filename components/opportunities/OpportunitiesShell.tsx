'use client';

import Link from "next/link";
import React from 'react';
import {
  Activity,
  Bell,
  Briefcase,
  ChevronDown,
  Compass,
  Kanban,
  Plus,
  Rocket,
  UserCheck,
  Users,
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useNotificationCounts } from '@/features/notifications/store';

export type OpportunitiesSection =
  | 'discover'
  | 'missions'
  | 'jobs'
  | 'activities'
  | 'profile'
  | 'recruitment'
  | 'notifications';

interface OpportunitiesShellProps {
  activeSection: OpportunitiesSection;
  children: React.ReactNode;
}

const PUBLISH_ITEMS = [
  { href: '/opportunites/missions/nouvelle', icon: Rocket, title: 'Publier une mission', hint: 'Défi, prestation, collaboration ou bénévolat' },
  { href: '/opportunites/emplois/nouvelle', icon: Briefcase, title: 'Publier une offre d’emploi', hint: 'CDI, CDD, stage, freelance ou consultant' },
];

export function OpportunitiesShell({
  activeSection,
  children,
}: OpportunitiesShellProps) {
  // Notifications non lues de la catégorie Emplois (candidatures, entretiens).
  const byCategory = useNotificationCounts()?.by_category;
  const unreadJobs = byCategory?.job ?? 0;
  const unreadMissions = byCategory?.mission ?? 0;
  const unreadNotificationsCount = unreadJobs + unreadMissions;
  const notificationsCategory = unreadMissions > 0 && unreadJobs === 0 ? 'mission' : 'job';

  const navItems: {
    id: OpportunitiesSection;
    label: string;
    href: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'discover',
      label: 'Découvrir',
      href: '/opportunites',
      icon: <Compass className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'missions',
      label: 'Missions',
      href: '/opportunites/missions',
      icon: <Rocket className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'jobs',
      label: 'Offres d’emploi',
      href: '/opportunites/emplois',
      icon: <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'activities',
      label: 'Mes activités',
      href: '/opportunites/activites',
      icon: <Activity className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'profile',
      label: 'Mon profil professionnel',
      href: '/opportunites/profil',
      icon: <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900">
      {/* Sous-navigation du module Missions & Emplois */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Navigation du module Missions et Emplois"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/opportunites/equipes"
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Équipes</span>
            </Link>

            <Link
              href="/opportunites/recrutement"
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeSection === 'recruitment'
                  ? 'border-blue-200 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Recrutement</span>
            </Link>

            <Link
              href={`/notifications?categorie=${notificationsCategory}`}
              aria-label={`Notifications (${unreadNotificationsCount} non lues)`}
              className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeSection === 'notifications'
                  ? 'border-blue-200 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono text-[11px] tabular-nums">
                {unreadNotificationsCount}
              </span>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white outline-none transition-colors hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-1 data-popup-open:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publier</span>
                <ChevronDown className="h-3 w-3 opacity-80" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={6} aria-label="Publier une opportunité" className="w-60 p-1.5">
                {PUBLISH_ITEMS.map(({ href, icon: Icon, title, hint }) => (
                  <DropdownMenuItem key={href} render={<Link href={href} />} className="items-start gap-2.5 px-3 py-2">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                    <span>
                      <span className="block text-xs font-semibold text-slate-900">{title}</span>
                      <span className="block text-[11px] text-slate-500">{hint}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Zone de contenu principale */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">{children}</div>

    </div>
  );
}

'use client';

import Link from "next/link";
import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  Info,
  Kanban,
  Plus,
  Rocket,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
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

export function OpportunitiesShell({
  activeSection,
  children,
}: OpportunitiesShellProps) {
  const { toasts, dismissToast } = useOpportunitiesStore();
  // Notifications non lues de la catégorie Emplois (candidatures, entretiens).
  const byCategory = useNotificationCounts()?.by_category;
  const unreadJobs = byCategory?.job ?? 0;
  const unreadMissions = byCategory?.mission ?? 0;
  const unreadNotificationsCount = unreadJobs + unreadMissions;
  const notificationsCategory = unreadMissions > 0 && unreadJobs === 0 ? 'mission' : 'job';
  const [publishOpen, setPublishOpen] = useState(false);
  const publishRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (publishRef.current && !publishRef.current.contains(e.target as Node)) {
        setPublishOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPublishOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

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

            <div ref={publishRef} className="relative">
              <button
                type="button"
                onClick={() => setPublishOpen((prev) => !prev)}
                aria-expanded={publishOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publier</span>
                <ChevronDown className="h-3 w-3 opacity-80" aria-hidden="true" />
              </button>

              {publishOpen && (
                <div
                  role="menu"
                  aria-label="Publier une opportunité"
                  className="absolute right-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <Link
                    href="/opportunites/missions/nouvelle"
                    onClick={() => setPublishOpen(false)}
                    className="flex items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <Rocket className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Publier une mission
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Défi, prestation, collaboration ou bénévolat
                      </p>
                    </div>
                  </Link>
                  <Link
                    href="/opportunites/emplois/nouvelle"
                    onClick={() => setPublishOpen(false)}
                    className="mt-0.5 flex items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Publier une offre d’emploi
                      </p>
                      <p className="text-[11px] text-slate-500">
                        CDI, CDD, stage, freelance ou consultant
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zone de contenu principale */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">{children}</div>

      {/* File d'alertes Toast */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-900 shadow-lg"
            >
              <div className="flex items-center gap-2.5">
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Info className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Fermer la notification"
                className="rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

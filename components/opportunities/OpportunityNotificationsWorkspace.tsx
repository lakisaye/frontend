'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import { ArrowRight, Bell, Check, CheckCheck } from 'lucide-react';
import { OpportunitiesShell } from '@/components/opportunities/OpportunitiesShell';
import { useOpportunitiesStore } from '@/components/opportunities/useOpportunitiesStore';
import type { NotificationType } from '@/types/opportunities';

const NOTIFICATION_TYPES: NotificationType[] = [
  'Nouvelle participation',
  'Nouvelle proposition',
  'Invitation à une équipe',
  'Nouvelle soumission',
  'Sélection comme gagnant',
  'Nouvelle candidature',
  'Changement de statut',
  'Invitation à un entretien',
  'Publication validée',
];

export function OpportunityNotificationsWorkspace() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useOpportunitiesStore();

  const [onlyUnread, setOnlyUnread] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | NotificationType>('all');

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((n) => {
        if (onlyUnread && n.isRead) return false;
        if (typeFilter !== 'all' && n.type !== typeFilter) return false;
        return true;
      }),
    [notifications, onlyUnread, typeFilter],
  );

  return (
    <OpportunitiesShell activeSection="notifications">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Alertes Missions & Emplois
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Centre de notifications
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {unreadNotificationsCount} notification(s) non lue(s) sur{' '}
              {notifications.length}.
            </p>
          </div>

          <button
            type="button"
            disabled={unreadNotificationsCount === 0}
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
          >
            <CheckCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span>Tout marquer comme lu</span>
          </button>
        </div>

        {/* Filtres */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyUnread(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                !onlyUnread
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Toutes ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setOnlyUnread(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                onlyUnread
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Non lues ({unreadNotificationsCount})
            </button>
          </div>

          <select
            aria-label="Filtrer par type de notification"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | NotificationType)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">Tous les types</option>
            {NOTIFICATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </section>

        {/* Liste */}
        <section className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {filteredNotifications.length === 0 ? (
            <div className="p-10 text-center">
              <Bell className="mx-auto h-6 w-6 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Aucune notification dans ce filtre
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex flex-col justify-between gap-3 p-5 transition-colors sm:flex-row sm:items-center ${
                  notif.isRead ? 'bg-white' : 'bg-blue-50/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-blue-700">
                    {notif.type} ·{' '}
                    <span className="font-normal text-slate-500">
                      {notif.createdAt}
                    </span>
                    {!notif.isRead && (
                      <span className="ml-2 font-bold text-slate-900">· Non lue</span>
                    )}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    {notif.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{notif.message}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Marquer lu</span>
                    </button>
                  )}
                  <Link
                    href={notif.targetHref}
                    onClick={() => markNotificationRead(notif.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Consulter</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </OpportunitiesShell>
  );
}

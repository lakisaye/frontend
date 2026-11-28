import React from 'react';
import {
  AtSign,
  Check,
  Heart,
  MessageSquare,
  UserPlus,
  Webhook,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { NOTIFICATIONS_LIST, type NotificationItem } from '@/data/sangisaData';

function NotificationKindIcon({ kind }: { kind: NotificationItem['kind'] }) {
  switch (kind) {
    case 'api_version':
      return <Webhook className="h-4 w-4 text-blue-700" aria-hidden="true" />;
    case 'follower':
      return <UserPlus className="h-4 w-4 text-emerald-700" aria-hidden="true" />;
    case 'reaction':
      return <Heart className="h-4 w-4 text-orange-600" aria-hidden="true" />;
    case 'mention':
      return <AtSign className="h-4 w-4 text-indigo-700" aria-hidden="true" />;
    default:
      return <MessageSquare className="h-4 w-4 text-slate-600" aria-hidden="true" />;
  }
}

/**
 * Page Notifications (/notifications) — Activité sociale et alertes de versions API.
 */
export default function NotificationsPage() {
  const todayItems = NOTIFICATIONS_LIST.filter((n) => n.group === "Aujourd'hui");
  const weekItems = NOTIFICATIONS_LIST.filter((n) => n.group === 'Cette semaine');

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Suivez les abonnements, réactions, réponses communautaires et mises à jour de vos API suivies.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tout marquer comme lu</span>
        </button>
      </div>

      {/* Onglets de filtrage statiques */}
      <div className="mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium">
        <button
          type="button"
          className="whitespace-nowrap shrink-0 rounded-md bg-white px-3 py-1.5 font-semibold text-slate-900 shadow-xs"
        >
          Toutes
        </button>
        <button
          type="button"
          className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-slate-600 hover:text-slate-900"
        >
          Non lues (3)
        </button>
        <button
          type="button"
          className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-slate-600 hover:text-slate-900"
        >
          API &amp; Versions
        </button>
        <button
          type="button"
          className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-slate-600 hover:text-slate-900"
        >
          Communauté
        </button>
        <button
          type="button"
          className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-slate-600 hover:text-slate-900"
        >
          Abonnements
        </button>
      </div>

      {/* Groupes chronologiques */}
      <div className="mt-8 space-y-8">
        <section>
          <h2 className="mb-3 font-display text-xs font-semibold text-slate-500">
            Aujourd&apos;hui
          </h2>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {todayItems.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start justify-between gap-4 px-5 py-4 ${
                  notif.unread ? 'bg-blue-50/40' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar
                    initials={notif.actorInitials}
                    name={notif.actorName}
                    tone={notif.actorTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">
                      <span className="font-semibold text-slate-900">{notif.actorName}</span>{' '}
                      {notif.message}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <NotificationKindIcon kind={notif.kind} />
                        <span>{notif.timeAgo}</span>
                      </span>
                      {notif.targetTitle && (
                        <>
                          <span aria-hidden="true">·</span>
                          <a
                            href={notif.targetHref}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {notif.targetTitle}
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {notif.unread && (
                  <span className="shrink-0 text-[11px] font-semibold text-blue-700">
                    Non lu
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xs font-semibold text-slate-500">
            Cette semaine
          </h2>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {weekItems.map((notif) => (
              <div
                key={notif.id}
                className="flex items-start justify-between gap-4 bg-white px-5 py-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar
                    initials={notif.actorInitials}
                    name={notif.actorName}
                    tone={notif.actorTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">
                      <span className="font-semibold text-slate-900">{notif.actorName}</span>{' '}
                      {notif.message}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <NotificationKindIcon kind={notif.kind} />
                        <span>{notif.timeAgo}</span>
                      </span>
                      {notif.targetTitle && (
                        <>
                          <span aria-hidden="true">·</span>
                          <a
                            href={notif.targetHref}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {notif.targetTitle}
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

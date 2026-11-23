'use client';

import React, { useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { CURRENT_USER, SUGGESTED_DEVELOPERS } from '@/data/sangisaData';

interface ProfileSidebarCardProps {
  followedIds?: string[];
  onToggleFollow?: (devId: string, devName: string) => void;
}

/**
 * Colonne latérale gauche : résumé du profil connecté et suggestions de développeurs interactives.
 */
export function ProfileSidebarCard({
  followedIds,
  onToggleFollow,
}: ProfileSidebarCardProps) {
  const [localFollowedIds, setLocalFollowedIds] = useState<string[]>(() =>
    SUGGESTED_DEVELOPERS.filter((d) => d.isFollowing).map((d) => d.id),
  );

  const activeFollowedIds = followedIds ?? localFollowedIds;
  const baseFollowingCount = CURRENT_USER.followingCount ?? 184;
  const initialSuggestedFollowed = SUGGESTED_DEVELOPERS.filter(
    (d) => d.isFollowing,
  ).length;
  const dynamicFollowingCount =
    baseFollowingCount + (activeFollowedIds.length - initialSuggestedFollowed);

  const handleToggle = (devId: string, devName: string) => {
    if (onToggleFollow) {
      onToggleFollow(devId, devName);
    } else {
      setLocalFollowedIds((prev) =>
        prev.includes(devId) ? prev.filter((id) => id !== devId) : [...prev, devId],
      );
    }
  };

  return (
    <aside aria-label="Espace personnel et suggestions" className="space-y-6">
      {/* Carte profil développeur */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div
          aria-hidden="true"
          className="h-20 w-full bg-gradient-to-r from-blue-800 via-blue-600 to-orange-500"
        />
        <div className="px-5 pb-5 text-center">
          <div className="-mt-9 flex justify-center">
            <div className="rounded-full bg-white p-1">
              <Avatar
                initials={CURRENT_USER.initials}
                name={CURRENT_USER.name}
                tone={CURRENT_USER.avatarTone}
                size="lg"
              />
            </div>
          </div>

          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            {CURRENT_USER.name}
          </h2>
          <p className="text-xs font-medium text-slate-600">{CURRENT_USER.role}</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {CURRENT_USER.organization} · {CURRENT_USER.location}
          </p>

          <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 py-3 tabular-nums">
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                {CURRENT_USER.followers}
              </p>
              <p className="text-[11px] text-slate-500">Abonnés</p>
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                {dynamicFollowingCount}
              </p>
              <p className="text-[11px] text-slate-500">Suivis</p>
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                {CURRENT_USER.apisCount}
              </p>
              <p className="text-[11px] text-slate-500">API</p>
            </div>
          </div>

          <a
            href="/profile"
            className="mt-4 block w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
          >
            Mon profil développeur
          </a>
        </div>
      </section>

      {/* Suggestions : Développeurs à suivre */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Développeurs à suivre
          </h2>
          <a href="/explore" className="text-xs font-medium text-blue-700 hover:underline">
            Explorer
          </a>
        </div>

        <ul className="mt-4 space-y-4">
          {SUGGESTED_DEVELOPERS.map((dev) => {
            const isFollowed = activeFollowedIds.includes(dev.id);
            return (
              <li key={dev.id} className="flex items-center justify-between gap-3">
                <a
                  href="/profile"
                  className="flex items-center gap-3 min-w-0 group"
                >
                  <Avatar
                    initials={dev.initials}
                    name={dev.name}
                    tone={dev.avatarTone}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                      {dev.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {dev.handle} · {dev.apisCount} API
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleToggle(dev.id, dev.name)}
                  aria-pressed={isFollowed}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isFollowed
                      ? 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                  }`}
                >
                  {isFollowed ? 'Suivi' : 'Suivre'}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}

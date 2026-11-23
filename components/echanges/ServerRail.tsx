'use client';

import React, { useState } from 'react';
import {
  Compass,
  MessageCircle,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import type { ExchangeCommunity, ExchangeMember, PresenceStatus } from '@/data/echangesData';
import {
  COMMUNITY_TONE_CLASSES,
  PRESENCE_META,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';

export type RailViewMode = 'dm' | 'community' | 'discover';

interface ServerRailProps {
  theme: ExchangeTheme;
  onToggleTheme: () => void;
  viewMode: RailViewMode;
  joinedCommunities: ExchangeCommunity[];
  activeCommunityId: string | null;
  totalDmUnread: number;
  currentUser: ExchangeMember;
  onSelectDmHome: () => void;
  onSelectCommunity: (communityId: string) => void;
  onOpenCreateCommunity: () => void;
  onOpenDiscover: () => void;
  onChangePresence: (status: PresenceStatus) => void;
}

export function ServerRail({
  theme,
  onToggleTheme,
  viewMode,
  joinedCommunities,
  activeCommunityId,
  totalDmUnread,
  currentUser,
  onSelectDmHome,
  onSelectCommunity,
  onOpenCreateCommunity,
  onOpenDiscover,
  onChangePresence,
}: ServerRailProps) {
  const t = getThemeTokens(theme);
  const [presenceMenuOpen, setPresenceMenuOpen] = useState(false);

  return (
    <aside
      aria-label="Navigation des communautés"
      className={`flex h-full w-[72px] shrink-0 flex-col items-center justify-between border-r py-3 select-none ${t.railBg}`}
    >
      <div className="flex w-full flex-col items-center gap-2 overflow-y-auto px-2 pb-2">
        {/* Bouton Accueil / Messages privés */}
        <div className="relative flex w-full items-center justify-center">
          {viewMode === 'dm' && (
            <span
              aria-hidden="true"
              className="absolute left-0 h-8 w-1 rounded-r-full bg-blue-500"
            />
          )}
          <button
            type="button"
            onClick={onSelectDmHome}
            title="Messages privés et groupes"
            aria-label="Messages privés et groupes"
            className={`relative flex h-12 w-12 items-center justify-center transition-all duration-150 ${
              viewMode === 'dm'
                ? 'rounded-2xl bg-blue-600 text-white shadow-sm'
                : t.isDark
                  ? 'rounded-full bg-[#262a34] text-slate-200 hover:rounded-2xl hover:bg-blue-600 hover:text-white'
                  : 'rounded-full bg-white text-slate-700 border border-slate-200 hover:rounded-2xl hover:bg-blue-600 hover:text-white'
            }`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {totalDmUnread > 0 && (
            <span className="absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold text-white tabular-nums ring-2 ring-slate-900/40">
                {totalDmUnread}
              </span>
            )}
          </button>
        </div>

        <div className={`my-1 h-px w-8 ${t.isDark ? 'bg-[#2b2f3a]' : 'bg-slate-300'}`} />

        {/* Liste des communautés rejointes */}
        {joinedCommunities.map((srv) => {
          const isActive = viewMode === 'community' && activeCommunityId === srv.id;
          const unreadTotal = srv.categories.reduce(
            (sum, cat) =>
              sum + cat.channels.reduce((cSum, ch) => cSum + (ch.unreadCount ?? 0), 0),
            0,
          );

          return (
            <div
              key={srv.id}
              className="relative flex w-full items-center justify-center"
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute left-0 h-9 w-1 rounded-r-full ${
                    t.isDark ? 'bg-white' : 'bg-blue-700'
                  }`}
                />
              )}
              {!isActive && unreadTotal > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-0 h-2.5 w-1 rounded-r-full ${
                    t.isDark ? 'bg-slate-300' : 'bg-slate-600'
                  }`}
                />
              )}
              <button
                type="button"
                onClick={() => onSelectCommunity(srv.id)}
                title={`${srv.name} (${srv.category})`}
                aria-label={`Ouvrir ${srv.name}`}
                className={`relative flex h-12 w-12 items-center justify-center font-display text-sm font-bold transition-all duration-150 ${
                  isActive
                    ? `rounded-2xl ${COMMUNITY_TONE_CLASSES[srv.tone]} ring-2 ring-blue-400/70`
                    : `rounded-full ${COMMUNITY_TONE_CLASSES[srv.tone]} opacity-85 hover:rounded-2xl hover:opacity-100`
                }`}
              >
                {srv.monogram}
                {unreadTotal > 0 && (
                  <span
                    className={`absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-bold text-white tabular-nums ring-2 ${
                      t.isDark ? 'ring-[#111318]' : 'ring-slate-100'
                    }`}
                  >
                    {unreadTotal}
                  </span>
                )}
              </button>
            </div>
          );
        })}

        {/* Bouton Créer une communauté */}
        <button
          type="button"
          onClick={onOpenCreateCommunity}
          title="Créer une communauté"
          aria-label="Créer une communauté"
          className={`mt-1 flex h-12 w-12 items-center justify-center rounded-full transition-all duration-150 hover:rounded-2xl ${
            t.isDark
              ? 'bg-[#232630] text-emerald-400 hover:bg-emerald-600 hover:text-white'
              : 'border border-slate-200 bg-white text-emerald-700 hover:bg-emerald-600 hover:text-white'
          }`}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Bouton Découvrir des communautés */}
        <div className="relative flex w-full items-center justify-center">
          {viewMode === 'discover' && (
            <span
              aria-hidden="true"
              className="absolute left-0 h-8 w-1 rounded-r-full bg-emerald-500"
            />
          )}
          <button
            type="button"
            onClick={onOpenDiscover}
            title="Découvrir des communautés"
            aria-label="Découvrir des communautés"
            className={`flex h-12 w-12 items-center justify-center transition-all duration-150 ${
              viewMode === 'discover'
                ? 'rounded-2xl bg-emerald-600 text-white'
                : t.isDark
                  ? 'rounded-full bg-[#232630] text-emerald-400 hover:rounded-2xl hover:bg-emerald-600 hover:text-white'
                  : 'border border-slate-200 bg-white text-emerald-700 hover:rounded-2xl hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pied de barre : Bascule thème + Statut de présence */}
      <div className="relative flex flex-col items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
          aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
            t.isDark
              ? 'border-[#2e3340] bg-[#1d2028] text-amber-300 hover:bg-[#2a2e39]'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setPresenceMenuOpen((prev) => !prev)}
            title={`Statut actuel : ${PRESENCE_META[currentUser.status].label}`}
            aria-label="Changer votre statut de présence"
            className="relative rounded-full focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <Avatar
              initials={currentUser.initials}
              name={currentUser.name}
              tone={currentUser.avatarTone}
              size="md"
            />
            <span
              className={`absolute right-0 bottom-0 h-3 w-3 rounded-full ring-2 ${
                t.isDark ? 'ring-[#111318]' : 'ring-slate-100'
              } ${PRESENCE_META[currentUser.status].dotClass}`}
            />
          </button>

          {presenceMenuOpen && (
            <div
              className={`absolute bottom-0 left-14 z-50 w-52 rounded-xl border p-2 shadow-lg ${t.modalBg}`}
            >
              <p className={`px-2 py-1 text-[11px] font-semibold ${t.textMuted}`}>
                Statut de présence
              </p>
              {(Object.keys(PRESENCE_META) as PresenceStatus[]).map((statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => {
                    onChangePresence(statusKey);
                    setPresenceMenuOpen(false);
                  }}
                  className={`mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    currentUser.status === statusKey ? t.activeRow : t.hoverRow
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${PRESENCE_META[statusKey].dotClass}`}
                  />
                  <span>{PRESENCE_META[statusKey].label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

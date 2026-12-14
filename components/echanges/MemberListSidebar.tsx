'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  ExternalLink,
  MapPin,
  MessageSquare,
  Shield,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import type { ExchangeMember, MemberRole } from '@/data/echangesData';
import {
  PRESENCE_META,
  ROLE_META,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';

interface MemberListSidebarProps {
  theme: ExchangeTheme;
  members: ExchangeMember[];
  memberRoles: Record<string, MemberRole>;
  currentUserId: string;
  onStartDmWithMember: (memberId: string) => void;
  onToggleFriend: (memberId: string) => void;
}

export function MemberListSidebar({
  theme,
  members,
  memberRoles,
  currentUserId,
  onStartDmWithMember,
  onToggleFriend,
}: MemberListSidebarProps) {
  const t = getThemeTokens(theme);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const admins: ExchangeMember[] = [];
    const mods: ExchangeMember[] = [];
    const onlineMembers: ExchangeMember[] = [];
    const offlineMembers: ExchangeMember[] = [];

    for (const m of members) {
      const role = memberRoles[m.id] ?? 'Membre';
      if (m.status === 'offline') {
        offlineMembers.push(m);
      } else if (role === 'Administrateur') {
        admins.push(m);
      } else if (role === 'Modérateur') {
        mods.push(m);
      } else {
        onlineMembers.push(m);
      }
    }

    return [
      { key: 'admins', title: `Administrateurs — ${admins.length}`, list: admins },
      { key: 'mods', title: `Modérateurs — ${mods.length}`, list: mods },
      { key: 'online', title: `En ligne — ${onlineMembers.length}`, list: onlineMembers },
      { key: 'offline', title: `Hors ligne — ${offlineMembers.length}`, list: offlineMembers },
    ].filter((group) => group.list.length > 0);
  }, [members, memberRoles]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? null,
    [members, selectedMemberId],
  );

  return (
    <aside
      aria-label="Liste des membres"
      className={`relative flex h-full w-60 shrink-0 flex-col border-l ${t.sidebarBg}`}
    >
      <div className={`border-b px-4 py-3.5 ${t.borderHairline}`}>
        <h2 className={`font-display text-xs font-semibold uppercase tracking-wide ${t.textMuted}`}>
          Membres ({members.length})
        </h2>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3">
        {grouped.map((group) => (
          <div key={group.key}>
            <p className={`px-2 text-[11px] font-semibold ${t.textMuted}`}>
              {group.title}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {group.list.map((member) => {
                const role = memberRoles[member.id] ?? 'Membre';
                const isOffline = member.status === 'offline';
                return (
                  <li key={member.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedMemberId(member.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
                        selectedMemberId === member.id ? t.activeRow : t.hoverRow
                      } ${isOffline ? 'opacity-60' : ''}`}
                    >
                      <div className="relative shrink-0">
                        <Avatar
                          initials={member.initials}
                          name={member.name}
                          tone={member.avatarTone}
                          size="sm"
                        />
                        <span
                          className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ${
                            t.isDark ? 'ring-[#181a20]' : 'ring-slate-50'
                          } ${PRESENCE_META[member.status].dotClass}`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`truncate text-xs font-medium ${t.textPrimary}`}>
                            {member.name}
                          </span>
                          {role !== 'Membre' && (
                            <Shield
                              className={`h-3 w-3 shrink-0 ${
                                t.isDark ? ROLE_META[role].darkClass : ROLE_META[role].lightClass
                              }`}
                              aria-label={role}
                            />
                          )}
                        </div>
                        {member.customStatus ? (
                          <p className={`truncate text-[11px] ${t.textMuted}`}>
                            {member.customStatus}
                          </p>
                        ) : (
                          <p className={`truncate text-[11px] ${t.textMuted}`}>
                            {PRESENCE_META[member.status].label}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Popover / Carte Profil Rapide du Membre */}
      {selectedMember && (
        <div
          role="dialog"
          aria-label={`Profil rapide de ${selectedMember.name}`}
          className={`absolute right-3 bottom-3 left-3 z-30 rounded-xl border p-4 shadow-xl ${t.modalBg}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <Avatar
                  initials={selectedMember.initials}
                  name={selectedMember.name}
                  tone={selectedMember.avatarTone}
                  size="md"
                />
                <span
                  className={`absolute right-0 bottom-0 h-3 w-3 rounded-full ring-2 ${
                    t.isDark ? 'ring-[#1c1f26]' : 'ring-white'
                  } ${PRESENCE_META[selectedMember.status].dotClass}`}
                />
              </div>
              <div className="min-w-0">
                <p className={`truncate font-display text-sm font-bold ${t.textPrimary}`}>
                  {selectedMember.name}
                </p>
                <p className={`truncate font-mono text-[11px] ${t.textMuted}`}>
                  {selectedMember.handle} · {memberRoles[selectedMember.id] ?? 'Membre'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMemberId(null)}
              aria-label="Fermer la carte membre"
              className={`rounded-md p-1 ${t.textMuted} ${t.hoverRow}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className={`mt-2.5 line-clamp-3 text-xs leading-relaxed ${t.textSecondary}`}>
            {selectedMember.bio}
          </p>

          <div className={`mt-2.5 space-y-1 text-[11px] ${t.textMuted}`}>
            <p className="flex items-center gap-1.5">
              <Briefcase className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {selectedMember.title} · {selectedMember.organization}
              </span>
            </p>
            {selectedMember.location && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{selectedMember.location}</span>
              </p>
            )}
          </div>

          <div className="mt-3.5 flex flex-col gap-1.5">
            {selectedMember.id !== currentUserId && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onStartDmWithMember(selectedMember.id);
                    setSelectedMemberId(null);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFriend(selectedMember.id)}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    selectedMember.isFriend
                      ? 'border-emerald-600/40 bg-emerald-600/15 text-emerald-500'
                      : `${t.borderHairline} ${t.textPrimary} ${t.hoverRow}`
                  }`}
                >
                  {selectedMember.isFriend ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ami</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ajouter</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <Link
              href="/profile"
              className={`inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${t.borderHairline} ${t.textSecondary} ${t.hoverRow}`}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voir le profil complet</span>
            </Link>

            {selectedMember.id === currentUserId && (
              <p className={`inline-flex items-center justify-center gap-1 text-[11px] ${t.textMuted}`}>
                <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                <span>C&apos;est votre compte actif</span>
              </p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

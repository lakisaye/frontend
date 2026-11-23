'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Edit2,
  Hash,
  Headphones,
  Megaphone,
  Mic,
  MicOff,
  PhoneOff,
  Pin,
  Plus,
  Search,
  Settings,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import type {
  ChannelType,
  ExchangeCommunity,
  ExchangeMember,
  PrivateConversation,
} from '@/data/echangesData';
import {
  COMMUNITY_TONE_CLASSES,
  PRESENCE_META,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';
import type { RailViewMode } from '@/components/echanges/ServerRail';

interface ChannelSidebarProps {
  theme: ExchangeTheme;
  viewMode: RailViewMode;
  community: ExchangeCommunity | null;
  activeChannelId: string | null;
  // DM mode props
  conversations: PrivateConversation[];
  activeDmId: string | null;
  members: ExchangeMember[];
  currentUserId: string;
  // Voice dock props
  connectedVoiceChannel: { communityName: string; channelName: string; channelId: string } | null;
  isMuted: boolean;
  isDeafened: boolean;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onDisconnectVoice: () => void;
  // Community actions
  onSelectChannel: (channelId: string) => void;
  onToggleCategoryCollapse: (categoryId: string) => void;
  onCreateCategory: (name: string) => void;
  onCreateChannel: (categoryId: string, name: string, type: ChannelType) => void;
  onRenameChannel: (categoryId: string, channelId: string, newName: string) => void;
  onDeleteChannel: (categoryId: string, channelId: string) => void;
  onMoveCategory: (categoryId: string, direction: 'up' | 'down') => void;
  onMoveChannel: (categoryId: string, channelId: string, direction: 'up' | 'down') => void;
  onOpenInviteModal: () => void;
  onOpenCommunitySettings: () => void;
  // DM actions
  onSelectDm: (dmId: string) => void;
  onTogglePinDm: (dmId: string) => void;
  onHideDm: (dmId: string) => void;
  onOpenNewDmModal: () => void;
  onOpenCreateGroupModal: () => void;
}

function ChannelIcon({ type, className }: { type: ChannelType; className?: string }) {
  if (type === 'voice') return <Volume2 className={className} aria-hidden="true" />;
  if (type === 'announcement') return <Megaphone className={className} aria-hidden="true" />;
  return <Hash className={className} aria-hidden="true" />;
}

export function ChannelSidebar({
  theme,
  viewMode,
  community,
  activeChannelId,
  conversations,
  activeDmId,
  members,
  currentUserId,
  connectedVoiceChannel,
  isMuted,
  isDeafened,
  onToggleMute,
  onToggleDeafen,
  onDisconnectVoice,
  onSelectChannel,
  onToggleCategoryCollapse,
  onCreateCategory,
  onCreateChannel,
  onRenameChannel,
  onDeleteChannel,
  onMoveCategory,
  onMoveChannel,
  onOpenInviteModal,
  onOpenCommunitySettings,
  onSelectDm,
  onTogglePinDm,
  onHideDm,
  onOpenNewDmModal,
  onOpenCreateGroupModal,
}: ChannelSidebarProps) {
  const t = getThemeTokens(theme);

  // États locaux d'édition / création dans la barre de salons
  const [newCategoryMode, setNewCategoryMode] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingChannelInCat, setCreatingChannelInCat] = useState<string | null>(null);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelType, setNewChannelType] = useState<ChannelType>('text');
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);
  const [editingChannelName, setEditingChannelName] = useState('');
  const [dmSearch, setDmSearch] = useState('');

  const memberMap = useMemo(() => {
    const map = new Map<string, ExchangeMember>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const visibleConversations = useMemo(() => {
    const q = dmSearch.trim().toLowerCase();
    return conversations
      .filter((c) => !c.hidden)
      .filter((c) => {
        if (!q) return true;
        if (c.kind === 'group') {
          return (c.name ?? '').toLowerCase().includes(q);
        }
        const otherId = c.participantIds.find((id) => id !== currentUserId);
        const other = otherId ? memberMap.get(otherId) : undefined;
        return (
          other?.name.toLowerCase().includes(q) ||
          other?.handle.toLowerCase().includes(q)
        );
      });
  }, [conversations, dmSearch, currentUserId, memberMap]);

  const pinnedDms = visibleConversations.filter((c) => c.pinned);
  const regularDms = visibleConversations.filter((c) => !c.pinned);

  const renderDmRow = (conv: PrivateConversation) => {
    const isActive = activeDmId === conv.id;
    const otherId = conv.participantIds.find((id) => id !== currentUserId);
    const other = otherId ? memberMap.get(otherId) : undefined;
    const title =
      conv.kind === 'group' ? conv.name || 'Groupe privé' : other?.name || 'Membre';
    const subtitle =
      conv.kind === 'group'
        ? `${conv.participantIds.length} participants`
        : other?.customStatus || PRESENCE_META[other?.status ?? 'offline'].label;

    return (
      <div
        key={conv.id}
        className={`group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors ${
          isActive ? t.activeRow : t.hoverRow
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectDm(conv.id)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          {conv.kind === 'group' ? (
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                COMMUNITY_TONE_CLASSES[conv.groupTone ?? 'blue']
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
          ) : (
            <div className="relative shrink-0">
              <Avatar
                initials={other?.initials ?? '??'}
                name={title}
                tone={other?.avatarTone ?? 'slate'}
                size="sm"
              />
              <span
                className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ${
                  t.isDark ? 'ring-[#181a20]' : 'ring-slate-50'
                } ${PRESENCE_META[other?.status ?? 'offline'].dotClass}`}
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className={`truncate text-xs font-semibold ${t.textPrimary}`}>
                {title}
              </span>
              {(conv.unreadCount ?? 0) > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums">
                  {conv.unreadCount}
                </span>
              )}
            </div>
            <p className={`truncate text-[11px] ${t.textMuted}`}>{subtitle}</p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onTogglePinDm(conv.id)}
            title={conv.pinned ? 'Désépingler' : 'Épingler'}
            aria-label={conv.pinned ? 'Désépingler la conversation' : 'Épingler la conversation'}
            className={`rounded p-1 ${conv.pinned ? t.amberText : t.textMuted} ${t.hoverRow}`}
          >
            <Pin className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onHideDm(conv.id)}
            title="Masquer la conversation"
            aria-label="Masquer la conversation"
            className={`rounded p-1 ${t.textMuted} hover:text-rose-600`}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <aside
      aria-label={viewMode === 'dm' ? 'Conversations privées' : 'Salons de la communauté'}
      className={`flex h-full w-64 shrink-0 flex-col border-r ${t.sidebarBg}`}
    >
      {/* MODE MESSAGES PRIVÉS & GROUPES */}
      {viewMode === 'dm' && (
        <>
          <div className={`border-b p-3 ${t.borderHairline}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className={`font-display text-sm font-bold ${t.textPrimary}`}>
                Messages privés
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onOpenNewDmModal}
                  title="Nouveau message privé"
                  aria-label="Nouveau message privé"
                  className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenCreateGroupModal}
                  title="Créer un groupe privé"
                  aria-label="Créer un groupe privé"
                  className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative mt-2.5">
              <Search
                className={`absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${t.textMuted}`}
                aria-hidden="true"
              />
              <input
                type="search"
                value={dmSearch}
                onChange={(e) => setDmSearch(e.target.value)}
                placeholder="Rechercher un membre ou groupe..."
                className={`w-full rounded-lg border py-1.5 pr-2.5 pl-8 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
              />
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
            {pinnedDms.length > 0 && (
              <div>
                <p className={`px-2 text-[11px] font-semibold uppercase tracking-wide ${t.textMuted}`}>
                  Épinglées
                </p>
                <div className="mt-1 space-y-0.5">{pinnedDms.map(renderDmRow)}</div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between px-2">
                <p className={`text-[11px] font-semibold uppercase tracking-wide ${t.textMuted}`}>
                  Conversations récentes
                </p>
                <button
                  type="button"
                  onClick={onOpenCreateGroupModal}
                  className={`text-[11px] font-medium ${t.accentText} hover:underline`}
                >
                  + Groupe
                </button>
              </div>
              <div className="mt-1 space-y-0.5">
                {regularDms.length > 0 ? (
                  regularDms.map(renderDmRow)
                ) : (
                  <p className={`px-2 py-3 text-xs ${t.textMuted}`}>
                    Aucune conversation correspondante.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* MODE COMMUNAUTÉ (SERVEUR) */}
      {viewMode === 'community' && community && (
        <>
          {/* En-tête de la communauté */}
          <div className={`border-b p-3.5 ${t.borderHairline}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold ${COMMUNITY_TONE_CLASSES[community.tone]}`}
                >
                  {community.monogram}
                </div>
                <div className="min-w-0">
                  <h2 className={`truncate font-display text-sm font-bold ${t.textPrimary}`}>
                    {community.name}
                  </h2>
                  <p className={`truncate text-[11px] ${t.textMuted}`}>
                    {community.memberCount.toLocaleString('fr-FR')} membres · {community.visibility}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCommunitySettings}
                title="Paramètres de la communauté"
                aria-label="Paramètres de la communauté"
                className={`rounded-md p-1.5 ${t.textMuted} ${t.hoverRow}`}
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className={`mt-2 line-clamp-2 text-[11px] leading-relaxed ${t.textMuted}`}>
              {community.description}
            </p>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenInviteModal}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${t.accentSoftBtn}`}
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inviter</span>
              </button>
              <button
                type="button"
                onClick={() => setNewCategoryMode((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium ${t.borderHairline} ${t.textSecondary} ${t.hoverRow}`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Catégorie</span>
              </button>
            </div>

            {newCategoryMode && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCategoryName.trim()) return;
                  onCreateCategory(newCategoryName.trim());
                  setNewCategoryName('');
                  setNewCategoryMode(false);
                }}
                className="mt-2.5 flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nom catégorie..."
                  className={`min-w-0 flex-1 rounded-md border px-2 py-1 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                />
                <button
                  type="submit"
                  aria-label="Valider la catégorie"
                  className="rounded-md bg-blue-600 p-1.5 text-white hover:bg-blue-700"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          {/* Liste des catégories & salons */}
          <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
            {community.categories.map((cat, catIndex) => (
              <div key={cat.id}>
                <div className="group flex items-center justify-between gap-1 px-1">
                  <button
                    type="button"
                    onClick={() => onToggleCategoryCollapse(cat.id)}
                    className={`flex min-w-0 flex-1 items-center gap-1 text-left text-[11px] font-bold tracking-wide ${t.textMuted} ${
                      t.isDark ? 'hover:text-slate-100' : 'hover:text-slate-900'
                    }`}
                  >
                    {cat.collapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{cat.name}</span>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    {catIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => onMoveCategory(cat.id, 'up')}
                        title="Monter la catégorie"
                        aria-label="Monter la catégorie"
                        className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                    {catIndex < community.categories.length - 1 && (
                      <button
                        type="button"
                        onClick={() => onMoveCategory(cat.id, 'down')}
                        title="Descendre la catégorie"
                        aria-label="Descendre la catégorie"
                        className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCreatingChannelInCat(
                          creatingChannelInCat === cat.id ? null : cat.id,
                        );
                        setNewChannelName('');
                        setNewChannelType('text');
                      }}
                      title="Créer un salon"
                      aria-label={`Créer un salon dans ${cat.name}`}
                      className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Formulaire création rapide de salon */}
                {creatingChannelInCat === cat.id && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newChannelName.trim()) return;
                      onCreateChannel(cat.id, newChannelName.trim(), newChannelType);
                      setCreatingChannelInCat(null);
                      setNewChannelName('');
                    }}
                    className={`mt-1.5 space-y-1.5 rounded-lg border p-2 ${t.surfaceElevated}`}
                  >
                    <input
                      type="text"
                      required
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      placeholder="nom-du-salon"
                      className={`w-full rounded border px-2 py-1 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                    />
                    <div className="flex items-center justify-between gap-1.5">
                      <select
                        value={newChannelType}
                        onChange={(e) => setNewChannelType(e.target.value as ChannelType)}
                        className={`rounded border px-1.5 py-1 text-[11px] focus:outline-none ${t.inputBg}`}
                      >
                        <option value="text">Textuel</option>
                        <option value="announcement">Annonces</option>
                        <option value="voice">Vocal</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                      >
                        Créer
                      </button>
                    </div>
                  </form>
                )}

                {!cat.collapsed && (
                  <ul className="mt-1 space-y-0.5">
                    {cat.channels.map((ch, chIndex) => {
                      const isSelected = activeChannelId === ch.id;
                      const isEditing = editingChannelId === ch.id;

                      if (isEditing) {
                        return (
                          <li key={ch.id} className="px-1 py-0.5">
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (editingChannelName.trim()) {
                                  onRenameChannel(cat.id, ch.id, editingChannelName.trim());
                                }
                                setEditingChannelId(null);
                              }}
                              className="flex items-center gap-1"
                            >
                              <input
                                type="text"
                                autoFocus
                                value={editingChannelName}
                                onChange={(e) => setEditingChannelName(e.target.value)}
                                className={`min-w-0 flex-1 rounded border px-2 py-1 text-xs focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                              />
                              <button
                                type="submit"
                                aria-label="Enregistrer le nom"
                                className="rounded bg-blue-600 p-1 text-white"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </form>
                          </li>
                        );
                      }

                      return (
                        <li
                          key={ch.id}
                          className={`group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                            isSelected ? t.activeRow : t.hoverRow
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectChannel(ch.id)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <ChannelIcon
                              type={ch.type}
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? t.accentText : t.textMuted
                              }`}
                            />
                            <span
                              className={`truncate text-xs font-medium ${
                                isSelected ? t.textPrimary : t.textSecondary
                              }`}
                            >
                              {ch.name}
                            </span>
                            {ch.type === 'voice' && (ch.voiceParticipants?.length ?? 0) > 0 && (
                              <span className={`font-mono text-[10px] tabular-nums ${t.emeraldText}`}>
                                ({ch.voiceParticipants?.length})
                              </span>
                            )}
                          </button>

                          <div className="flex shrink-0 items-center gap-0.5">
                            {(ch.unreadCount ?? 0) > 0 && !isSelected && (
                              <span className="rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums group-hover:hidden">
                                {ch.unreadCount}
                              </span>
                            )}

                            <div className="hidden items-center gap-0.5 group-hover:flex group-focus-within:flex">
                              {chIndex > 0 && (
                                <button
                                  type="button"
                                  onClick={() => onMoveChannel(cat.id, ch.id, 'up')}
                                  title="Monter le salon"
                                  aria-label="Monter le salon"
                                  className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                                >
                                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              {chIndex < cat.channels.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => onMoveChannel(cat.id, ch.id, 'down')}
                                  title="Descendre le salon"
                                  aria-label="Descendre le salon"
                                  className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                                >
                                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingChannelId(ch.id);
                                  setEditingChannelName(ch.name);
                                }}
                                title="Renommer le salon"
                                aria-label="Renommer le salon"
                                className={`rounded p-0.5 ${t.textMuted} ${t.hoverRow}`}
                              >
                                <Edit2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteChannel(cat.id, ch.id)}
                                title="Supprimer le salon"
                                aria-label="Supprimer le salon"
                                className={`rounded p-0.5 ${t.textMuted} hover:text-rose-600`}
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Dock vocal simulé en bas de barre latérale lorsqu'un salon vocal est connecté */}
      {connectedVoiceChannel && (
        <div className={`border-t p-3 ${t.borderHairline} ${t.isDark ? 'bg-[#14161b]' : 'bg-slate-100'}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className={`flex items-center gap-1.5 text-xs font-semibold ${t.emeraldText}`}>
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Vocal connecté</span>
              </p>
              <p className={`truncate text-[11px] ${t.textMuted}`}>
                {connectedVoiceChannel.channelName} · {connectedVoiceChannel.communityName}
              </p>
            </div>
            <button
              type="button"
              onClick={onDisconnectVoice}
              title="Quitter le salon vocal"
              aria-label="Quitter le salon vocal"
              className={`rounded-lg p-1.5 ${t.dangerText} hover:bg-rose-500/15`}
            >
              <PhoneOff className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              className={`flex flex-1 items-center justify-center gap-1 rounded-md border py-1 text-[11px] font-medium ${
                isMuted
                  ? t.dangerSoftBtn
                  : `${t.borderHairline} ${t.textSecondary}`
              }`}
            >
              {isMuted ? (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isMuted ? 'Muet' : 'Micro'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleDeafen}
              className={`flex flex-1 items-center justify-center gap-1 rounded-md border py-1 text-[11px] font-medium ${
                isDeafened
                  ? t.dangerSoftBtn
                  : `${t.borderHairline} ${t.textSecondary}`
              }`}
            >
              <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isDeafened ? 'Sourdine' : 'Audio'}</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

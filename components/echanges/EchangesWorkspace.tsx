'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Bell, X } from 'lucide-react';
import {
  EXCHANGE_MEMBERS,
  INITIAL_COMMUNITIES,
  INITIAL_MESSAGES,
  INITIAL_PRIVATE_CONVERSATIONS,
  type ChannelType,
  type ExchangeAttachment,
  type ExchangeCommunity,
  type ExchangeMember,
  type ExchangeMessage,
  type MemberRole,
  type PresenceStatus,
  type PrivateConversation,
} from '@/data/echangesData';
import { CURRENT_USER } from '@/data/sangisaData';
import { ServerRail, type RailViewMode } from '@/components/echanges/ServerRail';
import { ChannelSidebar } from '@/components/echanges/ChannelSidebar';
import { ChatArea } from '@/components/echanges/ChatArea';
import { MemberListSidebar } from '@/components/echanges/MemberListSidebar';
import { DiscoverCommunitiesView } from '@/components/echanges/DiscoverCommunitiesView';
import {
  CommunitySettingsModal,
  CreateCommunityModal,
  GroupModal,
  InviteModal,
  NewDmModal,
} from '@/components/echanges/CommunityModals';
import { PRESENCE_META, type ExchangeTheme } from '@/components/echanges/echangesTheme';

const STORAGE_KEY = 'sangisa_echanges_state_v2';

interface PersistedState {
  theme: ExchangeTheme;
  communities: ExchangeCommunity[];
  members: ExchangeMember[];
  conversations: PrivateConversation[];
  messages: ExchangeMessage[];
}

export function EchangesWorkspace() {
  const [theme, setTheme] = useState<ExchangeTheme>('light');
  const [communities, setCommunities] = useState<ExchangeCommunity[]>(INITIAL_COMMUNITIES);
  const [members, setMembers] = useState<ExchangeMember[]>(EXCHANGE_MEMBERS);
  const [conversations, setConversations] = useState<PrivateConversation[]>(
    INITIAL_PRIVATE_CONVERSATIONS,
  );
  const [messages, setMessages] = useState<ExchangeMessage[]>(INITIAL_MESSAGES);
  const [hydrated, setHydrated] = useState(false);

  // Navigation active
  const [viewMode, setViewMode] = useState<RailViewMode>('community');
  const [activeCommunityId, setActiveCommunityId] = useState<string>(
    INITIAL_COMMUNITIES[0].id,
  );
  const [activeChannelId, setActiveChannelId] = useState<string>('ch-backend');
  const [activeDmId, setActiveDmId] = useState<string>(
    INITIAL_PRIVATE_CONVERSATIONS[0].id,
  );

  // Panneaux latéraux & mobile
  const [showMemberList, setShowMemberList] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Simulation salon vocal
  const [connectedVoice, setConnectedVoice] = useState<{
    communityId: string;
    communityName: string;
    channelId: string;
    channelName: string;
  } | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);

  // Modales
  const [createCommunityOpen, setCreateCommunityOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newDmOpen, setNewDmOpen] = useState(false);
  const [groupModalMode, setGroupModalMode] = useState<'create' | 'manage' | null>(null);

  // Notifications visuelles
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Chargement localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        // Thème sombre retiré pour l'instant : on reste en clair même si « dark » a été enregistré.
        if (Array.isArray(parsed.communities) && parsed.communities.length > 0) {
          setCommunities(parsed.communities);
        }
        if (Array.isArray(parsed.members) && parsed.members.length > 0) {
          setMembers(parsed.members);
        }
        if (Array.isArray(parsed.conversations)) {
          setConversations(parsed.conversations);
        }
        if (Array.isArray(parsed.messages)) {
          setMessages(parsed.messages);
        }
      }
    } catch {
      // Fallback sur données statiques initiales
    } finally {
      setHydrated(true);
    }
  }, []);

  // Sauvegarde localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        theme,
        communities,
        members,
        conversations,
        messages,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, theme, communities, members, conversations, messages]);

  const currentUser = useMemo(
    () => members.find((m) => m.id === CURRENT_USER.id) ?? members[0],
    [members],
  );

  const joinedCommunities = useMemo(
    () => communities.filter((c) => c.joined),
    [communities],
  );

  const activeCommunity = useMemo(
    () =>
      joinedCommunities.find((c) => c.id === activeCommunityId) ??
      joinedCommunities[0] ??
      null,
    [joinedCommunities, activeCommunityId],
  );

  const activeChannel = useMemo(() => {
    if (!activeCommunity) return null;
    for (const cat of activeCommunity.categories) {
      const found = cat.channels.find((ch) => ch.id === activeChannelId);
      if (found) return found;
    }
    return activeCommunity.categories[0]?.channels[0] ?? null;
  }, [activeCommunity, activeChannelId]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeDmId && !c.hidden) ??
      conversations.find((c) => !c.hidden) ??
      null,
    [conversations, activeDmId],
  );

  const totalDmUnread = useMemo(
    () =>
      conversations
        .filter((c) => !c.hidden)
        .reduce((sum, c) => sum + (c.unreadCount ?? 0), 0),
    [conversations],
  );

  const activeThreadMessages = useMemo(() => {
    const targetId =
      viewMode === 'dm' ? activeConversation?.id : activeChannel?.id;
    if (!targetId) return [];
    return messages.filter((m) => m.channelId === targetId);
  }, [viewMode, activeConversation, activeChannel, messages]);

  const communityMembers = useMemo(() => {
    if (!activeCommunity) return [];
    return members.filter((m) => activeCommunity.memberIds.includes(m.id));
  }, [activeCommunity, members]);

  // Sélectionner un serveur et son 1er salon
  const handleSelectCommunity = (communityId: string) => {
    const target = communities.find((c) => c.id === communityId);
    setActiveCommunityId(communityId);
    setViewMode('community');
    const firstChannel = target?.categories[0]?.channels[0]?.id;
    if (firstChannel) {
      setActiveChannelId(firstChannel);
    }
    setMobileDrawerOpen(false);
  };

  // Sélectionner un salon (et réinitialiser ses non-lus)
  const handleSelectChannel = (channelId: string) => {
    setActiveChannelId(channelId);
    if (activeCommunity) {
      setCommunities((prev) =>
        prev.map((srv) =>
          srv.id !== activeCommunity.id
            ? srv
            : {
                ...srv,
                categories: srv.categories.map((cat) => ({
                  ...cat,
                  channels: cat.channels.map((ch) =>
                    ch.id === channelId ? { ...ch, unreadCount: 0 } : ch,
                  ),
                })),
              },
        ),
      );
    }
    setMobileDrawerOpen(false);
  };

  // Gestion catégories & salons
  const handleToggleCategoryCollapse = (categoryId: string) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              categories: srv.categories.map((cat) =>
                cat.id === categoryId ? { ...cat, collapsed: !cat.collapsed } : cat,
              ),
            },
      ),
    );
  };

  const handleCreateCategory = (name: string) => {
    if (!activeCommunity) return;
    const catId = `cat-${Date.now()}`;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              categories: [
                ...srv.categories,
                { id: catId, name: name.toUpperCase(), collapsed: false, channels: [] },
              ],
            },
      ),
    );
    notify(`Catégorie « ${name} » créée.`);
  };

  const handleCreateChannel = (
    categoryId: string,
    name: string,
    type: ChannelType,
  ) => {
    if (!activeCommunity) return;
    const cleanName =
      type === 'voice'
        ? name.trim()
        : name.trim().toLowerCase().replace(/\s+/g, '-');
    const newChId = `ch-${Date.now()}`;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              categories: srv.categories.map((cat) =>
                cat.id !== categoryId
                  ? cat
                  : {
                      ...cat,
                      collapsed: false,
                      channels: [
                        ...cat.channels,
                        {
                          id: newChId,
                          name: cleanName,
                          type,
                          topic:
                            type === 'voice'
                              ? 'Salon vocal de la communauté.'
                              : 'Nouveau salon de discussion.',
                          voiceParticipants: type === 'voice' ? [] : undefined,
                        },
                      ],
                    },
              ),
            },
      ),
    );
    setActiveChannelId(newChId);
    notify(`Salon « ${cleanName} » ajouté.`);
  };

  const handleRenameChannel = (
    categoryId: string,
    channelId: string,
    newName: string,
  ) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              categories: srv.categories.map((cat) =>
                cat.id !== categoryId
                  ? cat
                  : {
                      ...cat,
                      channels: cat.channels.map((ch) =>
                        ch.id === channelId ? { ...ch, name: newName } : ch,
                      ),
                    },
              ),
            },
      ),
    );
    notify(`Salon renommé en « ${newName} ».`);
  };

  const handleDeleteChannel = (categoryId: string, channelId: string) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              categories: srv.categories.map((cat) =>
                cat.id !== categoryId
                  ? cat
                  : {
                      ...cat,
                      channels: cat.channels.filter((ch) => ch.id !== channelId),
                    },
              ),
            },
      ),
    );
    if (activeChannelId === channelId) {
      const fallback = activeCommunity.categories
        .flatMap((c) => c.channels)
        .find((c) => c.id !== channelId);
      if (fallback) setActiveChannelId(fallback.id);
    }
    notify('Salon supprimé.');
  };

  const handleMoveCategory = (categoryId: string, direction: 'up' | 'down') => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) => {
        if (srv.id !== activeCommunity.id) return srv;
        const idx = srv.categories.findIndex((c) => c.id === categoryId);
        if (idx < 0) return srv;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= srv.categories.length) return srv;
        const nextCats = [...srv.categories];
        const [item] = nextCats.splice(idx, 1);
        nextCats.splice(targetIdx, 0, item);
        return { ...srv, categories: nextCats };
      }),
    );
  };

  const handleMoveChannel = (
    categoryId: string,
    channelId: string,
    direction: 'up' | 'down',
  ) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) => {
        if (srv.id !== activeCommunity.id) return srv;
        return {
          ...srv,
          categories: srv.categories.map((cat) => {
            if (cat.id !== categoryId) return cat;
            const idx = cat.channels.findIndex((ch) => ch.id === channelId);
            const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
            if (idx < 0 || targetIdx < 0 || targetIdx >= cat.channels.length) {
              return cat;
            }
            const nextChannels = [...cat.channels];
            const [item] = nextChannels.splice(idx, 1);
            nextChannels.splice(targetIdx, 0, item);
            return { ...cat, channels: nextChannels };
          }),
        };
      }),
    );
  };

  // Simulation salon vocal
  const handleJoinVoice = (channelId: string) => {
    if (!activeCommunity || !activeChannel) return;
    setCommunities((prev) =>
      prev.map((srv) => ({
        ...srv,
        categories: srv.categories.map((cat) => ({
          ...cat,
          channels: cat.channels.map((ch) => {
            if (ch.type !== 'voice') return ch;
            const filtered = (ch.voiceParticipants ?? []).filter(
              (pid) => pid !== currentUser.id,
            );
            if (ch.id === channelId) {
              return { ...ch, voiceParticipants: [...filtered, currentUser.id] };
            }
            return { ...ch, voiceParticipants: filtered };
          }),
        })),
      })),
    );
    setConnectedVoice({
      communityId: activeCommunity.id,
      communityName: activeCommunity.name,
      channelId,
      channelName: activeChannel.name,
    });
    notify(`Connecté au salon vocal « ${activeChannel.name} ».`);
  };

  const handleLeaveVoice = () => {
    setCommunities((prev) =>
      prev.map((srv) => ({
        ...srv,
        categories: srv.categories.map((cat) => ({
          ...cat,
          channels: cat.channels.map((ch) =>
            ch.type !== 'voice'
              ? ch
              : {
                  ...ch,
                  voiceParticipants: (ch.voiceParticipants ?? []).filter(
                    (pid) => pid !== currentUser.id,
                  ),
                },
          ),
        })),
      })),
    );
    setConnectedVoice(null);
    notify('Déconnecté du salon vocal.');
  };

  // Messages & réactions
  const handleSendMessage = (
    content: string,
    replyToId?: string,
    attachments?: ExchangeAttachment[],
  ) => {
    const targetId =
      viewMode === 'dm' ? activeConversation?.id : activeChannel?.id;
    if (!targetId) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const newMsg: ExchangeMessage = {
      id: `msg-${Date.now()}`,
      channelId: targetId,
      authorId: currentUser.id,
      content,
      createdAt: `Aujourd'hui à ${hh}:${mm}`,
      replyToId,
      attachments,
      reactions: [],
    };
    setMessages((prev) => [...prev, newMsg]);
  };

  const handleEditMessage = (messageId: string, newContent: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, content: newContent, edited: true } : m,
      ),
    );
    notify('Message modifié.');
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    notify('Message supprimé.');
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        if (existing) {
          const nextCount = existing.reactedByMe
            ? existing.count - 1
            : existing.count + 1;
          return {
            ...m,
            reactions:
              nextCount <= 0
                ? m.reactions.filter((r) => r.emoji !== emoji)
                : m.reactions.map((r) =>
                    r.emoji === emoji
                      ? { ...r, count: nextCount, reactedByMe: !r.reactedByMe }
                      : r,
                  ),
          };
        }
        return {
          ...m,
          reactions: [...m.reactions, { emoji, count: 1, reactedByMe: true }],
        };
      }),
    );
  };

  const handleTogglePinMessage = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, pinned: !m.pinned } : m)),
    );
  };

  // Conversations privées & groupes
  const handleSelectDm = (dmId: string) => {
    setViewMode('dm');
    setActiveDmId(dmId);
    setConversations((prev) =>
      prev.map((c) => (c.id === dmId ? { ...c, unreadCount: 0 } : c)),
    );
    setMobileDrawerOpen(false);
  };

  const handleStartDmWithMember = (memberId: string) => {
    const existing = conversations.find(
      (c) =>
        c.kind === 'dm' &&
        c.participantIds.includes(currentUser.id) &&
        c.participantIds.includes(memberId),
    );

    if (existing) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === existing.id ? { ...c, hidden: false, unreadCount: 0 } : c,
        ),
      );
      setActiveDmId(existing.id);
    } else {
      const targetMember = members.find((m) => m.id === memberId);
      const newDmId = `dm-${Date.now()}`;
      const created: PrivateConversation = {
        id: newDmId,
        kind: 'dm',
        participantIds: [currentUser.id, memberId],
        pinned: false,
        unreadCount: 0,
        lastMessageAt: "À l'instant",
      };
      setConversations((prev) => [created, ...prev]);
      setActiveDmId(newDmId);
      notify(`Conversation démarrée avec ${targetMember?.name ?? 'ce membre'}.`);
    }
    setViewMode('dm');
    setNewDmOpen(false);
    setMobileDrawerOpen(false);
  };

  const handleTogglePinDm = (dmId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === dmId ? { ...c, pinned: !c.pinned } : c)),
    );
  };

  const handleHideDm = (dmId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === dmId ? { ...c, hidden: true } : c)),
    );
    if (activeDmId === dmId) {
      const nextVisible = conversations.find((c) => c.id !== dmId && !c.hidden);
      if (nextVisible) setActiveDmId(nextVisible.id);
    }
    notify('Conversation masquée.');
  };

  const handleCreateGroup = (
    name: string,
    tone: ExchangeCommunity['tone'],
    participantIds: string[],
  ) => {
    const newId = `grp-${Date.now()}`;
    const created: PrivateConversation = {
      id: newId,
      kind: 'group',
      name,
      groupTone: tone,
      participantIds,
      pinned: false,
      unreadCount: 0,
      lastMessageAt: "À l'instant",
    };
    setConversations((prev) => [created, ...prev]);
    setActiveDmId(newId);
    setViewMode('dm');
    setGroupModalMode(null);
    notify(`Groupe privé « ${name} » créé.`);
  };

  const handleUpdateGroup = (
    groupId: string,
    name: string,
    tone: ExchangeCommunity['tone'],
    participantIds: string[],
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === groupId
          ? { ...c, name, groupTone: tone, participantIds }
          : c,
      ),
    );
    setGroupModalMode(null);
    notify(`Groupe « ${name} » mis à jour.`);
  };

  const handleLeaveGroup = (groupId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== groupId));
    const fallback = conversations.find((c) => c.id !== groupId && !c.hidden);
    if (fallback) setActiveDmId(fallback.id);
    setGroupModalMode(null);
    notify('Vous avez quitté le groupe privé.');
  };

  // Création / Adhésion / Gestion de communauté
  const handleCreateCommunity = (payload: {
    name: string;
    monogram: string;
    tone: ExchangeCommunity['tone'];
    description: string;
    category: ExchangeCommunity['category'];
    visibility: 'Public' | 'Privé';
  }) => {
    const srvId = `srv-${Date.now()}`;
    const chBienvId = `ch-${Date.now()}-1`;
    const chGenId = `ch-${Date.now()}-2`;
    const chVocId = `ch-${Date.now()}-3`;

    const created: ExchangeCommunity = {
      id: srvId,
      name: payload.name,
      monogram: payload.monogram,
      tone: payload.tone,
      description: payload.description,
      category: payload.category,
      visibility: payload.visibility,
      joined: true,
      isRecent: true,
      memberCount: 1,
      inviteCode: `sangisa.gg/${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      memberIds: [currentUser.id],
      memberRoles: { [currentUser.id]: 'Administrateur' },
      categories: [
        {
          id: `cat-${Date.now()}-1`,
          name: '📌 GÉNÉRAL',
          collapsed: false,
          channels: [
            {
              id: chBienvId,
              name: 'bienvenue',
              type: 'announcement',
              topic: `Bienvenue dans ${payload.name} !`,
            },
            {
              id: chGenId,
              name: 'discussions-générales',
              type: 'text',
              topic: 'Échanges libres de la communauté.',
            },
            {
              id: chVocId,
              name: 'Salon vocal général',
              type: 'voice',
              topic: 'Discussion vocale entre membres.',
              voiceParticipants: [],
            },
          ],
        },
      ],
    };

    setCommunities((prev) => [...prev, created]);
    setActiveCommunityId(srvId);
    setActiveChannelId(chGenId);
    setViewMode('community');
    setCreateCommunityOpen(false);
    notify(`Communauté « ${payload.name} » créée et ajoutée à la barre latérale.`);
  };

  const handleJoinCommunity = (communityId: string) => {
    let joinedName = '';
    let firstChannel = '';
    setCommunities((prev) =>
      prev.map((srv) => {
        if (srv.id !== communityId) return srv;
        joinedName = srv.name;
        firstChannel = srv.categories[0]?.channels[0]?.id ?? '';
        const hasMember = srv.memberIds.includes(currentUser.id);
        return {
          ...srv,
          joined: true,
          memberCount: hasMember ? srv.memberCount : srv.memberCount + 1,
          memberIds: hasMember ? srv.memberIds : [...srv.memberIds, currentUser.id],
          memberRoles: {
            ...srv.memberRoles,
            [currentUser.id]: srv.memberRoles[currentUser.id] ?? 'Membre',
          },
        };
      }),
    );
    setActiveCommunityId(communityId);
    if (firstChannel) setActiveChannelId(firstChannel);
    setViewMode('community');
    notify(`Vous avez rejoint « ${joinedName} ».`);
  };

  const handleUpdateCommunityGeneral = (updates: Partial<ExchangeCommunity>) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) => (srv.id === activeCommunity.id ? { ...srv, ...updates } : srv)),
    );
  };

  const handleChangeMemberRole = (memberId: string, role: MemberRole) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id === activeCommunity.id
          ? { ...srv, memberRoles: { ...srv.memberRoles, [memberId]: role } }
          : srv,
      ),
    );
    notify(`Rôle mis à jour (${role}).`);
  };

  const handleAddMemberToCommunity = (memberId: string) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) => {
        if (srv.id !== activeCommunity.id) return srv;
        if (srv.memberIds.includes(memberId)) return srv;
        return {
          ...srv,
          memberCount: srv.memberCount + 1,
          memberIds: [...srv.memberIds, memberId],
          memberRoles: { ...srv.memberRoles, [memberId]: 'Membre' },
        };
      }),
    );
    notify('Membre ajouté à la communauté.');
  };

  const handleRemoveMemberFromCommunity = (memberId: string) => {
    if (!activeCommunity) return;
    setCommunities((prev) =>
      prev.map((srv) =>
        srv.id !== activeCommunity.id
          ? srv
          : {
              ...srv,
              memberCount: Math.max(1, srv.memberCount - 1),
              memberIds: srv.memberIds.filter((id) => id !== memberId),
            },
      ),
    );
    notify('Membre retiré du serveur.');
  };

  const handleDeleteCommunity = () => {
    if (!activeCommunity) return;
    const deletedName = activeCommunity.name;
    const remaining = communities.filter((c) => c.id !== activeCommunity.id);
    setCommunities(remaining);
    const nextJoined = remaining.find((c) => c.joined);
    if (nextJoined) {
      setActiveCommunityId(nextJoined.id);
      const firstCh = nextJoined.categories[0]?.channels[0]?.id;
      if (firstCh) setActiveChannelId(firstCh);
    } else {
      setViewMode('discover');
    }
    setSettingsOpen(false);
    notify(`Communauté « ${deletedName} » supprimée.`);
  };

  const handleChangePresence = (status: PresenceStatus) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === currentUser.id ? { ...m, status } : m)),
    );
    notify(`Statut passé à « ${PRESENCE_META[status].label} ».`);
  };

  const handleToggleFriend = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, isFriend: !m.isFriend } : m,
      ),
    );
    const target = members.find((m) => m.id === memberId);
    notify(
      target?.isFriend
        ? `${target.name} retiré de vos amis.`
        : `${target?.name ?? 'Membre'} ajouté en ami.`,
    );
  };

  return (
    <div
      className={`relative flex h-[calc(100vh-4rem)] w-full overflow-hidden max-md:h-[calc(100dvh-4rem-var(--mobile-nav-h))] ${
        theme === 'dark' ? 'bg-[#111318] text-slate-100' : 'bg-white text-slate-900'
      }`}
    >
      {/* Barre latérale 1 + 2 sur Desktop */}
      <div className="hidden h-full lg:flex">
        <ServerRail
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          viewMode={viewMode}
          joinedCommunities={joinedCommunities}
          activeCommunityId={activeCommunity?.id ?? null}
          totalDmUnread={totalDmUnread}
          currentUser={currentUser}
          onSelectDmHome={() => {
            setViewMode('dm');
            setMobileDrawerOpen(false);
          }}
          onSelectCommunity={handleSelectCommunity}
          onOpenCreateCommunity={() => setCreateCommunityOpen(true)}
          onOpenDiscover={() => setViewMode('discover')}
          onChangePresence={handleChangePresence}
        />

        {viewMode !== 'discover' && (
          <ChannelSidebar
            theme={theme}
            viewMode={viewMode}
            community={activeCommunity}
            activeChannelId={activeChannel?.id ?? null}
            conversations={conversations}
            activeDmId={activeConversation?.id ?? null}
            members={members}
            currentUserId={currentUser.id}
            connectedVoiceChannel={connectedVoice}
            isMuted={isMuted}
            isDeafened={isDeafened}
            onToggleMute={() => setIsMuted((v) => !v)}
            onToggleDeafen={() => setIsDeafened((v) => !v)}
            onDisconnectVoice={handleLeaveVoice}
            onSelectChannel={handleSelectChannel}
            onToggleCategoryCollapse={handleToggleCategoryCollapse}
            onCreateCategory={handleCreateCategory}
            onCreateChannel={handleCreateChannel}
            onRenameChannel={handleRenameChannel}
            onDeleteChannel={handleDeleteChannel}
            onMoveCategory={handleMoveCategory}
            onMoveChannel={handleMoveChannel}
            onOpenInviteModal={() => setInviteOpen(true)}
            onOpenCommunitySettings={() => setSettingsOpen(true)}
            onSelectDm={handleSelectDm}
            onTogglePinDm={handleTogglePinDm}
            onHideDm={handleHideDm}
            onOpenNewDmModal={() => setNewDmOpen(true)}
            onOpenCreateGroupModal={() => setGroupModalMode('create')}
          />
        )}
      </div>

      {/* Tiroir Mobile / Tablette pour ServerRail + ChannelSidebar */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="flex h-full shadow-2xl">
            <ServerRail
              theme={theme}
              onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              viewMode={viewMode}
              joinedCommunities={joinedCommunities}
              activeCommunityId={activeCommunity?.id ?? null}
              totalDmUnread={totalDmUnread}
              currentUser={currentUser}
              onSelectDmHome={() => {
                setViewMode('dm');
              }}
              onSelectCommunity={handleSelectCommunity}
              onOpenCreateCommunity={() => {
                setCreateCommunityOpen(true);
                setMobileDrawerOpen(false);
              }}
              onOpenDiscover={() => {
                setViewMode('discover');
                setMobileDrawerOpen(false);
              }}
              onChangePresence={handleChangePresence}
            />
            {viewMode !== 'discover' && (
              <ChannelSidebar
                theme={theme}
                viewMode={viewMode}
                community={activeCommunity}
                activeChannelId={activeChannel?.id ?? null}
                conversations={conversations}
                activeDmId={activeConversation?.id ?? null}
                members={members}
                currentUserId={currentUser.id}
                connectedVoiceChannel={connectedVoice}
                isMuted={isMuted}
                isDeafened={isDeafened}
                onToggleMute={() => setIsMuted((v) => !v)}
                onToggleDeafen={() => setIsDeafened((v) => !v)}
                onDisconnectVoice={handleLeaveVoice}
                onSelectChannel={handleSelectChannel}
                onToggleCategoryCollapse={handleToggleCategoryCollapse}
                onCreateCategory={handleCreateCategory}
                onCreateChannel={handleCreateChannel}
                onRenameChannel={handleRenameChannel}
                onDeleteChannel={handleDeleteChannel}
                onMoveCategory={handleMoveCategory}
                onMoveChannel={handleMoveChannel}
                onOpenInviteModal={() => setInviteOpen(true)}
                onOpenCommunitySettings={() => setSettingsOpen(true)}
                onSelectDm={handleSelectDm}
                onTogglePinDm={handleTogglePinDm}
                onHideDm={handleHideDm}
                onOpenNewDmModal={() => setNewDmOpen(true)}
                onOpenCreateGroupModal={() => setGroupModalMode('create')}
              />
            )}
          </div>
          <button
            type="button"
            aria-label="Fermer le menu latéral"
            onClick={() => setMobileDrawerOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      {/* ZONE CENTRALE (Découverte OU Discussion) */}
      {viewMode === 'discover' ? (
        <DiscoverCommunitiesView
          theme={theme}
          communities={communities}
          onJoinCommunity={handleJoinCommunity}
          onOpenCommunity={handleSelectCommunity}
          onOpenCreateCommunity={() => setCreateCommunityOpen(true)}
        />
      ) : (
        <>
          <ChatArea
            theme={theme}
            mode={viewMode === 'dm' ? 'dm' : 'community'}
            community={activeCommunity}
            channel={activeChannel}
            conversation={activeConversation}
            messages={activeThreadMessages}
            members={members}
            currentUserId={currentUser.id}
            showMemberList={showMemberList}
            onToggleMemberList={() => setShowMemberList((v) => !v)}
            onOpenMobileMenu={() => setMobileDrawerOpen(true)}
            isVoiceConnected={
              Boolean(connectedVoice && activeChannel && connectedVoice.channelId === activeChannel.id)
            }
            isMuted={isMuted}
            isDeafened={isDeafened}
            onJoinVoice={handleJoinVoice}
            onLeaveVoice={handleLeaveVoice}
            onToggleMute={() => setIsMuted((v) => !v)}
            onToggleDeafen={() => setIsDeafened((v) => !v)}
            onSendMessage={handleSendMessage}
            onEditMessage={handleEditMessage}
            onDeleteMessage={handleDeleteMessage}
            onToggleReaction={handleToggleReaction}
            onTogglePinMessage={handleTogglePinMessage}
            onOpenInviteModal={() => setInviteOpen(true)}
            onOpenManageGroupModal={() => setGroupModalMode('manage')}
            onStartDmWithMember={handleStartDmWithMember}
            onNotify={notify}
          />

          {/* PANNEAU DROIT : LISTE DES MEMBRES */}
          {viewMode === 'community' && showMemberList && activeCommunity && (
            <div className="hidden h-full md:flex">
              <MemberListSidebar
                theme={theme}
                members={communityMembers}
                memberRoles={activeCommunity.memberRoles}
                currentUserId={currentUser.id}
                onStartDmWithMember={handleStartDmWithMember}
                onToggleFriend={handleToggleFriend}
              />
            </div>
          )}
        </>
      )}

      {/* NOTIFICATION VISUELLE (TOAST) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-[calc(1.25rem+var(--mobile-nav-h,0px))] z-50 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xl ${
            theme === 'dark'
              ? 'border-[#373c4a] bg-[#22252e] text-slate-100'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <Bell className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Fermer la notification"
            className="ml-1 text-slate-400 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* MODALES INTERACTIVES */}
      {createCommunityOpen && (
        <CreateCommunityModal
          theme={theme}
          onClose={() => setCreateCommunityOpen(false)}
          onCreate={handleCreateCommunity}
        />
      )}

      {settingsOpen && activeCommunity && (
        <CommunitySettingsModal
          theme={theme}
          community={activeCommunity}
          allMembers={members}
          onClose={() => setSettingsOpen(false)}
          onUpdateGeneral={handleUpdateCommunityGeneral}
          onChangeMemberRole={handleChangeMemberRole}
          onAddMember={handleAddMemberToCommunity}
          onRemoveMember={handleRemoveMemberFromCommunity}
          onRegenerateInvite={() => {
            const code = Math.random().toString(36).slice(2, 8);
            handleUpdateCommunityGeneral({ inviteCode: `sangisa.gg/${code}` });
            notify('Nouveau lien d’invitation généré.');
          }}
          onDeleteCommunity={handleDeleteCommunity}
          onNotify={notify}
        />
      )}

      {inviteOpen && activeCommunity && (
        <InviteModal
          theme={theme}
          community={activeCommunity}
          allMembers={members}
          onClose={() => setInviteOpen(false)}
          onInviteMember={handleAddMemberToCommunity}
        />
      )}

      {newDmOpen && (
        <NewDmModal
          theme={theme}
          members={members}
          currentUserId={currentUser.id}
          onClose={() => setNewDmOpen(false)}
          onStartDm={handleStartDmWithMember}
        />
      )}

      {groupModalMode && (
        <GroupModal
          theme={theme}
          mode={groupModalMode}
          existingGroup={
            groupModalMode === 'manage' && activeConversation?.kind === 'group'
              ? activeConversation
              : null
          }
          members={members}
          currentUserId={currentUser.id}
          onClose={() => setGroupModalMode(null)}
          onCreateGroup={handleCreateGroup}
          onUpdateGroup={handleUpdateGroup}
          onLeaveGroup={handleLeaveGroup}
        />
      )}
    </div>
  );
}

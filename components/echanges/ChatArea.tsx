'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Edit2,
  Eye,
  FileText,
  Headphones,
  Image as ImageIcon,
  Menu,
  Mic,
  MicOff,
  MoreVertical,
  Paperclip,
  PhoneOff,
  Pin,
  Reply,
  Search,
  Send,
  Smile,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import {
  QUICK_EMOJIS,
  type ExchangeAttachment,
  type ExchangeChannel,
  type ExchangeCommunity,
  type ExchangeMember,
  type ExchangeMessage,
  type MemberRole,
  type PrivateConversation,
} from '@/data/echangesData';
import {
  COMMUNITY_TONE_CLASSES,
  PRESENCE_META,
  ROLE_META,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';
import { ChannelIcon } from '@/components/echanges/ChannelIcon';
import { useDismissMenus } from '@/components/echanges/useDismissMenus';

interface ChatAreaProps {
  theme: ExchangeTheme;
  mode: 'community' | 'dm';
  community: ExchangeCommunity | null;
  channel: ExchangeChannel | null;
  conversation: PrivateConversation | null;
  messages: ExchangeMessage[];
  members: ExchangeMember[];
  currentUserId: string;
  showMemberList: boolean;
  onToggleMemberList: () => void;
  /** Petit écran : la liste des membres s'ouvre en tiroir. */
  onOpenMembersDrawer: () => void;
  onOpenMobileMenu: () => void;
  // Voice props
  isVoiceConnected: boolean;
  isMuted: boolean;
  isDeafened: boolean;
  onJoinVoice: (channelId: string) => void;
  onLeaveVoice: () => void;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  // Message actions
  onSendMessage: (
    content: string,
    replyToId?: string,
    attachments?: ExchangeAttachment[],
  ) => void;
  onEditMessage: (messageId: string, newContent: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onTogglePinMessage: (messageId: string) => void;
  // Extra actions
  onOpenInviteModal: () => void;
  onOpenManageGroupModal: () => void;
  onStartDmWithMember: (memberId: string) => void;
  onNotify: (msg: string) => void;
}

const SIMULATED_ATTACHMENTS_PRESETS: Omit<ExchangeAttachment, 'id'>[] = [
  {
    name: 'openapi-webhook-schema.yaml',
    size: '2,8 Ko · YAML',
    kind: 'code',
    previewText: 'paths:\n  /webhooks/kongopay:\n    post:\n      security: [HmacSignature]',
  },
  {
    name: 'maquette-dashboard-v2.png',
    size: '1,1 Mo · Image UI',
    kind: 'image',
    previewText: 'Capture maquette interface responsive Dark & Light',
  },
  {
    name: 'Architecture_Sangisa_ADR04.pdf',
    size: '540 Ko · Document',
    kind: 'document',
  },
];

export function ChatArea({
  theme,
  mode,
  community,
  channel,
  conversation,
  messages,
  members,
  currentUserId,
  showMemberList,
  onToggleMemberList,
  onOpenMembersDrawer,
  onOpenMobileMenu,
  isVoiceConnected,
  isMuted,
  isDeafened,
  onJoinVoice,
  onLeaveVoice,
  onToggleMute,
  onToggleDeafen,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onToggleReaction,
  onTogglePinMessage,
  onOpenInviteModal,
  onOpenManageGroupModal,
  onStartDmWithMember,
  onNotify,
}: ChatAreaProps) {
  const t = getThemeTokens(theme);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);

  // États compositeur
  const [draft, setDraft] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ExchangeAttachment[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showPreviewBeforeSend, setShowPreviewBeforeSend] = useState(false);

  // États contextuels sur messages
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [reactionPickerForMsg, setReactionPickerForMsg] = useState<string | null>(null);
  const [openMenuForMsg, setOpenMenuForMsg] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  useDismissMenus(
    Boolean(optionsMenuOpen || showEmojiPicker || showAttachmentMenu || reactionPickerForMsg || openMenuForMsg),
    () => {
      setOptionsMenuOpen(false);
      setShowEmojiPicker(false);
      setShowAttachmentMenu(false);
      setReactionPickerForMsg(null);
      setOpenMenuForMsg(null);
    },
  );

  // Supprimer le message d'un autre : réservé à l'équipe de la communauté.
  const canModerate =
    mode === 'community' && (community?.memberRoles[currentUserId] ?? 'Membre') !== 'Membre';

  const memberMap = useMemo(() => {
    const map = new Map<string, ExchangeMember>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const messageMap = useMemo(() => {
    const map = new Map<string, ExchangeMessage>();
    messages.forEach((m) => map.set(m.id, m));
    return map;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((msg) => {
      const author = memberMap.get(msg.authorId);
      return (
        msg.content.toLowerCase().includes(q) ||
        author?.name.toLowerCase().includes(q)
      );
    });
  }, [messages, searchQuery, memberMap]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.pinned),
    [messages],
  );

  const replyingToMessage = replyingToId ? messageMap.get(replyingToId) ?? null : null;

  // En-tête contextuel DM / Groupe / Salon
  const headerInfo = useMemo(() => {
    if (mode === 'dm' && conversation) {
      if (conversation.kind === 'group') {
        return {
          title: conversation.name || 'Groupe privé',
          subtitle: `${conversation.participantIds.length} participants · Groupe privé`,
          memberCount: conversation.participantIds.length,
          isGroup: true,
          other: undefined,
        };
      }
      const otherId = conversation.participantIds.find((id) => id !== currentUserId);
      const other = otherId ? memberMap.get(otherId) : undefined;
      return {
        title: other?.name ?? 'Conversation privée',
        subtitle: other
          ? `${other.handle} · ${PRESENCE_META[other.status].label}`
          : 'Message direct',
        memberCount: null,
        isGroup: false,
        other,
      };
    }
    return {
      title: channel?.name ?? 'salon',
      subtitle: channel?.topic ?? '',
      memberCount: community?.memberCount ?? members.length,
      isGroup: false,
      other: undefined,
    };
  }, [mode, conversation, channel, community, members.length, currentUserId, memberMap]);

  const handleSubmitMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && pendingAttachments.length === 0) return;
    onSendMessage(
      draft.trim() || 'Pièce jointe partagée',
      replyingToId ?? undefined,
      pendingAttachments.length > 0 ? pendingAttachments : undefined,
    );
    setDraft('');
    setReplyingToId(null);
    setPendingAttachments([]);
    setShowPreviewBeforeSend(false);
    setShowEmojiPicker(false);
    setShowAttachmentMenu(false);
  };

  const handleCopyMessage = async (msg: ExchangeMessage) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(msg.content);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedMsgId(msg.id);
    onNotify('Message copié dans le presse-papiers.');
    setTimeout(() => setCopiedMsgId(null), 1800);
    setOpenMenuForMsg(null);
  };

  const addSimulatedAttachment = (presetIndex: number) => {
    const preset = SIMULATED_ATTACHMENTS_PRESETS[presetIndex];
    if (!preset) return;
    setPendingAttachments((prev) => [
      ...prev,
      { ...preset, id: `att-${Date.now()}-${prev.length}` },
    ]);
    setShowAttachmentMenu(false);
  };

  // Vue vide si rien sélectionné
  if (mode === 'community' && !channel) {
    return (
      <div className={`flex flex-1 flex-col items-center justify-center p-8 text-center ${t.mainBg}`}>
        <ChannelIcon type="text" className={`h-10 w-10 ${t.textMuted}`} />
        <h2 className={`mt-3 font-display text-lg font-bold ${t.textPrimary}`}>
          Sélectionnez un salon pour discuter
        </h2>
        <p className={`mt-1 max-w-md text-xs ${t.textMuted}`}>
          Choisissez un salon textuel, vocal ou d&apos;annonces dans la barre latérale ou créez-en un nouveau.
        </p>
      </div>
    );
  }

  if (mode === 'dm' && !conversation) {
    return (
      <div className={`flex flex-1 flex-col items-center justify-center p-8 text-center ${t.mainBg}`}>
        <Users className={`h-10 w-10 ${t.textMuted}`} aria-hidden="true" />
        <h2 className={`mt-3 font-display text-lg font-bold ${t.textPrimary}`}>
          Aucune conversation sélectionnée
        </h2>
        <p className={`mt-1 max-w-md text-xs ${t.textMuted}`}>
          Ouvrez un message privé récent ou démarrez un groupe de discussion avec d&apos;autres membres.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Espace de discussion"
      className={`relative flex h-full min-w-0 flex-1 flex-col ${t.mainBg}`}
    >
      {/* EN-TÊTE DU SALON OU DE LA CONVERSATION */}
      <header className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 ${t.borderHairline}`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Ouvrir le panneau des salons"
            className={`rounded-lg p-1.5 lg:hidden ${t.textSecondary} ${t.hoverRow}`}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {mode === 'community' && channel ? (
            <ChannelIcon
              type={channel.type}
              className={`h-5 w-5 shrink-0 ${
                channel.type === 'voice' ? t.emeraldText : channel.type === 'announcement' ? 'text-orange-600' : t.textMuted
              }`}
            />
          ) : headerInfo.isGroup ? (
            <Users className="h-5 w-5 shrink-0 text-blue-500" aria-hidden="true" />
          ) : (
            <Avatar
              initials={headerInfo.other?.initials ?? '??'}
              name={headerInfo.title}
              tone={headerInfo.other?.avatarTone ?? 'slate'}
              size="sm"
            />
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className={`truncate font-display text-sm font-bold ${t.textPrimary}`}>
                {headerInfo.title}
              </h1>
              {headerInfo.memberCount !== null && !headerInfo.isGroup && (
                <span className={`hidden shrink-0 text-xs whitespace-nowrap tabular-nums sm:inline ${t.textMuted}`}>
                  · {headerInfo.memberCount.toLocaleString('fr-FR')} membres
                </span>
              )}
            </div>
            {headerInfo.subtitle && (
              <p className={`truncate text-xs ${t.textMuted}`}>{headerInfo.subtitle}</p>
            )}
          </div>
        </div>

        {/* Contrôles d'en-tête : Recherche, Épinglés, Membres, Options */}
        <div className="flex shrink-0 items-center gap-1.5">
          {mode === 'dm' && conversation?.kind === 'group' && (
            <button
              type="button"
              onClick={onOpenManageGroupModal}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${t.accentSoftBtn}`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Gérer le groupe</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPinnedDrawer((v) => !v)}
            title="Messages épinglés"
            aria-label="Messages épinglés"
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
              showPinnedDrawer ? t.activeRow : `${t.textSecondary} ${t.hoverRow}`
            }`}
          >
            <Pin className="h-4 w-4" aria-hidden="true" />
            <span className="hidden font-mono text-[11px] sm:inline tabular-nums">
              {pinnedMessages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setSearchQuery('');
            }}
            title="Rechercher dans les messages"
            aria-label="Rechercher dans les messages"
            className={`touch-target rounded-lg p-1.5 transition-colors ${
              searchOpen ? t.activeRow : `${t.textSecondary} ${t.hoverRow}`
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          {mode === 'community' && (
            <button
              type="button"
              onClick={onOpenMembersDrawer}
              title="Afficher les membres"
              aria-label="Afficher les membres"
              className={`touch-target rounded-lg p-1.5 transition-colors lg:hidden ${t.textSecondary} ${t.hoverRow}`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {mode === 'community' && (
            <button
              type="button"
              onClick={onToggleMemberList}
              title={showMemberList ? 'Masquer les membres' : 'Afficher les membres'}
              aria-label={showMemberList ? 'Masquer les membres' : 'Afficher les membres'}
              className={`hidden rounded-lg p-1.5 transition-colors lg:block ${
                showMemberList ? t.activeRow : `${t.textSecondary} ${t.hoverRow}`
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <div className="relative" data-menu>
            <button
              type="button"
              aria-expanded={optionsMenuOpen}
              onClick={() => setOptionsMenuOpen((v) => !v)}
              title="Options du salon"
              aria-label="Options du salon"
              className={`touch-target rounded-lg p-1.5 transition-colors ${t.textSecondary} ${t.hoverRow}`}
            >
              <MoreVertical className="h-4 w-4" aria-hidden="true" />
            </button>

            {optionsMenuOpen && (
              <div
                className={`absolute top-10 right-0 z-40 w-56 rounded-xl border p-1.5 shadow-xl ${t.modalBg}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowPinnedDrawer(true);
                    setOptionsMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${t.hoverRow}`}
                >
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Voir les messages épinglés</span>
                </button>
                {mode === 'community' && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenInviteModal();
                      setOptionsMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${t.hoverRow}`}
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inviter dans ce salon</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onNotify(`Lien de « ${headerInfo.title} » copié.`);
                    setOptionsMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${t.hoverRow}`}
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copier le lien direct</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* BARRE DE RECHERCHE DANS LES MESSAGES */}
      {searchOpen && (
        <div className={`flex items-center gap-2 border-b px-4 py-2 ${t.borderHairline} ${t.surfaceSubtle}`}>
          <Search className={`h-4 w-4 shrink-0 ${t.textMuted}`} aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer les messages par mot-clé ou auteur..."
            className={`min-w-0 flex-1 bg-transparent text-xs focus:outline-none ${t.textPrimary}`}
          />
          <span className={`font-mono text-[11px] tabular-nums ${t.textMuted}`}>
            {filteredMessages.length} résultat{filteredMessages.length > 1 ? 's' : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            aria-label="Fermer la recherche"
            className={`rounded p-1 ${t.textMuted} ${t.hoverRow}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* TIROIR MESSAGES ÉPINGLÉS */}
      {showPinnedDrawer && (
        <div className={`border-b p-4 ${t.borderHairline} ${t.surfaceSubtle}`}>
          <div className="flex items-center justify-between">
            <h2 className={`flex items-center gap-1.5 text-xs font-bold ${t.textPrimary}`}>
              <Pin className={`h-3.5 w-3.5 ${t.amberText}`} aria-hidden="true" />
              <span>Messages épinglés ({pinnedMessages.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowPinnedDrawer(false)}
              className={`text-xs ${t.textMuted} hover:underline`}
            >
              Fermer
            </button>
          </div>
          {pinnedMessages.length > 0 ? (
            <ul className="mt-2.5 space-y-2">
              {pinnedMessages.map((pm) => {
                const author = memberMap.get(pm.authorId);
                return (
                  <li
                    key={pm.id}
                    className={`rounded-lg border p-2.5 text-xs ${t.surfaceElevated}`}
                  >
                    <p className={`font-semibold ${t.textPrimary}`}>
                      {author?.name ?? 'Membre'}{' '}
                      <span className={`font-normal ${t.textMuted}`}>· {pm.createdAt}</span>
                    </p>
                    <p className={`mt-1 ${t.textSecondary}`}>{pm.content}</p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={`mt-2 text-xs ${t.textMuted}`}>
              Aucun message épinglé dans ce salon.
            </p>
          )}
        </div>
      )}

      {/* INTERFACE SPÉCIALE SALON VOCAL (SIMULATION FRONTEND) */}
      {mode === 'community' && channel?.type === 'voice' ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 ${t.surfaceElevated}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Salon vocal (interface simulée)</span>
                </p>
                <h2 className={`mt-1 font-display text-xl font-bold ${t.textPrimary}`}>
                  {channel.name}
                </h2>
                <p className={`mt-0.5 text-xs ${t.textMuted}`}>{channel.topic}</p>
              </div>

              {isVoiceConnected ? (
                <button
                  type="button"
                  onClick={onLeaveVoice}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <PhoneOff className="h-4 w-4" aria-hidden="true" />
                  <span>Quitter le vocal</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onJoinVoice(channel.id)}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Rejoindre le salon vocal</span>
                </button>
              )}
            </div>

            {/* Participants en vocal */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(channel.voiceParticipants ?? []).map((pid) => {
                const participant = memberMap.get(pid);
                if (!participant) return null;
                const isSelf = pid === currentUserId;
                return (
                  <div
                    key={pid}
                    className={`flex flex-col items-center rounded-xl border p-4 text-center ${t.surfaceSubtle} ${
                      isSelf && !isMuted ? 'ring-2 ring-emerald-500/60' : ''
                    }`}
                  >
                    <Avatar
                      initials={participant.initials}
                      name={participant.name}
                      tone={participant.avatarTone}
                      size="lg"
                    />
                    <p className={`mt-2.5 text-xs font-semibold ${t.textPrimary}`}>
                      {participant.name}
                    </p>
                    <p className={`mt-0.5 text-[11px] ${t.textMuted}`}>
                      {isSelf && isMuted ? 'Micro coupé' : 'Audio actif'}
                    </p>
                  </div>
                );
              })}

              {(channel.voiceParticipants?.length ?? 0) === 0 && (
                <div className={`col-span-full rounded-xl border p-6 text-center text-xs ${t.surfaceSubtle} ${t.textMuted}`}>
                  Personne n&apos;est encore dans ce salon vocal. Cliquez sur « Rejoindre » pour démarrer la session.
                </div>
              )}
            </div>

            {isVoiceConnected && (
              <div className={`mt-5 flex items-center justify-center gap-3 border-t pt-4 ${t.borderHairline}`}>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold ${
                    isMuted
                      ? t.dangerSoftBtn
                      : `${t.borderHairline} ${t.textPrimary}`
                  }`}
                >
                  {isMuted ? (
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isMuted ? 'Réactiver le micro' : 'Couper le micro'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleDeafen}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold ${
                    isDeafened
                      ? t.dangerSoftBtn
                      : `${t.borderHairline} ${t.textPrimary}`
                  }`}
                >
                  <Headphones className="h-4 w-4" aria-hidden="true" />
                  <span>{isDeafened ? 'Désactiver sourdine' : 'Mode sourdine'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* HISTORIQUE DES MESSAGES */}
          <div className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
            {/* Bannière d'accueil en haut du fil */}
            <div className={`mb-5 border-b pb-4 ${t.borderHairline}`}>
              <div
                className={`inline-flex min-h-12 min-w-12 items-center justify-center rounded-2xl ${
                  headerInfo.other
                    ? ''
                    : mode === 'dm'
                    ? COMMUNITY_TONE_CLASSES[conversation?.groupTone ?? 'blue']
                    : t.isDark
                      ? 'bg-[#2a2e39] text-slate-200'
                      : 'bg-slate-100 text-slate-700'
                }`}
              >
                {headerInfo.other ? (
                  <Avatar
                    initials={headerInfo.other.initials}
                    name={headerInfo.other.name}
                    tone={headerInfo.other.avatarTone}
                    size="lg"
                  />
                ) : mode === 'dm' ? (
                  <Users className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <ChannelIcon type={channel?.type ?? 'text'} className="h-6 w-6" />
                )}
              </div>
              <h2 className={`mt-3 font-display text-lg font-bold ${t.textPrimary}`}>
                {mode === 'dm'
                  ? headerInfo.isGroup ? headerInfo.title : `Votre échange avec ${headerInfo.title}`
                  : `Bienvenue dans « ${headerInfo.title} »`}
              </h2>
              <p className={`mt-1 text-xs ${t.textMuted}`}>
                {headerInfo.subtitle || 'Échangez librement avec les membres de la communauté.'}
              </p>
            </div>

            {filteredMessages.length > 0 ? (
              filteredMessages.map((msg) => {
                const author = memberMap.get(msg.authorId);
                const role: MemberRole =
                  community?.memberRoles[msg.authorId] ?? 'Membre';
                const repliedMsg = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;
                const repliedAuthor = repliedMsg
                  ? memberMap.get(repliedMsg.authorId)
                  : undefined;
                const isOwn = msg.authorId === currentUserId;
                const isEditing = editingMessageId === msg.id;

                return (
                  <article
                    key={msg.id}
                    className={`group relative rounded-xl px-3 py-2.5 transition-colors ${t.hoverRow}`}
                  >
                    {/* Fil de réponse au-dessus du message */}
                    {repliedMsg && (
                      <div className={`mb-1.5 flex items-center gap-2 pl-10 text-xs ${t.textMuted}`}>
                        <Reply className={`h-3 w-3 shrink-0 rotate-180 ${t.accentText}`} aria-hidden="true" />
                        <span className={`shrink-0 font-semibold whitespace-nowrap ${t.accentText}`}>
                          {repliedAuthor?.name ?? 'Membre'}
                        </span>
                        <span className="truncate">{repliedMsg.content}</span>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (author && author.id !== currentUserId) {
                            onStartDmWithMember(author.id);
                          }
                        }}
                        title={
                          author && author.id !== currentUserId
                            ? `Envoyer un message privé à ${author.name}`
                            : author?.name
                        }
                        className="relative mt-0.5 shrink-0"
                      >
                        <Avatar
                          initials={author?.initials ?? '??'}
                          name={author?.name ?? 'Membre'}
                          tone={author?.avatarTone ?? 'slate'}
                          size="md"
                        />
                        <span
                          className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ${
                            t.isDark ? 'ring-[#1f222a]' : 'ring-white'
                          } ${PRESENCE_META[author?.status ?? 'offline'].dotClass}`}
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className={`font-display text-sm font-semibold ${t.textPrimary}`}>
                            {author?.name ?? 'Membre'}
                          </span>
                          {mode === 'community' && role !== 'Membre' && (
                            <span
                              className={`text-[11px] font-semibold ${
                                t.isDark ? ROLE_META[role].darkClass : ROLE_META[role].lightClass
                              }`}
                            >
                              {role}
                            </span>
                          )}
                          <span className={`text-[11px] ${t.textMuted}`}>
                            {msg.createdAt}
                          </span>
                          {msg.edited && (
                            <span className={`text-[10px] ${t.textMuted}`}>(modifié)</span>
                          )}
                          {msg.pinned && (
                            <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${t.amberText}`}>
                              <Pin className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>Épinglé</span>
                            </span>
                          )}
                        </div>

                        {/* Contenu ou champ d'édition inline */}
                        {isEditing ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (editingDraft.trim()) {
                                onEditMessage(msg.id, editingDraft.trim());
                              }
                              setEditingMessageId(null);
                            }}
                            className="mt-2 space-y-2"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={editingDraft}
                              onChange={(e) => setEditingDraft(e.target.value)}
                              className={`w-full rounded-lg border px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
                            />
                            <div className="flex items-center gap-2 text-xs">
                              <button
                                type="submit"
                                className="rounded-md bg-blue-700 px-3 py-1 font-semibold text-white hover:bg-blue-800"
                              >
                                Enregistrer
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMessageId(null)}
                                className={t.textMuted}
                              >
                                Annuler
                              </button>
                            </div>
                          </form>
                        ) : (
                          <p className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${t.textSecondary}`}>
                            {msg.content}
                          </p>
                        )}

                        {/* Pièces jointes simulées */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-2.5 space-y-2">
                            {msg.attachments.map((att) => (
                              <div
                                key={att.id}
                                className={`max-w-md rounded-xl border p-3 ${t.surfaceSubtle}`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {att.kind === 'code' ? (
                                      <Code2 className="h-4 w-4 shrink-0 text-orange-500" aria-hidden="true" />
                                    ) : att.kind === 'image' ? (
                                      <ImageIcon className={`h-4 w-4 shrink-0 ${t.emeraldText}`} aria-hidden="true" />
                                    ) : (
                                      <FileText className={`h-4 w-4 shrink-0 ${t.accentText}`} aria-hidden="true" />
                                    )}
                                    <div className="min-w-0">
                                      <p className={`truncate font-mono text-xs font-semibold ${t.textPrimary}`}>
                                        {att.name}
                                      </p>
                                      <p className={`text-[11px] ${t.textMuted}`}>{att.size}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onNotify(`Aperçu de ${att.name} ouvert.`)}
                                    className={`whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-semibold ${t.accentSoftBtn}`}
                                  >
                                    Aperçu
                                  </button>
                                </div>
                                {att.previewText && (
                                  <pre
                                    className={`mt-2 overflow-x-auto rounded-lg p-2.5 font-mono text-[11px] ${
                                      t.isDark
                                        ? 'bg-[#111318] text-slate-300'
                                        : 'bg-slate-900 text-slate-100'
                                    }`}
                                  >
                                    <code>{att.previewText}</code>
                                  </pre>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Réactions emojis */}
                        {msg.reactions.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {msg.reactions.map((rx) => (
                              <button
                                key={rx.emoji}
                                type="button"
                                onClick={() => onToggleReaction(msg.id, rx.emoji)}
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs tabular-nums transition-colors ${
                                  rx.reactedByMe
                                    ? t.reactionActive
                                    : `${t.borderHairline} ${t.surfaceSubtle} ${t.textSecondary}`
                                }`}
                              >
                                <span>{rx.emoji}</span>
                                <span className="font-mono text-[11px]">{rx.count}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Barre d'actions contextuelles au survol */}
                    <div
                      data-menu
                      className={`absolute -top-3 right-3 z-20 hidden items-center gap-0.5 rounded-lg border p-0.5 shadow-md group-hover:flex group-focus-within:flex ${t.surfaceElevated}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setReactionPickerForMsg(
                            reactionPickerForMsg === msg.id ? null : msg.id,
                          )
                        }
                        title="Ajouter une réaction"
                        aria-label="Ajouter une réaction"
                        className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                      >
                        <Smile className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyingToId(msg.id)}
                        title="Répondre"
                        aria-label="Répondre à ce message"
                        className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                      >
                        <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {isOwn && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMessageId(msg.id);
                            setEditingDraft(msg.content);
                          }}
                          title="Modifier"
                          aria-label="Modifier ce message"
                          className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuForMsg(openMenuForMsg === msg.id ? null : msg.id)
                        }
                        title="Plus d'actions"
                        aria-label="Menu contextuel du message"
                        className={`rounded-md p-1.5 ${t.textSecondary} ${t.hoverRow}`}
                      >
                        <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Sélecteur rapide d'émoji sur le message */}
                    {reactionPickerForMsg === msg.id && (
                      <div
                        data-menu
                        className={`absolute top-6 right-4 z-30 flex flex-wrap gap-1 rounded-xl border p-2 shadow-xl ${t.modalBg}`}
                      >
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              onToggleReaction(msg.id, em);
                              setReactionPickerForMsg(null);
                            }}
                            className={`rounded-md p-1.5 text-sm ${t.hoverRow}`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Menu contextuel complet (Modifier, Supprimer, Copier, Épingler) */}
                    {openMenuForMsg === msg.id && (
                      <div
                        data-menu
                        className={`absolute top-6 right-3 z-30 w-44 rounded-xl border p-1.5 shadow-xl ${t.modalBg}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg)}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${t.hoverRow}`}
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Copier le texte</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onTogglePinMessage(msg.id);
                            setOpenMenuForMsg(null);
                          }}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${t.hoverRow}`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{msg.pinned ? 'Désépingler' : 'Épingler'}</span>
                        </button>
                        {isOwn && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMessageId(msg.id);
                              setEditingDraft(msg.content);
                              setOpenMenuForMsg(null);
                            }}
                            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${t.hoverRow}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Modifier</span>
                          </button>
                        )}
                        {(isOwn || canModerate) && <button
                          type="button"
                          onClick={() => {
                            onDeleteMessage(msg.id);
                            setOpenMenuForMsg(null);
                          }}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${t.dangerText} hover:bg-rose-500/15`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Supprimer</span>
                        </button>}
                      </div>
                    )}
                  </article>
                );
              })
            ) : (
              <div className={`py-12 text-center text-xs ${t.textMuted}`}>
                Aucun message ne correspond à votre filtre.
              </div>
            )}
          </div>

          {/* ZONE DE RÉDACTION AVEC APERÇU, RÉPONSE, ÉMOJIS ET PIÈCES JOINTES */}
          <div className={`shrink-0 border-t px-4 pt-3 pb-4 ${t.borderHairline}`}>
            {/* Bandeau réponse en cours */}
            {replyingToMessage && (
              <div
                className={`mb-2 flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs ${t.surfaceSubtle}`}
              >
                <span className={`truncate ${t.textSecondary}`}>
                  Réponse à{' '}
                  <strong className={t.textPrimary}>
                    {memberMap.get(replyingToMessage.authorId)?.name ?? 'Membre'}
                  </strong>{' '}
                  : {replyingToMessage.content}
                </span>
                <button
                  type="button"
                  onClick={() => setReplyingToId(null)}
                  aria-label="Annuler la réponse"
                  className={t.textMuted}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Pièces jointes en attente */}
            {pendingAttachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {pendingAttachments.map((att) => (
                  <div
                    key={att.id}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${t.surfaceElevated}`}
                  >
                    <Paperclip className={`h-3.5 w-3.5 ${t.accentText}`} aria-hidden="true" />
                    <span className={`font-mono text-[11px] ${t.textPrimary}`}>{att.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAttachments((prev) => prev.filter((a) => a.id !== att.id))
                      }
                      aria-label={`Retirer ${att.name}`}
                      className={t.textMuted}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Aperçu avant envoi */}
            {showPreviewBeforeSend && (draft.trim() || pendingAttachments.length > 0) && (
              <div className={`mb-2 rounded-xl border p-3 ${t.surfaceSubtle}`}>
                <p className={`text-[11px] font-semibold ${t.accentText}`}>
                  Aperçu avant envoi
                </p>
                <p className={`mt-1 whitespace-pre-wrap text-sm ${t.textPrimary}`}>
                  {draft.trim() || '(Pièce jointe uniquement)'}
                </p>
              </div>
            )}

            <form
              onSubmit={handleSubmitMessage}
              className={`relative flex items-end gap-2 rounded-xl border p-2 ${t.inputBg}`}
            >
              {/* Bouton pièce jointe simulée */}
              <div className="relative" data-menu>
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachmentMenu((v) => !v);
                    setShowEmojiPicker(false);
                  }}
                  title="Joindre un fichier simulé"
                  aria-label="Joindre un fichier"
                  className={`rounded-lg p-2 transition-colors ${t.textMuted} ${t.hoverRow}`}
                >
                  <Paperclip className="h-4 w-4" aria-hidden="true" />
                </button>

                {showAttachmentMenu && (
                  <div
                    className={`absolute bottom-12 left-0 z-30 w-64 rounded-xl border p-2 shadow-xl ${t.modalBg}`}
                  >
                    <p className={`px-2 py-1 text-[11px] font-semibold ${t.textMuted}`}>
                      Joindre une ressource simulée
                    </p>
                    {SIMULATED_ATTACHMENTS_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => addSimulatedAttachment(idx)}
                        className={`mt-1 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs ${t.hoverRow}`}
                      >
                        {preset.kind === 'code' ? (
                          <Code2 className="h-4 w-4 text-orange-500" aria-hidden="true" />
                        ) : preset.kind === 'image' ? (
                          <ImageIcon className={`h-4 w-4 ${t.emeraldText}`} aria-hidden="true" />
                        ) : (
                          <FileText className={`h-4 w-4 ${t.accentText}`} aria-hidden="true" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[11px] font-semibold">
                            {preset.name}
                          </p>
                          <p className={`text-[10px] ${t.textMuted}`}>{preset.size}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitMessage(e);
                  }
                }}
                aria-label={
                  mode === 'dm' ? `Message à ${headerInfo.title}` : `Message dans ${headerInfo.title}`
                }
                placeholder="Votre message…"
                className="field-sizing-content max-h-32 min-h-9 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm focus:outline-none"
              />

              {/* Bouton Aperçu avant envoi */}
              <button
                type="button"
                onClick={() => setShowPreviewBeforeSend((v) => !v)}
                title="Aperçu avant envoi"
                aria-label="Aperçu du message avant envoi"
                className={`max-sm:hidden rounded-lg p-2 transition-colors ${
                  showPreviewBeforeSend ? t.accentText : t.textMuted
                } ${t.hoverRow}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Bouton Émojis */}
              <div className="relative" data-menu>
                <button
                  type="button"
                  onClick={() => {
                    setShowEmojiPicker((v) => !v);
                    setShowAttachmentMenu(false);
                  }}
                  title="Insérer un émoji"
                  aria-label="Insérer un émoji"
                  className={`rounded-lg p-2 transition-colors ${t.textMuted} ${t.hoverRow}`}
                >
                  <Smile className="h-4 w-4" aria-hidden="true" />
                </button>

                {showEmojiPicker && (
                  <div
                    className={`absolute right-0 bottom-12 z-30 flex w-56 flex-wrap gap-1 rounded-xl border p-2 shadow-xl ${t.modalBg}`}
                  >
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => `${prev}${em}`);
                          setShowEmojiPicker(false);
                        }}
                        className={`rounded-md p-1.5 text-base ${t.hoverRow}`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                aria-label="Envoyer le message"
                disabled={!draft.trim() && pendingAttachments.length === 0}
                className="disabled:cursor-default disabled:opacity-50 inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Envoyer</span>
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  );
}

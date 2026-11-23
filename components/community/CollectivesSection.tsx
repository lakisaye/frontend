'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  BookOpen,
  Check,
  Code2,
  ExternalLink,
  Globe,
  Heart,
  HelpCircle,
  Lock,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Send,
  Settings,
  Shield,
  Terminal,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { QaWorkspace } from '@/components/community/QaWorkspace';
import {
  COLLECTIVE_CATEGORIES,
  CURRENT_USER,
  SUGGESTED_DEVELOPERS,
  type CollectiveCategory,
  type CollectiveJoinMode,
  type CollectivePostKind,
  type CollectiveResource,
  type CollectiveRole,
  type DiscussionItem,
  type ResourceKind,
  type TechnologyCollective,
} from '@/data/sangisaData';

interface CollectivesSectionProps {
  collectives: TechnologyCollective[];
  onUpdateCollectives: React.Dispatch<React.SetStateAction<TechnologyCollective[]>>;
  selectedCollectiveId: string | null;
  onSelectCollectiveId: (id: string | null) => void;
}

type CollectiveTab = 'discussions' | 'qa' | 'resources' | 'members' | 'about';
type DirectoryFilter = 'all' | 'mine' | 'public' | 'restricted';

const DISCUSSION_KINDS: CollectivePostKind[] = [
  'Débat technique',
  'Annonce',
  "Retour d'expérience",
  'Astuce',
  'Veille',
];

const RESOURCE_KINDS: ResourceKind[] = [
  'Documentation officielle',
  'Tutoriel',
  'Lien utile',
  'Dépôt GitHub',
  'Exemple de projet',
  'Guide communautaire',
];

const COVER_THEMES: Record<TechnologyCollective['coverTone'], string> = {
  blue: 'from-blue-900 via-blue-700 to-slate-900',
  emerald: 'from-emerald-900 via-emerald-700 to-slate-900',
  orange: 'from-orange-700 via-amber-600 to-slate-900',
  slate: 'from-slate-900 via-slate-800 to-blue-950',
};

const JOIN_MODE_LABELS: Record<
  CollectiveJoinMode,
  { visibility: 'Public' | 'Privé'; access: 'Ouvert' | 'Sur approbation' | 'Sur invitation' }
> = {
  public: { visibility: 'Public', access: 'Ouvert' },
  approval: { visibility: 'Public', access: 'Sur approbation' },
  invite: { visibility: 'Privé', access: 'Sur invitation' },
};

function renderMentions(text: string) {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span key={`${part}-${index}`} className="font-semibold text-blue-700">
          {part}
        </span>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

/**
 * Sous-module Collectifs technologiques :
 * - Découverte par catégorie (9 familles), recherche et mode d'adhésion
 * - Création d'un collectif
 * - Page dédiée du collectif : Discussions (conversationnel), Questions & Réponses (du collectif),
 *   Ressources communautaires (internes au collectif), Membres et Administration
 */
export function CollectivesSection({
  collectives,
  onUpdateCollectives,
  selectedCollectiveId,
  onSelectCollectiveId,
}: CollectivesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CollectiveCategory>('all');
  const [directoryFilter, setDirectoryFilter] = useState<DirectoryFilter>('all');

  const [collectiveTab, setCollectiveTab] = useState<CollectiveTab>('discussions');
  const [discussionKindFilter, setDiscussionKindFilter] = useState<'all' | CollectivePostKind>('all');

  // États des discussions conversationnelles internes d'un collectif
  const [postKind, setPostKind] = useState<CollectivePostKind>('Débat technique');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCode, setPostCode] = useState('');
  const [showPostCode, setShowPostCode] = useState(false);
  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // États de l'onglet Membres
  const [followedMemberIds, setFollowedMemberIds] = useState<Record<string, boolean>>({});

  // États de l'onglet Ressources
  const [resourceFilter, setResourceFilter] = useState<'all' | ResourceKind>('all');
  const [resTitle, setResTitle] = useState('');
  const [resKind, setResKind] = useState<ResourceKind>('Tutoriel');
  const [resUrl, setResUrl] = useState('');
  const [resDesc, setResDesc] = useState('');

  // États de l'onglet Administration
  const [adminSavedBanner, setAdminSavedBanner] = useState(false);

  // Modal de création de collectif
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createTech, setCreateTech] = useState('');
  const [createCategory, setCreateCategory] = useState<CollectiveCategory>('Frameworks');
  const [createJoinMode, setCreateJoinMode] = useState<CollectiveJoinMode>('public');
  const [createDescription, setCreateDescription] = useState('');
  const [createRules, setCreateRules] = useState(
    'Partager des exemples clairs.\nRespecter la bienveillance et le code de conduite.'
  );

  const activeCollective = useMemo(
    () => collectives.find((c) => c.id === selectedCollectiveId) ?? null,
    [collectives, selectedCollectiveId]
  );

  const filteredCollectives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collectives.filter((col) => {
      if (col.archived) return false;
      if (selectedCategory !== 'all' && col.category !== selectedCategory) return false;
      if (directoryFilter === 'mine' && !col.joined) return false;
      if (directoryFilter === 'public' && col.joinMode !== 'public') return false;
      if (directoryFilter === 'restricted' && col.joinMode === 'public') return false;

      if (q) {
        const hay = `${col.name} ${col.technology} ${col.category} ${col.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [collectives, searchQuery, selectedCategory, directoryFilter]);

  const handleJoinAction = (col: TechnologyCollective) => {
    onUpdateCollectives((prev) =>
      prev.map((item) => {
        if (item.id !== col.id) return item;

        if (item.joined) {
          const nextCount = Math.max(0, item.membersCount - 1);
          return {
            ...item,
            joined: false,
            membersCount: nextCount,
            members: `${nextCount.toLocaleString('fr-FR')} membres`,
            membersList: item.membersList.filter(
              (m) => m.developer.id !== CURRENT_USER.id
            ),
          };
        }

        if (item.joinMode === 'approval' && !item.invited) {
          return {
            ...item,
            pendingApproval: !item.pendingApproval,
          };
        }

        const nextCount = item.membersCount + 1;
        const alreadyInMembers = item.membersList.some(
          (m) => m.developer.id === CURRENT_USER.id
        );
        return {
          ...item,
          joined: true,
          pendingApproval: false,
          membersCount: nextCount,
          members: `${nextCount.toLocaleString('fr-FR')} membres`,
          membersList: alreadyInMembers
            ? item.membersList
            : [
                ...item.membersList,
                {
                  id: `cm-${Date.now()}`,
                  developer: CURRENT_USER,
                  role: 'Membre',
                  joinedAt: "Aujourd'hui",
                  bio: CURRENT_USER.role,
                },
              ],
        };
      })
    );
  };

  const handleCreateCollective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || !createTech.trim()) return;

    const modeMeta = JOIN_MODE_LABELS[createJoinMode];
    const words = createName.trim().split(/\s+/);
    const monogram = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const created: TechnologyCollective = {
      id: `col-${Date.now()}`,
      name: createName.trim(),
      monogram: monogram || 'CL',
      tone: 'blue',
      technology: createTech.trim(),
      category: createCategory,
      coverTone: 'blue',
      members: '1 membre',
      membersCount: 1,
      description:
        createDescription.trim() ||
        `Collectif d'entraide et de partage dédié à ${createTech.trim()}.`,
      createdAt: "Créé aujourd'hui",
      joinMode: createJoinMode,
      visibilityLabel: modeMeta.visibility,
      accessLabel: modeMeta.access,
      joined: true,
      rules: createRules
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      posts: [],
      qaQuestions: [],
      membersList: [
        {
          id: `cm-creator-${Date.now()}`,
          developer: CURRENT_USER,
          role: 'Créateur',
          joinedAt: "Aujourd'hui",
          bio: CURRENT_USER.bio,
        },
      ],
      resources: [],
      pendingRequests: [],
    };

    onUpdateCollectives((prev) => [created, ...prev]);
    setCreateName('');
    setCreateTech('');
    setCreateDescription('');
    setIsCreateOpen(false);
    onSelectCollectiveId(created.id);
    setCollectiveTab('discussions');
  };

  const handlePublishCollectivePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCollective || !postTitle.trim() || !postBody.trim()) return;

    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              posts: [
                {
                  id: `cp-${Date.now()}`,
                  kind: postKind,
                  author: CURRENT_USER,
                  createdAt: "À l'instant",
                  title: postTitle.trim(),
                  content: postBody.trim(),
                  codeSnippet: postCode.trim()
                    ? {
                        filename: `${activeCollective.technology.toLowerCase().replace(/\s+/g, '_')}.txt`,
                        language: activeCollective.technology,
                        code: postCode.trim(),
                      }
                    : undefined,
                  likes: 1,
                  pinned: false,
                  comments: [],
                },
                ...col.posts,
              ],
            }
          : col
      )
    );
    setPostTitle('');
    setPostBody('');
    setPostCode('');
    setShowPostCode(false);
  };

  const handleToggleLikePost = (postId: string) => {
    if (!activeCollective) return;
    const already = Boolean(likedPostIds[postId]);
    setLikedPostIds((prev) => ({ ...prev, [postId]: !already }));
    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              posts: col.posts.map((p) =>
                p.id === postId ? { ...p, likes: p.likes + (already ? -1 : 1) } : p
              ),
            }
          : col
      )
    );
  };

  const handleToggleFollowPost = (postId: string) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              posts: col.posts.map((p) =>
                p.id === postId ? { ...p, following: !p.following } : p
              ),
            }
          : col
      )
    );
  };

  const handleTogglePinPost = (postId: string) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              posts: col.posts.map((p) =>
                p.id === postId ? { ...p, pinned: !p.pinned } : p
              ),
            }
          : col
      )
    );
  };

  const handleDeletePost = (postId: string) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? { ...col, posts: col.posts.filter((p) => p.id !== postId) }
          : col
      )
    );
  };

  const handleAddComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!activeCollective) return;
    const text = (commentInputs[postId] ?? '').trim();
    if (!text) return;

    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              posts: col.posts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      comments: [
                        ...p.comments,
                        {
                          id: `cc-${Date.now()}`,
                          author: CURRENT_USER,
                          createdAt: "À l'instant",
                          content: text,
                        },
                      ],
                    }
                  : p
              ),
            }
          : col
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleInviteToCollective = (devId: string) => {
    if (!activeCollective) return;
    const dev = SUGGESTED_DEVELOPERS.find((d) => d.id === devId);
    if (!dev) return;

    onUpdateCollectives((prev) =>
      prev.map((col) => {
        if (col.id !== activeCollective.id) return col;
        if (col.membersList.some((m) => m.developer.id === dev.id)) return col;
        const nextCount = col.membersCount + 1;
        return {
          ...col,
          membersCount: nextCount,
          members: `${nextCount.toLocaleString('fr-FR')} membres`,
          membersList: [
            ...col.membersList,
            {
              id: `cm-inv-${Date.now()}`,
              developer: dev,
              role: 'Membre',
              joinedAt: 'Invité aujourd’hui',
              bio: dev.bio,
            },
          ],
        };
      })
    );
  };

  const handleChangeMemberRole = (memberId: string, role: CollectiveRole) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? {
              ...col,
              membersList: col.membersList.map((m) =>
                m.id === memberId ? { ...m, role } : m
              ),
            }
          : col
      )
    );
  };

  const handleRemoveMember = (memberId: string) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) => {
        if (col.id !== activeCollective.id) return col;
        const nextCount = Math.max(0, col.membersCount - 1);
        return {
          ...col,
          membersCount: nextCount,
          members: `${nextCount.toLocaleString('fr-FR')} membres`,
          membersList: col.membersList.filter((m) => m.id !== memberId),
        };
      })
    );
  };

  const handleAddCollectiveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCollective || !resTitle.trim()) return;

    const newRes: CollectiveResource = {
      id: `res-${Date.now()}`,
      collectiveId: activeCollective.id,
      collectiveName: activeCollective.name,
      kind: resKind,
      title: resTitle.trim(),
      description: resDesc.trim() || 'Ressource partagée par la communauté.',
      url: resUrl.trim() || 'https://github.com/sangisa',
      authorName: CURRENT_USER.name,
      createdAt: "À l'instant",
    };

    onUpdateCollectives((prev) =>
      prev.map((col) =>
        col.id === activeCollective.id
          ? { ...col, resources: [newRes, ...col.resources] }
          : col
      )
    );
    setResTitle('');
    setResUrl('');
    setResDesc('');
  };

  const handlePendingRequest = (requestId: string, approve: boolean) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) => {
        if (col.id !== activeCollective.id) return col;
        const req = col.pendingRequests.find((r) => r.id === requestId);
        const remaining = col.pendingRequests.filter((r) => r.id !== requestId);
        if (!approve || !req) {
          return { ...col, pendingRequests: remaining };
        }
        const nextCount = col.membersCount + 1;
        return {
          ...col,
          membersCount: nextCount,
          members: `${nextCount.toLocaleString('fr-FR')} membres`,
          pendingRequests: remaining,
          membersList: [
            ...col.membersList,
            {
              id: `cm-req-${Date.now()}`,
              developer: req.developer,
              role: 'Membre',
              joinedAt: "Aujourd'hui",
              bio: req.developer.bio,
            },
          ],
        };
      })
    );
  };

  const handleUpdateCollectiveSettings = (
    patch: Partial<Pick<TechnologyCollective, 'description' | 'joinMode' | 'rules'>>
  ) => {
    if (!activeCollective) return;
    onUpdateCollectives((prev) =>
      prev.map((col) => {
        if (col.id !== activeCollective.id) return col;
        const modeMeta = patch.joinMode ? JOIN_MODE_LABELS[patch.joinMode] : null;
        return {
          ...col,
          ...patch,
          visibilityLabel: modeMeta ? modeMeta.visibility : col.visibilityLabel,
          accessLabel: modeMeta ? modeMeta.access : col.accessLabel,
        };
      })
    );
    setAdminSavedBanner(true);
    setTimeout(() => setAdminSavedBanner(false), 2000);
  };

  // =========================================================================
  // VUE 2 : PAGE DÉDIÉE D'UN COLLECTIF TECHNOLOGIQUE
  // =========================================================================
  if (activeCollective) {
    const currentMembership = activeCollective.membersList.find(
      (m) => m.developer.id === CURRENT_USER.id
    );
    const canManage =
      currentMembership?.role === 'Créateur' ||
      currentMembership?.role === 'Administrateur' ||
      currentMembership?.role === 'Modérateur';

    const isInternalLocked =
      !activeCollective.joined && activeCollective.joinMode !== 'public';

    const filteredDiscussionPosts = activeCollective.posts.filter((p) =>
      discussionKindFilter === 'all' ? true : p.kind === discussionKindFilter
    );

    const sortedPosts = [...filteredDiscussionPosts].sort((a, b) =>
      a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1
    );

    const visibleResources =
      resourceFilter === 'all'
        ? activeCollective.resources
        : activeCollective.resources.filter((r) => r.kind === resourceFilter);

    const handleUpdateCollectiveQa = (
      updater: (prev: DiscussionItem[]) => DiscussionItem[]
    ) => {
      onUpdateCollectives((prev) =>
        prev.map((col) =>
          col.id === activeCollective.id
            ? { ...col, qaQuestions: updater(col.qaQuestions) }
            : col
        )
      );
    };

    return (
      <div className="space-y-6">
        {/* Retour catalogue */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectCollectiveId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Tous les collectifs technologiques</span>
          </button>
          <span className="text-xs text-slate-500">
            {activeCollective.category} · {activeCollective.technology}
          </span>
        </div>

        {/* En-tête du collectif (Section A) */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div
            aria-hidden="true"
            className={`h-28 w-full bg-gradient-to-r ${COVER_THEMES[activeCollective.coverTone]}`}
          />

          <div className="px-6 pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="-mt-10 flex items-end gap-4">
                <div className="rounded-xl bg-white p-1.5 shadow-xs">
                  <Avatar
                    initials={activeCollective.monogram}
                    name={activeCollective.name}
                    tone={activeCollective.tone}
                    size="lg"
                  />
                </div>
                <div className="pb-0.5">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {activeCollective.name}
                  </h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 tabular-nums">
                    <span className="font-semibold text-slate-800">
                      {activeCollective.members}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      {activeCollective.visibilityLabel === 'Public' ? (
                        <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      )}
                      {activeCollective.visibilityLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCollective.accessLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCollective.createdAt}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleJoinAction(activeCollective)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    activeCollective.joined
                      ? 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      : activeCollective.pendingApproval
                      ? 'border border-amber-200 bg-amber-50 text-amber-800'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {activeCollective.joined ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Membre (Quitter)</span>
                    </>
                  ) : activeCollective.pendingApproval ? (
                    <span>Demande envoyée</span>
                  ) : activeCollective.joinMode === 'approval' ? (
                    <span>Demander à rejoindre</span>
                  ) : activeCollective.joinMode === 'invite' && activeCollective.invited ? (
                    <>
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Accepter l&apos;invitation</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rejoindre le collectif</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-700">
              {activeCollective.description}
            </p>

            {/* 5 onglets structurants du collectif */}
            <div className="mt-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setCollectiveTab('discussions')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  collectiveTab === 'discussions'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discussions ({activeCollective.posts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCollectiveTab('qa')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  collectiveTab === 'qa'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Questions &amp; Réponses ({activeCollective.qaQuestions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCollectiveTab('resources')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  collectiveTab === 'resources'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ressources ({activeCollective.resources.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCollectiveTab('members')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  collectiveTab === 'members'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Membres ({activeCollective.membersList.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCollectiveTab('about')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 transition-colors ${
                  collectiveTab === 'about'
                    ? 'bg-blue-700 font-semibold text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Présentation &amp; Administration</span>
              </button>
            </div>
          </div>
        </section>

        {/* Corps du collectif : Contenu principal + Règles rapides */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {/* BARRIÈRE D'ACCÈS POUR COLLECTIFS PRIVÉS / SUR APPROBATION NON REJOINTS */}
            {isInternalLocked &&
              (collectiveTab === 'discussions' ||
                collectiveTab === 'qa' ||
                collectiveTab === 'resources') && (
                <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    Espace réservé aux membres de {activeCollective.name}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                    Les discussions, les questions-réponses du collectif et les ressources communautaires ne sont pas publiques en dehors de ce groupe ({activeCollective.visibilityLabel} · {activeCollective.accessLabel}).
                  </p>
                  <div className="mt-5 flex justify-center">
                    <button
                      type="button"
                      onClick={() => handleJoinAction(activeCollective)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {activeCollective.pendingApproval
                          ? 'Demande envoyée (Annuler)'
                          : activeCollective.joinMode === 'approval'
                          ? 'Demander à rejoindre le collectif'
                          : activeCollective.invited
                          ? 'Accepter l’invitation pour débloquer'
                          : 'Rejoindre le collectif'}
                      </span>
                    </button>
                  </div>
                </section>
              )}

            {/* B1. DISCUSSIONS INTERNES (LOGIQUE CONVERSATIONNELLE) */}
            {collectiveTab === 'discussions' && !isInternalLocked && (
              <>
                {/* En-tête différenciant la logique Discussions de Q&R */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">
                      Discussions internes · {activeCollective.name}
                    </p>
                    <p className="text-slate-500">
                      Échanges libres, débats d&apos;architecture, retours d&apos;expérience, astuces et veille — réservés à ce collectif.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setDiscussionKindFilter('all')}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium ${
                        discussionKindFilter === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Tous
                    </button>
                    {DISCUSSION_KINDS.map((dk) => (
                      <button
                        key={dk}
                        type="button"
                        onClick={() => setDiscussionKindFilter(dk)}
                        className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium ${
                          discussionKindFilter === dk
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {dk}
                      </button>
                    ))}
                  </div>
                </div>

                {activeCollective.joined ? (
                  <form
                    onSubmit={handlePublishCollectivePost}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
                  >
                    <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-3 text-xs font-medium">
                      {DISCUSSION_KINDS.map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setPostKind(kind)}
                          className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 transition-colors ${
                            postKind === kind
                              ? 'bg-blue-50 font-semibold text-blue-700'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {kind}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      required
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder={`Sujet de discussion (${postKind.toLowerCase()}) dans ${activeCollective.name}...`}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />

                    <textarea
                      rows={3}
                      required
                      value={postBody}
                      onChange={(e) => setPostBody(e.target.value)}
                      placeholder="Lancez un débat, partagez un retour d'expérience ou mentionnez un membre avec @..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <AtSign className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Identifier :</span>
                      </span>
                      {SUGGESTED_DEVELOPERS.map((dev) => (
                        <button
                          key={dev.id}
                          type="button"
                          onClick={() =>
                            setPostBody((prev) =>
                              prev ? `${prev.trim()} ${dev.handle} ` : `${dev.handle} `
                            )
                          }
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                        >
                          {dev.handle}
                        </button>
                      ))}
                    </div>

                    {showPostCode && (
                      <textarea
                        rows={4}
                        value={postCode}
                        onChange={(e) => setPostCode(e.target.value)}
                        placeholder={`Extrait ${activeCollective.technology}...`}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                      />
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setShowPostCode((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        <Code2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                        <span>
                          {showPostCode ? 'Retirer le code' : 'Joindre un extrait de code'}
                        </span>
                      </button>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ouvrir la discussion</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-600">
                      Rejoignez ce collectif pour lancer une discussion ou commenter les échanges.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleJoinAction(activeCollective)}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Rejoindre pour participer
                    </button>
                  </div>
                )}

                {sortedPosts.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-display text-sm font-semibold text-slate-900">
                      Aucune discussion pour ce filtre dans {activeCollective.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Lancez un débat technique ou partagez une astuce sur {activeCollective.technology}.
                    </p>
                  </div>
                ) : (
                  sortedPosts.map((post) => {
                    const isLiked = Boolean(likedPostIds[post.id]);
                    return (
                      <article
                        key={post.id}
                        className={`rounded-xl border bg-white p-5 ${
                          post.pinned ? 'border-blue-300' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              initials={post.author.initials}
                              name={post.author.name}
                              tone={post.author.avatarTone}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                <span className="font-semibold text-slate-900">
                                  {post.author.name}
                                </span>
                                <span className="text-slate-400">{post.author.handle}</span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="text-slate-500">{post.createdAt}</span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                                <span className="font-semibold text-blue-700">{post.kind}</span>
                                {post.pinned && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-300">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-orange-600">
                                      <Pin className="h-3 w-3" aria-hidden="true" />
                                      Épinglée
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleFollowPost(post.id)}
                              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                post.following
                                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {post.following ? 'Fil suivi' : 'Suivre'}
                            </button>

                            {canManage && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleTogglePinPost(post.id)}
                                  title={post.pinned ? 'Désépingler' : 'Épingler'}
                                  className={`rounded-md border p-1.5 text-xs transition-colors ${
                                    post.pinned
                                      ? 'border-orange-200 bg-orange-50 text-orange-600'
                                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                                  }`}
                                >
                                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePost(post.id)}
                                  title="Modérer / Supprimer"
                                  className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {renderMentions(post.content)}
                        </p>

                        {post.codeSnippet && (
                          <div className="mt-3.5 overflow-hidden rounded-lg bg-slate-950 text-slate-100">
                            <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-[11px] font-mono text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Terminal className="h-3 w-3 text-orange-400" aria-hidden="true" />
                                {post.codeSnippet.filename}
                              </span>
                              <span>{post.codeSnippet.language}</span>
                            </div>
                            <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                              <code>{post.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}

                        <div className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
                          <button
                            type="button"
                            onClick={() => handleToggleLikePost(post.id)}
                            className={`inline-flex items-center gap-1.5 ${
                              isLiked ? 'font-semibold text-orange-600' : 'hover:text-orange-600'
                            }`}
                          >
                            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{post.likes} pertinent</span>
                          </button>
                          <span className="inline-flex items-center gap-1.5">
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{post.comments.length} échanges</span>
                          </span>
                        </div>

                        {/* Fil conversationnel en ligne */}
                        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                          {post.comments.map((c) => (
                            <div key={c.id} className="flex items-start gap-2.5 text-xs">
                              <Avatar
                                initials={c.author.initials}
                                name={c.author.name}
                                tone={c.author.avatarTone}
                                size="sm"
                              />
                              <div className="rounded-lg bg-slate-50 px-3 py-2 flex-1">
                                <p className="font-semibold text-slate-900">
                                  {c.author.name}{' '}
                                  <span className="font-normal text-slate-400">
                                    · {c.createdAt}
                                  </span>
                                </p>
                                <p className="mt-0.5 text-slate-700">
                                  {renderMentions(c.content)}
                                </p>
                              </div>
                            </div>
                          ))}

                          {activeCollective.joined && (
                            <form
                              onSubmit={(e) => handleAddComment(e, post.id)}
                              className="flex items-center gap-2 pt-1"
                            >
                              <input
                                type="text"
                                value={commentInputs[post.id] ?? ''}
                                onChange={(e) =>
                                  setCommentInputs((prev) => ({
                                    ...prev,
                                    [post.id]: e.target.value,
                                  }))
                                }
                                placeholder="Réagir ou poursuivre la discussion (@membre)..."
                                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                              >
                                Réagir
                              </button>
                            </form>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </>
            )}

            {/* B2. QUESTIONS & RÉPONSES DU COLLECTIF */}
            {collectiveTab === 'qa' && !isInternalLocked && (
              <QaWorkspace
                scope="collective"
                collectiveName={activeCollective.name}
                collectiveVisibility={activeCollective.visibilityLabel}
                collectiveTech={activeCollective.technology}
                canParticipate={activeCollective.joined}
                onRequestJoin={() => handleJoinAction(activeCollective)}
                items={activeCollective.qaQuestions}
                onChangeItems={handleUpdateCollectiveQa}
              />
            )}

            {/* C. MEMBRES DU COLLECTIF */}
            {collectiveTab === 'members' && (
              <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Membres du collectif
                      </h3>
                      <p className="text-xs text-slate-500">
                        Rôles actifs : Créateur, Administrateur, Modérateur et Membre.
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100">
                    {activeCollective.membersList.map((member) => {
                      const isFollowed = Boolean(followedMemberIds[member.developer.id]);
                      return (
                        <li
                          key={member.id}
                          className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <Avatar
                              initials={member.developer.initials}
                              name={member.developer.name}
                              tone={member.developer.avatarTone}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs">
                                <span className="font-display text-sm font-semibold text-slate-900">
                                  {member.developer.name}
                                </span>
                                <span className="text-slate-400">
                                  {member.developer.handle}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="font-semibold text-blue-700">
                                  {member.role}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-600">{member.bio}</p>
                              <p className="mt-1 text-[11px] text-slate-400">
                                Compétences : {member.developer.skills.slice(0, 4).join(' · ')} ·
                                Membre depuis {member.joinedAt}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {member.developer.id !== CURRENT_USER.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  setFollowedMemberIds((prev) => ({
                                    ...prev,
                                    [member.developer.id]: !isFollowed,
                                  }))
                                }
                                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                                  isFollowed
                                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {isFollowed ? 'Suivi' : 'Suivre'}
                              </button>
                            )}

                            {canManage && member.role !== 'Créateur' && (
                              <>
                                <select
                                  aria-label={`Rôle de ${member.developer.name}`}
                                  value={member.role}
                                  onChange={(e) =>
                                    handleChangeMemberRole(
                                      member.id,
                                      e.target.value as CollectiveRole
                                    )
                                  }
                                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                                >
                                  <option value="Administrateur">Administrateur</option>
                                  <option value="Modérateur">Modérateur</option>
                                  <option value="Membre">Membre</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMember(member.id)}
                                  className="rounded-md border border-slate-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                                >
                                  Exclure
                                </button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                {/* Inviter des développeurs */}
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Inviter des développeurs dans {activeCollective.name}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTED_DEVELOPERS.map((dev) => {
                      const alreadyMember = activeCollective.membersList.some(
                        (m) => m.developer.id === dev.id
                      );
                      return (
                        <button
                          key={dev.id}
                          type="button"
                          disabled={alreadyMember}
                          onClick={() => handleInviteToCollective(dev.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                            alreadyMember
                              ? 'border-slate-100 bg-slate-50 text-slate-400'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                          }`}
                        >
                          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {alreadyMember ? `${dev.name} (Déjà membre)` : `Inviter ${dev.name}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* D. RESSOURCES COMMUNAUTAIRES INTERNES AU COLLECTIF */}
            {collectiveTab === 'resources' && !isInternalLocked && (
              <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Ressources communautaires du collectif
                      </h3>
                      <p className="text-xs text-slate-500">
                        Tutoriels, documentations et dépôts réservés à {activeCollective.name} ({activeCollective.visibilityLabel}).
                      </p>
                    </div>
                    <div className="flex items-center gap-1 overflow-x-auto text-xs">
                      <button
                        type="button"
                        onClick={() => setResourceFilter('all')}
                        className={`rounded-md px-2.5 py-1 ${
                          resourceFilter === 'all'
                            ? 'bg-slate-900 font-semibold text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Toutes
                      </button>
                      {RESOURCE_KINDS.slice(0, 4).map((rk) => (
                        <button
                          key={rk}
                          type="button"
                          onClick={() => setResourceFilter(rk)}
                          className={`whitespace-nowrap rounded-md px-2.5 py-1 ${
                            resourceFilter === rk
                              ? 'bg-slate-900 font-semibold text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {rk}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visibleResources.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">
                      Aucune ressource enregistrée pour ce filtre dans ce collectif.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                      {visibleResources.map((res) => (
                        <li
                          key={res.id}
                          className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div>
                            <p className="text-[11px] font-semibold text-blue-700">
                              {res.kind} · Ajoutée par {res.authorName} ({res.createdAt})
                            </p>
                            <h4 className="mt-0.5 font-display text-sm font-semibold text-slate-900">
                              {res.title}
                            </h4>
                            <p className="mt-1 text-xs text-slate-600">{res.description}</p>
                          </div>
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                          >
                            <span>Ouvrir</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {activeCollective.joined ? (
                  <form
                    onSubmit={handleAddCollectiveResource}
                    className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Ajouter une ressource au collectif
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={resTitle}
                        onChange={(e) => setResTitle(e.target.value)}
                        placeholder="Titre (ex: Guide officiel OpenAPI 3.1)"
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <select
                        value={resKind}
                        onChange={(e) => setResKind(e.target.value as ResourceKind)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                      >
                        {RESOURCE_KINDS.map((rk) => (
                          <option key={rk} value={rk}>
                            {rk}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="url"
                      value={resUrl}
                      onChange={(e) => setResUrl(e.target.value)}
                      placeholder="URL de la documentation, du dépôt GitHub ou du tutoriel..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={resDesc}
                      onChange={(e) => setResDesc(e.target.value)}
                      placeholder="Brève description de l'intérêt de cette ressource..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        Enregistrer dans le collectif
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      Rejoignez {activeCollective.name} pour partager de nouvelles ressources.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleJoinAction(activeCollective)}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Rejoindre le collectif
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* A + 4. PRÉSENTATION & ADMINISTRATION */}
            {collectiveTab === 'about' && (
              <div className="space-y-5">
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Règles de fonctionnement &amp; gouvernance
                  </h3>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                    {activeCollective.rules.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ul>
                </section>

                {/* Demandes d'adhésion en attente */}
                {activeCollective.pendingRequests.length > 0 && (
                  <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Demandes d&apos;adhésion en attente (
                      {activeCollective.pendingRequests.length})
                    </h3>
                    <ul className="mt-4 divide-y divide-slate-100">
                      {activeCollective.pendingRequests.map((req) => (
                        <li
                          key={req.id}
                          className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3">
                            <Avatar
                              initials={req.developer.initials}
                              name={req.developer.name}
                              tone={req.developer.avatarTone}
                              size="sm"
                            />
                            <div className="text-xs">
                              <p className="font-semibold text-slate-900">
                                {req.developer.name}{' '}
                                <span className="font-normal text-slate-400">
                                  · {req.requestedAt}
                                </span>
                              </p>
                              <p className="mt-0.5 text-slate-600">{req.message}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePendingRequest(req.id, true)}
                              className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              Accepter
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePendingRequest(req.id, false)}
                              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Refuser
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Paramètres d'administration */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        Paramètres d&apos;adhésion et modération
                      </h3>
                    </div>
                    {adminSavedBanner && (
                      <span className="text-xs font-semibold text-emerald-700">
                        Paramètres mis à jour
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Mode d&apos;adhésion au collectif
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        [
                          {
                            mode: 'public',
                            title: 'Public',
                            desc: 'Tout le monde rejoint librement',
                          },
                          {
                            mode: 'approval',
                            title: 'Sur approbation',
                            desc: 'Validation requise par un admin',
                          },
                          {
                            mode: 'invite',
                            title: 'Sur invitation',
                            desc: 'Membres invités uniquement',
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() =>
                            handleUpdateCollectiveSettings({ joinMode: opt.mode })
                          }
                          className={`rounded-lg border p-3 text-left transition-colors ${
                            activeCollective.joinMode === opt.mode
                              ? 'border-blue-600 bg-blue-50/70'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-900">{opt.title}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Barre latérale du collectif : Équipe d'administration & Règles */}
          <aside className="space-y-5 lg:col-span-4">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Équipe du collectif
                </h3>
              </div>
              <ul className="mt-3.5 space-y-3">
                {activeCollective.membersList
                  .filter((m) => m.role !== 'Membre')
                  .map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          initials={m.developer.initials}
                          name={m.developer.name}
                          tone={m.developer.avatarTone}
                          size="sm"
                        />
                        <span className="truncate font-semibold text-slate-900">
                          {m.developer.name}
                        </span>
                      </div>
                      <span className="shrink-0 font-medium text-blue-700">{m.role}</span>
                    </li>
                  ))}
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-orange-600" aria-hidden="true" />
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Règles clés
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                {activeCollective.rules.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VUE 1 : CATALOGUE DES COLLECTIFS TECHNOLOGIQUES (9 CATÉGORIES)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Barre d'actions & recherche */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Collectifs technologiques
            </h2>
            <p className="text-xs text-slate-500">
              Rejoignez des groupes spécialisés par langage, framework, base de données ou domaine technique.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Créer un collectif</span>
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher Django, Python, Flutter, Laravel, Docker..."
              aria-label="Rechercher un collectif technologique"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium">
            {(
              [
                { id: 'all', label: 'Tous' },
                { id: 'mine', label: 'Mes collectifs' },
                { id: 'public', label: 'Ouverts' },
                { id: 'restricted', label: 'Sur invitation / approbation' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDirectoryFilter(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                  directoryFilter === tab.id
                    ? 'bg-white font-semibold text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Corps : Catégories à gauche + Grille des collectifs à droite */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="px-2 font-display text-xs font-semibold text-slate-900">
              Familles technologiques
            </h3>
            <ul className="mt-3 space-y-1 text-xs tabular-nums">
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left font-medium ${
                    selectedCategory === 'all'
                      ? 'bg-blue-50 font-semibold text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>Toutes les catégories</span>
                  <span>{collectives.filter((c) => !c.archived).length}</span>
                </button>
              </li>
              {COLLECTIVE_CATEGORIES.map((cat) => {
                const count = collectives.filter(
                  (c) => !c.archived && c.category === cat
                ).length;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left ${
                        selectedCategory === cat
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="text-slate-400">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filteredCollectives.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="font-display text-sm font-semibold text-slate-900">
                Aucun collectif trouvé pour ce filtre
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setDirectoryFilter('all');
                }}
                className="mt-3 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Afficher tous les collectifs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredCollectives.map((col) => (
                <article
                  key={col.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <Avatar
                          initials={col.monogram}
                          name={col.name}
                          tone={col.tone}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base font-bold text-slate-900">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectCollectiveId(col.id);
                                setCollectiveTab('discussions');
                              }}
                              className="text-left hover:text-blue-700"
                            >
                              {col.name}
                            </button>
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {col.category} · {col.technology}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleJoinAction(col)}
                        className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          col.joined
                            ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            : col.pendingApproval
                            ? 'border border-amber-200 bg-amber-50 text-amber-800'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {col.joined
                          ? 'Membre'
                          : col.pendingApproval
                          ? 'En attente'
                          : col.joinMode === 'approval'
                          ? 'Demander'
                          : col.joinMode === 'invite' && col.invited
                          ? 'Accepter'
                          : 'Rejoindre'}
                      </button>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                      {col.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {col.members}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{col.visibilityLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          col.accessLabel === 'Ouvert'
                            ? 'font-medium text-emerald-700'
                            : 'font-medium text-orange-600'
                        }
                      >
                        {col.accessLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectCollectiveId(col.id);
                        setCollectiveTab('discussions');
                      }}
                      className="whitespace-nowrap font-semibold text-blue-700 hover:underline"
                    >
                      Ouvrir →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de création d'un collectif */}
      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Créer un collectif technologique"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Créer un collectif technologique
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateCollective} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="col-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Nom du collectif
                  </label>
                  <input
                    id="col-name"
                    type="text"
                    required
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="Ex: Next.js & TypeScript Kinshasa"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="col-tech"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Technologie concernée
                  </label>
                  <input
                    id="col-tech"
                    type="text"
                    required
                    value={createTech}
                    onChange={(e) => setCreateTech(e.target.value)}
                    placeholder="Ex: Next.js, TypeScript"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="col-cat"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Catégorie
                  </label>
                  <select
                    id="col-cat"
                    value={createCategory}
                    onChange={(e) => setCreateCategory(e.target.value as CollectiveCategory)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  >
                    {COLLECTIVE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="col-mode"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Paramètre d&apos;adhésion
                  </label>
                  <select
                    id="col-mode"
                    value={createJoinMode}
                    onChange={(e) => setCreateJoinMode(e.target.value as CollectiveJoinMode)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="public">Public (Ouvert à tous)</option>
                    <option value="approval">Sur approbation</option>
                    <option value="invite">Privé (Sur invitation)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="col-desc"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="col-desc"
                  rows={2}
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  placeholder="Objectif du groupe, sujets abordés et public visé..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="col-rules"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Règles de fonctionnement (une par ligne)
                </label>
                <textarea
                  id="col-rules"
                  rows={2}
                  value={createRules}
                  onChange={(e) => setCreateRules(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Créer et ouvrir le collectif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

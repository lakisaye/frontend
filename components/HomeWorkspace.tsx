'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { PostCard, type PostCommentItem } from '@/components/PostCard';
import { PostComposer } from '@/components/PostComposer';
import { ProfileSidebarCard } from '@/components/ProfileSidebarCard';
import { TrendingSidebar } from '@/components/TrendingSidebar';
import {
  CURRENT_USER,
  FEED_POSTS,
  SUGGESTED_DEVELOPERS,
  type PostItem,
} from '@/data/sangisaData';

type FeedTab = 'for-you' | 'following' | 'apis' | 'code' | 'saved';

interface PersistedHomeState {
  customPosts: PostItem[];
  likedPostIds: string[];
  savedPostIds: string[];
  followedDevIds: string[];
  reportedPostIds: string[];
  shareCounts: Record<string, number>;
  commentsByPost: Record<string, PostCommentItem[]>;
}

const STORAGE_KEY = 'sangisa_home_state_v1';

const INITIAL_COMMENTS: Record<string, PostCommentItem[]> = {
  'post-1': [
    {
      id: 'seed-c1',
      authorName: SUGGESTED_DEVELOPERS[2].name,
      authorHandle: SUGGESTED_DEVELOPERS[2].handle,
      authorInitials: SUGGESTED_DEVELOPERS[2].initials,
      authorTone: SUGGESTED_DEVELOPERS[2].avatarTone,
      createdAt: 'Il y a 12 min',
      content:
        'Testé en sandbox ce matin : la validation HMAC sur les callbacks Airtel Money passe du premier coup.',
    },
  ],
  'post-2': [
    {
      id: 'seed-c2',
      authorName: CURRENT_USER.name,
      authorHandle: CURRENT_USER.handle,
      authorInitials: CURRENT_USER.initials,
      authorTone: CURRENT_USER.avatarTone,
      createdAt: 'Il y a 1 h',
      content:
        'Très propre ! Pensez aussi à ajouter un TTL court et un verrou SET NX pour éviter les doubles exécutions concurrentes.',
    },
  ],
  'post-3': [
    {
      id: 'seed-c3',
      authorName: SUGGESTED_DEVELOPERS[0].name,
      authorHandle: SUGGESTED_DEVELOPERS[0].handle,
      authorInitials: SUGGESTED_DEVELOPERS[0].initials,
      authorTone: SUGGESTED_DEVELOPERS[0].avatarTone,
      createdAt: 'Il y a 3 h',
      content:
        'Le jeu de données GTFS de Dakar est déjà disponible en lecture seule si vous voulez contribuer aux horaires.',
    },
  ],
};

function getInitialHomeState(): PersistedHomeState {
  const defaultSaved = FEED_POSTS.filter((p) => p.saved).map((p) => p.id);
  const defaultFollowed = SUGGESTED_DEVELOPERS.filter((d) => d.isFollowing).map(
    (d) => d.id,
  );

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedHomeState>;
        return {
          customPosts: Array.isArray(parsed.customPosts) ? parsed.customPosts : [],
          likedPostIds: Array.isArray(parsed.likedPostIds) ? parsed.likedPostIds : [],
          savedPostIds: Array.isArray(parsed.savedPostIds)
            ? parsed.savedPostIds
            : defaultSaved,
          followedDevIds: Array.isArray(parsed.followedDevIds)
            ? parsed.followedDevIds
            : defaultFollowed,
          reportedPostIds: Array.isArray(parsed.reportedPostIds)
            ? parsed.reportedPostIds
            : [],
          shareCounts: parsed.shareCounts ?? {},
          commentsByPost: parsed.commentsByPost ?? INITIAL_COMMENTS,
        };
      }
    } catch {
      // Fallback sur l'état initial si le stockage local est indisponible
    }
  }

  return {
    customPosts: [],
    likedPostIds: [],
    savedPostIds: defaultSaved,
    followedDevIds: defaultFollowed,
    reportedPostIds: [],
    shareCounts: {},
    commentsByPost: INITIAL_COMMENTS,
  };
}

const FEED_TABS: { id: FeedTab; label: string }[] = [
  { id: 'for-you', label: 'Pour vous' },
  { id: 'following', label: 'Abonnements' },
  { id: 'apis', label: 'Annonces API' },
  { id: 'code', label: 'Code & Tutoriels' },
  { id: 'saved', label: 'Enregistrés' },
];

/**
 * Espace interactif complet de la page d'accueil Sangisa (/home).
 */
export function HomeWorkspace() {
  const [state, setState] = useState<PersistedHomeState>(getInitialHomeState);
  const [activeTab, setActiveTab] = useState<FeedTab>('for-you');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const allPosts = useMemo(
    () =>
      [...state.customPosts, ...FEED_POSTS].map((post) => ({
        ...post,
        shares: post.shares + (state.shareCounts[post.id] ?? 0),
      })),
    [state.customPosts, state.shareCounts],
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const tagLower = activeTag.trim().toLowerCase();

    return allPosts.filter((post) => {
      if (activeTab === 'following') {
        const isAllowed =
          post.author.id === CURRENT_USER.id ||
          state.followedDevIds.includes(post.author.id);
        if (!isAllowed) return false;
      } else if (activeTab === 'apis') {
        if (post.type !== 'api' && !post.embeddedApi) return false;
      } else if (activeTab === 'code') {
        if (
          post.type !== 'code' &&
          post.type !== 'project' &&
          post.type !== 'question' &&
          !post.codeSnippet
        ) {
          return false;
        }
      } else if (activeTab === 'saved') {
        if (!state.savedPostIds.includes(post.id)) return false;
      }

      if (tagLower) {
        const hasTag = post.tags.some((t) => t.toLowerCase() === tagLower);
        const mentionsInText = post.content.toLowerCase().includes(tagLower);
        if (!hasTag && !mentionsInText) return false;
      }

      if (q) {
        const haystack = [
          post.content,
          post.typeLabel,
          post.author.name,
          post.author.handle,
          post.author.organization,
          ...post.tags,
          post.embeddedApi?.name ?? '',
          post.embeddedProject?.name ?? '',
          post.codeSnippet?.filename ?? '',
          post.codeSnippet?.language ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [allPosts, activeTab, searchQuery, activeTag, state.followedDevIds, state.savedPostIds]);

  const handlePublish = (newPost: PostItem) => {
    setState((prev) => ({
      ...prev,
      customPosts: [newPost, ...prev.customPosts],
    }));
    setActiveTab('for-you');
    setActiveTag('');
    setSearchQuery('');
    showToast('Votre publication a été ajoutée au fil d’actualité.');
  };

  const handleToggleLike = (postId: string) => {
    setState((prev) => {
      const exists = prev.likedPostIds.includes(postId);
      return {
        ...prev,
        likedPostIds: exists
          ? prev.likedPostIds.filter((id) => id !== postId)
          : [...prev.likedPostIds, postId],
      };
    });
  };

  const handleToggleSave = (postId: string) => {
    const alreadySaved = state.savedPostIds.includes(postId);
    setState((prev) => ({
      ...prev,
      savedPostIds: alreadySaved
        ? prev.savedPostIds.filter((id) => id !== postId)
        : [...prev.savedPostIds, postId],
    }));
    showToast(
      alreadySaved
        ? 'Publication retirée de vos enregistrements.'
        : 'Publication enregistrée dans vos favoris.',
    );
  };

  const handleShare = (postId: string) => {
    setState((prev) => ({
      ...prev,
      shareCounts: {
        ...prev.shareCounts,
        [postId]: (prev.shareCounts[postId] ?? 0) + 1,
      },
    }));
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Lien copié et partage comptabilisé.');
  };

  const handleReport = (postId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      reportedPostIds: prev.reportedPostIds.includes(postId)
        ? prev.reportedPostIds
        : [...prev.reportedPostIds, postId],
    }));
    showToast(`Signalement enregistré (${reason}).`);
  };

  const handleAddComment = (postId: string, content: string) => {
    const newComment: PostCommentItem = {
      id: `comment-${Date.now()}`,
      authorName: CURRENT_USER.name,
      authorHandle: CURRENT_USER.handle,
      authorInitials: CURRENT_USER.initials,
      authorTone: CURRENT_USER.avatarTone,
      createdAt: 'À l’instant',
      content,
    };
    setState((prev) => ({
      ...prev,
      commentsByPost: {
        ...prev.commentsByPost,
        [postId]: [...(prev.commentsByPost[postId] ?? []), newComment],
      },
    }));
    showToast('Commentaire publié.');
  };

  const handleToggleFollow = (devId: string, devName: string) => {
    const alreadyFollowed = state.followedDevIds.includes(devId);
    setState((prev) => ({
      ...prev,
      followedDevIds: alreadyFollowed
        ? prev.followedDevIds.filter((id) => id !== devId)
        : [...prev.followedDevIds, devId],
    }));
    showToast(
      alreadyFollowed
        ? `Vous ne suivez plus ${devName}.`
        : `Vous suivez désormais ${devName}.`,
    );
  };

  const handleTagSelect = (tag: string) => {
    setActiveTag((prev) => (prev.toLowerCase() === tag.toLowerCase() ? '' : tag));
    if (tag) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setActiveTab('for-you');
    setSearchQuery('');
    setActiveTag('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Barre de recherche et filtres rapides du fil */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un développeur, une API ou #technologie..."
            aria-label="Rechercher sur Sangisa"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium">
          {FEED_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                  isActive
                    ? 'bg-white font-semibold text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                {tab.id === 'saved' && state.savedPostIds.length > 0
                  ? ` (${state.savedPostIds.length})`
                  : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grille principale 3 colonnes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Colonne gauche : Profil & Développeurs suggérés */}
        <div className="lg:col-span-3">
          <ProfileSidebarCard
            followedIds={state.followedDevIds}
            onToggleFollow={handleToggleFollow}
          />
        </div>

        {/* Colonne centrale : Zone de publication + Fil d'actualité */}
        <div className="space-y-5 lg:col-span-6">
          <PostComposer onPublish={handlePublish} />

          {(activeTag || searchQuery || activeTab !== 'for-you') && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600">
                <span className="font-medium text-slate-900">
                  {filteredPosts.length}{' '}
                  {filteredPosts.length > 1 ? 'publications' : 'publication'}
                </span>
                {activeTag && (
                  <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                    #{activeTag}
                    <button
                      type="button"
                      onClick={() => setActiveTag('')}
                      aria-label="Retirer le filtre de tag"
                      className="hover:text-blue-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-blue-700 hover:underline"
              >
                Tout afficher
              </button>
            </div>
          )}

          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isLiked={state.likedPostIds.includes(post.id)}
                isSaved={state.savedPostIds.includes(post.id)}
                isFollowingAuthor={state.followedDevIds.includes(post.author.id)}
                isReported={state.reportedPostIds.includes(post.id)}
                commentsList={state.commentsByPost[post.id] ?? []}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onShare={handleShare}
                onReport={handleReport}
                onAddComment={handleAddComment}
                onToggleFollowAuthor={handleToggleFollow}
                onTagClick={handleTagSelect}
              />
            ))
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="font-display text-base font-semibold text-slate-900">
                Aucune publication ne correspond à ces critères
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Essayez un autre mot-clé ou réinitialisez les filtres du fil d&apos;actualité.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </div>

        {/* Colonne droite : Tendances #Documentations & API populaires */}
        <div className="lg:col-span-3">
          <TrendingSidebar
            activeTopic={activeTag}
            onSelectTopic={handleTagSelect}
          />
        </div>
      </div>

      {/* Toast discret d'interaction */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

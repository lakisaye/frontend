'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  API_PROVIDERS,
  INITIAL_COLLECTIONS,
  INITIAL_DISCUSSIONS_BY_SLUG,
  INITIAL_MARKETPLACE_APIS,
  INITIAL_REVIEWS_BY_SLUG,
  INITIAL_SAVED_REQUESTS,
  type ApiCollection,
  type ApiDiscussion,
  type ApiEndpointSpec,
  type ApiProvider,
  type ApiReview,
  type ApiVisibility,
  type MarketplaceApi,
  type SavedPlaygroundRequest,
} from '@/data/marketplaceData';
import { navigateTo } from '@/components/auth/authHelpers';

const STORAGE_KEY = 'sangisa_api_marketplace_v1';
const SYNC_EVENT = 'sangisa-marketplace-sync';

export interface MarketplaceToast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface PlaygroundDraft {
  apiSlug?: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  params: { id: string; key: string; value: string; enabled: boolean }[];
  headers: { id: string; key: string; value: string; enabled: boolean }[];
  authType: 'none' | 'bearer' | 'apikey' | 'basic';
  authToken: string;
  apiKeyName: string;
  bodyType: 'none' | 'json' | 'form';
  bodyContent: string;
}

export interface MarketplacePersistedState {
  apis: MarketplaceApi[];
  favoriteSlugs: string[];
  collections: ApiCollection[];
  followedProviderIds: string[];
  reviewsBySlug: Record<string, ApiReview[]>;
  discussionsBySlug: Record<string, ApiDiscussion[]>;
  savedRequests: SavedPlaygroundRequest[];
  selectedPlans: Record<string, string>;
  activePlaygroundDraft: PlaygroundDraft;
  editingApiSlug: string | null;
  theme: 'light' | 'dark';
}

const DEFAULT_PLAYGROUND_DRAFT: PlaygroundDraft = {
  apiSlug: 'kongo-pay-api',
  method: 'POST',
  url: 'https://api.kongopay.dev/v2/payments/initiate',
  params: [{ id: 'dp-1', key: 'sandbox', value: 'true', enabled: true }],
  headers: [
    { id: 'dh-1', key: 'Content-Type', value: 'application/json', enabled: true },
    { id: 'dh-2', key: 'Idempotency-Key', value: 'kp-991a-410c', enabled: true },
  ],
  authType: 'bearer',
  authToken: 'sk_test_sangisa_kongopay_9821',
  apiKeyName: 'X-API-Key',
  bodyType: 'json',
  bodyContent:
    '{\n  "provider": "airtel_money",\n  "phone": "+243812345678",\n  "amount": "45.50",\n  "currency": "USD",\n  "reference": "CMD-2026-8841"\n}',
};

function getInitialState(): MarketplacePersistedState {
  const base: MarketplacePersistedState = {
    apis: INITIAL_MARKETPLACE_APIS,
    favoriteSlugs: ['kongo-pay-api', 'shield-oidc-vault', 'dakar-geo-routing'],
    collections: INITIAL_COLLECTIONS,
    followedProviderIds: ['prov-kivutech', 'prov-maghrebsec'],
    reviewsBySlug: INITIAL_REVIEWS_BY_SLUG,
    discussionsBySlug: INITIAL_DISCUSSIONS_BY_SLUG,
    savedRequests: INITIAL_SAVED_REQUESTS,
    selectedPlans: { 'kongo-pay-api': 'Free' },
    activePlaygroundDraft: DEFAULT_PLAYGROUND_DRAFT,
    editingApiSlug: null,
    theme: 'light',
  };

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<MarketplacePersistedState>;
    return {
      ...base,
      ...parsed,
      apis: Array.isArray(parsed.apis) && parsed.apis.length > 0 ? parsed.apis : base.apis,
      collections: Array.isArray(parsed.collections) ? parsed.collections : base.collections,
      favoriteSlugs: Array.isArray(parsed.favoriteSlugs) ? parsed.favoriteSlugs : base.favoriteSlugs,
      followedProviderIds: Array.isArray(parsed.followedProviderIds)
        ? parsed.followedProviderIds
        : base.followedProviderIds,
      savedRequests: Array.isArray(parsed.savedRequests) ? parsed.savedRequests : base.savedRequests,
      activePlaygroundDraft: parsed.activePlaygroundDraft ?? base.activePlaygroundDraft,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return base;
  }
}

let memoryToasts: MarketplaceToast[] = [];

function persistState(next: MarketplacePersistedState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
}

export function useMarketplaceStore() {
  const [state, setState] = useState<MarketplacePersistedState>(getInitialState);
  const [toasts, setToasts] = useState<MarketplaceToast[]>(memoryToasts);

  useEffect(() => {
    const onSync = (event: Event) => {
      const custom = event as CustomEvent<MarketplacePersistedState>;
      if (custom.detail) {
        setState(custom.detail);
      } else {
        setState(getInitialState());
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(getInitialState());
      }
    };
    const onToast = () => {
      setToasts([...memoryToasts]);
    };

    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    window.addEventListener('sangisa-marketplace-toast', onToast);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('sangisa-marketplace-toast', onToast);
    };
  }, []);

  const notify = useCallback(
    (message: string, tone: MarketplaceToast['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      memoryToasts = [...memoryToasts.slice(-3), { id, message, tone }];
      window.dispatchEvent(new CustomEvent('sangisa-marketplace-toast'));
      window.setTimeout(() => {
        memoryToasts = memoryToasts.filter((t) => t.id !== id);
        window.dispatchEvent(new CustomEvent('sangisa-marketplace-toast'));
      }, 3400);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    memoryToasts = memoryToasts.filter((t) => t.id !== id);
    window.dispatchEvent(new CustomEvent('sangisa-marketplace-toast'));
  }, []);

  const updateState = useCallback(
    (updater: (prev: MarketplacePersistedState) => MarketplacePersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, [updateState]);

  const toggleFavorite = useCallback(
    (slug: string, apiName?: string) => {
      let added = false;
      updateState((prev) => {
        const exists = prev.favoriteSlugs.includes(slug);
        added = !exists;
        const favoriteSlugs = exists
          ? prev.favoriteSlugs.filter((s) => s !== slug)
          : [slug, ...prev.favoriteSlugs];
        const apis = prev.apis.map((api) =>
          api.slug === slug
            ? { ...api, favoritesCount: Math.max(0, api.favoritesCount + (exists ? -1 : 1)) }
            : api,
        );
        return { ...prev, favoriteSlugs, apis };
      });
      notify(
        added
          ? `${apiName ?? 'API'} ajoutée aux favoris`
          : `${apiName ?? 'API'} retirée des favoris`,
        added ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  const createCollection = useCallback(
    (payload: {
      name: string;
      description: string;
      accent: ApiCollection['accent'];
      initialApiSlug?: string;
    }) => {
      const id = `col-${Date.now()}`;
      const newCol: ApiCollection = {
        id,
        name: payload.name.trim(),
        description: payload.description.trim() || 'Collection personnelle d’API.',
        accent: payload.accent,
        apiSlugs: payload.initialApiSlug ? [payload.initialApiSlug] : [],
        updatedAt: 'À l’instant',
      };
      updateState((prev) => ({
        ...prev,
        collections: [newCol, ...prev.collections],
      }));
      notify(`Collection « ${newCol.name} » créée`);
      return newCol;
    },
    [notify, updateState],
  );

  const updateCollection = useCallback(
    (id: string, patch: { name: string; description: string }) => {
      updateState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === id
            ? {
                ...c,
                name: patch.name.trim() || c.name,
                description: patch.description.trim(),
                updatedAt: 'À l’instant',
              }
            : c,
        ),
      }));
      notify('Collection mise à jour');
    },
    [notify, updateState],
  );

  const deleteCollection = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== id),
      }));
      notify('Collection supprimée', 'info');
    },
    [notify, updateState],
  );

  const toggleApiInCollection = useCallback(
    (collectionId: string, apiSlug: string) => {
      let added = false;
      updateState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => {
          if (c.id !== collectionId) return c;
          const exists = c.apiSlugs.includes(apiSlug);
          added = !exists;
          return {
            ...c,
            apiSlugs: exists
              ? c.apiSlugs.filter((s) => s !== apiSlug)
              : [...c.apiSlugs, apiSlug],
            updatedAt: 'À l’instant',
          };
        }),
      }));
      notify(added ? 'API ajoutée à la collection' : 'API retirée de la collection', added ? 'success' : 'info');
    },
    [notify, updateState],
  );

  const toggleFollowProvider = useCallback(
    (providerId: string, providerName?: string) => {
      let followed = false;
      updateState((prev) => {
        const exists = prev.followedProviderIds.includes(providerId);
        followed = !exists;
        return {
          ...prev,
          followedProviderIds: exists
            ? prev.followedProviderIds.filter((id) => id !== providerId)
            : [...prev.followedProviderIds, providerId],
        };
      });
      notify(
        followed
          ? `Vous suivez désormais ${providerName ?? 'ce fournisseur'}`
          : `Abonnement retiré pour ${providerName ?? 'ce fournisseur'}`,
        followed ? 'success' : 'info',
      );
    },
    [notify, updateState],
  );

  const addReview = useCallback(
    (
      slug: string,
      payload: { rating: number; title: string; comment: string; versionTested: string },
    ) => {
      const review: ApiReview = {
        id: `rev-${Date.now()}`,
        authorName: 'Marcus K.',
        authorHandle: '@marcus.dev',
        authorInitials: 'MK',
        rating: payload.rating,
        title: payload.title.trim(),
        comment: payload.comment.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        helpfulCount: 0,
        versionTested: payload.versionTested,
      };
      updateState((prev) => {
        const existing = prev.reviewsBySlug[slug] ?? [];
        const nextList = [review, ...existing];
        const avg =
          nextList.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, nextList.length);
        return {
          ...prev,
          reviewsBySlug: { ...prev.reviewsBySlug, [slug]: nextList },
          apis: prev.apis.map((api) =>
            api.slug === slug
              ? {
                  ...api,
                  reviewsCount: api.reviewsCount + 1,
                  rating: Number(((api.rating * 4 + avg) / 5).toFixed(1)),
                }
              : api,
          ),
        };
      });
      notify('Avis publié dans la fiche API');
    },
    [notify, updateState],
  );

  const markReviewHelpful = useCallback(
    (slug: string, reviewId: string) => {
      updateState((prev) => ({
        ...prev,
        reviewsBySlug: {
          ...prev.reviewsBySlug,
          [slug]: (prev.reviewsBySlug[slug] ?? []).map((r) =>
            r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r,
          ),
        },
      }));
    },
    [updateState],
  );

  const addDiscussion = useCallback(
    (
      slug: string,
      payload: {
        topic: ApiDiscussion['topic'];
        title: string;
        content: string;
      },
    ) => {
      const discussion: ApiDiscussion = {
        id: `disc-${Date.now()}`,
        authorName: 'Marcus K.',
        authorHandle: '@marcus.dev',
        authorInitials: 'MK',
        topic: payload.topic,
        title: payload.title.trim(),
        content: payload.content.trim(),
        createdAt: 'À l’instant',
        replies: [],
      };
      updateState((prev) => ({
        ...prev,
        discussionsBySlug: {
          ...prev.discussionsBySlug,
          [slug]: [discussion, ...(prev.discussionsBySlug[slug] ?? [])],
        },
      }));
      notify('Question publiée dans les discussions');
    },
    [notify, updateState],
  );

  const addDiscussionReply = useCallback(
    (slug: string, discussionId: string, content: string) => {
      updateState((prev) => ({
        ...prev,
        discussionsBySlug: {
          ...prev.discussionsBySlug,
          [slug]: (prev.discussionsBySlug[slug] ?? []).map((d) =>
            d.id === discussionId
              ? {
                  ...d,
                  replies: [
                    ...d.replies,
                    {
                      id: `rep-${Date.now()}`,
                      authorName: 'Marcus K.',
                      authorHandle: '@marcus.dev',
                      authorInitials: 'MK',
                      content: content.trim(),
                      createdAt: 'À l’instant',
                    },
                  ],
                }
              : d,
          ),
        },
      }));
      notify('Réponse ajoutée à la discussion');
    },
    [notify, updateState],
  );

  const upsertApi = useCallback(
    (api: MarketplaceApi, isNew: boolean) => {
      updateState((prev) => {
        const exists = prev.apis.some((item) => item.slug === api.slug);
        const apis = exists
          ? prev.apis.map((item) => (item.slug === api.slug ? api : item))
          : [api, ...prev.apis];
        return { ...prev, apis, editingApiSlug: null };
      });
      notify(
        api.status === 'Draft'
          ? `Brouillon « ${api.name} » enregistré dans My APIs`
          : isNew
            ? `API « ${api.name} » publiée dans le catalogue !`
            : `API « ${api.name} » mise à jour`,
      );
    },
    [notify, updateState],
  );

  const duplicateApi = useCallback(
    (slug: string) => {
      updateState((prev) => {
        const source = prev.apis.find((a) => a.slug === slug);
        if (!source) return prev;
        const copySlug = `${source.slug}-copie-${Date.now().toString().slice(-4)}`;
        const copy: MarketplaceApi = {
          ...source,
          slug: copySlug,
          name: `${source.name} (Copie)`,
          status: 'Draft',
          isOwner: true,
          providerId: 'prov-marcus',
          providerName: 'Marcus K. (Mon espace)',
          providerHandle: '@marcus.dev',
          publishedAt: new Date().toISOString().slice(0, 10),
          updatedAt: 'À l’instant',
          viewsCount: 0,
          favoritesCount: 0,
          usersCount: 0,
        };
        return { ...prev, apis: [copy, ...prev.apis] };
      });
      notify('API dupliquée en brouillon dans My APIs');
    },
    [notify, updateState],
  );

  const toggleApiVisibility = useCallback(
    (slug: string) => {
      let nextVis: ApiVisibility = 'Public';
      updateState((prev) => ({
        ...prev,
        apis: prev.apis.map((api) => {
          if (api.slug !== slug) return api;
          nextVis = api.visibility === 'Public' ? 'Private' : 'Public';
          return { ...api, visibility: nextVis, updatedAt: 'À l’instant' };
        }),
      }));
      notify(`Visibilité basculée sur ${nextVis}`);
    },
    [notify, updateState],
  );

  const toggleArchiveApi = useCallback(
    (slug: string) => {
      let archived = false;
      updateState((prev) => ({
        ...prev,
        apis: prev.apis.map((api) => {
          if (api.slug !== slug) return api;
          archived = api.status !== 'Archived';
          return {
            ...api,
            status: archived ? 'Archived' : 'Active',
            updatedAt: 'À l’instant',
          };
        }),
      }));
      notify(archived ? 'API archivée' : 'API réactivée');
    },
    [notify, updateState],
  );

  const deleteApi = useCallback(
    (slug: string) => {
      updateState((prev) => ({
        ...prev,
        apis: prev.apis.filter((api) => api.slug !== slug),
        favoriteSlugs: prev.favoriteSlugs.filter((s) => s !== slug),
        collections: prev.collections.map((c) => ({
          ...c,
          apiSlugs: c.apiSlugs.filter((s) => s !== slug),
        })),
      }));
      notify('API supprimée définitivement', 'info');
    },
    [notify, updateState],
  );

  const setEditingApiSlug = useCallback(
    (slug: string | null) => {
      updateState((prev) => ({ ...prev, editingApiSlug: slug }));
    },
    [updateState],
  );

  const selectPlanForApi = useCallback(
    (slug: string, planName: string) => {
      updateState((prev) => ({
        ...prev,
        selectedPlans: { ...prev.selectedPlans, [slug]: planName },
      }));
      notify(`Offre simulée « ${planName} » activée sur votre espace sandbox`);
    },
    [notify, updateState],
  );

  const setPlaygroundDraft = useCallback(
    (draft: PlaygroundDraft) => {
      updateState((prev) => ({ ...prev, activePlaygroundDraft: draft }));
    },
    [updateState],
  );

  const openEndpointInPlayground = useCallback(
    (api: MarketplaceApi, endpoint?: ApiEndpointSpec, navigateToRoute = true) => {
      const targetEndpoint = endpoint ?? api.endpoints[0];
      const fullUrl = targetEndpoint
        ? `${api.baseUrl.replace(/\/$/, '')}${targetEndpoint.path.replace('{id}', 'res_01j8x2k')}`
        : api.baseUrl;
      const draft: PlaygroundDraft = {
        apiSlug: api.slug,
        method: targetEndpoint?.method ?? 'GET',
        url: fullUrl,
        params:
          targetEndpoint?.parameters
            .filter((p) => p.in === 'query')
            .map((p, idx) => ({
              id: `ep-p-${idx}`,
              key: p.name,
              value: p.example,
              enabled: true,
            })) ?? [],
        headers:
          targetEndpoint?.headers.map((h, idx) => ({
            id: `ep-h-${idx}`,
            key: h.key,
            value: h.value,
            enabled: true,
          })) ?? [{ id: 'ep-h-0', key: 'Accept', value: 'application/json', enabled: true }],
        authType:
          api.authMethod === 'API Key'
            ? 'apikey'
            : api.authMethod === 'None'
              ? 'none'
              : 'bearer',
        authToken: 'sk_test_sangisa_demo_9941',
        apiKeyName: 'X-API-Key',
        bodyType:
          targetEndpoint && ['POST', 'PUT', 'PATCH'].includes(targetEndpoint.method)
            ? 'json'
            : 'none',
        bodyContent: targetEndpoint?.requestExample ?? '',
      };

      updateState((prev) => ({ ...prev, activePlaygroundDraft: draft }));
      if (navigateToRoute) {
        navigateTo('/explore/playground');
      }
    },
    [updateState],
  );

  const savePlaygroundRequest = useCallback(
    (req: Omit<SavedPlaygroundRequest, 'id' | 'savedAt'>) => {
      const entry: SavedPlaygroundRequest = {
        ...req,
        id: `req-${Date.now()}`,
        savedAt: 'À l’instant',
      };
      updateState((prev) => ({
        ...prev,
        savedRequests: [entry, ...prev.savedRequests],
      }));
      notify(`Requête « ${entry.name} » sauvegardée`);
    },
    [notify, updateState],
  );

  const deletePlaygroundRequest = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        savedRequests: prev.savedRequests.filter((r) => r.id !== id),
      }));
      notify('Requête supprimée', 'info');
    },
    [notify, updateState],
  );

  const providersWithLiveCounts: ApiProvider[] = API_PROVIDERS.map((prov) => {
    const isFollowed = state.followedProviderIds.includes(prov.id);
    return {
      ...prov,
      followersCount: prov.followersCount + (isFollowed ? 1 : 0),
    };
  });

  return {
    ...state,
    providers: providersWithLiveCounts,
    toasts,
    notify,
    dismissToast,
    toggleTheme,
    toggleFavorite,
    createCollection,
    updateCollection,
    deleteCollection,
    toggleApiInCollection,
    toggleFollowProvider,
    addReview,
    markReviewHelpful,
    addDiscussion,
    addDiscussionReply,
    upsertApi,
    duplicateApi,
    toggleApiVisibility,
    toggleArchiveApi,
    deleteApi,
    setEditingApiSlug,
    selectPlanForApi,
    setPlaygroundDraft,
    openEndpointInPlayground,
    savePlaygroundRequest,
    deletePlaygroundRequest,
  };
}

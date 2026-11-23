'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  MARKETPLACE_CATEGORIES,
  type MarketplaceCategory,
} from '@/data/marketplaceData';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import { MarketplaceApiCard } from '@/components/marketplace/MarketplaceApiCard';
import { formatCompactNumber } from '@/components/marketplace/marketplaceUtils';

function getInitialProviderIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('provider');
}

export function ProvidersWorkspace() {
  const {
    apis,
    providers,
    favoriteSlugs,
    followedProviderIds,
    toggleFavorite,
    toggleFollowProvider,
    notify,
  } = useMarketplaceStore();

  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(
    getInitialProviderIdFromUrl,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MarketplaceCategory | 'All'>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'followers' | 'apis' | 'recent'>('followers');

  const providerApiMap = useMemo(() => {
    const map: Record<string, typeof apis> = {};
    apis
      .filter((a) => a.status === 'Active')
      .forEach((api) => {
        if (!map[api.providerId]) map[api.providerId] = [];
        map[api.providerId].push(api);
      });
    return map;
  }, [apis]);

  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = providers.filter((p) => {
      if (verifiedOnly && !p.verified) return false;
      if (categoryFilter !== 'All' && p.primaryCategory !== categoryFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.handle} ${p.tagline} ${p.description} ${p.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'apis') {
        return (providerApiMap[b.id]?.length ?? 0) - (providerApiMap[a.id]?.length ?? 0);
      }
      if (sortBy === 'recent') {
        return b.joinedAt.localeCompare(a.joinedAt);
      }
      return b.followersCount - a.followersCount;
    });
  }, [categoryFilter, providerApiMap, providers, searchQuery, sortBy, verifiedOnly]);

  const activeProvider = useMemo(
    () =>
      selectedProviderId
        ? providers.find((p) => p.id === selectedProviderId) ?? null
        : null,
    [providers, selectedProviderId],
  );

  return (
    <MarketplaceShell activeSection="providers">
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          API Providers
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Découvrez les organisations, collectifs et développeurs indépendants qui publient et maintiennent les API de la plateforme.
        </p>
      </header>

      {activeProvider ? (
        /* Vue Profil détaillé d'un fournisseur */
        <section className="mt-6 space-y-6">
          <button
            type="button"
            onClick={() => setSelectedProviderId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour à tous les fournisseurs</span>
          </button>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 font-display text-xl font-bold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                  {activeProvider.monogram}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {activeProvider.name}
                    </h2>
                    {activeProvider.verified && (
                      <BadgeCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-label="Fournisseur vérifié" />
                    )}
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {activeProvider.handle}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {activeProvider.tagline}
                  </p>
                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeProvider.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeProvider.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Inscrit le {activeProvider.joinedAt}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <strong className="text-slate-900 dark:text-white">
                        {formatCompactNumber(activeProvider.followersCount)}
                      </strong>{' '}
                      followers
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        notify(`Site web externe simulé : ${activeProvider.website}`, 'info')
                      }
                      className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline dark:text-blue-400"
                    >
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{activeProvider.website.replace('https://', '')}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  toggleFollowProvider(activeProvider.id, activeProvider.name)
                }
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  followedProviderIds.includes(activeProvider.id)
                    ? 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                {followedProviderIds.includes(activeProvider.id) ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Abonné</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
              API publiées par {activeProvider.name} (
              {(providerApiMap[activeProvider.id] ?? []).length})
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(providerApiMap[activeProvider.id] ?? []).map((api) => (
                <MarketplaceApiCard
                  key={api.slug}
                  api={api}
                  isFavorite={favoriteSlugs.includes(api.slug)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </div>
        </section>
      ) : (
        /* Annuaire des fournisseurs */
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un fournisseur, @handle ou localisation..."
                aria-label="Rechercher un fournisseur"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filtrer par catégorie"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as MarketplaceCategory | 'All')
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="All">Toutes catégories</option>
                {MARKETPLACE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setVerifiedOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                  verifiedOnly
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vérifiés uniquement</span>
              </button>

              <select
                aria-label="Trier les fournisseurs"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'followers' | 'apis' | 'recent')
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="followers">Plus suivis</option>
                <option value="apis">Nombre d&apos;API</option>
                <option value="recent">Date d&apos;inscription</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProviders.map((prov) => {
              const provApis = providerApiMap[prov.id] ?? [];
              const followed = followedProviderIds.includes(prov.id);
              return (
                <article
                  key={prov.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 font-display text-sm font-bold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                          {prov.monogram}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h2 className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                              {prov.name}
                            </h2>
                            {prov.verified && (
                              <BadgeCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            )}
                          </div>
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {prov.handle} · {prov.location}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {prov.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      <span>
                        <strong className="text-slate-900 dark:text-white">{provApis.length}</strong>{' '}
                        API publiées
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {formatCompactNumber(prov.followersCount)}
                        </strong>{' '}
                        followers
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{prov.slaTier}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProviderId(prov.id)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProviderId(prov.id)}
                        className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        View APIs ({provApis.length})
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFollowProvider(prov.id, prov.name)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        followed
                          ? 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                          : 'bg-blue-700 text-white hover:bg-blue-800'
                      }`}
                    >
                      {followed ? 'Unfollow' : 'Follow'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </MarketplaceShell>
  );
}

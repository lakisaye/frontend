'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  MARKETPLACE_CATEGORIES,
  type ApiPricingModel,
  type ApiProtocol,
  type ApiVisibility,
  type AuthScheme,
  type MarketplaceApi,
  type MarketplaceCategory,
} from '@/data/marketplaceData';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import { MarketplaceApiCard } from '@/components/marketplace/MarketplaceApiCard';
import { AddToCollectionModal } from '@/components/marketplace/AddToCollectionModal';

type DiscoverySectionKey =
  | 'all'
  | 'featured'
  | 'popular'
  | 'recent'
  | 'free'
  | 'trending'
  | 'recommended';

type SortOption = 'popular' | 'rating' | 'recent' | 'latency';

const PAGE_SIZE = 9;

export function ExploreWorkspace() {
  const {
    apis,
    favoriteSlugs,
    collections,
    toggleFavorite,
    toggleApiInCollection,
    createCollection,
  } = useMarketplaceStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategory | 'All'>('All');
  const [selectedProtocol, setSelectedProtocol] = useState<ApiProtocol | 'All'>('All');
  const [selectedAuth, setSelectedAuth] = useState<AuthScheme | 'All'>('All');
  const [selectedPricing, setSelectedPricing] = useState<ApiPricingModel | 'All'>('All');
  const [selectedVisibility, setSelectedVisibility] = useState<ApiVisibility | 'All'>('All');
  const [discoverySection, setDiscoverySection] = useState<DiscoverySectionKey>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [page, setPage] = useState(1);
  const [isLoadingPage, setIsLoadingPage] = useState(false);
  const [collectionModalApi, setCollectionModalApi] = useState<MarketplaceApi | null>(null);

  const publishedCatalog = useMemo(
    () => apis.filter((api) => api.status === 'Active'),
    [apis],
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    publishedCatalog.forEach((api) => {
      map[api.category] = (map[api.category] ?? 0) + 1;
    });
    return map;
  }, [publishedCatalog]);

  const featuredApis = useMemo(
    () => publishedCatalog.filter((a) => a.featured).slice(0, 3),
    [publishedCatalog],
  );
  const trendingApis = useMemo(
    () => publishedCatalog.filter((a) => a.trending).slice(0, 3),
    [publishedCatalog],
  );

  const filteredApis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = publishedCatalog.filter((api) => {
      if (selectedCategory !== 'All' && api.category !== selectedCategory) return false;
      if (selectedProtocol !== 'All' && api.protocol !== selectedProtocol) return false;
      if (selectedAuth !== 'All' && api.authMethod !== selectedAuth) return false;
      if (selectedPricing !== 'All' && api.pricing !== selectedPricing) return false;
      if (selectedVisibility !== 'All' && api.visibility !== selectedVisibility) return false;

      if (discoverySection === 'featured' && !api.featured) return false;
      if (discoverySection === 'popular' && !api.popular && api.usersCount < 1000) return false;
      if (discoverySection === 'free' && api.pricing !== 'Free') return false;
      if (discoverySection === 'trending' && !api.trending) return false;
      if (discoverySection === 'recommended' && !api.recommended) return false;

      if (q) {
        const haystack = [
          api.name,
          api.shortDescription,
          api.category,
          api.providerName,
          api.providerHandle,
          api.protocol,
          ...api.tags,
          ...api.endpoints.map((e) => e.path),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'recent' || discoverySection === 'recent') {
        return b.publishedAt.localeCompare(a.publishedAt);
      }
      if (sortBy === 'latency') return a.latencyMs - b.latencyMs;
      return b.usersCount - a.usersCount;
    });
  }, [
    discoverySection,
    publishedCatalog,
    searchQuery,
    selectedAuth,
    selectedCategory,
    selectedPricing,
    selectedProtocol,
    selectedVisibility,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredApis.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedApis = filteredApis.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedProtocol !== 'All' ||
    selectedAuth !== 'All' ||
    selectedPricing !== 'All' ||
    selectedVisibility !== 'All' ||
    discoverySection !== 'all';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedProtocol('All');
    setSelectedAuth('All');
    setSelectedPricing('All');
    setSelectedVisibility('All');
    setDiscoverySection('all');
    setSortBy('popular');
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setIsLoadingPage(true);
    setPage(nextPage);
    window.setTimeout(() => setIsLoadingPage(false), 180);
  };

  const discoveryTabs: { id: DiscoverySectionKey; label: string }[] = [
    { id: 'all', label: 'Toutes les API' },
    { id: 'featured', label: 'Featured APIs' },
    { id: 'popular', label: 'Popular APIs' },
    { id: 'recent', label: 'Recently Added' },
    { id: 'free', label: 'Free APIs' },
    { id: 'trending', label: 'Trending APIs' },
    { id: 'recommended', label: 'Recommended for You' },
  ];

  return (
    <MarketplaceShell activeSection="explore">
      {/* En-tête Explore APIs */}
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Explore APIs
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Découvrez, documentez, testez en sandbox et intégrez les API REST, GraphQL et SOAP publiées par la communauté développeur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/explore/collections"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FolderHeart className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>My Collections ({collections.length})</span>
          </Link>
          <Link
            href="/explore/publish"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Publish API</span>
          </Link>
        </div>
      </header>

      {/* Barre de recherche et onglets de découverte */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher une API, un fournisseur, un tag ou un endpoint (ex: /payments, OCR, OAuth)..."
              aria-label="Rechercher une API"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="explore-sort" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Trier par :
            </label>
            <select
              id="explore-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="popular">Popularité</option>
              <option value="rating">Meilleure note</option>
              <option value="recent">Date de publication</option>
              <option value="latency">Latence la plus basse</option>
            </select>
          </div>
        </div>

        {/* Sélecteur de sections de découverte */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-900">
          {discoveryTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setDiscoverySection(tab.id);
                setPage(1);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 transition-colors ${
                discoverySection === tab.id
                  ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vitrine rapide Featured & Trending quand la vue globale est affichée sans filtre */}
      {!hasActiveFilters && (
        <div className="mt-8 space-y-8">
          <section aria-labelledby="featured-heading">
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h2
                  id="featured-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Featured APIs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDiscoverySection('featured')}
                className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                Tout voir →
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {featuredApis.map((api) => (
                <MarketplaceApiCard
                  key={`feat-${api.slug}`}
                  api={api}
                  isFavorite={favoriteSlugs.includes(api.slug)}
                  onToggleFavorite={toggleFavorite}
                  onOpenCollectionModal={setCollectionModalApi}
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="trending-heading">
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                <h2
                  id="trending-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Trending APIs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDiscoverySection('trending')}
                className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                Tout voir →
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {trendingApis.map((api) => (
                <MarketplaceApiCard
                  key={`trend-${api.slug}`}
                  api={api}
                  isFavorite={favoriteSlugs.includes(api.slug)}
                  onToggleFavorite={toggleFavorite}
                  onOpenCollectionModal={setCollectionModalApi}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Bandeau de catégories (12 catégories cliquables) */}
      <section aria-labelledby="categories-heading" className="mt-8 border-t border-slate-200 pt-7 dark:border-slate-800">
        <div className="mb-3.5 flex items-center justify-between">
          <h2
            id="categories-heading"
            className="font-display text-base font-bold text-slate-900 dark:text-white"
          >
            Parcourir par catégorie
          </h2>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
            >
              Afficher toutes les catégories
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {MARKETPLACE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.name;
            const count = categoryCounts[cat.name] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(active ? 'All' : cat.name);
                  setPage(1);
                }}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/80 dark:border-blue-500 dark:bg-blue-950/50'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`truncate text-xs font-semibold ${
                      active
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {cat.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {count}
                  </span>
                </div>
                <span className="mt-1 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {cat.shortDesc}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Corps principal : Sidebar Filtres + Catalogue complet paginé */}
      <div className="mt-8 grid grid-cols-1 gap-8 border-t border-slate-200 pt-7 dark:border-slate-800 lg:grid-cols-12">
        <aside aria-label="Filtres avancés du catalogue" className="space-y-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Filtres avancés</span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>

          {/* Type / Protocole */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Type d&apos;API
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', 'REST', 'GraphQL', 'SOAP'] as const).map((proto) => (
                <button
                  key={proto}
                  type="button"
                  onClick={() => {
                    setSelectedProtocol(proto);
                    setPage(1);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedProtocol === proto
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {proto === 'All' ? 'Tous' : proto}
                </button>
              ))}
            </div>
          </div>

          {/* Tarification */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Tarification
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', 'Free', 'Freemium', 'Paid'] as const).map((price) => (
                <button
                  key={price}
                  type="button"
                  onClick={() => {
                    setSelectedPricing(price);
                    setPage(1);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedPricing === price
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {price === 'All' ? 'Tous' : price}
                </button>
              ))}
            </div>
          </div>

          {/* Accès */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Accès
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['All', 'Public', 'Private'] as const).map((vis) => (
                <button
                  key={vis}
                  type="button"
                  onClick={() => {
                    setSelectedVisibility(vis);
                    setPage(1);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedVisibility === vis
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {vis === 'All' ? 'Tous' : vis}
                </button>
              ))}
            </div>
          </div>

          {/* Authentification */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <label
              htmlFor="filter-auth-scheme"
              className="block text-xs font-semibold text-slate-900 dark:text-slate-100"
            >
              Méthode d&apos;authentification
            </label>
            <select
              id="filter-auth-scheme"
              value={selectedAuth}
              onChange={(e) => {
                setSelectedAuth(e.target.value as AuthScheme | 'All');
                setPage(1);
              }}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="All">Toutes les méthodes</option>
              <option value="API Key">API Key</option>
              <option value="Bearer JWT">Bearer JWT</option>
              <option value="OAuth 2.0">OAuth 2.0</option>
              <option value="HMAC">HMAC</option>
              <option value="Basic / mTLS">Basic / mTLS</option>
              <option value="None">Aucune</option>
            </select>
          </div>
        </aside>

        {/* Grille catalogue */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            <span>
              <strong className="text-slate-900 dark:text-slate-100">{filteredApis.length}</strong>{' '}
              API trouvées
              {selectedCategory !== 'All' ? ` dans ${selectedCategory}` : ''}
            </span>
            <span>
              Page {safePage} / {totalPages}
            </span>
          </div>

          {isLoadingPage ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : paginatedApis.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Aucune API ne correspond à ces critères
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Essayez d&apos;élargir vos filtres ou publiez une nouvelle API sur le marketplace.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Réinitialiser les filtres
                </button>
                <Link
                  href="/explore/publish"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Publier une API
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedApis.map((api) => (
                <MarketplaceApiCard
                  key={api.slug}
                  api={api}
                  isFavorite={favoriteSlugs.includes(api.slug)}
                  onToggleFavorite={toggleFavorite}
                  onOpenCollectionModal={setCollectionModalApi}
                />
              ))}
            </div>
          )}

          {/* Pagination simulée */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-800">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Précédent</span>
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const num = idx + 1;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePageChange(num)}
                      className={`h-8 w-8 rounded-lg font-mono text-xs font-semibold transition-colors ${
                        num === safePage
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <span>Suivant</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      <AddToCollectionModal
        api={collectionModalApi}
        collections={collections}
        onClose={() => setCollectionModalApi(null)}
        onToggleCollection={toggleApiInCollection}
        onCreateCollection={createCollection}
      />
    </MarketplaceShell>
  );
}

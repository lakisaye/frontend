'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Lock,
  Plus,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  EXCHANGE_CATEGORIES,
  type CommunityCategorySlug,
  type ExchangeCommunity,
} from '@/data/echangesData';
import {
  COMMUNITY_TONE_CLASSES,
  getThemeTokens,
  type ExchangeTheme,
} from '@/components/echanges/echangesTheme';

interface DiscoverCommunitiesViewProps {
  theme: ExchangeTheme;
  communities: ExchangeCommunity[];
  onJoinCommunity: (communityId: string) => void;
  onOpenCommunity: (communityId: string) => void;
  onOpenCreateCommunity: () => void;
}

type DiscoveryTab = 'all' | 'popular' | 'recent' | 'suggested';

export function DiscoverCommunitiesView({
  theme,
  communities,
  onJoinCommunity,
  onOpenCommunity,
  onOpenCreateCommunity,
}: DiscoverCommunitiesViewProps) {
  const t = getThemeTokens(theme);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Toutes' | CommunityCategorySlug>('Toutes');
  const [discoveryTab, setDiscoveryTab] = useState<DiscoveryTab>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return communities.filter((srv) => {
      if (selectedCategory !== 'Toutes' && srv.category !== selectedCategory) {
        return false;
      }
      if (discoveryTab === 'popular' && !srv.isPopular) return false;
      if (discoveryTab === 'recent' && !srv.isRecent) return false;
      if (discoveryTab === 'suggested' && !srv.isSuggested) return false;
      if (
        q &&
        !srv.name.toLowerCase().includes(q) &&
        !srv.description.toLowerCase().includes(q) &&
        !srv.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [communities, searchQuery, selectedCategory, discoveryTab]);

  return (
    <div className={`flex h-full flex-1 flex-col overflow-y-auto ${t.mainBg}`}>
      {/* En-tête Découverte */}
      <div className={`border-b px-6 py-6 ${t.borderHairline}`}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Exploration communautaire</span>
            </div>
            <h1 className={`mt-1 font-display text-2xl font-bold ${t.textPrimary}`}>
              Découvrir des communautés
            </h1>
            <p className={`mt-1 text-sm ${t.textMuted}`}>
              Rejoignez des communautés thématiques organisées par salons pour échanger avec d&apos;autres développeurs.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCreateCommunity}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Créer une communauté</span>
          </button>
        </div>

        {/* Barre de recherche & onglets Populaires / Récentes / Suggestions */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className={`absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${t.textMuted}`}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une communauté (IA, Python, Cybersécurité...)"
              className={`w-full rounded-lg border py-2 pr-3.5 pl-10 text-sm focus:border-blue-500 focus:outline-none ${t.inputBg}`}
            />
          </div>

          <div
            className={`flex flex-wrap items-center gap-1 rounded-lg p-1 ${
              t.isDark ? 'bg-[#181a20]' : 'bg-slate-100'
            }`}
          >
            {(
              [
                { id: 'all', label: 'Toutes' },
                { id: 'popular', label: 'Populaires' },
                { id: 'recent', label: 'Récemment créées' },
                { id: 'suggested', label: 'Suggestions' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDiscoveryTab(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  discoveryTab === tab.id
                    ? t.isDark
                      ? 'bg-[#2b2f3a] text-white'
                      : 'bg-white text-slate-900 shadow-xs'
                    : t.textMuted
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filtres par catégorie */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('Toutes')}
            className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === 'Toutes'
                ? 'border-blue-600 bg-blue-700 text-white'
                : `${t.borderHairline} ${t.textSecondary} ${t.hoverRow}`
            }`}
          >
            Toutes les catégories
          </button>
          {EXCHANGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'border-blue-600 bg-blue-700 text-white'
                  : `${t.borderHairline} ${t.textSecondary} ${t.hoverRow}`
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des communautés */}
      <div className="p-6">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((srv) => (
              <article
                key={srv.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${t.surfaceElevated}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${COMMUNITY_TONE_CLASSES[srv.tone]}`}
                      >
                        {srv.monogram}
                      </div>
                      <div className="min-w-0">
                        <h2 className={`truncate font-display text-base font-bold ${t.textPrimary}`}>
                          {srv.name}
                        </h2>
                        <p className={`mt-0.5 truncate text-xs ${t.textMuted}`}>
                          {srv.category}
                        </p>
                      </div>
                    </div>

                    {srv.visibility === 'Privé' && (
                      <span className={`inline-flex items-center gap-1 text-[11px] ${t.textMuted}`}>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Privé</span>
                      </span>
                    )}
                  </div>

                  <p className={`mt-3 line-clamp-3 text-xs leading-relaxed ${t.textSecondary}`}>
                    {srv.description}
                  </p>
                </div>

                <div className={`mt-5 flex items-center justify-between border-t pt-3.5 ${t.borderHairline}`}>
                  <div className={`flex items-center gap-3 text-xs tabular-nums ${t.textMuted}`}>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{srv.memberCount.toLocaleString('fr-FR')} membres</span>
                    </span>
                    {srv.isPopular && (
                      <span className="inline-flex items-center gap-1 text-amber-500">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>Populaire</span>
                      </span>
                    )}
                  </div>

                  {srv.joined ? (
                    <button
                      type="button"
                      onClick={() => onOpenCommunity(srv.id)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-emerald-600/40 bg-emerald-600/15 px-3 py-1.5 text-xs font-semibold text-emerald-500 hover:bg-emerald-600/25"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ouvrir</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onJoinCommunity(srv.id)}
                      className="whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Rejoindre
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={`rounded-xl border p-10 text-center ${t.surfaceSubtle}`}>
            <p className={`font-display text-sm font-semibold ${t.textPrimary}`}>
              Aucune communauté ne correspond à votre recherche.
            </p>
            <p className={`mt-1 text-xs ${t.textMuted}`}>
              Essayez une autre catégorie ou créez votre propre espace communautaire.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Toutes');
                  setDiscoveryTab('all');
                }}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${t.borderHairline} ${t.textSecondary}`}
              >
                Réinitialiser les filtres
              </button>
              <button
                type="button"
                onClick={onOpenCreateCommunity}
                className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Créer une communauté
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

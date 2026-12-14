'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Flag,
  FolderPlus,
  Globe,
  Heart,
  KeyRound,
  Lock,
  MessageSquare,
  Play,
  Send,
  Share2,
  ShieldAlert,
  Star,
  ThumbsUp,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { ApiDiscussion, ApiEndpointSpec } from '@/data/marketplaceData';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import {
  buildCodeExample,
  CODE_LANGUAGES,
  formatCompactNumber,
  HTTP_METHOD_BADGE,
  type CodeExampleLanguage,
} from '@/components/marketplace/marketplaceUtils';
import { JsonSyntaxViewer } from '@/components/marketplace/JsonSyntaxViewer';
import { AddToCollectionModal } from '@/components/marketplace/AddToCollectionModal';
import { ApiPlaygroundPanel } from '@/components/marketplace/ApiPlaygroundPanel';

interface ApiDetailsWorkspaceProps {
  slug?: string;
}

type DetailTab =
  | 'overview'
  | 'documentation'
  | 'endpoints'
  | 'playground'
  | 'pricing'
  | 'reviews'
  | 'discussions'
  | 'changelog';

type DocSectionId =
  | 'intro'
  | 'getting-started'
  | 'base-url'
  | 'auth'
  | 'headers'
  | 'params'
  | 'body'
  | 'response'
  | 'errors'
  | 'examples';

const DOC_SECTIONS: { id: DocSectionId; label: string }[] = [
  { id: 'intro', label: '1. Introduction' },
  { id: 'getting-started', label: '2. Getting Started' },
  { id: 'base-url', label: '3. Base URL' },
  { id: 'auth', label: '4. Authentication' },
  { id: 'headers', label: '5. Request Headers' },
  { id: 'params', label: '6. Parameters' },
  { id: 'body', label: '7. Request Body' },
  { id: 'response', label: '8. Response' },
  { id: 'errors', label: '9. Error Codes' },
  { id: 'examples', label: '10. Code Examples' },
];

export function ApiDetailsWorkspace({ slug }: ApiDetailsWorkspaceProps) {
  const {
    apis,
    providers,
    favoriteSlugs,
    collections,
    followedProviderIds,
    reviewsBySlug,
    discussionsBySlug,
    selectedPlans,
    activePlaygroundDraft,
    toggleFavorite,
    toggleApiInCollection,
    createCollection,
    toggleFollowProvider,
    addReview,
    markReviewHelpful,
    addDiscussion,
    addDiscussionReply,
    selectPlanForApi,
    setPlaygroundDraft,
    openEndpointInPlayground,
    savePlaygroundRequest,
    notify,
  } = useMarketplaceStore();

  const api = useMemo(
    () => apis.find((item) => item.slug === slug) ?? apis[0],
    [apis, slug],
  );

  const provider = useMemo(
    () => providers.find((p) => p.id === api.providerId),
    [api.providerId, providers],
  );

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [selectedVersion, setSelectedVersion] = useState(api.version);
  const [docSection, setDocSection] = useState<DocSectionId>('intro');
  const [codeLang, setCodeLang] = useState<CodeExampleLanguage>('TypeScript');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);
  const [expandedEndpoints, setExpandedEndpoints] = useState<Record<string, boolean>>(() => {
    const firstId = api.endpoints[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });
  const [endpointMethodFilter, setEndpointMethodFilter] = useState<string>('ALL');
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Documentation obsolète ou incomplète');
  const [reportDetails, setReportDetails] = useState('');

  // Avis
  const [reviewSort, setReviewSort] = useState<'recent' | 'highest' | 'lowest' | 'helpful'>('recent');
  const [newRating, setNewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');

  // Discussions
  const [newDiscTopic, setNewDiscTopic] = useState<ApiDiscussion['topic']>('Intégration');
  const [newDiscTitle, setNewDiscTitle] = useState('');
  const [newDiscContent, setNewDiscContent] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [annualBilling, setAnnualBilling] = useState(true);

  const isFavorite = favoriteSlugs.includes(api.slug);
  const isProviderFollowed = provider ? followedProviderIds.includes(provider.id) : false;

  const reviews = useMemo(() => {
    const list = reviewsBySlug[api.slug] ?? [
      {
        id: `default-rev-${api.slug}`,
        authorName: 'Amina Diallo',
        authorHandle: '@aminadiallo',
        authorInitials: 'AD',
        rating: 5,
        title: `Intégration fluide avec ${api.name}`,
        comment:
          'Exemples cohérents et réponses prévisibles. Idéal pour prototyper rapidement dans le sandbox Sangisa.',
        createdAt: '2026-11-05',
        helpfulCount: 11,
        versionTested: api.version,
      },
    ];

    return [...list].sort((a, b) => {
      if (reviewSort === 'highest') return b.rating - a.rating;
      if (reviewSort === 'lowest') return a.rating - b.rating;
      if (reviewSort === 'helpful') return b.helpfulCount - a.helpfulCount;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [api.name, api.slug, api.version, reviewSort, reviewsBySlug]);

  const discussions = useMemo(() => {
    return (
      discussionsBySlug[api.slug] ?? [
        {
          id: `default-disc-${api.slug}`,
          authorName: 'Cédric Mwamba',
          authorHandle: '@cmwamba',
          authorInitials: 'CM',
          topic: 'Intégration' as const,
          title: `Bonnes pratiques de mise en cache pour ${api.name}`,
          content:
            'Recommandez-vous un TTL côté client sur les réponses GET ou faut-il s’appuyer uniquement sur les en-têtes Cache-Control ?',
          createdAt: 'Il y a 3 jours',
          replies: [
            {
              id: `default-rep-${api.slug}`,
              authorName: api.providerName,
              authorHandle: api.providerHandle,
              authorInitials: api.monogram,
              isProvider: true,
              content:
                'Vous pouvez respecter nos en-têtes ETag et Cache-Control sans risque, ou utiliser un cache Redis de 60s sur les endpoints de lecture.',
              createdAt: 'Il y a 2 jours',
            },
          ],
        },
      ]
    );
  }, [api.monogram, api.name, api.providerHandle, api.providerName, api.slug, discussionsBySlug]);

  const filteredEndpoints = useMemo(() => {
    if (endpointMethodFilter === 'ALL') return api.endpoints;
    return api.endpoints.filter((e) => e.method === endpointMethodFilter);
  }, [api.endpoints, endpointMethodFilter]);

  const primaryEndpoint = api.endpoints[0];
  const generatedCode = buildCodeExample(api, primaryEndpoint, codeLang);

  const handleCopyText = (text: string, type: 'baseUrl' | 'code' | 'share') => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (type === 'baseUrl') {
      setCopiedBaseUrl(true);
      window.setTimeout(() => setCopiedBaseUrl(false), 1600);
      notify('Base URL copiée dans le presse-papiers');
    } else if (type === 'code') {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } else {
      notify(`Lien de partage copié : /apis/${api.slug}`);
    }
  };

  const handleOpenPlaygroundTab = (endpoint?: ApiEndpointSpec) => {
    openEndpointInPlayground(api, endpoint, false);
    setActiveTab('playground');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle.trim() || !newReviewComment.trim()) return;
    addReview(api.slug, {
      rating: newRating,
      title: newReviewTitle,
      comment: newReviewComment,
      versionTested: selectedVersion,
    });
    setNewReviewTitle('');
    setNewReviewComment('');
    setNewRating(5);
  };

  const handleSubmitDiscussion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscTitle.trim() || !newDiscContent.trim()) return;
    addDiscussion(api.slug, {
      topic: newDiscTopic,
      title: newDiscTitle,
      content: newDiscContent,
    });
    setNewDiscTitle('');
    setNewDiscContent('');
  };

  const handleSubmitReply = (discId: string) => {
    const text = (replyDrafts[discId] ?? '').trim();
    if (!text) return;
    addDiscussionReply(api.slug, discId, text);
    setReplyDrafts((prev) => ({ ...prev, [discId]: '' }));
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsReportOpen(false);
    setReportDetails('');
    notify(`Signalement enregistré pour ${api.name} (${reportReason})`, 'info');
  };

  const tabs: { id: DetailTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'documentation', label: 'Documentation' },
    { id: 'endpoints', label: 'Endpoints', count: api.endpoints.length },
    { id: 'playground', label: 'Playground' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'reviews', label: 'Reviews', count: reviews.length },
    { id: 'discussions', label: 'Discussions', count: discussions.length },
    { id: 'changelog', label: 'Changelog', count: api.changelog.length },
  ];

  return (
    <MarketplaceShell activeSection="details">
      {/* Fil d'Ariane */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore APIs</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span>{api.category}</span>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-900 dark:text-white">{api.name}</span>
        </div>

        <span className="font-mono text-[11px]">Publiée le {api.publishedAt}</span>
      </div>

      {/* En-tête complet de l'API */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 font-display text-lg font-bold text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300">
              {api.monogram}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                  {api.protocol}
                </span>
                <span aria-hidden="true">·</span>
                <span>{api.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  {api.visibility === 'Public' ? (
                    <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  )}
                  <span>{api.visibility}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {api.pricing}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span>{api.rating.toFixed(1)}</span>
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    ({api.reviewsCount} avis)
                  </span>
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {api.name}
                </h1>
                {api.verified && (
                  <BadgeCheck
                    className="h-5 w-5 text-blue-600 dark:text-blue-400"
                    aria-label="API vérifiée"
                  />
                )}
              </div>

              <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {api.shortDescription}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Fournisseur :{' '}
                  <Link
                    href={`/explore/providers?provider=${api.providerId}`}
                    className="font-semibold text-slate-800 hover:text-blue-700 dark:text-slate-200 dark:hover:text-blue-400"
                  >
                    {api.providerName}
                  </Link>{' '}
                  ({api.providerHandle})
                </span>
                <div className="flex items-center gap-1.5">
                  <span>Version :</span>
                  <select
                    aria-label="Sélectionner la version de l'API"
                    value={selectedVersion}
                    onChange={(e) => {
                      setSelectedVersion(e.target.value);
                      notify(`Documentation affichée pour ${e.target.value}`, 'info');
                    }}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {api.availableVersions.map((ver) => (
                      <option key={ver} value={ver}>
                        {ver}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="font-mono tabular-nums">
                  {formatCompactNumber(api.usersCount)} développeurs · {api.latencyMs} ms ·{' '}
                  {api.uptimePercent}% uptime
                </span>
              </div>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(api.slug, api.name)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isFavorite ? 'Dans mes favoris' : 'Add to Favorites'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCollectionOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to Collection</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  typeof window !== 'undefined' ? window.location.href : `/apis/${api.slug}`,
                  'share',
                )
              }
              aria-label="Share API"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => setIsReportOpen(true)}
              aria-label="Signaler cette API"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenPlaygroundTab()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Playground</span>
            </button>
          </div>
        </div>

        {/* Base URL + Barre d'onglets (8 onglets) */}
        <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <span className="shrink-0 font-semibold text-slate-500 dark:text-slate-400">
                Base URL
              </span>
              <code className="truncate font-mono text-slate-900 dark:text-slate-100">
                {api.baseUrl}
              </code>
              <button
                type="button"
                onClick={() => handleCopyText(api.baseUrl, 'baseUrl')}
                aria-label="Copier Base URL"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                {copiedBaseUrl ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {selectedPlans[api.slug] && (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Offre sandbox active : <strong>{selectedPlans[api.slug]}</strong>
              </span>
            )}
          </div>

          <nav
            aria-label="Sections de l'API"
            className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-2 dark:border-slate-800"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'border-blue-700 text-blue-700 font-semibold dark:border-blue-400 dark:text-blue-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className="font-mono text-[11px] opacity-70 tabular-nums">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Contenu des 8 onglets */}
      <div className="mt-6">
        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Présentation complète
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {api.fullDescription}
                </p>

                <h3 className="mt-6 font-display text-sm font-bold text-slate-900 dark:text-white">
                  Fonctionnalités principales
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {api.featuresList.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 font-display text-sm font-bold text-slate-900 dark:text-white">
                  Cas d&apos;utilisation courants
                </h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  {api.useCases.map((uc, idx) => (
                    <li key={idx}>{uc}</li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Technologies et SDK compatibles
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Stack backend : <span className="font-medium text-slate-800 dark:text-slate-200">{api.stack}</span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {api.supportedLanguages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        if (CODE_LANGUAGES.includes(lang as CodeExampleLanguage)) {
                          setCodeLang(lang as CodeExampleLanguage);
                          setActiveTab('documentation');
                          setDocSection('examples');
                        }
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {lang}
                    </button>
                  ))}
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Conditions d&apos;utilisation
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {api.termsSummary}
                  </p>
                </div>
              </section>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              {provider && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 font-display text-sm font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {provider.monogram}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {provider.name}
                          </h3>
                          {provider.verified && (
                            <BadgeCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          )}
                        </div>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {provider.handle}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {provider.description}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFollowProvider(provider.id, provider.name)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        isProviderFollowed
                          ? 'border border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                          : 'bg-blue-700 text-white hover:bg-blue-800'
                      }`}
                    >
                      {isProviderFollowed ? (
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
                    <Link
                      href={`/explore/providers?provider=${provider.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Profil</span>
                    </Link>
                  </div>
                </section>
              )}

              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Spécifications techniques
                </h3>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Authentification</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">{api.authMethod}</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Format de données</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">{api.dataFormat}</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2 tabular-nums dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Latence médiane</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">{api.latencyMs} ms</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2 tabular-nums dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Disponibilité</dt>
                    <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      {api.uptimePercent}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Mise à jour</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">{api.updatedAt}</dd>
                  </div>
                </dl>
              </section>

              {api.externalLinks.length > 0 && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Ressources externes
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {api.externalLinks.map((link) => (
                      <li key={link.label}>
                        <button
                          type="button"
                          onClick={() => notify(`Lien externe simulé : ${link.url}`, 'info')}
                          className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline dark:text-blue-400"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{link.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>
          </div>
        )}

        {/* 2. DOCUMENTATION */}
        {activeTab === 'documentation' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar de documentation */}
            <aside
              aria-label="Sommaire de la documentation"
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-3 lg:self-start"
            >
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span className="font-display text-xs font-bold text-slate-900 dark:text-white">
                  Documentation {selectedVersion}
                </span>
              </div>
              <nav className="space-y-1">
                {DOC_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setDocSection(sec.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                      docSection === sec.id
                        ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`}
                  >
                    <span>{sec.label}</span>
                  </button>
                ))}
              </nav>
            </aside>

            {/* Zone centrale + Exemples de code */}
            <div className="space-y-6 lg:col-span-9">
              <article className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                {docSection === 'intro' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Introduction à {api.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {api.fullDescription}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Protocole : <strong className="font-mono">{api.protocol}</strong> · Format d&apos;échange :{' '}
                      <strong className="font-mono">{api.dataFormat}</strong> · Encodage UTF-8 strict.
                    </p>
                  </div>
                )}

                {docSection === 'getting-started' && (
                  <div className="space-y-4">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Getting Started — Premier appel en 3 étapes
                    </h2>
                    <ol className="list-decimal space-y-2.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                      <li>Choisissez un palier dans l&apos;onglet <strong>Pricing</strong> (le plan Free est immédiatement actif en sandbox).</li>
                      <li>Ajoutez votre jeton d&apos;authentification ({api.authMethod}) dans les en-têtes HTTP de chaque requête.</li>
                      <li>Testez vos premiers payloads directement dans le <strong>Playground</strong> intégré sans écrire de code.</li>
                    </ol>
                  </div>
                )}

                {docSection === 'base-url' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Base URL & Environnements
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Toutes les routes décrites dans cette référence sont relatives à l&apos;URL de base ci-dessous :
                    </p>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      Production : {api.baseUrl}
                      <br />
                      Sandbox : {api.baseUrl.replace('https://', 'https://sandbox.')}
                    </div>
                  </div>
                )}

                {docSection === 'auth' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Authentication ({api.authMethod})
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Chaque requête vers {api.name} doit s&apos;authentifier via <strong>{api.authMethod}</strong> sur HTTPS exclusivement. Ne jamais exposer vos clés secrètes côté navigateur client.
                    </p>
                    <div className="rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs text-sky-300">
                      {api.authMethod === 'API Key'
                        ? 'X-API-Key: sk_live_sangisa_votre_cle_secrete'
                        : 'Authorization: Bearer eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9...'}
                    </div>
                  </div>
                )}

                {docSection === 'headers' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Request Headers requis et recommandés
                    </h2>
                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5 font-semibold">Header</th>
                            <th className="px-4 py-2.5 font-semibold">Requis</th>
                            <th className="px-4 py-2.5 font-semibold">Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-semibold">Content-Type</td>
                            <td className="px-4 py-2.5">Oui (POST/PUT)</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">application/json</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-semibold">Accept</td>
                            <td className="px-4 py-2.5">Recommandé</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">application/json</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-semibold">Idempotency-Key</td>
                            <td className="px-4 py-2.5">Optionnel</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">UUID v4 garantissant une exécution unique</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {docSection === 'params' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Parameters & Pagination
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Les endpoints de listing acceptent la pagination par curseur (<code className="font-mono">limit</code> et <code className="font-mono">cursor</code>) ainsi que des filtres de tri.
                    </p>
                  </div>
                )}

                {docSection === 'body' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Request Body
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Exemple de charge utile attendue sur <code className="font-mono">{primaryEndpoint?.method} {primaryEndpoint?.path}</code> :
                    </p>
                    <JsonSyntaxViewer
                      code={primaryEndpoint?.requestExample ?? '{\n  "reference": "SANGISA-001"\n}'}
                      label="Request Payload"
                    />
                  </div>
                )}

                {docSection === 'response' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Response Format
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Toutes les réponses retournent un objet JSON structuré avec horodatage ISO-8601 et identifiant de traçabilité <code className="font-mono">request_id</code>.
                    </p>
                    <JsonSyntaxViewer
                      code={primaryEndpoint?.responseExample ?? '{\n  "status": "ok"\n}'}
                      label="200 OK — Exemple de réponse"
                    />
                  </div>
                )}

                {docSection === 'errors' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Error Codes standardisés
                    </h2>
                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5 font-semibold">Code HTTP</th>
                            <th className="px-4 py-2.5 font-semibold">Identifiant</th>
                            <th className="px-4 py-2.5 font-semibold">Signification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-bold text-amber-600">400</td>
                            <td className="px-4 py-2.5 font-mono">validation_error</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">Champ manquant ou format invalide dans le corps JSON</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-bold text-rose-600">401</td>
                            <td className="px-4 py-2.5 font-mono">unauthorized</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">Clé API expirée, révoquée ou absente</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-bold text-rose-600">429</td>
                            <td className="px-4 py-2.5 font-mono">rate_limit_exceeded</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">Quota par seconde dépassé — consultez Retry-After</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono font-bold text-rose-600">500</td>
                            <td className="px-4 py-2.5 font-mono">internal_error</td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">Erreur interne transitoire — retentez avec Idempotency-Key</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {docSection === 'examples' && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Code Examples multi-langages
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Copiez directement l&apos;extrait prêt à exécuter dans votre langage ci-dessous.
                    </p>
                  </div>
                )}
              </article>

              {/* Bloc interactif Exemples de code 6 langages toujours accessible en bas de doc */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1">
                    {CODE_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setCodeLang(lang)}
                        className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          codeLang === lang
                            ? 'bg-slate-900 text-white dark:bg-blue-700'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyText(generatedCode, 'code')}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700 dark:text-emerald-400">Code copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
                  <code>{generatedCode}</code>
                </pre>
              </section>
            </div>
          </div>
        )}

        {/* 3. ENDPOINTS (Swagger UI accordéon) */}
        {activeTab === 'endpoints' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Référence des Endpoints ({filteredEndpoints.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cliquez sur un endpoint pour déplier ses paramètres, schémas, codes de statut et exemples.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEndpointMethodFilter(m)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      endpointMethodFilter === m
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredEndpoints.map((ep) => {
                const expanded = Boolean(expandedEndpoints[ep.id]);
                const fullEndpointUrl = `${api.baseUrl.replace(/\/$/, '')}${ep.path}`;
                return (
                  <div
                    key={ep.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEndpoints((prev) => ({
                          ...prev,
                          [ep.id]: !prev[ep.id],
                        }))
                      }
                      aria-expanded={expanded}
                      className="flex w-full flex-col gap-2 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/60"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`inline-flex w-16 shrink-0 items-center justify-center rounded border py-0.5 font-mono text-[11px] font-bold ${HTTP_METHOD_BADGE[ep.method]}`}
                        >
                          {ep.method}
                        </span>
                        <code className="truncate font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {ep.path}
                        </code>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {ep.summary}
                        </span>
                        {expanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {expanded && (
                      <div className="space-y-5 border-t border-slate-100 px-5 py-5 dark:border-slate-800">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              {ep.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>URL complète :</span>
                              <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                {fullEndpointUrl}
                              </code>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenPlaygroundTab(ep)}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tester dans Playground</span>
                          </button>
                        </div>

                        {/* Paramètres & Headers */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div>
                            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
                              Paramètres ({ep.parameters.length})
                            </h4>
                            {ep.parameters.length === 0 ? (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Aucun paramètre requis.
                              </p>
                            ) : (
                              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                <table className="w-full text-left text-xs">
                                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    <tr>
                                      <th className="px-3 py-2 font-semibold">Nom</th>
                                      <th className="px-3 py-2 font-semibold">Empl.</th>
                                      <th className="px-3 py-2 font-semibold">Type</th>
                                      <th className="px-3 py-2 font-semibold">Description</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {ep.parameters.map((param) => (
                                      <tr key={param.name}>
                                        <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-slate-100">
                                          {param.name}
                                          {param.required && (
                                            <span className="ml-1 text-rose-600">*</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-slate-500">
                                          {param.in}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                                          {param.type}
                                        </td>
                                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                                          {param.description}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>

                          <div>
                            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
                              Headers & Codes de statut
                            </h4>
                            <div className="space-y-3">
                              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/60">
                                {ep.headers.map((h) => (
                                  <div key={h.key} className="flex justify-between gap-2 py-0.5">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      {h.key}:
                                    </span>
                                    <span className="truncate text-slate-600 dark:text-slate-400">
                                      {h.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-1.5 text-xs">
                                {ep.statusCodes.map((sc) => (
                                  <div key={sc.code} className="flex items-center gap-2">
                                    <span
                                      className={`font-mono font-bold ${
                                        sc.code < 300
                                          ? 'text-emerald-700 dark:text-emerald-400'
                                          : 'text-rose-600 dark:text-rose-400'
                                      }`}
                                    >
                                      {sc.code} {sc.label}
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400">
                                      — {sc.description}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Exemples Requête & Réponse */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          {ep.requestExample && (
                            <div>
                              <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
                                Exemple de requête (Body)
                              </h4>
                              <JsonSyntaxViewer code={ep.requestExample} label="Request Body" />
                            </div>
                          )}
                          <div className={ep.requestExample ? '' : 'lg:col-span-2'}>
                            <h4 className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
                              Exemple de réponse
                            </h4>
                            <JsonSyntaxViewer code={ep.responseExample} label="Response JSON" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. PLAYGROUND */}
        {activeTab === 'playground' && (
          <ApiPlaygroundPanel
            apis={apis}
            draft={activePlaygroundDraft}
            onChangeDraft={setPlaygroundDraft}
            onSaveRequest={savePlaygroundRequest}
            lockedApi={api}
          />
        )}

        {/* 5. PRICING */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Offres & Quotas simulés — {api.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Simulation tarifaire côté client uniquement. Aucun paiement réel n&apos;est effectué.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setAnnualBilling(false)}
                  className={`rounded-md px-3 py-1.5 ${
                    !annualBilling
                      ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Mensuel
                </button>
                <button
                  type="button"
                  onClick={() => setAnnualBilling(true)}
                  className={`rounded-md px-3 py-1.5 ${
                    annualBilling
                      ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Annuel (-20%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {api.pricingPlans.map((plan) => {
                const isSelected = selectedPlans[api.slug] === plan.name;
                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 ${
                      plan.highlighted
                        ? 'border-blue-600 bg-white dark:border-blue-500 dark:bg-slate-900'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {plan.name}
                        </h3>
                        {plan.highlighted && (
                          <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                            Recommandé
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {plan.audience}
                      </p>

                      <div className="mt-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                        <span className="font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                          {annualBilling ? plan.annualPrice : plan.monthlyPrice}
                        </span>
                        {plan.monthlyPrice !== 'Sur devis' && (
                          <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                            / mois
                          </span>
                        )}
                      </div>

                      <dl className="mt-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">Quota</dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {plan.quota}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">Rate Limit</dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {plan.rateLimit}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500 dark:text-slate-400">SLA</dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {plan.sla}
                          </dd>
                        </div>
                      </dl>

                      <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => selectPlanForApi(api.slug, plan.name)}
                      className={`mt-5 w-full rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : plan.highlighted
                            ? 'bg-blue-700 text-white hover:bg-blue-800'
                            : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isSelected ? 'Offre active (Simulation)' : `Simuler l'offre ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Note des développeurs
                </h2>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold text-slate-900 tabular-nums dark:text-white">
                    {api.rating.toFixed(1)}
                  </span>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="mt-1 tabular-nums">{reviews.length} avis détaillés</p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Rédiger un avis
                </h3>
                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Votre note
                  </span>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        aria-label={`Noter ${star} sur 5`}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= newRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={newReviewTitle}
                  onChange={(e) => setNewReviewTitle(e.target.value)}
                  placeholder="Titre de votre retour (ex: Documentation très claire)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <textarea
                  rows={4}
                  required
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  placeholder="Partagez votre expérience d'intégration, latence constatée, qualité des SDK..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Publier mon avis
                </button>
              </form>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Avis de la communauté ({reviews.length})
                </span>
                <select
                  aria-label="Trier les avis"
                  value={reviewSort}
                  onChange={(e) =>
                    setReviewSort(e.target.value as 'recent' | 'highest' | 'lowest' | 'helpful')
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="recent">Plus récents</option>
                  <option value="highest">Meilleure note</option>
                  <option value="lowest">Note la plus basse</option>
                  <option value="helpful">Plus utiles</option>
                </select>
              </div>

              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 font-display text-xs font-bold text-white">
                        {rev.authorInitials}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {rev.authorName}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {rev.authorHandle}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rev.createdAt} · Version testée : <span className="font-mono">{rev.versionTested}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? 'fill-current' : 'text-slate-300 dark:text-slate-700'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {rev.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>

                  <div className="mt-3 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => markReviewHelpful(api.slug, rev.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="tabular-nums">Utile ({rev.helpfulCount})</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 7. DISCUSSIONS */}
        {activeTab === 'discussions' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSubmitDiscussion}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4 lg:self-start"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Poser une question technique
                </h2>
              </div>
              <select
                aria-label="Sujet de discussion"
                value={newDiscTopic}
                onChange={(e) => setNewDiscTopic(e.target.value as ApiDiscussion['topic'])}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="Intégration">Intégration</option>
                <option value="Authentification">Authentification</option>
                <option value="Performance">Performance</option>
                <option value="Suggestion">Suggestion</option>
              </select>
              <input
                type="text"
                required
                value={newDiscTitle}
                onChange={(e) => setNewDiscTitle(e.target.value)}
                placeholder="Sujet de votre question"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <textarea
                rows={4}
                required
                value={newDiscContent}
                onChange={(e) => setNewDiscContent(e.target.value)}
                placeholder="Décrivez votre cas d'usage ou votre blocage..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Publier la question
              </button>
            </form>

            <div className="space-y-4 lg:col-span-8">
              {discussions.map((disc) => (
                <article
                  key={disc.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {disc.authorName}
                      </span>
                      <span className="font-mono">{disc.authorHandle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{disc.createdAt}</span>
                    </div>
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {disc.topic}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {disc.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {disc.content}
                  </p>

                  {/* Réponses */}
                  {disc.replies.length > 0 && (
                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      {disc.replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="rounded-lg border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {rep.authorName}
                              </span>
                              {rep.isProvider && (
                                <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                                  Fournisseur officiel
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {rep.createdAt}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {rep.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Répondre à un commentaire */}
                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <input
                      type="text"
                      value={replyDrafts[disc.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [disc.id]: e.target.value }))
                      }
                      placeholder="Ajouter une réponse à cette discussion..."
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitReply(disc.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-800"
                    >
                      <Send className="h-3 w-3" aria-hidden="true" />
                      <span>Répondre</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 8. CHANGELOG */}
        {activeTab === 'changelog' && (
          <div className="space-y-4">
            {api.changelog.map((entry) => (
              <article
                key={entry.version}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-bold text-blue-700 dark:text-blue-400">
                      {entry.version}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Publiée le {entry.date}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {entry.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <h3 className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Nouvelles fonctionnalités
                    </h3>
                    {entry.features.length === 0 ? (
                      <p className="mt-1 text-xs text-slate-400">Aucune</p>
                    ) : (
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {entry.features.map((f, idx) => (
                          <li key={idx}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-blue-700 dark:text-blue-400">
                      Corrections
                    </h3>
                    {entry.fixes.length === 0 ? (
                      <p className="mt-1 text-xs text-slate-400">Aucune</p>
                    ) : (
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {entry.fixes.map((f, idx) => (
                          <li key={idx}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      Modifications importantes
                    </h3>
                    {entry.breaking.length === 0 ? (
                      <p className="mt-1 text-xs text-slate-400">Aucun breaking change</p>
                    ) : (
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {entry.breaking.map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Modale Add to Collection */}
      <AddToCollectionModal
        api={isCollectionOpen ? api : null}
        collections={collections}
        onClose={() => setIsCollectionOpen(false)}
        onToggleCollection={toggleApiInCollection}
        onCreateCollection={createCollection}
      />

      {/* Modale Report */}
      {isReportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-600" aria-hidden="true" />
                <h2
                  id="report-modal-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Signaler {api.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsReportOpen(false)}
                aria-label="Fermer"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="report-reason" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Motif du signalement
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option>Documentation obsolète ou incomplète</option>
                  <option>Endpoint inaccessible ou erreur critique</option>
                  <option>Problème de sécurité / fuite de données</option>
                  <option>Contenu inapproprié ou spam</option>
                </select>
              </div>
              <div>
                <label htmlFor="report-details" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Détails complémentaires
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  required
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Précisez l'endpoint ou le comportement observé..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReportOpen(false)}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Envoyer le signalement</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </MarketplaceShell>
  );
}

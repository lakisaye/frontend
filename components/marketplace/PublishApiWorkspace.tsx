'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  FileCode2,
  Globe,
  Lock,
  Plus,
  Rocket,
  Save,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  MARKETPLACE_CATEGORIES,
  type ApiAuthorizedUser,
  type ApiEndpointSpec,
  type ApiPricingModel,
  type ApiProtocol,
  type ApiVisibility,
  type AuthScheme,
  type HttpMethod,
  type MarketplaceApi,
  type MarketplaceCategory,
} from '@/data/marketplaceData';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import {
  HTTP_METHOD_BADGE,
  parseSimulatedOpenApiSpec,
  slugifyApiName,
} from '@/components/marketplace/marketplaceUtils';
import { navigateTo } from '@/components/auth/authHelpers';

const STEPS = [
  { id: 1, label: 'Informations générales' },
  { id: 2, label: 'Configuration technique' },
  { id: 3, label: 'Documentation' },
  { id: 4, label: 'Accès et visibilité' },
  { id: 5, label: 'Publication' },
];

const ALL_LANGUAGES = ['TypeScript', 'JavaScript', 'Python', 'PHP', 'Dart', 'cURL', 'Go', 'Java'];
const MONOGRAM_TONES: MarketplaceApi['monogramTone'][] = [
  'blue',
  'emerald',
  'orange',
  'indigo',
  'slate',
  'rose',
];

const SAMPLE_OPENAPI_JSON = `{
  "openapi": "3.1.0",
  "info": {
    "title": "KivuPay Webhook & Billing API",
    "version": "1.0.0",
    "description": "Gestion des factures et webhooks de confirmation."
  },
  "servers": [{ "url": "https://billing.marcus-dev.io/v1" }],
  "paths": {
    "/invoices": {
      "get": { "summary": "Lister les factures émises" },
      "post": { "summary": "Créer une nouvelle facture" }
    },
    "/invoices/{id}/send": {
      "post": { "summary": "Envoyer la facture au client" }
    }
  }
}`;

export function PublishApiWorkspace() {
  const { apis, editingApiSlug, setEditingApiSlug, upsertApi, notify } =
    useMarketplaceStore();

  const existingApi = useMemo(
    () => (editingApiSlug ? apis.find((a) => a.slug === editingApiSlug) : undefined),
    [apis, editingApiSlug],
  );

  const [step, setStep] = useState(1);

  // Étape 1 : Informations générales
  const [name, setName] = useState(existingApi?.name ?? '');
  const [monogram, setMonogram] = useState(existingApi?.monogram ?? 'AP');
  const [monogramTone, setMonogramTone] = useState<MarketplaceApi['monogramTone']>(
    existingApi?.monogramTone ?? 'blue',
  );
  const [shortDesc, setShortDesc] = useState(existingApi?.shortDescription ?? '');
  const [fullDesc, setFullDesc] = useState(existingApi?.fullDescription ?? '');
  const [category, setCategory] = useState<MarketplaceCategory>(
    existingApi?.category ?? 'Developer Tools',
  );
  const [tags, setTags] = useState<string[]>(existingApi?.tags ?? ['rest', 'openapi', 'json']);
  const [tagInput, setTagInput] = useState('');
  const [officialSite, setOfficialSite] = useState(
    existingApi?.officialSite ?? 'https://sangisa.dev',
  );

  // Étape 2 : Configuration technique
  const [protocol, setProtocol] = useState<ApiProtocol>(existingApi?.protocol ?? 'REST');
  const [baseUrl, setBaseUrl] = useState(
    existingApi?.baseUrl ?? 'https://api.votre-service.dev/v1',
  );
  const [version, setVersion] = useState(existingApi?.version ?? 'v1.0.0');
  const [dataFormat, setDataFormat] = useState<MarketplaceApi['dataFormat']>(
    existingApi?.dataFormat ?? 'JSON',
  );
  const [authMethod, setAuthMethod] = useState<AuthScheme>(
    existingApi?.authMethod ?? 'Bearer JWT',
  );
  const [supportedLanguages, setSupportedLanguages] = useState<string[]>(
    existingApi?.supportedLanguages ?? ['TypeScript', 'JavaScript', 'Python', 'cURL'],
  );

  // Étape 3 : Documentation & Endpoints
  const [docMode, setDocMode] = useState<'openapi' | 'manual'>('manual');
  const [openApiText, setOpenApiText] = useState('');
  const [docNotes, setDocNotes] = useState(
    'Authentifiez chaque appel avec votre jeton dans le header Authorization. Toutes les réponses sont encodées en UTF-8.',
  );
  const [endpoints, setEndpoints] = useState<ApiEndpointSpec[]>(
    existingApi?.endpoints ?? [
      {
        id: 'pub-ep-1',
        method: 'GET',
        path: '/items',
        summary: 'Lister les ressources disponibles',
        description: 'Retourne la liste paginée des ressources actives.',
        authRequired: true,
        parameters: [
          {
            name: 'limit',
            in: 'query',
            type: 'integer',
            required: false,
            description: 'Nombre max de résultats',
            example: '20',
          },
        ],
        headers: [{ key: 'Accept', value: 'application/json', required: true }],
        responseExample: '{\n  "data": [{ "id": "res_01", "status": "active" }]\n}',
        statusCodes: [{ code: 200, label: 'OK', description: 'Liste retournée' }],
      },
    ],
  );
  const [newEpMethod, setNewEpMethod] = useState<HttpMethod>('POST');
  const [newEpPath, setNewEpPath] = useState('/items');
  const [newEpSummary, setNewEpSummary] = useState('');
  const [newEpResponse, setNewEpResponse] = useState(
    '{\n  "id": "res_02",\n  "status": "created"\n}',
  );

  // Étape 4 : Accès et visibilité
  const [visibility, setVisibility] = useState<ApiVisibility>(
    existingApi?.visibility ?? 'Public',
  );
  const [pricing, setPricing] = useState<ApiPricingModel>(existingApi?.pricing ?? 'Free');
  const [authorizedUsers, setAuthorizedUsers] = useState<ApiAuthorizedUser[]>(
    existingApi?.authorizedUsers ?? [
      {
        id: 'au-1',
        handle: '@nbenali',
        email: 'nadia@maghrebsec.net',
        role: 'Test',
        addedAt: '2026-11-16',
      },
    ],
  );
  const [authUserHandle, setAuthUserHandle] = useState('');
  const [authUserEmail, setAuthUserEmail] = useState('');
  const [authUserRole, setAuthUserRole] = useState<ApiAuthorizedUser['role']>('Test');

  // Étape 5 : Preview modal
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const handleAddTag = () => {
    const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!clean || tags.includes(clean)) return;
    setTags([...tags, clean]);
    setTagInput('');
  };

  const handleToggleLanguage = (lang: string) => {
    setSupportedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    );
  };

  const handleParseOpenApi = (raw: string) => {
    setOpenApiText(raw);
    const parsed = parseSimulatedOpenApiSpec(raw);
    if (parsed.endpoints.length > 0) {
      setEndpoints(parsed.endpoints);
      if (parsed.title && !name.trim()) setName(parsed.title);
      if (parsed.version) setVersion(parsed.version.startsWith('v') ? parsed.version : `v${parsed.version}`);
      if (parsed.baseUrl) setBaseUrl(parsed.baseUrl);
      if (parsed.description && !shortDesc.trim()) setShortDesc(parsed.description);
      notify(`${parsed.endpoints.length} endpoints extraits depuis le fichier OpenAPI (simulation)`);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      handleParseOpenApi(content);
    };
    reader.readAsText(file);
  };

  const handleAddManualEndpoint = () => {
    if (!newEpPath.trim()) return;
    const normalizedPath = newEpPath.startsWith('/') ? newEpPath.trim() : `/${newEpPath.trim()}`;
    setEndpoints((prev) => [
      ...prev,
      {
        id: `pub-ep-${Date.now()}`,
        method: newEpMethod,
        path: normalizedPath,
        summary: newEpSummary.trim() || `${newEpMethod} ${normalizedPath}`,
        description: `Endpoint ${newEpMethod} sur ${normalizedPath}. ${docNotes}`,
        authRequired: authMethod !== 'None',
        parameters: [],
        headers: [{ key: 'Accept', value: 'application/json', required: true }],
        requestExample:
          ['POST', 'PUT', 'PATCH'].includes(newEpMethod)
            ? '{\n  "payload": "exemple"\n}'
            : undefined,
        responseExample: newEpResponse.trim() || '{\n  "ok": true\n}',
        statusCodes: [{ code: newEpMethod === 'POST' ? 201 : 200, label: 'OK', description: 'Réponse simulée' }],
      },
    ]);
    setNewEpSummary('');
    notify(`Endpoint ${newEpMethod} ${normalizedPath} ajouté`);
  };

  const handleAddAuthorizedUser = () => {
    if (!authUserHandle.trim() && !authUserEmail.trim()) return;
    const handle = authUserHandle.trim().startsWith('@')
      ? authUserHandle.trim()
      : `@${authUserHandle.trim() || authUserEmail.split('@')[0]}`;
    setAuthorizedUsers((prev) => [
      ...prev,
      {
        id: `au-${Date.now()}`,
        handle,
        email: authUserEmail.trim() || `${handle.slice(1)}@sangisa.dev`,
        role: authUserRole,
        addedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    setAuthUserHandle('');
    setAuthUserEmail('');
  };

  const buildPayload = (status: 'Active' | 'Draft'): MarketplaceApi => {
    const cleanName = name.trim() || 'Nouvelle API Sangisa';
    const computedSlug = existingApi?.slug ?? slugifyApiName(cleanName);
    const derivedMonogram =
      monogram.trim().slice(0, 2).toUpperCase() ||
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return {
      slug: computedSlug,
      name: cleanName,
      monogram: derivedMonogram || 'AP',
      monogramTone,
      shortDescription:
        shortDesc.trim() || 'API publiée via l’assistant Publish API de Sangisa.',
      fullDescription:
        fullDesc.trim() ||
        shortDesc.trim() ||
        `${cleanName} — ${docNotes}`,
      category,
      tags: tags.length > 0 ? tags : ['api'],
      providerId: 'prov-marcus',
      providerName: 'Marcus K. (Mon espace)',
      providerHandle: '@marcus.dev',
      verified: true,
      protocol,
      authMethod,
      pricing,
      visibility,
      status,
      version: version.trim() || 'v1.0.0',
      availableVersions: existingApi?.availableVersions ?? [version.trim() || 'v1.0.0'],
      publishedAt: existingApi?.publishedAt ?? new Date().toISOString().slice(0, 10),
      updatedAt: 'À l’instant',
      baseUrl: baseUrl.trim() || 'https://api.example.dev/v1',
      officialSite: officialSite.trim() || 'https://sangisa.dev',
      dataFormat,
      stack: `${protocol} · ${dataFormat}`,
      supportedLanguages:
        supportedLanguages.length > 0 ? supportedLanguages : ['TypeScript', 'cURL'],
      latencyMs: existingApi?.latencyMs ?? 45,
      uptimePercent: existingApi?.uptimePercent ?? 99.9,
      rating: existingApi?.rating ?? 5.0,
      reviewsCount: existingApi?.reviewsCount ?? 1,
      usersCount: existingApi?.usersCount ?? 12,
      viewsCount: existingApi?.viewsCount ?? 1,
      favoritesCount: existingApi?.favoritesCount ?? 0,
      isOwner: true,
      featured: false,
      popular: false,
      trending: status === 'Active',
      recommended: status === 'Active',
      featuresList: [
        `Protocole ${protocol} avec format ${dataFormat}`,
        `Authentification configurée via ${authMethod}`,
        `${endpoints.length} endpoint(s) documentés`,
      ],
      useCases: ['Intégration applicative et tests sandbox Sangisa'],
      termsSummary: `API ${visibility === 'Public' ? 'publique' : 'privée'} (${pricing}) gérée par @marcus.dev.`,
      externalLinks: officialSite ? [{ label: 'Site officiel', url: officialSite }] : [],
      endpoints: endpoints.length > 0 ? endpoints : [],
      pricingPlans: existingApi?.pricingPlans ?? [
        {
          id: 'free',
          name: 'Free',
          audience: 'Accès développeur standard',
          monthlyPrice: '0 €',
          annualPrice: '0 €',
          quota: '10 000 req / mois',
          rateLimit: '10 req / sec',
          sla: '99.5 % SLA',
          support: 'Communauté',
          features: ['Accès sandbox immédiat'],
        },
      ],
      changelog: existingApi?.changelog ?? [
        {
          version: version.trim() || 'v1.0.0',
          date: new Date().toISOString().slice(0, 10),
          summary: 'Publication initiale sur Sangisa API Marketplace.',
          features: endpoints.map((e) => `${e.method} ${e.path} — ${e.summary}`),
          fixes: [],
          breaking: [],
        },
      ],
      authorizedUsers: visibility === 'Private' ? authorizedUsers : undefined,
      analyticsSeries: existingApi?.analyticsSeries ?? [
        { label: 'J-6', calls: 120, errors: 1, latencyMs: 42 },
        { label: 'J-5', calls: 240, errors: 2, latencyMs: 44 },
        { label: 'J-4', calls: 310, errors: 1, latencyMs: 41 },
        { label: 'J-3', calls: 480, errors: 3, latencyMs: 46 },
        { label: 'J-2', calls: 520, errors: 2, latencyMs: 43 },
        { label: 'Hier', calls: 690, errors: 2, latencyMs: 40 },
        { label: 'Auj.', calls: 840, errors: 1, latencyMs: 39 },
      ],
    };
  };

  const handleSave = (status: 'Active' | 'Draft') => {
    if (!name.trim()) {
      setStep(1);
      notify('Veuillez saisir un nom d’API à l’étape 1', 'warning');
      return;
    }
    const apiObj = buildPayload(status);
    upsertApi(apiObj, !existingApi);
    if (status === 'Active') {
      navigateTo(`/apis/${apiObj.slug}`);
    } else {
      navigateTo('/explore/my-apis');
    }
  };

  return (
    <MarketplaceShell activeSection="publish">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {existingApi ? `Modifier : ${existingApi.name}` : 'Publish API'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configurez, documentez et publiez votre API sur le catalogue Sangisa en 5 étapes.
          </p>
        </div>

        {existingApi && (
          <button
            type="button"
            onClick={() => {
              setEditingApiSlug(null);
              navigateTo('/explore/my-apis');
            }}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Annuler l&apos;édition
          </button>
        )}
      </header>

      {/* Barre de progression des 5 étapes */}
      <nav aria-label="Étapes de publication" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STEPS.map((item) => {
          const isCurrent = step === item.id;
          const isCompleted = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                isCurrent
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                  isCurrent
                    ? 'bg-blue-700 text-white'
                    : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.id}
              </span>
              <span className="truncate text-xs font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Contenu de l'étape active */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        {/* ÉTAPE 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Étape 1 — Informations générales
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="pub-name" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Nom de l&apos;API *
                </label>
                <input
                  id="pub-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Kivu Billing Webhook API"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="pub-category" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Catégorie
                </label>
                <select
                  id="pub-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MarketplaceCategory)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {MARKETPLACE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="pub-monogram" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Logo monogramme & couleur
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    id="pub-monogram"
                    type="text"
                    maxLength={2}
                    value={monogram}
                    onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                    className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-2 text-center font-display text-sm font-bold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <div className="flex items-center gap-1.5">
                    {MONOGRAM_TONES.map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setMonogramTone(tone)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize ${
                          monogramTone === tone
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="pub-site" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Site officiel
                </label>
                <input
                  id="pub-site"
                  type="url"
                  value={officialSite}
                  onChange={(e) => setOfficialSite(e.target.value)}
                  placeholder="https://docs.votre-api.dev"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pub-short" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Description courte (affichée sur les cartes)
              </label>
              <input
                id="pub-short"
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Résumez en une phrase ce que permet votre API..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="pub-full" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Description complète
              </label>
              <textarea
                id="pub-full"
                rows={4}
                value={fullDesc}
                onChange={(e) => setFullDesc(e.target.value)}
                placeholder="Architecture, garanties de performance, cas d'usage..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Tags techniques
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((item) => item !== t))}
                      aria-label={`Supprimer le tag ${t}`}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Ajouter un tag..."
                    className="w-36 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    Ajouter
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Étape 2 — Configuration technique
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Type d&apos;API
                </span>
                <div className="mt-2 flex gap-2">
                  {(['REST', 'GraphQL', 'SOAP'] as ApiProtocol[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProtocol(p)}
                      className={`flex-1 rounded-lg border py-2 font-mono text-xs font-bold ${
                        protocol === p
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="pub-version" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Version
                </label>
                <input
                  id="pub-version"
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="pub-format" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Format de données
                </label>
                <select
                  id="pub-format"
                  value={dataFormat}
                  onChange={(e) =>
                    setDataFormat(e.target.value as MarketplaceApi['dataFormat'])
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="JSON">JSON</option>
                  <option value="GraphQL JSON">GraphQL JSON</option>
                  <option value="XML">XML (SOAP)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="pub-baseurl" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Base URL
                </label>
                <input
                  id="pub-baseurl"
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="pub-auth" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Méthode d&apos;authentification
                </label>
                <select
                  id="pub-auth"
                  value={authMethod}
                  onChange={(e) => setAuthMethod(e.target.value as AuthScheme)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="Bearer JWT">Bearer JWT</option>
                  <option value="API Key">API Key</option>
                  <option value="OAuth 2.0">OAuth 2.0</option>
                  <option value="HMAC">HMAC</option>
                  <option value="Basic / mTLS">Basic / mTLS</option>
                  <option value="None">Aucune</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Langages et SDK compatibles
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_LANGUAGES.map((lang) => {
                  const checked = supportedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToggleLanguage(lang)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium ${
                        checked
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Étape 3 — Documentation & Endpoints
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Importez une spécification OpenAPI JSON/YAML simulée ou composez vos endpoints manuellement.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setDocMode('openapi')}
                  className={`rounded-md px-3 py-1.5 ${
                    docMode === 'openapi'
                      ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Importer OpenAPI
                </button>
                <button
                  type="button"
                  onClick={() => setDocMode('manual')}
                  className={`rounded-md px-3 py-1.5 ${
                    docMode === 'manual'
                      ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Éditeur manuel
                </button>
              </div>
            </div>

            {docMode === 'openapi' ? (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Upload className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                    <span>Choisir un fichier .json / .yaml</span>
                    <input
                      type="file"
                      accept=".json,.yaml,.yml"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleParseOpenApi(SAMPLE_OPENAPI_JSON)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Charger un exemple OpenAPI 3.1</span>
                  </button>
                </div>

                <textarea
                  rows={8}
                  value={openApiText}
                  onChange={(e) => setOpenApiText(e.target.value)}
                  placeholder="Collez ici votre spécification OpenAPI JSON ou YAML..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs text-sky-300 focus:border-blue-600 focus:outline-none dark:border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => handleParseOpenApi(openApiText)}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-700"
                >
                  Analyser et extraire les endpoints
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="pub-doc-notes" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Guide d&apos;authentification & notes de documentation
                  </label>
                  <textarea
                    id="pub-doc-notes"
                    rows={2}
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    Ajouter un endpoint
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                    <select
                      aria-label="Méthode"
                      value={newEpMethod}
                      onChange={(e) => setNewEpMethod(e.target.value as HttpMethod)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold sm:col-span-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newEpPath}
                      onChange={(e) => setNewEpPath(e.target.value)}
                      placeholder="/users/{id}"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={newEpSummary}
                      onChange={(e) => setNewEpSummary(e.target.value)}
                      placeholder="Description courte"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualEndpoint}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 sm:col-span-2"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ajouter</span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={newEpResponse}
                    onChange={(e) => setNewEpResponse(e.target.value)}
                    placeholder="Exemple de réponse JSON"
                    className="mt-2.5 w-full rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-xs text-emerald-300 dark:border-slate-700"
                  />
                </div>
              </div>
            )}

            {/* Aperçu live de la documentation générée */}
            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                Aperçu de la documentation ({endpoints.length} endpoints)
              </h3>
              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {endpoints.map((ep) => (
                  <div
                    key={ep.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex w-16 justify-center rounded border py-0.5 font-mono text-[11px] font-bold ${HTTP_METHOD_BADGE[ep.method]}`}
                      >
                        {ep.method}
                      </span>
                      <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {ep.path}
                      </code>
                      <span className="text-slate-500 dark:text-slate-400">— {ep.summary}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEndpoints((prev) => prev.filter((item) => item.id !== ep.id))
                      }
                      aria-label="Retirer cet endpoint"
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Étape 4 — Accès, Visibilité & Tarification
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Visibilité
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibility('Public')}
                    className={`flex items-start gap-2.5 rounded-xl border p-4 text-left ${
                      visibility === 'Public'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Globe className="mt-0.5 h-4 w-4 text-blue-600" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Public</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Visible par tous dans Explore APIs.
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility('Private')}
                    className={`flex items-start gap-2.5 rounded-xl border p-4 text-left ${
                      visibility === 'Private'
                        ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Lock className="mt-0.5 h-4 w-4 text-amber-600" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Private</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Accès restreint aux membres autorisés.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Modèle tarifaire
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'Free', label: 'Gratuit' },
                      { id: 'Freemium', label: 'Freemium' },
                      { id: 'Paid', label: 'Payant' },
                    ] as { id: ApiPricingModel; label: string }[]
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPricing(p.id)}
                      className={`rounded-xl border py-3 text-xs font-semibold ${
                        pricing === p.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Gestion des utilisateurs autorisés si Private */}
            {visibility === 'Private' && (
              <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Gestion des utilisateurs autorisés (simulation)
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={authUserHandle}
                    onChange={(e) => setAuthUserHandle(e.target.value)}
                    placeholder="@handle (ex: @cmwamba)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="email"
                    value={authUserEmail}
                    onChange={(e) => setAuthUserEmail(e.target.value)}
                    placeholder="email@entreprise.dev"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <select
                    aria-label="Rôle"
                    value={authUserRole}
                    onChange={(e) => setAuthUserRole(e.target.value as ApiAuthorizedUser['role'])}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="Lecture">Lecture</option>
                    <option value="Test">Test</option>
                    <option value="Admin">Admin</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddAuthorizedUser}
                    className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-2 dark:bg-blue-700"
                  >
                    Autoriser
                  </button>
                </div>

                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                  {authorizedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {user.handle}
                        </span>
                        <span className="mx-2 text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {user.role}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAuthorizedUsers((prev) => prev.filter((u) => u.id !== user.id))
                          }
                          className="text-rose-600 hover:underline"
                        >
                          Révoquer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ÉTAPE 5 */}
        {step === 5 && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Étape 5 — Récapitulatif & Publication
            </h2>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/50">
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Nom de l&apos;API</dt>
                  <dd className="font-bold text-slate-900 dark:text-white">{name || 'Non renseigné'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Catégorie</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{category}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Protocole & Format</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                    {protocol} · {dataFormat}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Base URL</dt>
                  <dd className="font-mono text-slate-900 dark:text-white">{baseUrl}</dd>
                </div>
              </dl>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Version</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white">{version}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Authentification</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{authMethod}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Visibilité & Tarif</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {visibility} · {pricing}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Endpoints documentés</dt>
                  <dd className="font-mono font-bold text-blue-700 dark:text-blue-400">
                    {endpoints.length}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave('Draft')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save as Draft</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave('Active')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish API</span>
              </button>
            </div>
          </div>
        )}

        {/* Navigation Bas Précédent / Suivant */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            disabled={step <= 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Étape précédente</span>
          </button>

          {step < 5 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(5, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <span>Étape suivante</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Modale d'aperçu */}
      {showPreviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 font-display text-sm font-bold text-blue-700">
                  {monogram || 'AP'}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {name || 'Nouvelle API Sangisa'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {category} · {protocol} · {version} · {pricing}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                aria-label="Fermer l'aperçu"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              {fullDesc || shortDesc || 'Aperçu de votre fiche API sur le Marketplace.'}
            </p>
            <div className="mt-4 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Base URL : {baseUrl}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Fermer l&apos;aperçu
              </button>
            </div>
          </div>
        </div>
      )}
    </MarketplaceShell>
  );
}

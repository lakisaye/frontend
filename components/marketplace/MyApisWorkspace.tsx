'use client';

import React, { useMemo, useState } from 'react';
import {
  Archive,
  BarChart3,
  Copy,
  Edit3,
  Eye,
  Globe,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import { formatCompactNumber } from '@/components/marketplace/marketplaceUtils';
import { navigateTo } from '@/components/auth/authHelpers';

export function MyApisWorkspace() {
  const {
    apis,
    duplicateApi,
    toggleApiVisibility,
    toggleArchiveApi,
    deleteApi,
    setEditingApiSlug,
  } = useMarketplaceStore();

  const myApis = useMemo(() => apis.filter((a) => a.isOwner), [apis]);
  const [viewMode, setViewMode] = useState<'table' | 'analytics'>('table');
  const [selectedSlug, setSelectedSlug] = useState<string>(myApis[0]?.slug ?? '');
  const [period, setPeriod] = useState<'7j' | '30j' | '90j'>('30j');
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);

  const stats = useMemo(() => {
    const activeCount = myApis.filter((a) => a.status === 'Active').length;
    const draftCount = myApis.filter((a) => a.status === 'Draft').length;
    const privateCount = myApis.filter((a) => a.visibility === 'Private').length;
    const totalViews = myApis.reduce((acc, a) => acc + a.viewsCount, 0);
    const totalFavs = myApis.reduce((acc, a) => acc + a.favoritesCount, 0);
    const avgRating =
      myApis.length > 0
        ? myApis.reduce((acc, a) => acc + a.rating, 0) / myApis.length
        : 0;
    return {
      total: myApis.length,
      activeCount,
      draftCount,
      privateCount,
      totalViews,
      totalFavs,
      avgRating,
    };
  }, [myApis]);

  const inspectedApi =
    myApis.find((a) => a.slug === selectedSlug) ?? myApis[0];

  const periodFactor = period === '7j' ? 0.35 : period === '90j' ? 2.4 : 1;
  const chartPoints = useMemo(() => {
    if (!inspectedApi) return [];
    return inspectedApi.analyticsSeries.map((pt) => ({
      ...pt,
      calls: Math.round(pt.calls * periodFactor),
      errors: Math.max(1, Math.round(pt.errors * periodFactor)),
    }));
  }, [inspectedApi, periodFactor]);

  const maxCalls = Math.max(1, ...chartPoints.map((p) => p.calls));

  const handleEdit = (slug: string) => {
    setEditingApiSlug(slug);
    navigateTo('/explore/publish');
  };

  return (
    <MarketplaceShell activeSection="my-apis">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My APIs — Tableau de bord fournisseur
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Gérez le cycle de vie, la visibilité et les performances simulées de vos API publiées.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-md px-3 py-1.5 ${
                viewMode === 'table'
                  ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Gestion ({myApis.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('analytics')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 ${
                viewMode === 'analytics'
                  ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Statistiques détaillées</span>
            </button>
          </div>

          <a
            href="/explore/publish"
            onClick={() => setEditingApiSlug(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Publier une API</span>
          </a>
        </div>
      </header>

      {/* Grille KPIs */}
      <section aria-label="Indicateurs fournisseur" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {[
          { label: 'Total publiées', value: stats.total },
          { label: 'API actives', value: stats.activeCount },
          { label: 'En brouillon', value: stats.draftCount },
          { label: 'Privées', value: stats.privateCount },
          { label: 'Consultations', value: formatCompactNumber(stats.totalViews) },
          { label: 'Favoris reçus', value: formatCompactNumber(stats.totalFavs) },
          { label: 'Note moyenne', value: `${stats.avgRating.toFixed(1)} ★` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </p>
            <p className="mt-1.5 font-display text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {viewMode === 'table' ? (
        <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {myApis.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Vous n&apos;avez pas encore publié d&apos;API
              </p>
              <a
                href="/explore/publish"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publier ma première API</span>
              </a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">API</th>
                    <th className="px-4 py-3 font-semibold">Version</th>
                    <th className="px-4 py-3 font-semibold">Catégorie</th>
                    <th className="px-4 py-3 font-semibold">Visibilité</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 font-semibold">Publication</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {myApis.map((api) => (
                    <tr key={api.slug} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 font-display text-xs font-bold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                            {api.monogram}
                          </div>
                          <div>
                            <a
                              href={`/apis/${api.slug}`}
                              className="font-semibold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                            >
                              {api.name}
                            </a>
                            <p className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                              {formatCompactNumber(api.viewsCount)} vues · {api.favoritesCount} favoris
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
                        {api.version}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {api.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleApiVisibility(api.slug)}
                          title="Cliquer pour changer la visibilité"
                          className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 dark:text-slate-300"
                        >
                          {api.visibility === 'Public' ? (
                            <Globe className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          )}
                          <span>{api.visibility}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`font-semibold ${
                            api.status === 'Active'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : api.status === 'Draft'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {api.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500 tabular-nums dark:text-slate-400">
                        {api.publishedAt}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={`/apis/${api.slug}`}
                            title="View"
                            aria-label={`Voir ${api.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleEdit(api.slug)}
                            title="Edit"
                            aria-label={`Modifier ${api.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateApi(api.slug)}
                            title="Duplicate"
                            aria-label={`Dupliquer ${api.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleArchiveApi(api.slug)}
                            title={api.status === 'Archived' ? 'Réactiver' : 'Archive'}
                            aria-label={`Archiver ${api.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlug(api.slug)}
                            title="Delete"
                            aria-label={`Supprimer ${api.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* Vue Statistiques détaillées avec graphiques SVG */
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <label htmlFor="stats-api-select" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                API analysée :
              </label>
              <select
                id="stats-api-select"
                value={inspectedApi?.slug ?? ''}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {myApis.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name} ({a.version})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium dark:bg-slate-800">
              {(['7j', '30j', '90j'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-3 py-1 ${
                    period === p
                      ? 'bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {inspectedApi && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Graphique 1 : Volume d'appels API */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Volume d&apos;appels simulés ({period})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Total période :{' '}
                      <strong className="font-mono text-slate-900 tabular-nums dark:text-white">
                        {formatCompactNumber(
                          chartPoints.reduce((acc, p) => acc + p.calls, 0),
                        )}{' '}
                        requêtes
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex h-52 items-end gap-3 border-b border-slate-200 pb-2 dark:border-slate-800">
                  {chartPoints.map((pt) => {
                    const heightPct = Math.max(10, Math.round((pt.calls / maxCalls) * 100));
                    return (
                      <div key={pt.label} className="flex flex-1 flex-col items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                          {formatCompactNumber(pt.calls)}
                        </span>
                        <div className="flex h-36 w-full items-end justify-center">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full max-w-10 rounded-t-md bg-blue-700 transition-all duration-200 hover:bg-blue-600 dark:bg-blue-500"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          {pt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Graphique 2 : Latence et taux de succès */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Latence moyenne & Erreurs ({inspectedApi.name})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Disponibilité mesurée : <strong className="text-emerald-600">{inspectedApi.uptimePercent}%</strong>
                </p>

                <div className="mt-5 space-y-3">
                  {chartPoints.map((pt) => {
                    const errorRate = ((pt.errors / Math.max(1, pt.calls)) * 100).toFixed(2);
                    return (
                      <div key={pt.label} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between tabular-nums">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {pt.label}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {pt.latencyMs} ms · {pt.errors} err ({errorRate}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            style={{ width: `${Math.min(100, Math.round((pt.latencyMs / 220) * 100))}%` }}
                            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      )}

      {/* Modale de confirmation de suppression */}
      {confirmDeleteSlug && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Confirmer la suppression
            </h2>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              Cette API sera retirée de votre espace My APIs, du catalogue et de vos collections locales.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSlug(null)}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteApi(confirmDeleteSlug);
                  setConfirmDeleteSlug(null);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </MarketplaceShell>
  );
}

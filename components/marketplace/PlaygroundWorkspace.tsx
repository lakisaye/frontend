'use client';

import React, { useState } from 'react';
import { Bookmark, ChevronRight, Layers, Trash2 } from 'lucide-react';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import { ApiPlaygroundPanel } from '@/components/marketplace/ApiPlaygroundPanel';
import { HTTP_METHOD_TEXT } from '@/components/marketplace/marketplaceUtils';

export function PlaygroundWorkspace() {
  const {
    apis,
    savedRequests,
    activePlaygroundDraft,
    setPlaygroundDraft,
    savePlaygroundRequest,
    deletePlaygroundRequest,
    openEndpointInPlayground,
    notify,
  } = useMarketplaceStore();

  const [selectedCatalogApiSlug, setSelectedCatalogApiSlug] = useState(
    activePlaygroundDraft.apiSlug ?? apis[0]?.slug ?? '',
  );

  const selectedCatalogApi =
    apis.find((a) => a.slug === selectedCatalogApiSlug) ?? apis[0];

  return (
    <MarketplaceShell activeSection="playground">
      <header className="mb-6 flex flex-col gap-2 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            API Playground
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Testez vos requêtes HTTP, paramètres, en-têtes et payloads JSON dans un bac à sable 100% simulé côté client.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Barre latérale gauche : Requêtes sauvegardées + Explorateur rapide d'API */}
        <aside className="space-y-5 lg:col-span-4 xl:col-span-3">
          {/* Requêtes sauvegardées */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <Bookmark className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                Requêtes sauvegardées ({savedRequests.length})
              </h2>
            </div>

            {savedRequests.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Cliquez sur « Save Request » pour conserver une configuration.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {savedRequests.map((req) => (
                  <li
                    key={req.id}
                    className="group flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPlaygroundDraft({
                          apiSlug: req.apiSlug,
                          method: req.method,
                          url: req.url,
                          params: req.params,
                          headers: req.headers,
                          authType: req.authType,
                          authToken: req.authToken,
                          apiKeyName: req.apiKeyName,
                          bodyType: req.bodyType,
                          bodyContent: req.bodyContent,
                        });
                        if (req.apiSlug) setSelectedCatalogApiSlug(req.apiSlug);
                        notify(`Requête « ${req.name} » chargée`, 'info');
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono text-[10px] font-bold ${HTTP_METHOD_TEXT[req.method]}`}>
                          {req.method}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {req.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {req.url}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePlaygroundRequest(req.id)}
                      aria-label={`Supprimer ${req.name}`}
                      className="rounded p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Chargement rapide depuis le catalogue */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-xs font-bold text-slate-900 dark:text-white">
                Endpoints du catalogue
              </h2>
            </div>

            <select
              aria-label="Sélectionner une API du catalogue"
              value={selectedCatalogApi?.slug ?? ''}
              onChange={(e) => setSelectedCatalogApiSlug(e.target.value)}
              className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {apis
                .filter((a) => a.status === 'Active')
                .map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
            </select>

            {selectedCatalogApi && (
              <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {selectedCatalogApi.endpoints.map((ep) => (
                  <li key={ep.id}>
                    <button
                      type="button"
                      onClick={() => {
                        openEndpointInPlayground(selectedCatalogApi, ep, false);
                        notify(`Endpoint ${ep.method} ${ep.path} prêt à tester`, 'info');
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={`w-12 shrink-0 font-mono text-[10px] font-bold ${HTTP_METHOD_TEXT[ep.method]}`}>
                          {ep.method}
                        </span>
                        <span className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                          {ep.path}
                        </span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        {/* Zone principale du Playground */}
        <div className="lg:col-span-8 xl:col-span-9">
          <ApiPlaygroundPanel
            apis={apis}
            draft={activePlaygroundDraft}
            onChangeDraft={setPlaygroundDraft}
            onSaveRequest={savePlaygroundRequest}
          />
        </div>
      </div>
    </MarketplaceShell>
  );
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Braces,
  Check,
  Loader2,
  Play,
  Plus,
  Send,
  Trash2,
  Variable,
} from 'lucide-react';
import type {
  HttpMethod,
  KeyValuePair,
  MarketplaceApi,
  SavedPlaygroundRequest,
} from '@/data/marketplaceData';
import type { PlaygroundDraft } from '@/components/marketplace/useMarketplaceStore';
import {
  HTTP_METHOD_TEXT,
  simulatePlaygroundResponse,
  type SimulatedHttpResponse,
} from '@/components/marketplace/marketplaceUtils';
import { JsonSyntaxViewer } from '@/components/marketplace/JsonSyntaxViewer';

interface ApiPlaygroundPanelProps {
  apis: MarketplaceApi[];
  draft: PlaygroundDraft;
  onChangeDraft: (draft: PlaygroundDraft) => void;
  onSaveRequest: (req: Omit<SavedPlaygroundRequest, 'id' | 'savedAt'>) => void;
  lockedApi?: MarketplaceApi;
}

type ConfigTab = 'params' | 'headers' | 'auth' | 'body';
type ResponseTab = 'body' | 'headers';

export function ApiPlaygroundPanel({
  apis,
  draft,
  onChangeDraft,
  onSaveRequest,
  lockedApi,
}: ApiPlaygroundPanelProps) {
  const [configTab, setConfigTab] = useState<ConfigTab>('params');
  const [responseTab, setResponseTab] = useState<ResponseTab>('body');
  const [bodyViewMode, setBodyViewMode] = useState<'pretty' | 'raw'>('pretty');
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState<SimulatedHttpResponse | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [envVars, setEnvVars] = useState<KeyValuePair[]>([
    { id: 'env-1', key: 'environment', value: 'sandbox', enabled: true },
    { id: 'env-2', key: 'apiVersion', value: 'v2', enabled: true },
  ]);
  const [jsonFieldKey, setJsonFieldKey] = useState('');
  const [jsonFieldVal, setJsonFieldVal] = useState('');

  const matchedApi = useMemo(() => {
    if (lockedApi) return lockedApi;
    if (draft.apiSlug) {
      const bySlug = apis.find((a) => a.slug === draft.apiSlug);
      if (bySlug) return bySlug;
    }
    return apis.find((a) => draft.url.startsWith(a.baseUrl));
  }, [apis, draft.apiSlug, draft.url, lockedApi]);

  // Lancer une première simulation propre lorsqu'une requête est ouverte
  useEffect(() => {
    if (!response) {
      setResponse(
        simulatePlaygroundResponse({
          method: draft.method,
          url: draft.url,
          params: draft.params,
          headers: draft.headers,
          authType: draft.authType,
          authToken: draft.authToken,
          bodyContent: draft.bodyContent,
          matchedApi,
        }),
      );
    }
  }, [
    draft.authToken,
    draft.authType,
    draft.bodyContent,
    draft.headers,
    draft.method,
    draft.params,
    draft.url,
    matchedApi,
    response,
  ]);

  const effectiveUrlPreview = useMemo(() => {
    const activeParams = draft.params.filter((p) => p.enabled && p.key.trim());
    if (activeParams.length === 0) return draft.url;
    const qs = activeParams
      .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
      .join('&');
    return `${draft.url}${draft.url.includes('?') ? '&' : '?'}${qs}`;
  }, [draft.params, draft.url]);

  const handleSend = () => {
    setIsSending(true);
    window.setTimeout(() => {
      const sim = simulatePlaygroundResponse({
        method: draft.method,
        url: draft.url,
        params: draft.params,
        headers: draft.headers,
        authType: draft.authType,
        authToken: draft.authToken,
        bodyContent: draft.bodyContent,
        matchedApi,
      });
      setResponse(sim);
      setIsSending(false);
    }, 260);
  };

  const updateList = (
    field: 'params' | 'headers',
    updater: (items: KeyValuePair[]) => KeyValuePair[],
  ) => {
    onChangeDraft({ ...draft, [field]: updater(draft[field]) });
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(draft.bodyContent);
      onChangeDraft({ ...draft, bodyContent: JSON.stringify(parsed, null, 2) });
    } catch {
      // Ignore if invalid JSON
    }
  };

  const handleAddJsonField = () => {
    if (!jsonFieldKey.trim()) return;
    let obj: Record<string, unknown> = {};
    try {
      obj = draft.bodyContent.trim() ? JSON.parse(draft.bodyContent) : {};
    } catch {
      obj = {};
    }
    let parsedVal: unknown = jsonFieldVal;
    if (jsonFieldVal === 'true') parsedVal = true;
    else if (jsonFieldVal === 'false') parsedVal = false;
    else if (jsonFieldVal !== '' && !Number.isNaN(Number(jsonFieldVal))) {
      parsedVal = Number(jsonFieldVal);
    }
    obj[jsonFieldKey.trim()] = parsedVal;
    onChangeDraft({
      ...draft,
      bodyType: 'json',
      bodyContent: JSON.stringify(obj, null, 2),
    });
    setJsonFieldKey('');
    setJsonFieldVal('');
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) return;
    onSaveRequest({
      name: saveName.trim(),
      apiSlug: matchedApi?.slug,
      method: draft.method,
      url: draft.url,
      params: draft.params,
      headers: draft.headers,
      authType: draft.authType,
      authToken: draft.authToken,
      apiKeyName: draft.apiKeyName,
      bodyType: draft.bodyType,
      bodyContent: draft.bodyContent,
    });
    setSaveName('');
    setSaveDialogOpen(false);
  };

  const handleSelectEndpointPreset = (epId: string) => {
    if (!matchedApi) return;
    const ep = matchedApi.endpoints.find((item) => item.id === epId);
    if (!ep) return;
    onChangeDraft({
      ...draft,
      apiSlug: matchedApi.slug,
      method: ep.method,
      url: `${matchedApi.baseUrl.replace(/\/$/, '')}${ep.path.replace('{id}', 'res_01j8x2k')}`,
      params: ep.parameters
        .filter((p) => p.in === 'query')
        .map((p, idx) => ({ id: `ep-q-${idx}`, key: p.name, value: p.example, enabled: true })),
      headers: ep.headers.map((h, idx) => ({
        id: `ep-h-${idx}`,
        key: h.key,
        value: h.value,
        enabled: true,
      })),
      bodyType: ['POST', 'PUT', 'PATCH'].includes(ep.method) ? 'json' : 'none',
      bodyContent: ep.requestExample ?? '',
    });
  };

  const renderKeyValueEditor = (
    items: KeyValuePair[],
    onUpdate: (updater: (list: KeyValuePair[]) => KeyValuePair[]) => void,
    addLabel: string,
  ) => (
    <div className="space-y-2">
      {items.length === 0 ? (
        <p className="py-3 text-xs text-slate-500 dark:text-slate-400">
          Aucun paramètre configuré. Ajoutez une entrée ci-dessous.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={(e) =>
                  onUpdate((list) =>
                    list.map((row) =>
                      row.id === item.id ? { ...row, enabled: e.target.checked } : row,
                    ),
                  )
                }
                aria-label="Activer le paramètre"
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <input
                type="text"
                value={item.key}
                onChange={(e) =>
                  onUpdate((list) =>
                    list.map((row) =>
                      row.id === item.id ? { ...row, key: e.target.value } : row,
                    ),
                  )
                }
                placeholder="Clé"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                value={item.value}
                onChange={(e) =>
                  onUpdate((list) =>
                    list.map((row) =>
                      row.id === item.id ? { ...row, value: e.target.value } : row,
                    ),
                  )
                }
                placeholder="Valeur"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdate((list) => list.filter((row) => row.id !== item.id))
                }
                aria-label="Supprimer la ligne"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() =>
          onUpdate((list) => [
            ...list,
            {
              id: `kv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              key: '',
              value: '',
              enabled: true,
            },
          ])
        }
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{addLabel}</span>
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Sélecteur rapide d'endpoint si une API du catalogue est associée */}
      {matchedApi && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {matchedApi.name}
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              {matchedApi.version}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="pg-endpoint-select" className="text-xs text-slate-500 dark:text-slate-400">
              Endpoint :
            </label>
            <select
              id="pg-endpoint-select"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleSelectEndpointPreset(e.target.value);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="" disabled>
                Charger un endpoint de {matchedApi.name}...
              </option>
              {matchedApi.endpoints.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.method} {ep.path}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Barre de requête style Postman */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 focus-within:border-blue-600 dark:border-slate-700 dark:bg-slate-800">
            <select
              aria-label="Méthode HTTP"
              value={draft.method}
              onChange={(e) =>
                onChangeDraft({ ...draft, method: e.target.value as HttpMethod })
              }
              className={`border-r border-slate-200 bg-white px-3 py-2.5 font-mono text-xs font-bold focus:outline-none dark:border-slate-700 dark:bg-slate-900 ${HTTP_METHOD_TEXT[draft.method]}`}
            >
              {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={draft.url}
              onChange={(e) => onChangeDraft({ ...draft, url: e.target.value })}
              aria-label="URL de la requête"
              placeholder="https://api.example.dev/v1/resource"
              className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:outline-none dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSend}
              disabled={isSending}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Envoi...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSaveName(
                  matchedApi
                    ? `${matchedApi.name} — ${draft.method}`
                    : `${draft.method} ${draft.url.split('/').slice(-1)[0] || 'Request'}`,
                );
                setSaveDialogOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Request</span>
            </button>
          </div>
        </div>

        {/* Aperçu URL complète avec query params */}
        <div className="mt-2.5 flex items-center gap-2 overflow-x-auto text-[11px] text-slate-500 dark:text-slate-400">
          <span className="shrink-0 font-semibold">URL résolue :</span>
          <code className="truncate font-mono text-slate-700 dark:text-slate-300">
            {effectiveUrlPreview}
          </code>
        </div>

        {/* Formulaire inline de sauvegarde */}
        {saveDialogOpen && (
          <form
            onSubmit={handleConfirmSave}
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800"
          >
            <input
              type="text"
              required
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Nom de la requête sauvegardée"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enregistrer</span>
            </button>
            <button
              type="button"
              onClick={() => setSaveDialogOpen(false)}
              className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Annuler
            </button>
          </form>
        )}

        {/* Onglets de configuration requête */}
        <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 pb-2 dark:border-slate-800">
            {(
              [
                {
                  id: 'params',
                  label: `Params (${draft.params.filter((p) => p.enabled && p.key).length})`,
                },
                {
                  id: 'headers',
                  label: `Headers (${draft.headers.filter((h) => h.enabled && h.key).length})`,
                },
                { id: 'auth', label: 'Authorization' },
                { id: 'body', label: 'Body' },
              ] as { id: ConfigTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setConfigTab(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  configTab === tab.id
                    ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/70 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pt-4">
            {configTab === 'params' && (
              <div className="space-y-5">
                <div>
                  <h4 className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Query Parameters
                  </h4>
                  {renderKeyValueEditor(
                    draft.params,
                    (updater) => updateList('params', updater),
                    'Ajouter un paramètre',
                  )}
                </div>

                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Variable className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>Variables de contexte simulées</span>
                  </div>
                  {renderKeyValueEditor(envVars, setEnvVars, 'Ajouter une variable')}
                </div>
              </div>
            )}

            {configTab === 'headers' && (
              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  HTTP Request Headers
                </h4>
                {renderKeyValueEditor(
                  draft.headers,
                  (updater) => updateList('headers', updater),
                  'Ajouter un header',
                )}
              </div>
            )}

            {configTab === 'auth' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pg-auth-type"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Type d&apos;authentification
                  </label>
                  <select
                    id="pg-auth-type"
                    value={draft.authType}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        authType: e.target.value as PlaygroundDraft['authType'],
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="none">Aucune (No Auth)</option>
                    <option value="bearer">Bearer Token (JWT)</option>
                    <option value="apikey">API Key (Header)</option>
                    <option value="basic">Basic Auth</option>
                  </select>
                </div>

                {draft.authType !== 'none' && (
                  <div className="space-y-3">
                    {draft.authType === 'apikey' && (
                      <div>
                        <label
                          htmlFor="pg-apikey-name"
                          className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                        >
                          Nom de l&apos;en-tête
                        </label>
                        <input
                          id="pg-apikey-name"
                          type="text"
                          value={draft.apiKeyName}
                          onChange={(e) =>
                            onChangeDraft({ ...draft, apiKeyName: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    )}
                    <div>
                      <label
                        htmlFor="pg-auth-token"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {draft.authType === 'apikey' ? 'Clé API' : 'Jeton / Credentials'}
                      </label>
                      <input
                        id="pg-auth-token"
                        type="text"
                        value={draft.authToken}
                        onChange={(e) =>
                          onChangeDraft({ ...draft, authToken: e.target.value })
                        }
                        placeholder="sk_test_sangisa_demo..."
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {configTab === 'body' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {(
                      [
                        { id: 'none', label: 'none' },
                        { id: 'json', label: 'raw (JSON)' },
                        { id: 'form', label: 'form-data' },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChangeDraft({ ...draft, bodyType: mode.id })}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                          draft.bodyType === mode.id
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  {draft.bodyType === 'json' && (
                    <button
                      type="button"
                      onClick={handleFormatJson}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Braces className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Formater JSON</span>
                    </button>
                  )}
                </div>

                {draft.bodyType === 'none' ? (
                  <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                    Cette requête n&apos;envoie pas de corps HTTP (adapté aux appels GET / DELETE).
                  </p>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      rows={7}
                      value={draft.bodyContent}
                      onChange={(e) =>
                        onChangeDraft({ ...draft, bodyContent: e.target.value })
                      }
                      aria-label="Corps JSON de la requête"
                      placeholder={'{\n  "amount": "45.50"\n}'}
                      className="w-full rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 focus:border-blue-600 focus:outline-none dark:border-slate-700"
                    />
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Injecter un champ JSON :
                      </span>
                      <input
                        type="text"
                        value={jsonFieldKey}
                        onChange={(e) => setJsonFieldKey(e.target.value)}
                        placeholder="clé (ex: currency)"
                        className="w-32 rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="text"
                        value={jsonFieldVal}
                        onChange={(e) => setJsonFieldVal(e.target.value)}
                        placeholder="valeur (ex: USD)"
                        className="w-36 rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={handleAddJsonField}
                        className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>Ajouter</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone de réponse simulée */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Play className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Réponse simulée
            </h3>
          </div>

          {response && (
            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
              <span
                className={`font-mono font-semibold ${
                  response.isError
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                Status : {response.statusCode} {response.statusText}
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                Temps : <strong className="text-slate-800 dark:text-slate-200">{response.durationMs} ms</strong>
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                Taille :{' '}
                <strong className="text-slate-800 dark:text-slate-200">
                  {(response.sizeBytes / 1024).toFixed(2)} KB
                </strong>
              </span>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setResponseTab('body')}
              className={`rounded-md px-3 py-1 text-xs font-medium ${
                responseTab === 'body'
                  ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/70 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Body
            </button>
            <button
              type="button"
              onClick={() => setResponseTab('headers')}
              className={`rounded-md px-3 py-1 text-xs font-medium ${
                responseTab === 'headers'
                  ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/70 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Headers ({response ? Object.keys(response.headers).length : 0})
            </button>
          </div>

          {responseTab === 'body' && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px] dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setBodyViewMode('pretty')}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  bodyViewMode === 'pretty'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Pretty JSON
              </button>
              <button
                type="button"
                onClick={() => setBodyViewMode('raw')}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  bodyViewMode === 'raw'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Raw
              </button>
            </div>
          )}
        </div>

        <div className="mt-3">
          {isSending ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
              Exécution de la requête simulée...
            </div>
          ) : response ? (
            responseTab === 'body' ? (
              bodyViewMode === 'pretty' ? (
                <JsonSyntaxViewer code={response.body} label="application/json (réponse simulée)" />
              ) : (
                <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
                  <code>{response.body}</code>
                </pre>
              )
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Header</th>
                      <th className="px-4 py-2.5 font-semibold">Valeur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                    {Object.entries(response.headers).map(([key, value]) => (
                      <tr key={key}>
                        <td className="px-4 py-2 font-medium text-slate-800 dark:text-slate-200">
                          {key}
                        </td>
                        <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}

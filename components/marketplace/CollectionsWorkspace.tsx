'use client';

import Link from "next/link";
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  FolderPlus,
  Heart,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ApiCollection } from '@/data/marketplaceData';
import { useMarketplaceStore } from '@/components/marketplace/useMarketplaceStore';
import { MarketplaceShell } from '@/components/marketplace/MarketplaceShell';
import { MarketplaceApiCard } from '@/components/marketplace/MarketplaceApiCard';

const ACCENT_TOP: Record<ApiCollection['accent'], string> = {
  blue: 'bg-blue-700',
  emerald: 'bg-emerald-600',
  orange: 'bg-orange-600',
  indigo: 'bg-indigo-600',
};

export function CollectionsWorkspace() {
  const {
    apis,
    favoriteSlugs,
    collections,
    toggleFavorite,
    createCollection,
    updateCollection,
    deleteCollection,
    toggleApiInCollection,
  } = useMarketplaceStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollectionId, setActiveCollectionId] = useState<string | 'favorites' | null>(null);

  // Modale Créer / Éditer collection
  const [formOpen, setFormOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<ApiCollection | null>(null);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [colAccent, setColAccent] = useState<ApiCollection['accent']>('blue');

  // Modale Ajouter une API à la collection active
  const [addApiModalColId, setAddApiModalColId] = useState<string | null>(null);
  const [addApiSearch, setAddApiSearch] = useState('');

  const filteredCollections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter((col) => {
      const colApis = apis.filter((a) => col.apiSlugs.includes(a.slug));
      const haystack = [
        col.name,
        col.description,
        ...colApis.map((a) => `${a.name} ${a.category}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [apis, collections, searchQuery]);

  const activeCollection = useMemo(
    () =>
      activeCollectionId && activeCollectionId !== 'favorites'
        ? collections.find((c) => c.id === activeCollectionId) ?? null
        : null,
    [activeCollectionId, collections],
  );

  const favoriteApis = useMemo(
    () => apis.filter((a) => favoriteSlugs.includes(a.slug)),
    [apis, favoriteSlugs],
  );

  const openCreateModal = () => {
    setEditingCol(null);
    setColName('');
    setColDesc('');
    setColAccent('blue');
    setFormOpen(true);
  };

  const openEditModal = (col: ApiCollection) => {
    setEditingCol(col);
    setColName(col.name);
    setColDesc(col.description);
    setColAccent(col.accent);
    setFormOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    if (editingCol) {
      updateCollection(editingCol.id, { name: colName, description: colDesc });
    } else {
      createCollection({ name: colName, description: colDesc, accent: colAccent });
    }
    setFormOpen(false);
  };

  const addApiTargetCol = collections.find((c) => c.id === addApiModalColId) ?? null;
  const selectableApis = useMemo(() => {
    const q = addApiSearch.trim().toLowerCase();
    return apis.filter((a) => {
      if (a.status !== 'Active') return false;
      if (!q) return true;
      return `${a.name} ${a.category} ${a.providerName}`.toLowerCase().includes(q);
    });
  }, [addApiSearch, apis]);

  return (
    <MarketplaceShell activeSection="collections">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Collections
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Organisez vos API favorites par projet, domaine métier ou pile technique.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Créer une collection</span>
        </button>
      </header>

      {/* Vue détaillée d'une collection OU des Favoris */}
      {activeCollectionId === 'favorites' ? (
        <section className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveCollectionId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Toutes les collections</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <Heart className="h-5 w-5 fill-current" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Mes API Favorites ({favoriteApis.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Synchronisées instantanément avec le bouton « Add to Favorites » du catalogue.
                </p>
              </div>
            </div>
          </div>

          {favoriteApis.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Aucune API favorite pour le moment
              </p>
              <Link
                href="/explore"
                className="mt-3 inline-block text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                Parcourir Explore APIs →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {favoriteApis.map((api) => (
                <MarketplaceApiCard
                  key={api.slug}
                  api={api}
                  isFavorite
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      ) : activeCollection ? (
        <section className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveCollectionId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Toutes les collections</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAddApiModalColId(activeCollection.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter des API</span>
              </button>
              <button
                type="button"
                onClick={() => openEditModal(activeCollection)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Modifier</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {activeCollection.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {activeCollection.description}
            </p>
            <p className="mt-2 text-xs text-slate-400 tabular-nums">
              {activeCollection.apiSlugs.length} API dans cette collection · Mise à jour :{' '}
              {activeCollection.updatedAt}
            </p>
          </div>

          {activeCollection.apiSlugs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Cette collection est encore vide
              </p>
              <button
                type="button"
                onClick={() => setAddApiModalColId(activeCollection.id)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter des API du catalogue</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {apis
                .filter((a) => activeCollection.apiSlugs.includes(a.slug))
                .map((api) => (
                  <div key={api.slug} className="space-y-2">
                    <MarketplaceApiCard
                      api={api}
                      isFavorite={favoriteSlugs.includes(api.slug)}
                      onToggleFavorite={toggleFavorite}
                    />
                    <button
                      type="button"
                      onClick={() => toggleApiInCollection(activeCollection.id, api.slug)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Retirer de « {activeCollection.name} »</span>
                    </button>
                  </div>
                ))}
            </div>
          )}
        </section>
      ) : (
        /* Grille principale des collections */
        <div className="mt-6 space-y-6">
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher dans vos collections ou API incluses..."
              aria-label="Rechercher dans les collections"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {/* Carte spéciale API Favorites */}
            <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-rose-200 bg-white dark:border-rose-900/50 dark:bg-slate-900">
              <div className="h-1.5 w-full bg-rose-600" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Heart className="h-4 w-4 fill-rose-600 text-rose-600" aria-hidden="true" />
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Mes API Favorites
                      </h2>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {favoriteApis.length} API
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Toutes les API marquées d&apos;un cœur lors de votre exploration du catalogue.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {favoriteApis.slice(0, 4).map((a) => (
                      <span
                        key={a.slug}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {a.monogram} · {a.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveCollectionId('favorites')}
                    className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Afficher mes favoris →
                  </button>
                </div>
              </div>
            </article>

            {/* Cartes des collections personnelles */}
            {filteredCollections.map((col) => {
              const colApis = apis.filter((a) => col.apiSlugs.includes(a.slug));
              return (
                <article
                  key={col.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className={`h-1.5 w-full ${ACCENT_TOP[col.accent]}`} />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {col.name}
                          </h2>
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                          {colApis.length} API
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {col.description}
                      </p>

                      {colApis.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {colApis.slice(0, 3).map((a) => (
                            <span
                              key={a.slug}
                              className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {a.monogram} · {a.name}
                            </span>
                          ))}
                          {colApis.length > 3 && (
                            <span className="px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                              +{colApis.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setActiveCollectionId(col.id)}
                        className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        Ouvrir la collection →
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setAddApiModalColId(col.id)}
                          title="Ajouter une API"
                          aria-label={`Ajouter une API à ${col.name}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(col)}
                          title="Modifier"
                          aria-label={`Modifier ${col.name}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCollection(col.id)}
                          title="Supprimer"
                          aria-label={`Supprimer ${col.name}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Modale Créer / Modifier collection */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSubmitForm}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editingCol ? 'Modifier la collection' : 'Nouvelle collection'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Fermer"
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="col-name" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Nom *
                </label>
                <input
                  id="col-name"
                  type="text"
                  required
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="Ex: Backend Microservices"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="col-desc" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Description
                </label>
                <textarea
                  id="col-desc"
                  rows={3}
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  placeholder="À quoi sert cette collection ?"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              {!editingCol && (
                <div>
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Couleur d&apos;accent
                  </span>
                  <div className="mt-1.5 flex gap-2">
                    {(['blue', 'emerald', 'orange', 'indigo'] as const).map((accent) => (
                      <button
                        key={accent}
                        type="button"
                        onClick={() => setColAccent(accent)}
                        className={`rounded-md border px-3 py-1 text-xs font-medium capitalize ${
                          colAccent === accent
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {accent}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                {editingCol ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modale Ajouter des API dans une collection */}
      {addApiTargetCol && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Ajouter des API à « {addApiTargetCol.name} »
              </h2>
              <button
                type="button"
                onClick={() => setAddApiModalColId(null)}
                aria-label="Fermer"
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <input
              type="search"
              value={addApiSearch}
              onChange={(e) => setAddApiSearch(e.target.value)}
              placeholder="Filtrer les API du catalogue..."
              className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />

            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {selectableApis.map((api) => {
                const included = addApiTargetCol.apiSlugs.includes(api.slug);
                return (
                  <div
                    key={api.slug}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {api.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {api.category} · {api.protocol} · {api.providerName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleApiInCollection(addApiTargetCol.id, api.slug)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        included
                          ? 'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
                          : 'bg-blue-700 text-white hover:bg-blue-800'
                      }`}
                    >
                      {included ? 'Retirer' : 'Ajouter'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </MarketplaceShell>
  );
}

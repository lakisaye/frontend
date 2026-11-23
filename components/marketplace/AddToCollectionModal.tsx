'use client';

import React, { useState } from 'react';
import { Check, FolderPlus, Layers, Plus, X } from 'lucide-react';
import type { ApiCollection, MarketplaceApi } from '@/data/marketplaceData';

interface AddToCollectionModalProps {
  api: MarketplaceApi | null;
  collections: ApiCollection[];
  onClose: () => void;
  onToggleCollection: (collectionId: string, apiSlug: string) => void;
  onCreateCollection: (payload: {
    name: string;
    description: string;
    accent: ApiCollection['accent'];
    initialApiSlug?: string;
  }) => void;
}

export function AddToCollectionModal({
  api,
  collections,
  onClose,
  onToggleCollection,
  onCreateCollection,
}: AddToCollectionModalProps) {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  if (!api) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateCollection({
      name: newName,
      description: newDesc,
      accent: 'blue',
      initialApiSlug: api.slug,
    });
    setNewName('');
    setNewDesc('');
    setCreating(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="collection-modal-title"
              className="font-display text-base font-bold text-slate-900 dark:text-white"
            >
              Ajouter à une collection
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              API sélectionnée : <span className="font-semibold text-slate-800 dark:text-slate-200">{api.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
          {collections.map((col) => {
            const included = col.apiSlugs.includes(api.slug);
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onToggleCollection(col.id, api.slug)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  included
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {col.name}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {col.apiSlugs.length} API · {col.description}
                  </p>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                    included
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {included && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          {!creating ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Créer une nouvelle collection</span>
            </button>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nom de la collection (ex: Fintech Stack)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Description courte (facultatif)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Créer et ajouter</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

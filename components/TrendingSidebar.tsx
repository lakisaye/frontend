'use client';

import React from 'react';
import { API_CATALOG, TRENDING_TOPICS } from '@/data/sangisaData';

interface TrendingSidebarProps {
  activeTopic?: string;
  onSelectTopic?: (tag: string) => void;
}

/**
 * Colonne latérale droite : documentations populaires et API récentes de la communauté.
 */
export function TrendingSidebar({
  activeTopic = '',
  onSelectTopic,
}: TrendingSidebarProps) {
  const featuredApis = API_CATALOG.slice(0, 3);

  return (
    <aside aria-label="Tendances et API populaires" className="space-y-6">
      {/* Bloc #Documentations & Technologies tendance */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Technologies &amp; Documentations
          </h2>
          {activeTopic && onSelectTopic && (
            <button
              type="button"
              onClick={() => onSelectTopic('')}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900"
            >
              Effacer
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Cliquez sur un sujet pour filtrer le fil d&apos;actualité
        </p>

        <ul className="mt-4 divide-y divide-slate-100">
          {TRENDING_TOPICS.map((topic) => {
            const cleanTag = topic.tag.replace(/^#/, '');
            const isSelected =
              activeTopic.toLowerCase() === cleanTag.toLowerCase();

            return (
              <li key={topic.tag} className="py-2.5 first:pt-0 last:pb-0">
                {onSelectTopic ? (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(isSelected ? '' : cleanTag)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-left transition-colors group ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`text-sm font-semibold ${
                        isSelected
                          ? 'text-blue-800 underline'
                          : 'text-blue-700 group-hover:underline'
                      }`}
                    >
                      {topic.tag}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {topic.shares}
                    </span>
                  </button>
                ) : (
                  <a
                    href="/community"
                    className="flex items-center justify-between gap-2 group"
                  >
                    <span className="text-sm font-semibold text-blue-700 group-hover:underline">
                      {topic.tag}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {topic.shares}
                    </span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bloc API exposées récemment */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            API à découvrir
          </h2>
          <a href="/explore" className="text-xs font-medium text-blue-700 hover:underline">
            Tout voir
          </a>
        </div>

        <ul className="mt-4 space-y-3.5">
          {featuredApis.map((api) => (
            <li
              key={api.slug}
              className="border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0"
            >
              <a href={`/apis/${api.slug}`} className="block group">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                    {api.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {api.protocol}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {api.description}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
                  {api.category} · {api.subscribers} abonnés
                </p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

'use client';

import Link from "next/link";
import React from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  FolderPlus,
  Heart,
  Lock,
  Star,
  Users,
} from 'lucide-react';
import type { MarketplaceApi } from '@/data/marketplaceData';
import { formatCompactNumber } from '@/components/marketplace/marketplaceUtils';

interface MarketplaceApiCardProps {
  api: MarketplaceApi;
  isFavorite: boolean;
  onToggleFavorite: (slug: string, name: string) => void;
  onOpenCollectionModal?: (api: MarketplaceApi) => void;
}

const MONOGRAM_TONES: Record<MarketplaceApi['monogramTone'], string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
  orange: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
  slate: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
  rose: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
};

const PRICING_TEXT_STYLE: Record<MarketplaceApi['pricing'], string> = {
  Free: 'text-emerald-700 dark:text-emerald-400',
  Freemium: 'text-blue-700 dark:text-blue-400',
  Paid: 'text-amber-700 dark:text-amber-400',
};

export function MarketplaceApiCard({
  api,
  isFavorite,
  onToggleFavorite,
  onOpenCollectionModal,
}: MarketplaceApiCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        {/* En-tête : Logo + Nom + Fournisseur + Actions rapides */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border font-display text-sm font-bold ${MONOGRAM_TONES[api.monogramTone]}`}
            >
              {api.monogram}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                  <Link href={`/apis/${api.slug}`} className="focus:outline-none">
                    {api.name}
                  </Link>
                </h3>
                {api.verified && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-label="Fournisseur vérifié"
                  />
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                <Link
                  href={`/explore/providers?provider=${api.providerId}`}
                  className="font-medium text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                >
                  {api.providerName}
                </Link>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{api.category}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onOpenCollectionModal && (
              <button
                type="button"
                onClick={() => onOpenCollectionModal(api)}
                aria-label={`Ajouter ${api.name} à une collection`}
                title="Ajouter à une collection"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(api.slug, api.name)}
              aria-label={
                isFavorite
                  ? `Retirer ${api.name} des favoris`
                  : `Ajouter ${api.name} aux favoris`
              }
              title={isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-400'
                  : 'border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Description concise */}
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {api.shortDescription}
        </p>

        {/* Métadonnées techniques épurées (sans pilules) */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
            {api.protocol}
          </span>
          <span aria-hidden="true">·</span>
          <span className={`font-semibold ${PRICING_TEXT_STYLE[api.pricing]}`}>
            {api.pricing}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{api.version}</span>
          {api.visibility === 'Private' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Private
              </span>
            </>
          )}
        </div>
      </div>

      {/* Pied de carte : Note, utilisateurs, latence + View Details */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>{api.rating.toFixed(1)}</span>
          </span>
          <span className="inline-flex items-center gap-1" title="Intégrations / développeurs">
            <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>{formatCompactNumber(api.usersCount)}</span>
          </span>
          <span className="hidden font-mono sm:inline">{api.latencyMs} ms</span>
        </div>

        <Link
          href={`/apis/${api.slug}`}
          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-blue-700 hover:underline dark:text-blue-400"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
